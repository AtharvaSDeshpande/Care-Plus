import { ApiError } from '../utils/ApiError.js';
import { AuditLog } from '../models/index.js';

/**
 * Gate on a permission code. Always runs AFTER `requireAuth`.
 *
 * The audit log records denied attempts too — Apollo would, both for
 * security forensics and to spot UI bugs that ask members for things they
 * can't do.
 */
export const requirePermission = (...codes) => async (req, _res, next) => {
  if (!req.permissions) return next(ApiError.unauthorized());
  const ok = codes.every((c) => req.permissions.has(c));
  if (!ok) {
    await AuditLog.create({
      actor: req.user?._id,
      actorRole: req.role?.name,
      action: 'permission.deny',
      reason: `Missing ${codes.filter((c) => !req.permissions.has(c)).join(', ')}`,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      outcome: 'deny',
      meta: { required: codes, has: Array.from(req.permissions) },
    });
    return next(ApiError.forbidden('You do not have permission to do that.'));
  }
  return next();
};

/** Convenience: accept ANY of the given permissions */
export const requireAnyPermission = (...codes) => (req, _res, next) => {
  if (!req.permissions) return next(ApiError.unauthorized());
  if (codes.some((c) => req.permissions.has(c))) return next();
  return next(ApiError.forbidden('You do not have permission to do that.'));
};
