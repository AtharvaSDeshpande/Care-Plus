/**
 * Reusable Cypress commands for the CarePlus app.
 *
 * `cy.apiLogin(email, password)` → POSTs to the backend and stashes the
 * tokens in localStorage so subsequent navigations render the authed UI
 * without going through the slow form flow. Use form-based `cy.uiLogin`
 * when the test specifically wants to exercise the login screen.
 */

const API = Cypress.env('API_URL');

Cypress.Commands.add('apiLogin', (email, password) =>
  cy
    .request('POST', `${API}/api/auth/login`, { email, password })
    .then(({ body }) => {
      window.localStorage.setItem('careplus:access', body.accessToken);
      window.localStorage.setItem('careplus:refresh', body.refreshToken);
      window.localStorage.setItem('careplus:user', JSON.stringify(body.user));
      return body.user;
    })
);

Cypress.Commands.add('uiLogin', (email, password) => {
  cy.visit('/login');
  cy.findByLabelText(/^Email/i).type(email);
  cy.findByLabelText(/^Password/i).type(password);
  cy.contains('button', /^Log in$/).click();
});

/**
 * Sign up a brand-new member with a unique email seed each invocation so
 * specs don't collide on duplicate-email errors when re-run against the
 * same Mongo.
 */
Cypress.Commands.add('signupNew', () => {
  const stamp = Date.now();
  const email = `e2e+${stamp}@careplus.test`;
  const password = 'Sup3rStr0ng!';
  cy.visit('/signup');
  cy.get('input[type=email]').type(email);
  cy.get('input[type=password]').type(password);
  // First text field (Full name) and third text field (City) — we grab by
  // label to be resilient against rearrangement.
  cy.contains('label', /Full name/i).parent().find('input').type(`E2E ${stamp}`);
  cy.contains('button', /Create my account/i).click();
  return cy.wrap({ email, password });
});

// chai-style helper used in some assertions
Cypress.Commands.add('findByLabelText', (label) =>
  cy.contains('label', label).parent().find('input,select,textarea').first()
);
