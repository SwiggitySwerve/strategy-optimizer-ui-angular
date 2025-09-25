/// <reference types="cypress" />

describe('Breadcrumb click-through and routes', () => {
  it('clicking Strategies crumb returns to directory', () => {
    cy.intercept('GET', '**/strategies', { fixture: 'strategies.json' }).as('getStrategies');
    cy.intercept('GET', '**/strategies/a', { fixture: 'strategies.json' }).as('getA');

    cy.visit('/strategies/a');
    cy.get('.nav-breadcrumbs').contains('Strategies').click();
    cy.wait('@getStrategies');
    cy.url().should('match', /\/strategies$/);
  });

  it('builder sub-route still shows strategy name', () => {
    cy.intercept('GET', '**/strategies/a', {
      id: 'a', name: 'Alpha Strategy', description: '', status: 'active', strategy_type: 'trend_following',
      parameters: {}, flow_data: { nodes: [], connections: [] }, created_at: '2024-01-01T00:00:00.000Z', updated_at: '2024-01-02T00:00:00.000Z', created_by: 'user', version: 1
    }).as('getA');
    cy.visit('/strategies/a/builder');
    cy.wait('@getA');
    cy.get('.nav-breadcrumbs').contains('Alpha Strategy');
  });
});


