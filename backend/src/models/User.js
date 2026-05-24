import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    role: { type: mongoose.Schema.Types.ObjectId, ref: 'Role', required: true, index: true },
    /**
     * Linked provider profile: if the user has role `care-doctor` or `care-lab`,
     * this points at the corresponding Doctor/Lab document. Lets us scope
     * report access by clinician identity rather than just user id.
     */
    providerType: { type: String, enum: ['doctor', 'lab', 'nurse', null], default: null },
    /**
     * `refPath` resolves to one of Doctor / Lab / Nurse based on `providerType`.
     * Mongoose lowercases the model name from the value, so we keep the
     * enum values lowercase and map them to PascalCase model names below.
     */
    providerProfile: { type: mongoose.Schema.Types.ObjectId, refPath: 'providerModel' },
    providerModel: {
      type: String,
      enum: ['Doctor', 'Lab', 'Nurse', null],
      default: null,
    },
    /**
     * Subscription tier on the CarePlus plan (not the staff role).
     * `none` is for staff/admin/owner accounts that aren't subscribers.
     */
    tier: { type: String, enum: ['none', 'free', 'individual', 'family'], default: 'free' },
    city: { type: String, default: 'Bengaluru' },
    phone: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

userSchema.methods.setPassword = async function setPassword(plain) {
  this.passwordHash = await bcrypt.hash(plain, 12);
};

userSchema.methods.verifyPassword = function verifyPassword(plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

userSchema.methods.toSafeJSON = function toSafeJSON() {
  const obj = this.toObject({ versionKey: false });
  delete obj.passwordHash;
  return obj;
};

export const User = mongoose.model('User', userSchema);
