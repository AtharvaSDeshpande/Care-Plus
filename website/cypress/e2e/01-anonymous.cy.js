/**
 * First-visit experience.
 *
 * An unauthenticated visitor hitting `/` should be sent straight to the
 * signup page so they can create an account before seeing any member UI.
 */
describe('Anonymous visitor', () => {
  it('redirects / to /signup', () => {
    cy.visit('/');
    cy.url().should('include', '/signup');
    cy.contains(/Create your CarePlus account/i).should('be.visible');
  });

  it('redirects a protected page to /signup', () => {
    cy.visit('/health');
    cy.url().should('include', '/signup');
  });

  it('shows the login page from /login without an auto-redirect', () => {
    cy.visit('/login');
    cy.contains(/Log in to CarePlus/i).should('be.visible');
  });
});
