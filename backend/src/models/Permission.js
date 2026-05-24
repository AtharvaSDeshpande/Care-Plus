import mongoose from 'mongoose';

/**
 * Permission — a single capability gate.
 *
 * Naming convention: ALWAYS `care-{domain}-{action}` (e.g. `care-users-read`).
 * The pre-save hook enforces the prefix so a typo in seed data fails loudly.
 */
const permissionSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, default: '' },
    domain: { type: String, required: true }, // 'users', 'reports', 'quizzes' …
  },
  { timestamps: true }
);

permissionSchema.pre('validate', function next(nextFn) {
  if (!this.code.startsWith('care-')) {
    return nextFn(new Error(`Permission code must start with "care-" — got "${this.code}"`));
  }
  return nextFn();
});

export const Permission = mongoose.model('Permission', permissionSchema);
