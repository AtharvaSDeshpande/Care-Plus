/**
 * CarePlus API client surface.
 *
 * Each domain lives in its own file and now calls the real backend at
 * `${VITE_API_URL}/api/*`. The exported function names are unchanged from
 * the old mock layer so consumer pages don't need rewrites.
 *
 * Auth + user-management helpers live in `auth.js` and `users.js`.
 */
export * from './profile.js';
export * from './vitals.js';
export * from './vault.js';
export * from './clinics.js';
export * from './bookings.js';
export * from './doctors.js';
export * from './spark.js';
export * from './journal.js';
export * from './forge.js';
export * from './plate.js';
export * from './family.js';
export * from './insights.js';
export * from './emergency.js';
export * from './settings.js';
export * from './auth.js';
export * from './users.js';
export * from './admin.js';
export * from './doctorPortal.js';
export * from './labPortal.js';
export * from './reception.js';
