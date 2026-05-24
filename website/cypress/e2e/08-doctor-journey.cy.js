/**
 * Doctor portal journey.
 *
 * The seeded `care-doctor` (dr.priya@careplus.com) logs in, lands on the
 * portal home, then visits the patient panel.
 */
describe('Doctor journey', () => {
  it('routes the doctor through their portal screens', () => {
    cy.apiLogin('dr.priya@careplus.com', 'Doctor@123');

    // After /apiLogin a hard navigation to "/" hits Root → role-aware
    // redirect to /doctor.
    cy.visit('/');
    cy.url({ timeout: 15000 }).should('include', '/doctor');
    cy.contains(/Today.*schedule/i).should('be.visible');

    // Drill into the patient panel
    cy.visit('/doctor/patients');
    cy.contains(/My patients/i, { timeout: 10000 }).should('be.visible');

    // The doctor MUST be denied the admin route (role gate)
    cy.visit('/admin/users');
    cy.url({ timeout: 15000 }).should('include', '/health');
  });
});
