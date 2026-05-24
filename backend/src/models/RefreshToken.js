import mongoose from 'mongoose';
import crypto from 'crypto';

/**
 * Refresh tokens are stored hashed so a DB leak can't impersonate users.
 * `tokenHash` is sha256(rawToken). Rotation on /refresh issues a new token
 * and revokes the previous one (revokedAt set).
 */
const refreshTokenSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tokenHash: { type: String, required: true, index: true },
    userAgent: { type: String, default: '' },
    ip: { type: String, default: '' },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date, default: null },
    replacedByHash: { type: String, default: null },
  },
  { timestamps: true }
);

refreshTokenSchema.statics.hash = (raw) =>
  crypto.createHash('sha256').update(raw).digest('hex');

export const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema);
