import { z } from 'zod';
import crypto from 'crypto';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { Booking, User } from '../models/index.js';
import { OPS_ROLES } from '../services/reportAccess.js';
import { audit } from '../services/auditService.js';

export const bookingCreateSchema = z.object({
  visitType: z.enum(['home', 'online', 'clinic']),
  service: z.string().min(1).max(120),
  serviceKind: z.enum(['service', 'doctor', 'package']).default('service'),
  fee: z.number().int().min(0).max(50000).default(0),
  clinicName: z.string().max(120).optional(),
  scheduledFor: z.string().datetime(),
  timeSlot: z.string().regex(/^\d{2}:\d{2}$/),
  notes: z.string().max(2000).optional(),
});

export const bookingUpdateSchema = z.object({
  status: z.enum(['scheduled', 'in-progress', 'completed', 'cancelled', 'no-show']).optional(),
  notes: z.string().max(2000).optional(),
});

const projectBooking = (b) => ({
  id: b._id,
  subject: b.subject,
  visitType: b.visitType,
  service: b.service,
  serviceKind: b.serviceKind,
  fee: b.fee,
  clinicName: b.clinicName,
  assignedDoctor: b.assignedDoctor,
  lab: b.lab,
  scheduledFor: b.scheduledFor,
  timeSlot: b.timeSlot,
  status: b.status,
  notes: b.notes,
  confirmationId: b.confirmationId,
  createdAt: b.createdAt,
});

const ensureCanSeeBooking = (req, booking) => {
  if (OPS_ROLES.has(req.role.name)) {
    throw ApiError.forbidden('Operations roles cannot access bookings.');
  }
  const role = req.role.name;
  const uid = req.user._id.toString();
  if (booking.subject.toString() === uid) return;
  if (role === 'care-doctor' && booking.assignedDoctor?.toString() === req.user.providerProfile?.toString()) return;
  if (role === 'care-lab' && booking.lab?.toString() === req.user.providerProfile?.toString()) return;
  throw ApiError.forbidden('Not your booking.');
};

export const listBookings = asyncHandler(async (req, res) => {
  if (OPS_ROLES.has(req.role.name)) {
    throw ApiError.forbidden('Operations roles cannot access bookings.');
  }
  const role = req.role.name;
  let filter = {};
  if (role === 'care-member') filter = { subject: req.user._id };
  else if (role === 'care-doctor') filter = { assignedDoctor: req.user.providerProfile };
  else if (role === 'care-lab') filter = { lab: req.user.providerProfile };
  const items = await Booking.find(filter).sort({ scheduledFor: -1 }).limit(100);
  res.json({ items: items.map(projectBooking) });
});

export const createBooking = asyncHandler(async (req, res) => {
  if (req.role.name !== 'care-member') {
    throw ApiError.forbidden('Only members can create bookings.');
  }
  const booking = await Booking.create({
    subject: req.user._id,
    ...req.body,
    scheduledFor: new Date(req.body.scheduledFor),
    confirmationId: crypto.randomBytes(4).toString('hex').toUpperCase(),
  });
  await audit({ req, action: 'bookings.create', resource: 'Booking', resourceId: booking._id });
  res.status(201).json(projectBooking(booking));
});

export const getBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw ApiError.notFound();
  ensureCanSeeBooking(req, booking);
  res.json(projectBooking(booking));
});

export const updateBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw ApiError.notFound();
  ensureCanSeeBooking(req, booking);

  // Only providers fulfil; member can cancel
  if (req.body.status) {
    if (req.role.name === 'care-member' && req.body.status !== 'cancelled') {
      throw ApiError.forbidden('Members can only cancel their bookings.');
    }
  }
  Object.assign(booking, req.body);
  await booking.save();
  await audit({ req, action: 'bookings.update', resource: 'Booking', resourceId: booking._id, meta: req.body });
  res.json(projectBooking(booking));
});
