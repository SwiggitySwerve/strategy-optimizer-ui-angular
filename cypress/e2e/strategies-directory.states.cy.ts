/// <reference types="cypress" />

describe('Strategies Directory states', () => {
  it('empty state shows CTA to create new', () => {
    cy.intercept('GET', '**/strategies', []).as('getEmpty');
    cy.visit('/strategies');
    cy.wait('@getEmpty');
    cy.contains('No Strategies Yet');
    cy.contains('Create Your First Strategy').click();
    cy.url().should('match', /\/strategies\/new$/);
  });

  it('error state shows retry and recovers', () => {
    cy.intercept('GET', '**/strategies', { statusCode: 500, body: { message: 'error' } }).as('getFail');
    cy.visit('/strategies');
    cy.wait('@getFail');
    cy.contains('Failed to Load Strategies');
    // Next call succeeds
    cy.intercept('GET', '**/strategies', { fixture: 'strategies.json' }).as('getOk');
    cy.contains('Try Again').click();
    cy.wait('@getOk');
    cy.get('.strategy-grid .strategy-card').should('have.length.at.least', 1);
  });

  it('slow load displays skeletons until results arrive', () => {
    cy.intercept('GET', '**/strategies', (req) => {
      req.on('response', (res) => {});
      setTimeout(() => req.reply({ fixture: 'strategies.json' }), 800);
    }).as('getSlow');
    cy.visit('/strategies');
    cy.get('.skeleton-grid').should('be.visible');
    cy.wait('@getSlow');
    cy.get('.skeleton-grid').should('not.exist');
    cy.get('.strategy-grid .strategy-card').should('have.length.at.least', 1);
  });
});


