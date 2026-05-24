import { z } from 'zod';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { User, Role } from '../models/index.js';
import { audit } from '../services/auditService.js';

export const listUsersQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  role: z.string().optional(),
  q: z.string().optional(),
});

export const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  name: z.string().min(2).max(80),
  role: z.string().startsWith('care-'),
  city: z.string().max(80).optional(),
  phone: z.string().max(20).optional(),
});

export const updateUserSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  city: z.string().max(80).optional(),
  phone: z.string().max(20).optional(),
  isActive: z.boolean().optional(),
  tier: z.enum(['none', 'free', 'individual', 'family']).optional(),
});

export const setRoleSchema = z.object({
  role: z.string().startsWith('care-'),
});

export const listUsers = asyncHandler(async (req, res) => {
  const { page, pageSize, role, q } = req.query;
  const filter = {};
  if (role) {
    const r = await Role.findOne({ name: role });
    if (r) filter.role = r._id;
    else return res.json({ items: [], total: 0, page, pageSize });
  }
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { email: { $regex: q, $options: 'i' } },
    ];
  }
  const total = await User.countDocuments(filter);
  const users = await User.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .populate('role', 'name');
  res.json({
    items: users.map((u) => {
      const safe = u.toSafeJSON();
      return { ...safe, role: u.role?.name || null };
    }),
    total,
    page,
    pageSize,
  });
});

export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).populate('role', 'name');
  if (!user) throw ApiError.notFound();
  const safe = user.toSafeJSON();
  res.json({ ...safe, role: user.role?.name || null });
});

export const createUser = asyncHandler(async (req, res) => {
  const { email, password, name, role, city, phone } = req.body;
  const targetRole = await Role.findOne({ name: role });
  if (!targetRole) throw ApiError.badRequest('Unknown role');

  if (targetRole.name === 'care-owner' && req.role.name !== 'care-owner') {
    throw ApiError.forbidden('Only the owner can create another owner');
  }
  if (await User.findOne({ email: email.toLowerCase() })) {
    throw ApiError.conflict('Email already in use');
  }
  const user = new User({
    email,
    name,
    role: targetRole._id,
    tier: targetRole.name === 'care-member' ? 'free' : 'none',
    city: city || 'Bengaluru',
    phone: phone || '',
  });
  await user.setPassword(password);
  await user.save();
  await audit({ req, action: 'users.create', resource: 'User', resourceId: user._id, meta: { role: targetRole.name } });
  res.status(201).json({ ...user.toSafeJSON(), role: targetRole.name });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound();
  Object.assign(user, req.body);
  await user.save();
  await audit({ req, action: 'users.update', resource: 'User', resourceId: user._id, meta: req.body });
  res.json(user.toSafeJSON());
});

export const setUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  const target = await User.findById(req.params.id);
  if (!target) throw ApiError.notFound();
  const newRole = await Role.findOne({ name: role });
  if (!newRole) throw ApiError.badRequest('Unknown role');

  // Owner-only paths: setting/removing care-owner role
  if ((newRole.name === 'care-owner' || target.role.toString() === (await Role.findOne({ name: 'care-owner' })).id) && req.role.name !== 'care-owner') {
    throw ApiError.forbidden('Only the owner can promote/demote owners');
  }
  // Stop the last owner from being demoted
  if (target.role.toString() !== newRole._id.toString()) {
    const ownerRole = await Role.findOne({ name: 'care-owner' });
    if (target.role.toString() === ownerRole._id.toString() && newRole.name !== 'care-owner') {
      const ownerCount = await User.countDocuments({ role: ownerRole._id, isActive: true });
      if (ownerCount <= 1) throw ApiError.badRequest('At least one owner must exist.');
    }
  }
  target.role = newRole._id;
  await target.save();
  await audit({
    req,
    action: 'users.set-role',
    resource: 'User',
    resourceId: target._id,
    meta: { newRole: newRole.name },
  });
  res.json({ ...target.toSafeJSON(), role: newRole.name });
});

export const deactivateUser = asyncHandler(async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) throw ApiError.notFound();
  if (target._id.equals(req.user._id)) throw ApiError.badRequest('You cannot deactivate yourself');
  target.isActive = false;
  await target.save();
  await audit({ req, action: 'users.deactivate', resource: 'User', resourceId: target._id });
  res.json(target.toSafeJSON());
});
