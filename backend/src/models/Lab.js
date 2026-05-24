import mongoose from 'mongoose';

const labSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    name: { type: String, required: true },
    accreditationNumber: { type: String, required: true, unique: true },
    city: { type: String, default: 'Bengaluru' },
    services: [{ type: String }], // 'phlebotomy', 'imaging', 'pcr'
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Lab = mongoose.model('Lab', labSchema);
