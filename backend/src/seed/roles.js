/**
 * Role catalogue.
 *
 * Deliberate gaps:
 *   - care-owner / care-admin DO NOT hold any `care-reports-*` or
 *     `care-bookings-read-*` permission. Patient documents are off-limits
 *     to operations roles; reception is the only ops role that may read
 *     booking metadata (and even then never clinical notes — the endpoint
 *     strips them).
 *   - care-moderator only has quizzes + journal moderation.
 *   - care-doctor / care-lab / care-nurse cannot escalate or manage other
 *     users.
 *   - care-receptionist coordinates appointments but cannot read reports.
 */
export const ROLES = [
  {
    name: 'care-owner',
    description: 'Super-administrator. Cannot read patient documents or clinical notes.',
    permissions: [
      'care-users-read',
      'care-users-write',
      'care-users-delete',
      'care-users-set-role',
      'care-roles-read',
      'care-roles-write',
      'care-audit-read',
      'care-doctors-read',
      'care-doctors-manage',
      'care-labs-read',
      'care-labs-manage',
      'care-nurses-read',
      'care-nurses-manage',
      'care-quizzes-read',
      'care-journal-read',
    ],
    isSystem: true,
  },
  {
    name: 'care-admin',
    description: 'Operations administrator. Provisions providers, manages users.',
    permissions: [
      'care-users-read',
      'care-users-write',
      'care-users-set-role',
      'care-roles-read',
      'care-audit-read',
      'care-doctors-read',
      'care-doctors-manage',
      'care-labs-read',
      'care-labs-manage',
      'care-nurses-read',
      'care-nurses-manage',
      'care-quizzes-read',
      'care-journal-read',
    ],
    isSystem: true,
  },
  {
    name: 'care-moderator',
    description: 'Editorial moderator for quizzes and Care Journal posts.',
    permissions: [
      'care-quizzes-read',
      'care-quizzes-moderate',
      'care-journal-read',
      'care-journal-moderate',
    ],
    isSystem: true,
  },
  {
    name: 'care-doctor',
    description: 'Verified doctor. Reads/writes reports for assigned patients or consented members.',
    permissions: [
      'care-reports-read-assigned',
      'care-reports-read-consented',
      'care-reports-write',
      'care-bookings-read-own',
      'care-bookings-fulfil',
      'care-bookings-checkin',
      'care-notes-write',
      'care-patients-read-mine',
      'care-quizzes-read',
      'care-journal-read',
      'care-doctors-read',
    ],
    isSystem: true,
  },
  {
    name: 'care-lab',
    description: 'Verified diagnostic lab. Writes and reads reports it produced.',
    permissions: [
      'care-reports-read-assigned',
      'care-reports-read-consented',
      'care-reports-write',
      'care-bookings-read-own',
      'care-bookings-fulfil',
      'care-labs-read',
    ],
    isSystem: true,
  },
  {
    name: 'care-nurse',
    description: 'Home-visit nurse. Fulfils bookings (vitals, injections). Cannot read reports.',
    permissions: [
      'care-bookings-read-own',
      'care-bookings-fulfil',
      'care-bookings-checkin',
      'care-doctors-read',
    ],
    isSystem: true,
  },
  {
    name: 'care-receptionist',
    description: 'Front-desk coordinator. Books, reschedules, checks-in. Never reads reports or clinical notes.',
    permissions: [
      'care-bookings-read-all',
      'care-bookings-create-onbehalf',
      'care-bookings-manage',
      'care-bookings-checkin',
      'care-users-read',
      'care-doctors-read',
      'care-labs-read',
      'care-nurses-read',
    ],
    isSystem: true,
  },
  {
    name: 'care-member',
    description: 'Standard CarePlus member. Reads own data and grants consent.',
    permissions: [
      'care-reports-read-own',
      'care-reports-grant-consent',
      'care-bookings-read-own',
      'care-bookings-write',
      'care-bookings-manage',
      'care-quizzes-read',
      'care-journal-read',
      'care-doctors-read',
      'care-labs-read',
      'care-dashboard-read-own',
      'care-subscription-manage-own',
    ],
    isSystem: true,
  },
];
