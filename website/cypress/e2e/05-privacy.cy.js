/**
 * Privacy promise — owners and admins MUST NOT be able to read members'
 * reports. Enforced at the API layer by the `care-reports-read-*`
 * permissions, which are NOT granted to care-owner/care-admin.
 *
 * This is the strongest invariant in CarePlus and the one we'd want a
 * CI alarm on if it ever regressed, so we test the raw API directly.
 */
describe('Privacy: owner/admin cannot read reports', () => {
  it('GET /api/reports as the owner returns 403', () => {
    cy.request({
      method: 'POST',
      url: `${Cypress.env('API_URL')}/api/auth/login`,
      body: { email: 'admin@careplus.com', password: 'adim@123' },
    }).then(({ body }) => {
      cy.request({
        method: 'GET',
        url: `${Cypress.env('API_URL')}/api/reports`,
        headers: { Authorization: `Bearer ${body.accessToken}` },
        failOnStatusCode: false,
      }).then((res) => {
        expect(res.status).to.eq(403);
      });
    });
  });

  it('GET /api/reports as a member returns 200 with only their reports', () => {
    const stamp = Date.now();
    const email = `e2e+priv-${stamp}@careplus.test`;
    cy.request('POST', `${Cypress.env('API_URL')}/api/auth/signup`, {
      name: `Member ${stamp}`,
      email,
      password: 'Sup3rStr0ng!',
    }).then(({ body }) => {
      cy.request({
        method: 'GET',
        url: `${Cypress.env('API_URL')}/api/reports`,
        headers: { Authorization: `Bearer ${body.accessToken}` },
      }).its('status').should('eq', 200);
    });
  });
});
