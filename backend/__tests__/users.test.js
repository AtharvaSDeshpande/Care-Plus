/**
 * /api/users — owner/admin CRUD and role escalation rules.
 */
import { setupSuite, getAgent, loginAs } from './setup.js';

setupSuite();

describe('User management', () => {
  it('owner can list users', async () => {
    const { auth } = await loginAs('admin@careplus.com', 'adim@123');
    const res = await auth('get', '/api/users');
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBeGreaterThan(0);
  });

  it('a member cannot list users', async () => {
    await getAgent().post('/api/auth/signup').send({
      name: 'No-perm', email: 'noperm@careplus.test', password: 'Sup3rStr0ng!',
    });
    const { auth } = await loginAs('noperm@careplus.test', 'Sup3rStr0ng!');
    const res = await auth('get', '/api/users');
    expect(res.status).toBe(403);
  });

  it('owner can promote a member to admin', async () => {
    await getAgent().post('/api/auth/signup').send({
      name: 'Promote Me', email: 'promote@careplus.test', password: 'Sup3rStr0ng!',
    });
    const { auth } = await loginAs('admin@careplus.com', 'adim@123');
    const list = await auth('get', '/api/users').query({ q: 'promote@careplus.test' });
    const target = list.body.items.find((u) => u.email === 'promote@careplus.test');
    const promote = await auth('patch', `/api/users/${target._id}/role`).send({
      role: 'care-admin',
    });
    expect(promote.status).toBe(200);
    expect(promote.body.role).toBe('care-admin');
  });

  it('refuses to demote the last owner', async () => {
    const { user: ownerSelf, auth } = await loginAs('admin@careplus.com', 'adim@123');
    const res = await auth('patch', `/api/users/${ownerSelf.id}/role`).send({ role: 'care-admin' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/at least one owner/i);
  });
});
