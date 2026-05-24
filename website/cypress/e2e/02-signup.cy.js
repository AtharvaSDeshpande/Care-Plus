/**
 * Signup flow.
 *
 * Brand-new visitor completes the signup form → backend creates a
 * `care-member` on the free tier → app navigates to `/health` and the
 * member dashboard renders.
 */
describe('Signup flow', () => {
  it('creates an account and lands on /health', () => {
    const stamp = Date.now();
    const email = `e2e+signup-${stamp}@careplus.test`;

    cy.visit('/signup');
    cy.contains(/Create your CarePlus account/i).should('be.visible');

    // Fill the form by label (resilient to field reordering)
    cy.contains('label', /Full name/i).parent().find('input').type(`E2E Signup ${stamp}`);
    cy.contains('label', /^Email/i).parent().find('input').type(email);
    cy.contains('label', /Password/i).parent().find('input').type('Sup3rStr0ng!');

    cy.contains('button', /Create my account/i).click();

    // The signup handler navigates to /health on success.
    cy.url({ timeout: 15000 }).should('include', '/health');

    // Token + user persisted so a reload would stay authed.
    cy.window().its('localStorage').invoke('getItem', 'careplus:access').should('be.a', 'string');
    cy.window()
      .its('localStorage')
      .invoke('getItem', 'careplus:user')
      .then((raw) => {
        const u = JSON.parse(raw);
        expect(u.email).to.eq(email.toLowerCase());
        expect(u.role).to.eq('care-member');
        expect(u.tier).to.eq('free');
      });
  });

  it('rejects a duplicate email with a visible error', () => {
    const stamp = Date.now();
    const email = `e2e+dup-${stamp}@careplus.test`;

    // First account succeeds via the API to avoid a slow UI round-trip.
    cy.request('POST', `${Cypress.env('API_URL')}/api/auth/signup`, {
      name: 'First',
      email,
      password: 'Sup3rStr0ng!',
    }).its('status').should('eq', 201);

    // Second attempt should bubble the 409 back into an Alert.
    cy.visit('/signup');
    cy.contains('label', /Full name/i).parent().find('input').type('Second');
    cy.contains('label', /^Email/i).parent().find('input').type(email);
    cy.contains('label', /Password/i).parent().find('input').type('Sup3rStr0ng!');
    cy.contains('button', /Create my account/i).click();

    // Stay on /signup with an error visible
    cy.url().should('include', '/signup');
    cy.get('[role=alert]').should('be.visible');
  });
});
