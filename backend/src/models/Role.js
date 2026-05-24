import mongoose from 'mongoose';

/**
 * Role — bundle of permissions assignable to a user.
 *
 * Like permissions, names MUST be `care-` prefixed. A user is granted exactly
 * one role at a time (kept simple for the MVP); permissions roll up via
 * populate. If multi-role is needed later, change User.roleId → roleIds[].
 */
const roleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, default: '' },
    permissions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Permission' }],
    /**
     * isSystem prevents accidental deletion via API. Owner/admin/member etc.
     * are system roles; bespoke roles created via the admin UI are not.
     */
    isSystem: { type: Boolean, default: false },
  },
  { timestamps: true }
);

roleSchema.pre('validate', function next(nextFn) {
  if (!this.name.startsWith('care-')) {
    return nextFn(new Error(`Role name must start with "care-" — got "${this.name}"`));
  }
  return nextFn();
});

export const Role = mongoose.model('Role', roleSchema);
