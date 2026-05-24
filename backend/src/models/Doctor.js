import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    specialty: { type: String, required: true },
    licenseNumber: { type: String, required: true, unique: true },
    experienceYears: { type: Number, default: 0 },
    rating: { type: Number, default: 4.8 },
    languages: [{ type: String }],
    consultFee: { type: Number, default: 499 },
    hospital: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Doctor = mongoose.model('Doctor', doctorSchema);
