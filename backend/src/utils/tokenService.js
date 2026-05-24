import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../config/env.js';
import { RefreshToken } from '../models/index.js';

export const signAccessToken = (user, role) =>
  jwt.sign(
    {
      sub: user._id.toString(),
      role: role.name,
      roleId: role._id.toString(),
      tier: user.tier,
    },
    env.jwt.accessSecret,
    { expiresIn: env.jwt.accessTtl }
  );

export const verifyAccessToken = (token) =>
  jwt.verify(token, env.jwt.accessSecret);

export const issueRefreshToken = async (user, { ip, userAgent }) => {
  const raw = crypto.randomBytes(48).toString('hex');
  const tokenHash = RefreshToken.hash(raw);
  const expiresAt = new Date(Date.now() + env.jwt.refreshTtlDays * 24 * 60 * 60 * 1000);
  await RefreshToken.create({ user: user._id, tokenHash, ip, userAgent, expiresAt });
  return { raw, expiresAt };
};

/**
 * Rotate a refresh token: validate the incoming raw token, revoke it, issue
 * a fresh pair. If the incoming token has already been revoked we treat it
 * as theft and revoke every refresh token for the user — defence in depth.
 */
export const rotateRefreshToken = async (raw, { ip, userAgent }) => {
  const tokenHash = RefreshToken.hash(raw);
  const existing = await RefreshToken.findOne({ tokenHash }).populate('user');
  if (!existing) return { error: 'invalid' };
  if (existing.revokedAt) {
    // Reused or stolen — invalidate the entire refresh chain for this user
    await RefreshToken.updateMany(
      { user: existing.user._id, revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );
    return { error: 'reused' };
  }
  if (existing.expiresAt < new Date()) return { error: 'expired' };

  const next = await issueRefreshToken(existing.user, { ip, userAgent });
  existing.revokedAt = new Date();
  existing.replacedByHash = RefreshToken.hash(next.raw);
  await existing.save();
  return { user: existing.user, refresh: next };
};

export const revokeRefreshToken = async (raw) => {
  if (!raw) return;
  const tokenHash = RefreshToken.hash(raw);
  await RefreshToken.updateOne({ tokenHash, revokedAt: null }, { $set: { revokedAt: new Date() } });
};
