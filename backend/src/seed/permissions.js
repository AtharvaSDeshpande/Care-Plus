/**
 * Permission catalogue.
 *
 * Format: { code, description, domain }. Codes MUST start with `care-`.
 * When adding new domains, follow `care-{domain}-{action}` and prefer fine-
 * grained actions (read-own vs read-all) so least-privilege is easy to
 * compose.
 */
export const PERMISSIONS = [
  // Users
  { code: 'care-users-read', domain: 'users', description: 'List and view users' },
  { code: 'care-users-write', domain: 'users', description: 'Create or update users' },
  { code: 'care-users-delete', domain: 'users', description: 'Deactivate users' },
  { code: 'care-users-set-role', domain: 'users', description: "Change a user's role" },

  // Roles & permissions
  { code: 'care-roles-read', domain: 'roles', description: 'List roles' },
  { code: 'care-roles-write', domain: 'roles', description: 'Create or update roles' },

  // Audit
  { code: 'care-audit-read', domain: 'audit', description: 'Read the audit log' },

  // Reports
  { code: 'care-reports-read-own', domain: 'reports', description: 'Read your own reports' },
  { code: 'care-reports-read-assigned', domain: 'reports', description: 'Read reports for which you are the assigned doctor / producing lab' },
  { code: 'care-reports-read-consented', domain: 'reports', description: 'Read reports you have been explicitly granted consent for' },
  { code: 'care-reports-write', domain: 'reports', description: 'Write or update reports you produce' },
  { code: 'care-reports-grant-consent', domain: 'reports', description: 'Grant or revoke report consent' },

  // Bookings
  { code: 'care-bookings-read-own', domain: 'bookings', description: 'Read your own bookings (member or provider)' },
  { code: 'care-bookings-read-all', domain: 'bookings', description: 'Read every booking — reception/admin op only, never includes clinical notes' },
  { code: 'care-bookings-write', domain: 'bookings', description: 'Create bookings (members)' },
  { code: 'care-bookings-create-onbehalf', domain: 'bookings', description: 'Create a booking on behalf of a member (reception)' },
  { code: 'care-bookings-manage', domain: 'bookings', description: 'Cancel or reschedule bookings' },
  { code: 'care-bookings-fulfil', domain: 'bookings', description: 'Mark bookings completed (provider)' },
  { code: 'care-bookings-checkin', domain: 'bookings', description: 'Check a patient into an appointment (reception)' },

  // Quizzes (moderator domain)
  { code: 'care-quizzes-read', domain: 'quizzes', description: 'Read quizzes' },
  { code: 'care-quizzes-moderate', domain: 'quizzes', description: 'Create, update, delete quizzes' },

  // Journal posts
  { code: 'care-journal-read', domain: 'journal', description: 'Read journal posts' },
  { code: 'care-journal-moderate', domain: 'journal', description: 'Create, update, delete journal posts' },

  // Provider directories
  { code: 'care-doctors-read', domain: 'doctors', description: 'Read the doctor directory' },
  { code: 'care-doctors-manage', domain: 'doctors', description: 'Create or update doctor profiles (admin)' },
  { code: 'care-labs-read', domain: 'labs', description: 'Read the lab directory' },
  { code: 'care-labs-manage', domain: 'labs', description: 'Create or update lab profiles (admin)' },
  { code: 'care-nurses-read', domain: 'nurses', description: 'Read the nurse directory' },
  { code: 'care-nurses-manage', domain: 'nurses', description: 'Create or update nurse profiles (admin)' },

  // Doctor workflows
  { code: 'care-patients-read-mine', domain: 'patients', description: 'Doctor-only: list of patients you have assigned bookings with' },
  { code: 'care-notes-write', domain: 'notes', description: 'Write clinical notes on a booking you handled' },

  // Member dashboards
  { code: 'care-dashboard-read-own', domain: 'dashboard', description: 'Read your own dashboard data (vitals, insights, streaks)' },
  { code: 'care-subscription-manage-own', domain: 'subscription', description: 'Change your own subscription tier' },
];
