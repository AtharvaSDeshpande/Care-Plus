/**
 * End-to-end member journey.
 *
 * The full happy path a new visitor experiences:
 *   1. Sign up (via API to skip the slow UI form)
 *   2. Stash tokens via cy.apiLogin
 *   3. Walk every primary member route
 *   4. Sign out → back to /login (per TopNav.handleLogout)
 *
 * We assert URL + headline at each stop. Each visit gets a brief settle
 * window so the SPA's auth + StrictMode double-render has time to land
 * before the assertion polls.
 */
const seedMember = (email, password) =>
  cy
    .request('POST', `${Cypress.env('API_URL')}/api/auth/signup`, {
      name: `Journey ${email}`,
      email,
      password,
    })
    .its('status')
    .should('eq', 201);

const stop = (path, expected) => {
  cy.visit(path);
  cy.location('pathname', { timeout: 15000 }).should('include', path);
  cy.contains(expected, { timeout: 20000 }).should('exist');
};

describe('Member journey', () => {
  it('walks a new member through the core navigation', () => {
    const stamp = Date.now();
    const email = `e2e+journey-${stamp}@careplus.test`;
    const password = 'Sup3rStr0ng!';

    seedMember(email, password);
    cy.apiLogin(email, password);

    stop('/health', /Hi/i);
    stop('/reports', 'All your reports, in one place');
    stop('/book', 'Three ways to meet a doctor');
    stop('/insights', "What's working for you this week");
    stop('/spark', '60-second health quiz');
    stop('/journal', 'Health, by CarePlus doctors');
    stop('/pricing', /Spark|Pulse|Constellation/i);
    stop('/settings', 'Your account & privacy');

    // ── Sign out via the profile menu
    cy.get('[aria-label="Open profile menu"]').click();
    cy.contains(/Sign out/i).click();
    cy.url({ timeout: 15000 }).should('include', '/login');
  });
});
