import { AuditLog } from '../models/index.js';

/**
 * Append an audit-log entry.
 *
 * Callers must pass the live Express `req` so we can capture `ip` and the
 * user-agent — DO NOT spread `req` into a plain object, that strips the
 * prototype methods Express needs.
 *
 * For routes that run *before* `requireAuth` populates `req.user`
 * (auth/signup, auth/login), pass `actor` and `actorRole` explicitly so we
 * still record who performed the action.
 */
export const audit = ({
  req,
  actor,
  actorRole,
  action,
  resource,
  resourceId,
  outcome = 'allow',
  reason,
  meta,
}) => {
  const resolvedActor = actor !== undefined ? actor : req?.user?._id || null;
  const resolvedRole = actorRole !== undefined ? actorRole : req?.role?.name || null;
  const userAgent =
    typeof req?.get === 'function' ? req.get('user-agent') || '' : '';
  return AuditLog.create({
    actor: resolvedActor,
    actorRole: resolvedRole,
    action,
    resource: resource || '',
    resourceId: resourceId ? String(resourceId) : '',
    outcome,
    reason: reason || '',
    ip: req?.ip || '',
    userAgent,
    meta: meta || {},
  });
};
