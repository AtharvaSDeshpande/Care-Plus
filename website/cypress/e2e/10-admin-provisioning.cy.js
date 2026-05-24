/**
 * Admin provisioning + audit.
 *
 * The seeded owner signs in, then:
 *   1. Provisions a brand-new doctor account via the form
 *   2. Sees the new doctor appear in the directory
 *   3. Visits the audit log and confirms it isn't empty
 */
describe('Admin provisioning', () => {
  it('owner creates a doctor, sees them in the directory, and the audit log records it', () => {
    const stamp = Date.now();
    const email = `e2e+dr-${stamp}@careplus.test`;
    const name = `Dr. E2E ${stamp}`;

    cy.apiLogin('admin@careplus.com', 'adim@123');
    cy.visit('/admin/doctors');
    cy.contains(/Doctors directory/i, { timeout: 10000 }).should('be.visible');

    cy.contains('button', /Add doctor/i).click();
    cy.contains('label', /Full name/i).parent().find('input').type(name);
    cy.contains('label', /^Email/i).parent().find('input').type(email);
    cy.contains('label', /Temporary password/i).parent().find('input').type('Doctor@123');
    cy.contains('label', /Specialty/i).parent().find('input').type('General Medicine');
    cy.contains('label', /License number/i).parent().find('input').type(`LIC-${stamp}`);
    cy.contains('button', /Create doctor/i).click();

    // Directory refreshes; the new doctor row should land in the table
    cy.contains(name, { timeout: 10000 }).should('be.visible');

    // Audit log shows the provisioning event
    cy.visit('/admin/audit');
    cy.contains(/Audit log/i, { timeout: 10000 }).should('be.visible');
    // The provisioning is logged with an action containing "doctor"
    cy.contains(/doctor/i).should('exist');
  });
});
