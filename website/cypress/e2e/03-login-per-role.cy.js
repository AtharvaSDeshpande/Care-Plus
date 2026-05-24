/**
 * Login → role-aware landing.
 *
 * Each seed identity should land on the home its role declares in
 * src/utils/roleHome.js. We exercise the real UI form for the owner
 * (so the login screen itself is covered), then use `cy.apiLogin` for
 * the rest to keep the suite fast.
 */

const SEEDS = [
  { label: 'owner',        email: 'admin@careplus.com',          password: 'adim@123',  home: '/admin/users' },
  { label: 'doctor',       email: 'dr.priya@careplus.com',       password: 'Doctor@123', home: '/doctor' },
  { label: 'lab',          email: 'apex.labs@careplus.com',      password: 'Lab@1234',   home: '/lab' },
  { label: 'nurse',        email: 'nurse.lalitha@careplus.com',  password: 'Nurse@123',  home: '/lab' },
  { label: 'receptionist', email: 'reception@careplus.com',      password: 'Recep@123',  home: '/reception' },
  { label: 'moderator',    email: 'moderator@careplus.com',      password: 'Mod@1234',   home: '/journal' },
];

describe('Login form (UI) — owner', () => {
  it('logs the owner in via the form and lands on /admin/users', () => {
    cy.visit('/login');
    cy.contains(/Log in to CarePlus/i).should('be.visible');

    cy.contains('label', /^Email/i).parent().find('input').type('admin@careplus.com');
    cy.contains('label', /^Password/i).parent().find('input').type('adim@123');
    cy.contains('button', /^Log in$/).click();

    cy.url({ timeout: 15000 }).should('include', '/admin/users');
  });

  it('shows an error on a bad password', () => {
    cy.visit('/login');
    cy.contains('label', /^Email/i).parent().find('input').type('admin@careplus.com');
    cy.contains('label', /^Password/i).parent().find('input').type('NOT-the-password');
    cy.contains('button', /^Log in$/).click();

    cy.get('[role=alert]', { timeout: 10000 }).should('be.visible');
    cy.url().should('include', '/login');
  });
});

describe('Role-aware landing (via apiLogin)', () => {
  SEEDS.forEach(({ label, email, password, home }) => {
    it(`routes ${label} to ${home} after a "/" visit`, () => {
      cy.apiLogin(email, password);
      cy.visit('/');
      cy.url({ timeout: 15000 }).should('include', home);
    });
  });
});
