import { z } from 'zod';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { Report, ReportConsent, User, Doctor, Lab } from '../models/index.js';
import {
  assertCanReadReport,
  assertCanWriteReport,
  OPS_ROLES,
} from '../services/reportAccess.js';
import { audit } from '../services/auditService.js';

export const reportCreateSchema = z.object({
  subjectEmail: z.string().email(), // lab/doctor identifies subject by email
  metric: z.string().min(1).max(80),
  metricKey: z.string().min(1).max(40),
  unit: z.string().max(20).optional(),
  target: z.object({ low: z.number(), high: z.number() }).optional(),
  latest: z.number(),
  series: z.array(z.number()).optional(),
  status: z.enum(['optimal', 'watch', 'attention']).optional(),
  direction: z.enum(['up', 'down', 'flat']).optional(),
  reportType: z.string().max(80).optional(),
  notes: z.string().max(4000).optional(),
  assignedDoctorEmail: z.string().email().optional(),
  collectedAt: z.string().datetime().optional(),
});

export const reportUpdateSchema = z.object({
  latest: z.number().optional(),
  series: z.array(z.number()).optional(),
  status: z.enum(['optimal', 'watch', 'attention']).optional(),
  notes: z.string().max(4000).optional(),
});

export const consentGrantSchema = z.object({
  granteeEmail: z.string().email(),
  scope: z.enum(['report', 'all']).default('report'),
  reportId: z.string().optional(),
  expiresInDays: z.number().int().min(1).max(365).default(30),
  note: z.string().max(280).optional(),
});

const projectReport = (report) => ({
  id: report._id,
  subject: report.subject,
  metric: report.metric,
  metricKey: report.metricKey,
  unit: report.unit,
  target: report.target,
  latest: report.latest,
  series: report.series,
  status: report.status,
  direction: report.direction,
  reportType: report.reportType,
  notes: report.notes,
  assignedDoctor: report.assignedDoctor,
  lab: report.lab,
  collectedAt: report.collectedAt,
});

const ensureNotOpsRole = (req) => {
  if (OPS_ROLES.has(req.role.name)) {
    throw ApiError.forbidden('Operations roles cannot access patient documents.');
  }
};

export const listReports = asyncHandler(async (req, res) => {
  ensureNotOpsRole(req);
  const role = req.role.name;
  let filter;
  if (role === 'care-member') {
    filter = { subject: req.user._id };
  } else if (role === 'care-doctor') {
    filter = { assignedDoctor: req.user.providerProfile };
  } else if (role === 'care-lab') {
    filter = { lab: req.user.providerProfile };
  } else {
    // No structural scope — try consented reports only
    const consents = await ReportConsent.find({
      grantee: req.user._id,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });
    const reportIds = consents.filter((c) => c.scope === 'report').map((c) => c.report);
    const subjects = consents.filter((c) => c.scope === 'all').map((c) => c.subject);
    filter = { $or: [{ _id: { $in: reportIds } }, { subject: { $in: subjects } }] };
  }
  const items = await Report.find(filter).sort({ collectedAt: -1 }).limit(200);
  res.json({ items: items.map(projectReport) });
});

export const getReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) throw ApiError.notFound();
  const via = await assertCanReadReport(req, report);
  await audit({
    req,
    action: 'reports.read',
    resource: 'Report',
    resourceId: report._id,
    meta: { via },
  });
  res.json(projectReport(report));
});

export const createReport = asyncHandler(async (req, res) => {
  // Only lab or doctor accounts may create reports
  if (!['care-lab', 'care-doctor'].includes(req.role.name)) {
    throw ApiError.forbidden('Only labs or doctors can create reports.');
  }
  const subject = await User.findOne({ email: req.body.subjectEmail.toLowerCase() });
  if (!subject) throw ApiError.badRequest('Unknown subject email');

  const assignedDoctor =
    req.role.name === 'care-doctor'
      ? req.user.providerProfile
      : req.body.assignedDoctorEmail
        ? (await Doctor.findOne({}).populate('user'))?._id || null
        : null;

  const lab = req.role.name === 'care-lab' ? req.user.providerProfile : null;

  const report = await Report.create({
    subject: subject._id,
    assignedDoctor,
    lab,
    metric: req.body.metric,
    metricKey: req.body.metricKey,
    unit: req.body.unit,
    target: req.body.target,
    latest: req.body.latest,
    series: req.body.series || [],
    status: req.body.status || 'optimal',
    direction: req.body.direction || 'flat',
    reportType: req.body.reportType || 'Full Body Panel',
    notes: req.body.notes || '',
    collectedAt: req.body.collectedAt ? new Date(req.body.collectedAt) : new Date(),
  });
  await audit({ req, action: 'reports.create', resource: 'Report', resourceId: report._id });
  res.status(201).json(projectReport(report));
});

export const updateReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) throw ApiError.notFound();
  assertCanWriteReport(req, report);
  Object.assign(report, req.body);
  await report.save();
  await audit({ req, action: 'reports.update', resource: 'Report', resourceId: report._id, meta: req.body });
  res.json(projectReport(report));
});

export const grantConsent = asyncHandler(async (req, res) => {
  // Only the subject of the report may grant consent on it.
  const { granteeEmail, scope, reportId, expiresInDays, note } = req.body;
  const grantee = await User.findOne({ email: granteeEmail.toLowerCase() });
  if (!grantee) throw ApiError.badRequest('Unknown grantee email');
  if (OPS_ROLES.has((await grantee.populate('role')).role?.name)) {
    throw ApiError.badRequest('Cannot grant consent to operations accounts.');
  }
  const data = {
    subject: req.user._id,
    grantee: grantee._id,
    scope,
    note,
    expiresAt: new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000),
  };
  if (scope === 'report') {
    if (!reportId) throw ApiError.badRequest('reportId required when scope=report');
    const report = await Report.findById(reportId);
    if (!report || report.subject.toString() !== req.user._id.toString()) {
      throw ApiError.forbidden('You can only grant consent for your own reports.');
    }
    data.report = report._id;
  }
  const consent = await ReportConsent.create(data);
  await audit({
    req,
    action: 'reports.consent-grant',
    resource: 'ReportConsent',
    resourceId: consent._id,
    meta: { granteeEmail, scope, reportId },
  });
  res.status(201).json(consent);
});

export const revokeConsent = asyncHandler(async (req, res) => {
  const consent = await ReportConsent.findById(req.params.id);
  if (!consent) throw ApiError.notFound();
  if (consent.subject.toString() !== req.user._id.toString()) {
    throw ApiError.forbidden('You can only revoke consents you granted.');
  }
  consent.revokedAt = new Date();
  await consent.save();
  await audit({
    req,
    action: 'reports.consent-revoke',
    resource: 'ReportConsent',
    resourceId: consent._id,
  });
  res.json(consent);
});

export const listMyConsents = asyncHandler(async (req, res) => {
  const items = await ReportConsent.find({ subject: req.user._id })
    .sort({ createdAt: -1 })
    .populate('grantee', 'name email');
  res.json({ items });
});
