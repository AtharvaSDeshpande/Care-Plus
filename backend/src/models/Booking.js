import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    visitType: { type: String, enum: ['home', 'online', 'clinic'], required: true },
    service: { type: String, required: true },
    serviceKind: { type: String, enum: ['service', 'doctor', 'package'], default: 'service' },
    fee: { type: Number, default: 0 },

    assignedDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', default: null },
    lab: { type: mongoose.Schema.Types.ObjectId, ref: 'Lab', default: null },
    clinicName: { type: String, default: '' },

    scheduledFor: { type: Date, required: true, index: true },
    timeSlot: { type: String, required: true }, // '20:00'
    status: {
      type: String,
      enum: ['scheduled', 'in-progress', 'completed', 'cancelled', 'no-show'],
      default: 'scheduled',
      index: true,
    },
    notes: { type: String, default: '' }, // confidential
    confirmationId: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

export const Booking = mongoose.model('Booking', bookingSchema);
