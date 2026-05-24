import { z } from 'zod';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { User, Role, Doctor, Lab, Nurse, AuditLog } from '../models/index.js';
import { audit } from '../services/auditService.js';

/**
 * Provider provisioning.
 *
 * Each endpoint creates a User (with the correct `care-*` role) and the
 * matching provider profile (Doctor / Lab / Nurse) in lockstep. We persist
 * the User first because the provider doc holds a back-reference, then
 * point `providerProfile` + `providerModel` at the new profile so reports
 * and booking access checks resolve correctly.
 *
 * Owner/admin perms are checked at the route layer (`care-doctors-manage`
 * etc.); we don't re-check here.
 */

export const doctorCreateSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  phone: z.string().max(20).optional(),
  specialty: z.string().min(2).max(80),
  licenseNumber: z.string().min(3).max(60),
  experienceYears: z.number().int().min(0).max(70).default(1),
  consultFee: z.number().int().min(0).max(50000).default(499),
  hospital: z.string().max(120).default(''),
  languages: z.array(z.string().max(40)).max(8).default([]),
});

export const nurseCreateSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  phone: z.string().max(20).optional(),
  certification: z.string().min(2).max(60),
  specialization: z.enum(['general', 'paediatric', 'elderly', 'critical', 'mother-baby']).default('general'),
  experienceYears: z.number().int().min(0).max(60).default(1),
  languages: z.array(z.string().max(40)).max(8).default([]),
  serviceCity: z.string().max(60).default('Bengaluru'),
});

export const labCreateSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  phone: z.string().max(20).optional(),
  accreditationNumber: z.string().min(3).max(60),
  city: z.string().max(60).default('Bengaluru'),
  services: z.array(z.string().max(40)).max(20).default([]),
});

const assertEmailFree = async (email) => {
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw ApiError.conflict('Email already in use');
};

const createProviderUser = async (input, roleName, providerType, providerModel) => {
  const role = await Role.findOne({ name: roleName });
  if (!role) throw new Error(`Seed missing ${roleName}`);
  const user = new User({
    email: input.email,
    name: input.name,
    role: role._id,
    tier: 'none',
    phone: input.phone || '',
    providerType,
    providerModel,
  });
  await user.setPassword(input.password);
  await user.save();
  return user;
};

export const createDoctor = asyncHandler(async (req, res) => {
  await assertEmailFree(req.body.email);
  const user = await createProviderUser(req.body, 'care-doctor', 'doctor', 'Doctor');
  const doctor = await Doctor.create({
    user: user._id,
    specialty: req.body.specialty,
    licenseNumber: req.body.licenseNumber,
    experienceYears: req.body.experienceYears,
    consultFee: req.body.consultFee,
    hospital: req.body.hospital,
    languages: req.body.languages,
  });
  user.providerProfile = doctor._id;
  await user.save();
  await audit({ req, action: 'admin.create-doctor', resource: 'Doctor', resourceId: doctor._id });
  res.status(201).json({ user: user.toSafeJSON(), doctor });
});

export const createNurse = asyncHandler(async (req, res) => {
  await assertEmailFree(req.body.email);
  const user = await createProviderUser(req.body, 'care-nurse', 'nurse', 'Nurse');
  const nurse = await Nurse.create({
    user: user._id,
    certification: req.body.certification,
    specialization: req.body.specialization,
    experienceYears: req.body.experienceYears,
    languages: req.body.languages,
    serviceCity: req.body.serviceCity,
  });
  user.providerProfile = nurse._id;
  await user.save();
  await audit({ req, action: 'admin.create-nurse', resource: 'Nurse', resourceId: nurse._id });
  res.status(201).json({ user: user.toSafeJSON(), nurse });
});

export const createLab = asyncHandler(async (req, res) => {
  await assertEmailFree(req.body.email);
  const user = await createProviderUser(req.body, 'care-lab', 'lab', 'Lab');
  const lab = await Lab.create({
    user: user._id,
    name: req.body.name,
    accreditationNumber: req.body.accreditationNumber,
    city: req.body.city,
    services: req.body.services,
  });
  user.providerProfile = lab._id;
  await user.save();
  await audit({ req, action: 'admin.create-lab', resource: 'Lab', resourceId: lab._id });
  res.status(201).json({ user: user.toSafeJSON(), lab });
});

export const listNurses = asyncHandler(async (_req, res) => {
  const items = await Nurse.find({ isActive: true }).populate('user', 'name email phone city');
  res.json({
    items: items.map((n) => ({
      id: n._id,
      name: n.user?.name,
      email: n.user?.email,
      certification: n.certification,
      specialization: n.specialization,
      experienceYears: n.experienceYears,
      languages: n.languages,
      serviceCity: n.serviceCity,
    })),
  });
});

export const listAuditLogs = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const pageSize = Math.min(Number(req.query.pageSize) || 50, 200);
  const filter = {};
  if (req.query.actor) filter.actor = req.query.actor;
  if (req.query.action) filter.action = req.query.action;
  if (req.query.outcome) filter.outcome = req.query.outcome;
  const [items, total] = await Promise.all([
    AuditLog.find(filter)
      .sort({ at: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .populate('actor', 'name email'),
    AuditLog.countDocuments(filter),
  ]);
  res.json({ items, total, page, pageSize });
});

export const adminStats = asyncHandler(async (_req, res) => {
  const [users, doctors, labs, nurses, bookings] = await Promise.all([
    User.countDocuments({ isActive: true }),
    Doctor.countDocuments({ isActive: true }),
    Lab.countDocuments({ isActive: true }),
    Nurse.countDocuments({ isActive: true }),
    (await import('../models/index.js')).Booking.countDocuments(),
  ]);
  res.json({ users, doctors, labs, nurses, bookings });
});
