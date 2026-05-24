import { z } from 'zod';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { Booking, Report, ReportConsent, User } from '../models/index.js';
import { OPS_ROLES } from '../services/reportAccess.js';
import { audit } from '../services/auditService.js';

const ensureDoctor = (req) => {
  if (req.role.name !== 'care-doctor' || !req.user.providerProfile) {
    throw ApiError.forbidden('Doctor portal is for verified doctor accounts only.');
  }
};

const dayBounds = (when = new Date()) => {
  const start = new Date(when);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
};

const projectBooking = (b) => ({
  id: b._id,
  visitType: b.visitType,
  service: b.service,
  serviceKind: b.serviceKind,
  status: b.status,
  scheduledFor: b.scheduledFor,
  timeSlot: b.timeSlot,
  clinicName: b.clinicName,
  confirmationId: b.confirmationId,
  subject: b.subject
    ? { id: b.subject._id, name: b.subject.name, email: b.subject.email, city: b.subject.city }
    : null,
  notes: b.notes,
  createdAt: b.createdAt,
});

const baseFilter = (req) => ({ assignedDoctor: req.user.providerProfile });

export const todaysAppointments = asyncHandler(async (req, res) => {
  ensureDoctor(req);
  const { start, end } = dayBounds(new Date());
  const bookings = await Booking.find({
    ...baseFilter(req),
    scheduledFor: { $gte: start, $lt: end },
  })
    .sort({ scheduledFor: 1 })
    .populate('subject', 'name email city');
  res.json({ items: bookings.map(projectBooking) });
});

export const upcomingAppointments = asyncHandler(async (req, res) => {
  ensureDoctor(req);
  const now = new Date();
  const bookings = await Booking.find({
    ...baseFilter(req),
    scheduledFor: { $gte: now },
    status: { $in: ['scheduled', 'in-progress'] },
  })
    .sort({ scheduledFor: 1 })
    .limit(50)
    .populate('subject', 'name email city');
  res.json({ items: bookings.map(projectBooking) });
});

export const pastAppointments = asyncHandler(async (req, res) => {
  ensureDoctor(req);
  const now = new Date();
  const bookings = await Booking.find({
    ...baseFilter(req),
    $or: [{ scheduledFor: { $lt: now } }, { status: { $in: ['completed', 'cancelled', 'no-show'] } }],
  })
    .sort({ scheduledFor: -1 })
    .limit(100)
    .populate('subject', 'name email city');
  res.json({ items: bookings.map(projectBooking) });
});

/**
 * Distinct patient list: a doctor's "panel" is anyone they've ever had an
 * assigned booking with. Per-patient access to medical history is gated
 * further by report ownership/consent.
 */
export const patientsList = asyncHandler(async (req, res) => {
  ensureDoctor(req);
  const subjectIds = await Booking.distinct('subject', baseFilter(req));
  const users = await User.find({ _id: { $in: subjectIds } }).select('name email city tier');
  // Add the count of past consults per patient — helpful for triage UI
  const counts = await Booking.aggregate([
    { $match: { assignedDoctor: req.user.providerProfile } },
    { $group: { _id: '$subject', n: { $sum: 1 }, last: { $max: '$scheduledFor' } } },
  ]);
  const byUser = new Map(counts.map((c) => [c._id.toString(), c]));
  res.json({
    items: users.map((u) => ({
      id: u._id,
      name: u.name,
      email: u.email,
      city: u.city,
      tier: u.tier,
      consultCount: byUser.get(u._id.toString())?.n || 0,
      lastConsultAt: byUser.get(u._id.toString())?.last || null,
    })),
  });
});

/**
 * Per-patient view: returns the bookings the doctor has with this patient,
 * plus the reports the doctor is actually allowed to read (assigned-to-me
 * + actively-consented). Reports outside that set are intentionally not
 * returned — the doctor can request consent in the UI.
 */
export const patientView = asyncHandler(async (req, res) => {
  ensureDoctor(req);
  const subject = await User.findById(req.params.id).select('name email city tier');
  if (!subject) throw ApiError.notFound();

  // Doctor must have an assigned booking with this patient
  const hasRelationship = await Booking.exists({
    assignedDoctor: req.user.providerProfile,
    subject: subject._id,
  });
  if (!hasRelationship) throw ApiError.forbidden('No active relationship with this patient.');

  const bookings = await Booking.find({
    assignedDoctor: req.user.providerProfile,
    subject: subject._id,
  })
    .sort({ scheduledFor: -1 })
    .limit(40);

  // Reports the doctor can read for this patient:
  //  - reports where they are the assigned doctor
  //  - reports the patient has explicitly consented (scope: report or all)
  const consents = await ReportConsent.find({
    subject: subject._id,
    grantee: req.user._id,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  });
  const consentReportIds = consents.filter((c) => c.scope === 'report').map((c) => c.report);
  const hasAllScope = consents.some((c) => c.scope === 'all');

  const reportFilter = hasAllScope
    ? { subject: subject._id }
    : {
        subject: subject._id,
        $or: [{ assignedDoctor: req.user.providerProfile }, { _id: { $in: consentReportIds } }],
      };
  const reports = await Report.find(reportFilter).sort({ collectedAt: -1 }).limit(50);

  await audit({
    req,
    action: 'doctor.patient-view',
    resource: 'User',
    resourceId: subject._id,
    meta: { reportCount: reports.length, bookingCount: bookings.length },
  });

  res.json({
    patient: { id: subject._id, name: subject.name, email: subject.email, city: subject.city, tier: subject.tier },
    bookings: bookings.map(projectBooking),
    reports: reports.map((r) => ({
      id: r._id,
      metric: r.metric,
      metricKey: r.metricKey,
      latest: r.latest,
      unit: r.unit,
      status: r.status,
      direction: r.direction,
      reportType: r.reportType,
      collectedAt: r.collectedAt,
      notes: r.notes,
    })),
    consents: consents.map((c) => ({
      id: c._id,
      scope: c.scope,
      report: c.report,
      expiresAt: c.expiresAt,
      note: c.note,
    })),
  });
});

export const writeNoteSchema = z.object({
  notes: z.string().min(1).max(4000),
  status: z.enum(['scheduled', 'in-progress', 'completed', 'cancelled', 'no-show']).optional(),
});

export const writeBookingNotes = asyncHandler(async (req, res) => {
  ensureDoctor(req);
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw ApiError.notFound();
  if (booking.assignedDoctor?.toString() !== req.user.providerProfile.toString()) {
    throw ApiError.forbidden('You are not the assigned doctor on this booking.');
  }
  // Append, don't overwrite, so historical notes survive
  const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
  booking.notes = booking.notes
    ? `${booking.notes}\n\n[${stamp}] ${req.body.notes}`
    : `[${stamp}] ${req.body.notes}`;
  if (req.body.status) booking.status = req.body.status;
  await booking.save();
  await audit({
    req,
    action: 'doctor.write-notes',
    resource: 'Booking',
    resourceId: booking._id,
  });
  res.json(projectBooking(booking));
});

export const summary = asyncHandler(async (req, res) => {
  ensureDoctor(req);
  const { start, end } = dayBounds(new Date());
  const [today, completedToday, upcoming, patientsCount] = await Promise.all([
    Booking.countDocuments({ ...baseFilter(req), scheduledFor: { $gte: start, $lt: end } }),
    Booking.countDocuments({
      ...baseFilter(req),
      scheduledFor: { $gte: start, $lt: end },
      status: 'completed',
    }),
    Booking.countDocuments({
      ...baseFilter(req),
      scheduledFor: { $gte: new Date() },
      status: { $in: ['scheduled', 'in-progress'] },
    }),
    Booking.distinct('subject', baseFilter(req)).then((arr) => arr.length),
  ]);
  res.json({ today, completedToday, upcoming, patients: patientsCount });
});
