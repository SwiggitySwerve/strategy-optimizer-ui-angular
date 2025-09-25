/// <reference types="cypress" />

describe('Keyboard accessibility on strategies directory', () => {
  beforeEach(() => {
    cy.intercept('GET', '**/strategies', { fixture: 'strategies.json' }).as('getStrategies');
    cy.visit('/strategies');
    cy.wait('@getStrategies');
  });

  it('opens card via keyboard and context menu with Enter/Space', () => {
    cy.get('.strategy-grid .strategy-card').first().focus().type('{enter}');
    cy.url().should('match', /\/strategies\//);
    cy.go('back');
    cy.wait('@getStrategies');

    cy.contains('.strategy-card', 'Alpha Strategy').as('alpha');
    cy.get('@alpha').find('.more-btn').focus().type('{enter}');
    cy.get('@alpha').find('.card-menu .menu-item').contains('Open').focus().type('{enter}');
    cy.url().should('match', /\/strategies\//);
  });
});


