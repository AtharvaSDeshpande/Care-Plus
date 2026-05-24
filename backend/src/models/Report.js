import mongoose from 'mongoose';

/**
 * Diagnostic report.
 *
 * Visibility is enforced by `reportService.assertCanRead()` — NOT by the
 * model. The model just records ownership/assignment so the service can
 * answer "is this caller one of: subject, assigned doctor, producing lab, or
 * a consent grantee?"
 *
 * Critically: `care-owner` and `care-admin` are explicitly denied even if
 * they hold every permission. Patient documents are not accessible to ops.
 */
const reportSchema = new mongoose.Schema(
  {
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    assignedDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', default: null, index: true },
    lab: { type: mongoose.Schema.Types.ObjectId, ref: 'Lab', default: null, index: true },

    metric: { type: String, required: true }, // 'Fasting Glucose'
    metricKey: { type: String, required: true }, // 'glucose'
    unit: { type: String, default: '' },
    target: { low: Number, high: Number },
    latest: { type: Number, required: true },
    series: [Number],
    status: { type: String, enum: ['optimal', 'watch', 'attention'], default: 'optimal' },
    direction: { type: String, enum: ['up', 'down', 'flat'], default: 'flat' },
    reportType: { type: String, default: 'Full Body Panel' },
    notes: { type: String, default: '' }, // sensitive clinician notes

    collectedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

reportSchema.index({ subject: 1, collectedAt: -1 });

export const Report = mongoose.model('Report', reportSchema);
