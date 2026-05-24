/**
 * Shared test bootstrap.
 *
 * Spins up `mongodb-memory-server`, connects mongoose, runs the idempotent
 * seed so every test starts with the canonical permissions/roles + the
 * canned sample users (doctor, lab, nurse, receptionist, moderator, owner).
 *
 * Use:
 *   import { setupSuite, getApp, getAgent } from '../setup.js';
 *   setupSuite();
 *
 * Then each test gets a fresh, isolated database — between tests we
 * truncate non-system collections so seed identities (owner, sample doctor)
 * remain stable while bookings/reports/consents/audit are wiped clean.
 */
import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import supertest from 'supertest';

// Force a deterministic env BEFORE the app imports `env.js`
process.env.MONGODB_URI = 'mongodb://placeholder-replaced-by-suite/careplus-test';
process.env.JWT_ACCESS_SECRET = 'test-access-secret';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
process.env.JWT_ACCESS_TTL = '15m';
process.env.JWT_REFRESH_TTL_DAYS = '30';
process.env.SEED_OWNER_EMAIL = 'admin@careplus.com';
process.env.SEED_OWNER_PASSWORD = 'adim@123';
process.env.NODE_ENV = 'test';
process.env.CORS_ORIGINS = 'http://localhost:5173';

let memory;
let app;

// Collections we wipe between tests (transactional data). The collections
// listed in `keep` are seeded and we leave them so role/permission lookups
// stay deterministic.
const keep = new Set(['permissions', 'roles', 'users', 'doctors', 'labs', 'nurses', 'quizzes', 'journalposts']);

export const setupSuite = () => {
  beforeAll(async () => {
    memory = await MongoMemoryServer.create();
    process.env.MONGODB_URI = memory.getUri('careplus-test');
    // Late imports so the suite uses the patched env
    const { createApp } = await import('../src/app.js');
    const { runSeed } = await import('../src/seed/seed.js');
    await mongoose.connect(process.env.MONGODB_URI, { autoIndex: true });
    await runSeed();
    app = createApp();
  });

  afterEach(async () => {
    if (!mongoose.connection?.db) return;
    const cols = await mongoose.connection.db.collections();
    await Promise.all(
      cols
        .filter((c) => !keep.has(c.collectionName))
        .map((c) => c.deleteMany({}))
    );
  });

  afterAll(async () => {
    await mongoose.disconnect();
    if (memory) await memory.stop();
  });
};

export const getApp = () => app;
export const getAgent = () => supertest(app);

/**
 * Convenience: log in via the API and return an authed supertest agent
 * factory. Each call returns a function that wraps a request with the
 * Bearer header for that user. Avoids re-wiring auth in every test.
 */
export const loginAs = async (email, password) => {
  const res = await supertest(app).post('/api/auth/login').send({ email, password });
  if (res.status !== 200) {
    throw new Error(`loginAs(${email}) failed: ${res.status} ${JSON.stringify(res.body)}`);
  }
  const { accessToken, refreshToken, user } = res.body;
  const auth = (method, url) =>
    supertest(app)[method](url).set('Authorization', `Bearer ${accessToken}`);
  return { user, accessToken, refreshToken, auth };
};

export { jest };
