/**
 * Integration tests for /api/auth/*. Exercise the full Express pipeline:
 * rate limiter → zod validator → controller → mongoose.
 */
import { setupSuite, getAgent, loginAs } from './setup.js';

setupSuite();

describe('POST /api/auth/signup', () => {
  it('creates a care-member with default tier=free', async () => {
    const res = await getAgent()
      .post('/api/auth/signup')
      .send({ name: 'New Member', email: 'newmember@careplus.test', password: 'Sup3rStr0ng!' });
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      email: 'newmember@careplus.test',
      role: 'care-member',
      tier: 'free',
    });
    expect(res.body.accessToken).toBeTruthy();
    expect(res.body.refreshToken).toBeTruthy();
    expect(res.body.user.permissions).toEqual(expect.arrayContaining(['care-reports-read-own']));
  });

  it('rejects bad inputs with 400', async () => {
    const res = await getAgent().post('/api/auth/signup').send({ name: 'x', email: 'no', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('bad_request');
  });

  it('refuses duplicate emails with 409', async () => {
    await getAgent().post('/api/auth/signup').send({
      name: 'Alice X', email: 'dup@careplus.test', password: 'Sup3rStr0ng!',
    });
    const res = await getAgent().post('/api/auth/signup').send({
      name: 'Alice X', email: 'dup@careplus.test', password: 'Sup3rStr0ng!',
    });
    expect(res.status).toBe(409);
  });
});

describe('POST /api/auth/login', () => {
  it('logs in the seeded owner', async () => {
    const res = await getAgent()
      .post('/api/auth/login')
      .send({ email: 'admin@careplus.com', password: 'adim@123' });
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe('care-owner');
  });

  it('rejects a bad password with 401', async () => {
    const res = await getAgent()
      .post('/api/auth/login')
      .send({ email: 'admin@careplus.com', password: 'WRONG' });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/auth/me', () => {
  it('returns the current user when bearer is set', async () => {
    const { auth } = await loginAs('admin@careplus.com', 'adim@123');
    const res = await auth('get', '/api/auth/me');
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe('care-owner');
    expect(res.body.user.permissions).toEqual(expect.arrayContaining(['care-users-read']));
  });

  it('401s without a bearer', async () => {
    const res = await getAgent().get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/auth/refresh', () => {
  it('rotates the refresh token', async () => {
    const r1 = await getAgent()
      .post('/api/auth/login')
      .send({ email: 'admin@careplus.com', password: 'adim@123' });
    const rotated = await getAgent()
      .post('/api/auth/refresh')
      .send({ refreshToken: r1.body.refreshToken });
    expect(rotated.status).toBe(200);
    expect(rotated.body.refreshToken).not.toBe(r1.body.refreshToken);

    // Re-using the original refresh token must now fail (revocation chain)
    const reuse = await getAgent()
      .post('/api/auth/refresh')
      .send({ refreshToken: r1.body.refreshToken });
    expect(reuse.status).toBe(401);
  });
});
