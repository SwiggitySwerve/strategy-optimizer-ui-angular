// ***********************************************************
// This example support/component.ts is processed and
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

// Import Angular testing utilities
import 'cypress/angular';

// Add custom component testing utilities
declare global {
  namespace Cypress {
    interface Chainable {
      mount: typeof import('cypress/angular').mount;
      getByTestId(testId: string): Chainable<JQuery<HTMLElement>>;
      findByTestId(testId: string): Chainable<JQuery<HTMLElement>>;
    }
  }
}

// Add testing library commands for component tests
import '@testing-library/cypress/add-commands';

// Custom command for test IDs
Cypress.Commands.add('getByTestId', (testId: string) => {
  return cy.get(`[data-cy="${testId}"]`);
});

Cypress.Commands.add('findByTestId', { prevSubject: true }, (subject: any, testId: string) => {
  return subject.find(`[data-cy="${testId}"]`);
});
