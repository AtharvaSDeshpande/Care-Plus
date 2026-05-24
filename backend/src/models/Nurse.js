import mongoose from 'mongoose';

/**
 * Nurse provider profile.
 *
 * Nurses fulfil home visits (injections, wound care, vitals collection,
 * sample escort). They can update booking status but cannot write
 * diagnostic reports — only labs and doctors do that.
 */
const nurseSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    certification: { type: String, required: true }, // e.g. 'GNM', 'BSc Nursing'
    specialization: {
      type: String,
      enum: ['general', 'paediatric', 'elderly', 'critical', 'mother-baby'],
      default: 'general',
    },
    experienceYears: { type: Number, default: 0 },
    languages: [{ type: String }],
    serviceCity: { type: String, default: 'Bengaluru' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Nurse = mongoose.model('Nurse', nurseSchema);
