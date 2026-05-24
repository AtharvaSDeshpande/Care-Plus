/**
 * Role gate on the SPA router.
 *
 * `ProtectedRoute` redirects role mismatches to `/health` so role-scoped
 * pages stay hidden even from authed-but-wrong-role users.
 */
describe('Role gate', () => {
  it('member visiting /admin/users is bounced to /health', () => {
    const stamp = Date.now();
    const email = `e2e+member-${stamp}@careplus.test`;
    // Provision a fresh member directly via the API (faster than the form).
    cy.request('POST', `${Cypress.env('API_URL')}/api/auth/signup`, {
      name: `Member ${stamp}`,
      email,
      password: 'Sup3rStr0ng!',
    }).its('status').should('eq', 201);

    cy.apiLogin(email, 'Sup3rStr0ng!');

    cy.visit('/admin/users');
    cy.url({ timeout: 15000 }).should('include', '/health');
  });

  it('doctor visiting /reception is bounced to /health', () => {
    cy.apiLogin('dr.priya@careplus.com', 'Doctor@123');
    cy.visit('/reception');
    cy.url({ timeout: 15000 }).should('include', '/health');
  });
});
