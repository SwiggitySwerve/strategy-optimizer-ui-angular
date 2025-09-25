/// <reference types="cypress" />

describe('Accessibility checks', () => {
  it('directory page has no obvious violations', () => {
    cy.intercept('GET', '**/strategies', { fixture: 'strategies.json' }).as('getStrategies');
    cy.visit('/strategies');
    cy.wait('@getStrategies');
    cy.injectAxe();
    cy.checkA11y(undefined, { runOnly: ['wcag2a', 'wcag2aa'] });
  });

  it('builder page has no obvious violations', () => {
    cy.intercept('GET', '**/strategies/a', { fixture: 'strategies.json' }).as('getStrategy');
    cy.visit('/strategies/a');
    cy.injectAxe();
    cy.checkA11y(undefined, { runOnly: ['wcag2a', 'wcag2aa'] });
  });
});


