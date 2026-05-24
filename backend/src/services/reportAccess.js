import { ApiError } from '../utils/ApiError.js';
import { ReportConsent } from '../models/index.js';

/** Roles that are STRUCTURALLY barred from reading patient documents */
export const OPS_ROLES = new Set(['care-owner', 'care-admin']);

/**
 * Returns true if the caller is allowed to read the given report. The
 * decision tree:
 *   1. Owner/admin → DENY (structural — ops cannot read PHI)
 *   2. Caller is the report subject → ALLOW
 *   3. Caller is a doctor and is the report's assigned doctor → ALLOW
 *   4. Caller is a lab and is the report's producing lab → ALLOW
 *   5. There is an active ReportConsent for the caller → ALLOW
 *   6. Otherwise → DENY
 *
 * Step 1 cannot be overridden by any permission — even if a future admin
 * accumulates `care-reports-read-all`, this check still trips.
 */
export const assertCanReadReport = async (req, report) => {
  const role = req.role?.name;
  if (OPS_ROLES.has(role)) {
    throw ApiError.forbidden('Operations roles cannot view patient documents.');
  }
  const userId = req.user._id.toString();

  // Subject
  if (report.subject.toString() === userId) return 'subject';

  // Doctor — caller is the assigned doctor (by linked Doctor profile)
  if (
    role === 'care-doctor' &&
    req.user.providerProfile &&
    report.assignedDoctor &&
    report.assignedDoctor.toString() === req.user.providerProfile.toString()
  ) {
    return 'assigned-doctor';
  }

  // Lab — caller is the producing lab
  if (
    role === 'care-lab' &&
    req.user.providerProfile &&
    report.lab &&
    report.lab.toString() === req.user.providerProfile.toString()
  ) {
    return 'producing-lab';
  }

  // Explicit consent
  const consent = await ReportConsent.findOne({
    subject: report.subject,
    grantee: req.user._id,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
    $or: [{ scope: 'all' }, { scope: 'report', report: report._id }],
  });
  if (consent) return 'consent';

  throw ApiError.forbidden('You do not have access to this report.');
};

/**
 * Write access mirrors read access but is stricter:
 *   - Only the producing lab (creating the report initially) OR the
 *     assigned doctor (adding clinical notes) may write.
 *   - Subject can update only metadata (collectedAt etc.) — exposed via a
 *     separate endpoint if needed.
 *   - Owner/admin DENY.
 */
export const assertCanWriteReport = (req, report) => {
  const role = req.role?.name;
  if (OPS_ROLES.has(role)) {
    throw ApiError.forbidden('Operations roles cannot modify patient documents.');
  }
  if (
    role === 'care-doctor' &&
    req.user.providerProfile &&
    report.assignedDoctor?.toString() === req.user.providerProfile.toString()
  ) {
    return 'assigned-doctor';
  }
  if (
    role === 'care-lab' &&
    req.user.providerProfile &&
    report.lab?.toString() === req.user.providerProfile.toString()
  ) {
    return 'producing-lab';
  }
  throw ApiError.forbidden('Only the assigned doctor or producing lab can edit this report.');
};
