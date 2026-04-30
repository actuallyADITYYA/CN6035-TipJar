describe('Tip Page', () => {
  beforeEach(() => {
    cy.visit('/tip');
  });

  it('should display the Send a Tip heading', () => {
    cy.contains('Send a Tip');
  });

  it('should show a connect wallet warning when not authenticated', () => {
    cy.contains('connect your wallet');
  });

  it('should have the page title', () => {
    cy.title().should('include', 'Send Tip');
  });
});
