import mongoose from 'mongoose';

/**
 * Patient-issued consent to view their report.
 *
 * grantedBy must equal the report.subject. grantee is identified by user id
 * (could be a doctor or lab user — the consent is on the user, not the
 * provider profile, so revoking a doctor's user account auto-revokes any
 * pending consent).
 *
 * scope === 'all' grants access to every report owned by the subject; scope
 * === 'report' grants only the listed report id.
 */
const consentSchema = new mongoose.Schema(
  {
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    grantee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    scope: { type: String, enum: ['report', 'all'], default: 'report' },
    report: { type: mongoose.Schema.Types.ObjectId, ref: 'Report', default: null },
    note: { type: String, default: '' },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

consentSchema.index({ subject: 1, grantee: 1, scope: 1 });

consentSchema.methods.isActive = function isActive() {
  if (this.revokedAt) return false;
  return this.expiresAt > new Date();
};

export const ReportConsent = mongoose.model('ReportConsent', consentSchema);
