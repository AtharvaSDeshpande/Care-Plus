/**
 * Lab + receptionist portals.
 *
 * Two short specs that confirm each role lands on its portal home and
 * sees its primary widget.
 */
describe('Lab portal', () => {
  it('logs the lab in and renders the pipeline', () => {
    cy.apiLogin('apex.labs@careplus.com', 'Lab@1234');
    cy.visit('/');
    cy.url({ timeout: 15000 }).should('include', '/lab');
    cy.contains(/Today.*pipeline/i, { timeout: 10000 }).should('be.visible');
  });

  it('shared /lab view for a care-nurse', () => {
    cy.apiLogin('nurse.lalitha@careplus.com', 'Nurse@123');
    cy.visit('/lab');
    cy.contains(/Today.*pipeline/i, { timeout: 10000 }).should('be.visible');
  });
});

describe('Receptionist portal', () => {
  it('logs the receptionist in and renders today appointments', () => {
    cy.apiLogin('reception@careplus.com', 'Recep@123');
    cy.visit('/');
    cy.url({ timeout: 15000 }).should('include', '/reception');
    cy.contains(/Today.*appointments/i, { timeout: 10000 }).should('be.visible');
  });
});
