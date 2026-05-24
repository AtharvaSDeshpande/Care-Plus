/**
 * Logout — clearing the auth state must return the visitor to the
 * signup gate, and protected pages must no longer be reachable.
 */
describe('Logout', () => {
  it('signs the owner out via the profile menu', () => {
    cy.apiLogin('admin@careplus.com', 'adim@123');
    cy.visit('/admin/users');

    // Open the profile menu (aria-label="Open profile menu") and click Sign out.
    cy.get('[aria-label="Open profile menu"]').click();
    cy.contains(/Sign out/i).click();

    // TopNav.handleLogout navigates explicitly to /login (not /signup) so
    // returning users have a fast path back in.
    cy.url({ timeout: 15000 }).should('include', '/login');
    cy.window().its('localStorage').invoke('getItem', 'careplus:access').should('be.null');

    // Re-visiting a protected page must redirect to the signup gate
    // (ProtectedRoute is where the anonymous bounce lives).
    cy.visit('/admin/users');
    cy.url({ timeout: 15000 }).should('include', '/signup');
  });
});
