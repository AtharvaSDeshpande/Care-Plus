/**
 * Middleware unit tests — exercise `requirePermission` and `requireAuth`
 * in isolation with hand-rolled req/res/next. Faster than full HTTP
 * round-trips and catches subtle bugs in the gate logic.
 */
import { jest } from '@jest/globals';
import { setupSuite } from './setup.js';
import { requirePermission, requireAnyPermission } from '../src/middleware/requirePermission.js';
import { requireAuth } from '../src/middleware/auth.js';
import { Role, User } from '../src/models/index.js';
import { signAccessToken } from '../src/utils/tokenService.js';

setupSuite();

const fakeReq = ({ permissions = [], user, role } = {}) => ({
  user,
  role,
  permissions: new Set(permissions),
  ip: '127.0.0.1',
  get: () => 'jest',
});

describe('requirePermission', () => {
  it('passes when the gate is satisfied', async () => {
    const next = jest.fn();
    await requirePermission('care-users-read')(fakeReq({ permissions: ['care-users-read'] }), null, next);
    expect(next).toHaveBeenCalledWith();
  });

  it('forbids when the gate is missing', async () => {
    const next = jest.fn();
    await requirePermission('care-users-read')(fakeReq({ permissions: ['care-bookings-read-own'] }), null, next);
    expect(next.mock.calls[0][0].status).toBe(403);
  });

  it('requireAnyPermission allows any match', (done) => {
    requireAnyPermission('care-users-read', 'care-bookings-read-own')(
      fakeReq({ permissions: ['care-bookings-read-own'] }),
      null,
      (err) => {
        expect(err).toBeUndefined();
        done();
      }
    );
  });
});

describe('requireAuth', () => {
  it('401s without a token', async () => {
    const next = jest.fn();
    await requireAuth({ headers: {} }, null, next);
    expect(next.mock.calls[0][0].status).toBe(401);
  });

  it('attaches user + role + permissions when token is valid', async () => {
    const ownerRole = await Role.findOne({ name: 'care-owner' }).populate('permissions');
    const owner = await User.findOne({ role: ownerRole._id });
    const token = signAccessToken(owner, ownerRole);
    const req = { headers: { authorization: `Bearer ${token}` } };
    const next = jest.fn();
    await requireAuth(req, null, next);
    expect(next).toHaveBeenCalledWith();
    expect(req.user.email).toBe(owner.email);
    expect(req.role.name).toBe('care-owner');
    expect(req.permissions.has('care-users-read')).toBe(true);
  });
});
