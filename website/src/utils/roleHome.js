/**
 * Single source of truth for "which home page does this role land on?".
 *
 * Used by:
 *   - Root (`<Root />` in App.jsx) when an authed user hits `/`
 *   - Login page after a successful login
 *   - ProtectedRoute fallback when permission check fails
 */
export const ROLE_HOME = {
  'care-owner': '/admin/users',
  'care-admin': '/admin/users',
  'care-moderator': '/journal',
  'care-doctor': '/doctor',
  'care-lab': '/lab',
  'care-nurse': '/lab', // nurses share the lab-style "assignments" view for now
  'care-receptionist': '/reception',
  'care-member': '/health',
};

export const homeForRole = (role) => ROLE_HOME[role] || '/health';
