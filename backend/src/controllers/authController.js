import { z } from 'zod';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { User, Role } from '../models/index.js';
import {
  signAccessToken,
  issueRefreshToken,
  rotateRefreshToken,
  revokeRefreshToken,
} from '../utils/tokenService.js';
import { audit } from '../services/auditService.js';

export const signupSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  city: z.string().max(80).optional(),
  phone: z.string().max(20).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(128),
});

const responseFor = (user, role, accessToken, refresh) => ({
  user: {
    id: user._id,
    email: user.email,
    name: user.name,
    role: role.name,
    permissions: role.permissions.map((p) => p.code),
    tier: user.tier,
    city: user.city,
    phone: user.phone,
    providerType: user.providerType,
  },
  accessToken,
  refreshToken: refresh.raw,
  refreshTokenExpiresAt: refresh.expiresAt,
});

export const signup = asyncHandler(async (req, res) => {
  const { name, email, password, city, phone } = req.body;
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw ApiError.conflict('An account with that email already exists.');

  const memberRole = await Role.findOne({ name: 'care-member' }).populate('permissions');
  if (!memberRole) throw new Error('care-member role missing — run the seed');

  const user = new User({
    name,
    email,
    role: memberRole._id,
    tier: 'free',
    city: city || 'Bengaluru',
    phone: phone || '',
  });
  await user.setPassword(password);
  await user.save();

  const accessToken = signAccessToken(user, memberRole);
  const refresh = await issueRefreshToken(user, {
    ip: req.ip,
    userAgent: req.get('user-agent') || '',
  });

  await audit({
    req,
    actor: user._id,
    actorRole: memberRole.name,
    action: 'auth.signup',
    resource: 'User',
    resourceId: user._id,
  });
  res.status(201).json(responseFor(user, memberRole, accessToken, refresh));
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user || !user.isActive) throw ApiError.unauthorized('Invalid credentials');
  const ok = await user.verifyPassword(password);
  if (!ok) {
    await audit({
      req,
      actor: user._id,
      actorRole: null,
      action: 'auth.login',
      resource: 'User',
      resourceId: user._id,
      outcome: 'deny',
      reason: 'bad-password',
    });
    throw ApiError.unauthorized('Invalid credentials');
  }
  const role = await Role.findById(user.role).populate('permissions');

  user.lastLoginAt = new Date();
  await user.save();

  const accessToken = signAccessToken(user, role);
  const refresh = await issueRefreshToken(user, {
    ip: req.ip,
    userAgent: req.get('user-agent') || '',
  });

  await audit({
    req,
    actor: user._id,
    actorRole: role.name,
    action: 'auth.login',
    resource: 'User',
    resourceId: user._id,
  });
  res.json(responseFor(user, role, accessToken, refresh));
});

export const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw ApiError.unauthorized();
  const result = await rotateRefreshToken(refreshToken, {
    ip: req.ip,
    userAgent: req.get('user-agent') || '',
  });
  if (result.error) throw ApiError.unauthorized('Invalid refresh token');
  const role = await Role.findById(result.user.role).populate('permissions');
  const accessToken = signAccessToken(result.user, role);
  res.json(responseFor(result.user, role, accessToken, result.refresh));
});

export const logout = asyncHandler(async (req, res) => {
  await revokeRefreshToken(req.body?.refreshToken);
  res.status(204).end();
});

export const me = asyncHandler(async (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      email: req.user.email,
      name: req.user.name,
      role: req.role.name,
      permissions: Array.from(req.permissions),
      tier: req.user.tier,
      city: req.user.city,
      phone: req.user.phone,
      providerType: req.user.providerType,
    },
  });
});
