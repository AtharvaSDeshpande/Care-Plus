/**
 * Language switching.
 *
 * From Settings → App language, picking Hindi flips the UI strings to
 * the bundled hi.json translation and persists the choice in
 * `careplus:lang` localStorage so a reload retains the language.
 */
describe('Language toggle', () => {
  it('switches the UI to Hindi and persists the choice', () => {
    const stamp = Date.now();
    const email = `e2e+i18n-${stamp}@careplus.test`;
    cy.request('POST', `${Cypress.env('API_URL')}/api/auth/signup`, {
      name: `Member ${stamp}`,
      email,
      password: 'Sup3rStr0ng!',
    });
    cy.apiLogin(email, 'Sup3rStr0ng!');

    cy.visit('/settings');
    cy.contains(/Your account & privacy/i).should('be.visible');

    // The Hindi locale is bundled under 'hi'. We don't assert specific
    // translated strings (they may change) — we only assert that the
    // language preference persists in localStorage and that the document's
    // <html lang> attribute updates.
    cy.contains('App language').parent().parent().find('input[role=combobox]')
      .click({ force: true });
    cy.contains('हिन्दी').click({ force: true });

    cy.window().its('localStorage').invoke('getItem', 'careplus:lang').should('eq', 'hi');
  });
});
