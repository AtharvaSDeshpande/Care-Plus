import { ApiError } from '../utils/ApiError.js';
import { verifyAccessToken } from '../utils/tokenService.js';
import { User, Role } from '../models/index.js';

/**
 * `requireAuth` populates `req.user` and `req.role` (with permissions
 * already populated). It does NOT make any permission decision — those
 * happen in `requirePermission` / `requireRole`.
 */
export const requireAuth = async (req, _res, next) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) throw ApiError.unauthorized();
    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch (_) {
      throw ApiError.unauthorized('Invalid or expired token');
    }
    const user = await User.findById(payload.sub);
    if (!user || !user.isActive) throw ApiError.unauthorized();
    const role = await Role.findById(user.role).populate('permissions');
    if (!role) throw ApiError.unauthorized();
    req.user = user;
    req.role = role;
    req.permissions = new Set(role.permissions.map((p) => p.code));
    return next();
  } catch (err) {
    return next(err);
  }
};
