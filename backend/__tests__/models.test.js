/**
 * Unit tests for model invariants — these are the cheapest, most-bang-per-buck
 * tests to keep on the suite: they fail fast if a schema regresses.
 */
import { setupSuite } from './setup.js';
import { Permission, Role, User } from '../src/models/index.js';

setupSuite();

describe('Permission model', () => {
  it('rejects codes without the care- prefix', async () => {
    await expect(
      Permission.create({ code: 'bogus-read', domain: 'bogus', description: 'x' })
    ).rejects.toThrow(/care-/);
  });

  it('upserts a valid permission', async () => {
    const p = await Permission.create({
      code: 'care-test-read',
      domain: 'test',
      description: 'unit-test',
    });
    expect(p.code).toBe('care-test-read');
    await Permission.deleteOne({ code: 'care-test-read' });
  });
});

describe('Role model', () => {
  it('rejects names without the care- prefix', async () => {
    await expect(Role.create({ name: 'super-admin', permissions: [] })).rejects.toThrow(/care-/);
  });

  it('exposes the seeded care- roles', async () => {
    const names = (await Role.find().select('name')).map((r) => r.name).sort();
    expect(names).toEqual(
      expect.arrayContaining([
        'care-admin',
        'care-doctor',
        'care-lab',
        'care-member',
        'care-moderator',
        'care-nurse',
        'care-owner',
        'care-receptionist',
      ])
    );
  });
});

describe('User model', () => {
  it('hashes the password via setPassword and verifies via verifyPassword', async () => {
    const role = await Role.findOne({ name: 'care-member' });
    const u = new User({ email: 'unit@careplus.test', name: 'Unit Test', role: role._id });
    await u.setPassword('Sup3rStr0ng!');
    expect(u.passwordHash).not.toBe('Sup3rStr0ng!');
    await expect(u.verifyPassword('Sup3rStr0ng!')).resolves.toBe(true);
    await expect(u.verifyPassword('wrong')).resolves.toBe(false);
  });

  it('toSafeJSON strips passwordHash', async () => {
    const role = await Role.findOne({ name: 'care-member' });
    const u = new User({ email: 'safe@careplus.test', name: 'Safe', role: role._id });
    await u.setPassword('hello-world-12');
    const safe = u.toSafeJSON();
    expect(safe.email).toBe('safe@careplus.test');
    expect(safe.passwordHash).toBeUndefined();
  });
});
