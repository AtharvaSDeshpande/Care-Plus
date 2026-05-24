/**
 * Subscription gating + tier upgrade.
 *
 * A fresh member is on `free`. Premium pages (Forge / Plate / FamilyHub)
 * render an UpgradePrompt instead of the feature. After flipping the
 * locally-persisted tier to `individual`, Forge/Plate unlock; flipping
 * to `family` unlocks FamilyHub.
 *
 * Note: tier persistence lives in `careplus:tier` localStorage by
 * `SubscriptionContext`. The Pricing page and signup flow set this in
 * production via a separate billing flow, which is out of scope here.
 */
describe('Subscription gating', () => {
  beforeEach(() => {
    const stamp = Date.now();
    const email = `e2e+sub-${stamp}@careplus.test`;
    cy.request('POST', `${Cypress.env('API_URL')}/api/auth/signup`, {
      name: `Member ${stamp}`,
      email,
      password: 'Sup3rStr0ng!',
    }).then(({ body }) => {
      // Stash the brand-new member's tokens for cy.visit
      window.localStorage.setItem('careplus:access', body.accessToken);
      window.localStorage.setItem('careplus:refresh', body.refreshToken);
      window.localStorage.setItem('careplus:user', JSON.stringify(body.user));
    });
  });

  it('free tier shows Forge upgrade prompt, Pulse unlocks it', () => {
    cy.visit('/forge');
    // Header is always present
    cy.contains(/Your AI fitness coach/i).should('be.visible');
    // Upgrade prompt visible
    cy.contains(/Build strong, build slow/i, { timeout: 10000 }).should('be.visible');

    // Flip the persisted tier to "individual" and reload
    cy.window().then((win) => win.localStorage.setItem('careplus:tier', 'individual'));
    cy.reload();

    // Pulse content is now rendered (no upgrade banner)
    cy.contains(/Build strong, build slow/i).should('not.exist');
  });

  it('free tier shows FamilyHub upgrade prompt; Constellation unlocks it', () => {
    cy.visit('/family');
    cy.contains(/One health story for the whole family/i).should('be.visible');
    cy.contains(/The whole family, in one place/i, { timeout: 10000 }).should('be.visible');

    // Pulse alone is not enough — Family needs `family`
    cy.window().then((win) => win.localStorage.setItem('careplus:tier', 'individual'));
    cy.reload();
    cy.contains(/The whole family, in one place/i).should('be.visible');

    cy.window().then((win) => win.localStorage.setItem('careplus:tier', 'family'));
    cy.reload();
    cy.contains(/The whole family, in one place/i).should('not.exist');
  });

  it('Pricing page lets the member compare all three tiers', () => {
    cy.visit('/pricing');
    cy.contains(/Spark/i).should('be.visible');
    cy.contains(/Pulse/i).should('be.visible');
    cy.contains(/Constellation/i).should('be.visible');
  });
});
