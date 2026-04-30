describe('Navigation', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should load the home page', () => {
    cy.contains('Ethereum Boilerplate');
  });

  it('should navigate to the Tip page', () => {
    cy.contains('Tip').click();
    cy.url().should('include', '/tip');
    cy.contains('Send a Tip');
  });

  it('should navigate to the Dashboard page', () => {
    cy.contains('Dashboard').click();
    cy.url().should('include', '/dashboard');
    cy.contains('Dashboard');
  });

  it('should navigate to the Transactions page', () => {
    cy.contains('Transactions').click();
    cy.url().should('include', '/transactions');
    cy.contains('Transactions');
  });

  it('should navigate to the Profile page', () => {
    cy.contains('Profile').click();
    cy.url().should('include', '/profile');
    cy.contains('Profile');
  });

  it('should show Connect Wallet button', () => {
    cy.contains('Connect Wallet');
  });
});
