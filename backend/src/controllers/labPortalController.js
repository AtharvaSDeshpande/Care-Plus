import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { Booking, Report } from '../models/index.js';

const ensureLab = (req) => {
  if (req.role.name !== 'care-lab' || !req.user.providerProfile) {
    throw ApiError.forbidden('Lab portal is for verified lab accounts only.');
  }
};

const projectBooking = (b) => ({
  id: b._id,
  visitType: b.visitType,
  service: b.service,
  status: b.status,
  scheduledFor: b.scheduledFor,
  timeSlot: b.timeSlot,
  confirmationId: b.confirmationId,
  subject: b.subject
    ? { id: b.subject._id, name: b.subject.name, city: b.subject.city }
    : null,
});

const projectReport = (r) => ({
  id: r._id,
  metric: r.metric,
  metricKey: r.metricKey,
  latest: r.latest,
  unit: r.unit,
  status: r.status,
  reportType: r.reportType,
  collectedAt: r.collectedAt,
  subject: r.subject,
});

export const pendingSamples = asyncHandler(async (req, res) => {
  ensureLab(req);
  const items = await Booking.find({
    lab: req.user.providerProfile,
    status: { $in: ['scheduled', 'in-progress'] },
  })
    .sort({ scheduledFor: 1 })
    .populate('subject', 'name city');
  res.json({ items: items.map(projectBooking) });
});

export const completedReports = asyncHandler(async (req, res) => {
  ensureLab(req);
  const reports = await Report.find({ lab: req.user.providerProfile })
    .sort({ collectedAt: -1 })
    .limit(100);
  res.json({ items: reports.map(projectReport) });
});

export const labSummary = asyncHandler(async (req, res) => {
  ensureLab(req);
  const [pending, completed, todayCount] = await Promise.all([
    Booking.countDocuments({
      lab: req.user.providerProfile,
      status: { $in: ['scheduled', 'in-progress'] },
    }),
    Report.countDocuments({ lab: req.user.providerProfile }),
    (() => {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      return Booking.countDocuments({
        lab: req.user.providerProfile,
        scheduledFor: { $gte: start, $lt: end },
      });
    })(),
  ]);
  res.json({ pending, completed, today: todayCount });
});
