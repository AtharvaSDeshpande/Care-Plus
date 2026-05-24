/**
 * Cypress E2E support — runs before every spec.
 *
 * Auto-imports the custom commands so specs can call e.g. `cy.signupNew()`
 * or `cy.loginAs('admin@careplus.com', 'adim@123')` without per-file imports.
 */
import './commands';

// Some MUI components emit harmless ResizeObserver loop limit warnings in
// headless Chromium — silence them so they don't fail tests.
Cypress.on('uncaught:exception', (err) => {
  if (/ResizeObserver loop/.test(err.message)) return false;
  return undefined;
});

// Each test starts from a clean local-storage so prior auth state never
// leaks between specs.
beforeEach(() => {
  cy.clearLocalStorage();
});
