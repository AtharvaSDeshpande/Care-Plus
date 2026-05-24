# CarePlus API

Express + Mongo backend with role-based access, consent-gated reports, and audit trails.

## Run locally

```bash
cd backend
cp .env.example .env        # already populated for local dev
npm install
# requires a local mongod running on 27017, or set MONGODB_URI in .env
npm run dev                 # auto-seeds on boot
```

The server listens on `http://localhost:4000`. Health check: `GET /health`.

## What gets seeded

On every boot (idempotent):

- **Permissions**: 22 fine-grained `care-*` permissions across users / roles / reports / bookings / quizzes / journal / doctors / labs / dashboard / subscription / audit.
- **Roles**: `care-owner`, `care-admin`, `care-moderator`, `care-doctor`, `care-lab`, `care-member`.
- **Owner user**: `admin@careplus.com` / `adim@123` (from `.env`).
- **Sample provider users**:
  - Doctor — `dr.priya@careplus.com` / `Doctor@123`
  - Lab — `apex.labs@careplus.com` / `Lab@1234`
- **Sample content**: 2 quizzes and 1 Care Journal post.

## Auth flow

```
POST /api/auth/signup    → creates a care-member, returns access+refresh tokens
POST /api/auth/login     → email/password → access+refresh tokens
POST /api/auth/refresh   → rotate refresh token, returns new pair
POST /api/auth/logout    → revoke refresh token
GET  /api/auth/me        → current user + permissions
```

Access tokens (15 min JWT) go in the `Authorization: Bearer …` header. Refresh tokens are stored hashed in Mongo and rotated on each refresh; reuse of a revoked token nukes the entire refresh chain for that user.

## Privacy contract

`reportAccess.assertCanReadReport()` enforces the privacy rules, in this order:

1. **`care-owner` and `care-admin` are DENIED.** Even if a future role accumulates `care-reports-*` permissions, this check rejects ops accounts at the service layer. Patient documents are not accessible to ops.
2. The report subject can always read.
3. The assigned doctor can read.
4. The producing lab can read.
5. Anyone with an active `ReportConsent` (from the subject) can read.
6. Otherwise → forbidden.

Same pattern applies to bookings and member dashboards (`/api/dashboard/*`).

## Rate limiting

Every endpoint is rate-limited (`express-rate-limit`):

| Class | Window | Cap |
|---|---|---|
| `/api/auth/*` (login/signup/refresh) | 15 min | 10 / IP |
| `/api/*` default | 60 sec | 120 / user-IP |
| Write-heavy endpoints (POST/PATCH/DELETE) | 60 sec | 30 / user-IP |

## Route map

| Path | Roles |
|---|---|
| `/api/auth/*` | public (rate-limited) |
| `/api/users/*` | `care-owner` / `care-admin` |
| `/api/roles/*` | `care-owner` / `care-admin` |
| `/api/reports/*` | members + assigned doctor/lab + consented (ops denied) |
| `/api/bookings/*` | members + provider (ops denied) |
| `/api/quizzes/*` | read = all authed; write = `care-moderator` |
| `/api/journal/*` | read = all authed; write = `care-moderator` |
| `/api/doctors`, `/api/labs` | all authed |
| `/api/dashboard/*` | the current member only (ops denied) |
| `/api/spark/today` | all authed |
| `/api/catalogue/*` | all authed |

## Adding a new role / permission

1. Add the permission to `src/seed/permissions.js`.
2. Grant it to one or more roles in `src/seed/roles.js`.
3. Restart the server — the seed is idempotent and will upsert.

Permissions and roles must start with `care-`; the model `pre('validate')` hook will reject anything else.
