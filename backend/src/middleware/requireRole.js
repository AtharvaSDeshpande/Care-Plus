import { ApiError } from '../utils/ApiError.js';

/**
 * Gate on role name(s). Use sparingly — most decisions should be
 * permission-based. Role gates are useful for "owner-only" boundaries that
 * are intentionally orthogonal to permissions (e.g. promoting to owner).
 */
export const requireRole = (...roles) => (req, _res, next) => {
  if (!req.role) return next(ApiError.unauthorized());
  if (roles.includes(req.role.name)) return next();
  return next(ApiError.forbidden(`Restricted to: ${roles.join(', ')}`));
};
