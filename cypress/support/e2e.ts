// ***********************************************************
// This example support/e2e.ts is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
import './commands';
import 'cypress-axe';

// Trading Strategy Optimization specific commands and utilities
declare global {
  namespace Cypress {
    interface Chainable {
      login(email: string, password: string): Chainable<void>;
      createStrategy(name: string, type: string): Chainable<void>;
      navigateToStrategy(id: string): Chainable<void>;
      waitForApi(): Chainable<void>;
    }
  }
}

// Custom commands for trading strategy testing
Cypress.Commands.add('login', (email: string, password: string) => {
  cy.session([email, password], () => {
    cy.visit('/login');
    cy.get('input[type="email"]').type(email);
    cy.get('input[type="password"]').type(password);
    cy.get('button[type="submit"]').click();
    cy.url().should('not.include', '/login');
  });
});

Cypress.Commands.add('createStrategy', (name: string, type: string) => {
  cy.get('[data-cy="create-strategy-btn"]').click();
  cy.get('[data-cy="strategy-name"]').type(name);
  cy.get('[data-cy="strategy-type"]').select(type);
  cy.get('[data-cy="save-strategy-btn"]').click();
});

Cypress.Commands.add('navigateToStrategy', (id: string) => {
  cy.visit(`/strategies/${id}`);
  cy.get('[data-cy="strategy-details"]').should('be.visible');
});

Cypress.Commands.add('waitForApi', () => {
  cy.intercept('GET', '**/api/**').as('apiCall');
  cy.wait('@apiCall');
});
