# Testing

CarePlus ships with three independent test suites. Each lives next to the
code it covers so a contributor can run just the slice they're working on.

| Suite | What it covers | Runtime |
|---|---|---|
| **Backend Jest** (`backend/__tests__/`) | Express + Mongo: auth, RBAC, consent, report privacy, bookings, doctor/lab/reception portals, audit. Uses `mongodb-memory-server` so no live Mongo is needed. | ~30s |
| **Frontend Jest** (`src/__tests__/`) | React Testing Library against contexts (Auth, Subscription), `ProtectedRoute`, i18n tier copy, role-home util. Mocks `src/api/_client.js` so no network. | ~4s |
| **Cypress E2E** (`cypress/e2e/`) | Black-box: signup, login per role, role-aware landing, role gate, privacy invariant, logout. Drives the real SPA against a real backend. | ~60s |

## Running the suites

### Backend only

```bash
cd backend
npm test
```

This boots an in-memory Mongo, runs the seed, then exercises the full
Express pipeline through supertest. No env setup required.

### Frontend only

```bash
npm run test:frontend          # one-shot
npm run test:watch             # watch mode
```

### Both unit suites in one go

```bash
npm run test:unit              # backend → frontend
```

### Cypress E2E

E2E needs the dev servers running. Open three terminals:

```bash
# terminal 1 — backend on :4000
cd backend && npm run dev

# terminal 2 — frontend on :5173
npm run dev

# terminal 3 — Cypress
npm run cypress:open           # interactive
# or
npm run test:e2e               # headless CI mode
```

The seed defines deterministic logins used by the specs:

| Role | Email | Password |
|---|---|---|
| care-owner | `admin@careplus.com` | `adim@123` |
| care-doctor | `dr.priya@careplus.com` | `Doctor@123` |
| care-lab | `apex.labs@careplus.com` | `Lab@1234` |
| care-nurse | `nurse.lalitha@careplus.com` | `Nurse@123` |
| care-receptionist | `reception@careplus.com` | `Recep@123` |
| care-moderator | `moderator@careplus.com` | `Mod@1234` |
| care-member | (signed up per-test with a unique stamped email) | `Sup3rStr0ng!` |

## What's covered

### Backend (49 tests across 9 files)

- `models.test.js` — User password hashing, role/permission embedding, the `care-` naming invariant.
- `reportAccess.test.js` — owner/admin DENY, member self-read, assigned doctor read, consent-driven third-party read.
- `middleware.test.js` — `requirePermission` happy/sad paths, anonymous 401, missing-permission 403.
- `auth.test.js` — signup creates a `care-member tier=free`, login, refresh-token rotation + revocation chain, `/me`.
- `admin.test.js` — owner-only provisioning of doctor / lab / nurse / receptionist accounts.
- `users.test.js` — CRUD with role assignment, owner-only role change.
- `reports.test.js` — consent grant/revoke, the **privacy invariant** that owners/admins get 403 on `/api/reports`.
- `bookings.test.js` — create / cancel / reception desk view.
- `doctor.test.js` — doctor portal scoped to assigned patients only.

### Frontend (119 tests across 11 files)

Hooks & contexts (5 files):

- `roleHome.test.js` — every role maps to a sensible landing page.
- `tierCopy.test.jsx` — i18n labels for Spark/Pulse/Constellation.
- `AuthContext.test.jsx` — login/logout/refresh/permission helpers.
- `SubscriptionContext.test.jsx` — `currentTier` + `canAccess` gating.
- `ProtectedRoute.test.jsx` — anon redirect, member happy path, role-gate redirect, role-gate accept.

Component coverage (`src/__tests__/components/*`):

- `common.test.jsx` — `EmptyState`, `ErrorPanel`, `SectionHeader`, `Shimmer`/`ShimmerStack`, `Sparkline`, `TierBadge`, `UpgradePrompt` (locked teaser + unlocked passthrough).
- `landing.test.jsx` — `Hero`, `CTASection`, `FAQ` (accordion expand), `HowItWorks`, `MembershipPlans`, `ServicesGrid`, `Testimonials`, `TrustStrip`.
- `layout.test.jsx` — `Logo`, `Footer`, `TopNav` (authed + anonymous), `HealthNavigator` (member nav + the `SIDEBAR_WIDTH` export), `AppLayout` (outlet integration).
- `widgets.test.jsx` — `DailyBriefing`, `HealthScoreGauge` (loading vs. data + driver list), `VitalsStrip`, `BodySystemsCard` (loading / empty / populated), `VaultSummary`, `VaultTable` (status filter), all four `scheduler/*` pickers (`VisitTypePicker`, `ClinicPicker`, `ServicePicker`, `SlotGrid`, `BookingSummary`), and the PWA trio (`InstallAppButton`, `IosInstallDialog`, `PWAUpdateBanner`).

Pages (`src/__tests__/pages/pages.test.jsx`):

Every page in `src/pages/*.jsx` is smoke-mounted under `MemoryRouter` + `AuthProvider` + `SubscriptionProvider` + `LocalizationProvider`, with the API client mocked so `api.get/post/...` return never-resolving promises. Each page renders its `SectionHeader` synchronously before awaiting data, so each test asserts that the page's headline appears. Covered: `Landing`, `Login`, `Signup`, `Pricing`, `AuraDashboard`, `HealthVault`, `BookVisit`, `HealthInsights`, `TalkToDoctor`, `Emergency`, `DailySpark`, `Journal`, `JournalPost`, `Forge`, `Plate`, `FamilyHub`, `Settings`, `AdminUsers`, `AdminDoctors`, `AdminLabs`, `AdminNurses`, `AdminAudit`, `DoctorPortal`, `DoctorPatients`, `DoctorPatient`, `LabPortal`, `ReceptionistPortal`.

Router shell (`src/__tests__/App.test.jsx`):

- Anonymous visitor at `/` and protected routes lands on Signup.
- `/login` renders without auto-redirect.
- Member at `/` sees the marketing Landing.
- Owner at `/` → `/admin/users`; Doctor at `/` → `/doctor`.
- Legacy redirects: `/aura` → `/health`, `/vault` → `/reports`.
- Unknown route 404-redirects to `/`.
- Member visiting `/admin/users` is bounced to `/health` (role gate).

### Cypress (12 specs)

Foundation (auth + RBAC):

- `01-anonymous.cy.js` — `/` and protected pages redirect to `/signup`; `/login` does NOT auto-redirect.
- `02-signup.cy.js` — fresh signup lands on `/health`; duplicate email shows an error.
- `03-login-per-role.cy.js` — each seeded role lands on its `roleHome` after `/`; bad password shows an error.
- `04-role-gate.cy.js` — a member visiting `/admin/users` is bounced to `/health`; a doctor visiting `/reception` is bounced to `/health`.
- `05-privacy.cy.js` — `GET /api/reports` returns 403 to the owner and 200 to a member (the privacy invariant from the deck).
- `06-logout.cy.js` — profile menu → "Sign out" clears local storage and re-blocks protected pages.

Workflow journeys:

- `07-member-journey.cy.js` — signup → `/health` → `/reports` → `/book` → `/insights` → `/spark` → `/journal` → `/pricing` → `/settings` → sign out.
- `08-doctor-journey.cy.js` — doctor login → `/doctor` → `/doctor/patients` → role gate denies `/admin/users`.
- `09-lab-and-reception.cy.js` — lab + nurse share `/lab`; receptionist lands on `/reception`.
- `10-admin-provisioning.cy.js` — owner creates a new doctor through the dialog, the directory updates, audit log records the event.
- `11-subscription.cy.js` — free member sees `UpgradePrompt` on Forge / FamilyHub; flipping `careplus:tier` in localStorage to `individual` unlocks Forge; only `family` unlocks the Family Hub.
- `12-i18n.cy.js` — Settings → App language switches to Hindi and persists `careplus:lang=hi` in localStorage.

> **Note on rate limits.** `/api/auth/login` is throttled (`writeLimiter`). Running the full Cypress suite in quick succession may exhaust the limit; either wait 15 minutes or relax the limiter in the dev backend.

## Coverage

`npm test` in `backend/` always emits an `lcov` report into `backend/coverage/`.

`npx jest --coverage` in the website root produces the frontend report
in `coverage/lcov-report/`. As of this writing, the frontend suite:

- Hits 100 % of `src/components/aura`, `common`, `landing`, `vault`, `layout/Footer.jsx`, `layout/Logo.jsx`, `layout/HealthNavigator.jsx`, plus all utilities.
- Hits ≥ 80 % for layout, vault, scheduler.
- Hits 30 – 75 % for individual page files (every page is mounted at least once, so the static parts and the `loading` branch are covered; deep interactions live in the Cypress specs).

Open the HTML report with `open coverage/lcov-report/index.html`.
