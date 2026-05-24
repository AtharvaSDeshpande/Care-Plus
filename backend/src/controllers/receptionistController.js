import { z } from 'zod';
import crypto from 'crypto';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { Booking, User, Doctor, Lab } from '../models/index.js';
import { audit } from '../services/auditService.js';

/**
 * Reception-only booking projection. Notably DROPS `notes` so the front
 * desk never sees clinical notes the doctor wrote — they're part of the
 * patient record, not the appointment metadata.
 */
const projectForReception = (b) => ({
  id: b._id,
  visitType: b.visitType,
  service: b.service,
  serviceKind: b.serviceKind,
  status: b.status,
  scheduledFor: b.scheduledFor,
  timeSlot: b.timeSlot,
  clinicName: b.clinicName,
  confirmationId: b.confirmationId,
  fee: b.fee,
  subject: b.subject
    ? { id: b.subject._id, name: b.subject.name, email: b.subject.email, phone: b.subject.phone }
    : null,
  assignedDoctor: b.assignedDoctor || null,
  lab: b.lab || null,
});

const dayBounds = (when = new Date()) => {
  const start = new Date(when);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
};

export const todayAll = asyncHandler(async (_req, res) => {
  const { start, end } = dayBounds(new Date());
  const items = await Booking.find({ scheduledFor: { $gte: start, $lt: end } })
    .sort({ scheduledFor: 1 })
    .populate('subject', 'name email phone');
  res.json({ items: items.map(projectForReception) });
});

export const listAll = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const pageSize = Math.min(Number(req.query.pageSize) || 50, 100);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.day) {
    const { start, end } = dayBounds(new Date(req.query.day));
    filter.scheduledFor = { $gte: start, $lt: end };
  }
  const items = await Booking.find(filter)
    .sort({ scheduledFor: -1 })
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .populate('subject', 'name email phone');
  const total = await Booking.countDocuments(filter);
  res.json({ items: items.map(projectForReception), total, page, pageSize });
});

export const bookForMemberSchema = z.object({
  memberEmail: z.string().email(),
  visitType: z.enum(['home', 'online', 'clinic']),
  service: z.string().min(2).max(120),
  serviceKind: z.enum(['service', 'doctor', 'package']).default('service'),
  fee: z.number().int().min(0).max(50000).default(0),
  clinicName: z.string().max(120).optional(),
  doctorId: z.string().optional(),
  labId: z.string().optional(),
  scheduledFor: z.string().datetime(),
  timeSlot: z.string().regex(/^\d{2}:\d{2}$/),
});

export const bookOnBehalf = asyncHandler(async (req, res) => {
  const subject = await User.findOne({ email: req.body.memberEmail.toLowerCase() });
  if (!subject) throw ApiError.badRequest('Unknown member email');
  let assignedDoctor = null;
  let lab = null;
  if (req.body.doctorId) {
    const d = await Doctor.findById(req.body.doctorId);
    if (!d) throw ApiError.badRequest('Unknown doctor');
    assignedDoctor = d._id;
  }
  if (req.body.labId) {
    const l = await Lab.findById(req.body.labId);
    if (!l) throw ApiError.badRequest('Unknown lab');
    lab = l._id;
  }
  const booking = await Booking.create({
    subject: subject._id,
    visitType: req.body.visitType,
    service: req.body.service,
    serviceKind: req.body.serviceKind,
    fee: req.body.fee,
    clinicName: req.body.clinicName || '',
    assignedDoctor,
    lab,
    scheduledFor: new Date(req.body.scheduledFor),
    timeSlot: req.body.timeSlot,
    confirmationId: crypto.randomBytes(4).toString('hex').toUpperCase(),
  });
  await audit({
    req,
    action: 'reception.book-on-behalf',
    resource: 'Booking',
    resourceId: booking._id,
    meta: { memberEmail: req.body.memberEmail },
  });
  const populated = await booking.populate('subject', 'name email phone');
  res.status(201).json(projectForReception(populated));
});

export const checkIn = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw ApiError.notFound();
  if (booking.status !== 'scheduled') {
    throw ApiError.badRequest(`Cannot check in a booking that is ${booking.status}.`);
  }
  booking.status = 'in-progress';
  await booking.save();
  await audit({ req, action: 'reception.checkin', resource: 'Booking', resourceId: booking._id });
  const populated = await booking.populate('subject', 'name email phone');
  res.json(projectForReception(populated));
});

export const reschedule = asyncHandler(async (req, res) => {
  const { scheduledFor, timeSlot } = req.body || {};
  if (!scheduledFor || !timeSlot) throw ApiError.badRequest('scheduledFor and timeSlot required');
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw ApiError.notFound();
  booking.scheduledFor = new Date(scheduledFor);
  booking.timeSlot = timeSlot;
  await booking.save();
  await audit({ req, action: 'reception.reschedule', resource: 'Booking', resourceId: booking._id });
  const populated = await booking.populate('subject', 'name email phone');
  res.json(projectForReception(populated));
});

export const cancel = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw ApiError.notFound();
  booking.status = 'cancelled';
  await booking.save();
  await audit({ req, action: 'reception.cancel', resource: 'Booking', resourceId: booking._id });
  res.json(projectForReception(booking));
});

export const doctorSchedule = asyncHandler(async (req, res) => {
  const doctorId = req.params.doctorId;
  const day = req.query.day ? new Date(req.query.day) : new Date();
  const { start, end } = dayBounds(day);
  const items = await Booking.find({
    assignedDoctor: doctorId,
    scheduledFor: { $gte: start, $lt: end },
  })
    .sort({ scheduledFor: 1 })
    .populate('subject', 'name email phone');
  res.json({ items: items.map(projectForReception) });
});
