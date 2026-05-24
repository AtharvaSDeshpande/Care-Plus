import mongoose from 'mongoose';

/**
 * Append-only audit trail.
 *
 * Used for: every report read/write, every consent grant/revoke, every role
 * change, every admin action on a user. We log even DENIED attempts so we
 * can detect probing.
 */
const auditSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    actorRole: { type: String, default: null },
    action: { type: String, required: true, index: true }, // 'reports.read', 'users.role-change'
    resource: { type: String, default: '' }, // 'Report', 'User'
    resourceId: { type: String, default: '' },
    outcome: { type: String, enum: ['allow', 'deny'], default: 'allow', index: true },
    reason: { type: String, default: '' },
    ip: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: { createdAt: 'at', updatedAt: false } }
);

export const AuditLog = mongoose.model('AuditLog', auditSchema);
