import { homeForRole, ROLE_HOME } from '../utils/roleHome.js';

describe('homeForRole', () => {
  it.each([
    ['care-owner', '/admin/users'],
    ['care-admin', '/admin/users'],
    ['care-moderator', '/journal'],
    ['care-doctor', '/doctor'],
    ['care-lab', '/lab'],
    ['care-nurse', '/lab'],
    ['care-receptionist', '/reception'],
    ['care-member', '/health'],
  ])('routes %s to %s', (role, expected) => {
    expect(homeForRole(role)).toBe(expected);
  });

  it('falls back to /health for unknown roles', () => {
    expect(homeForRole('care-future-role')).toBe('/health');
    expect(homeForRole(undefined)).toBe('/health');
  });

  it('every entry in the constant map matches homeForRole', () => {
    for (const [role, target] of Object.entries(ROLE_HOME)) {
      expect(homeForRole(role)).toBe(target);
    }
  });
});
