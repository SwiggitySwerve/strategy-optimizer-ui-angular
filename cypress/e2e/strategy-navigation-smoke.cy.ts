describe('Strategy Navigation Smoke Test', () => {
  beforeEach(() => {
    // Simple mock data for smoke testing
    cy.intercept('GET', '**/strategies', {
      statusCode: 200,
      body: [
        {
          id: 'smoke-test-strategy',
          name: 'Smoke Test Strategy',
          description: 'A strategy for smoke testing navigation',
          status: 'draft',
          createdAt: '2023-01-01T00:00:00Z',
          updatedAt: '2023-01-01T00:00:00Z',
          tags: ['smoke', 'test'],
          performance: {
            totalPnL: 0,
            winRate: 0,
            totalTrades: 0,
            maxDrawdown: 0,
            sharpeRatio: 0,
            startDate: '2023-01-01T00:00:00Z',
            endDate: '2023-01-01T00:00:00Z'
          },
          flow_data: { nodes: [], connections: [] }
        }
      ]
    }).as('getStrategies');

    cy.intercept('GET', '**/strategies/smoke-test-strategy', {
      statusCode: 200,
      body: {
        id: 'smoke-test-strategy',
        name: 'Smoke Test Strategy',
        description: 'A strategy for smoke testing navigation',
        status: 'draft',
        createdAt: '2023-01-01T00:00:00Z',
        updatedAt: '2023-01-01T00:00:00Z',
        tags: ['smoke', 'test'],
        performance: {
          totalPnL: 0,
          winRate: 0,
          totalTrades: 0,
          maxDrawdown: 0,
          sharpeRatio: 0,
          startDate: '2023-01-01T00:00:00Z',
          endDate: '2023-01-01T00:00:00Z'
        },
        flow_data: { nodes: [], connections: [] }
      }
    }).as('getSmokeStrategy');

    cy.visit('/strategies');
    cy.wait('@getStrategies');
  });

  it('should navigate from strategy directory to strategy builder', () => {
    // Verify strategy card is visible
    cy.get('[data-cy="strategy-card"]').should('be.visible');
    cy.contains('Smoke Test Strategy').should('be.visible');
    
    // Click on the strategy card
    cy.get('[data-cy="strategy-card"]').click();
    
    // Verify navigation to strategy builder
    cy.url().should('include', '/strategies/smoke-test-strategy');
    cy.wait('@getSmokeStrategy');
    
    // Verify we're on the strategy builder page
    cy.contains('Smoke Test Strategy').should('be.visible');
  });

  it('should navigate to create new strategy page', () => {
    // Click on the create new strategy card
    cy.contains('Create New Strategy').click();
    
    // Verify navigation to new strategy page
    cy.url().should('include', '/strategies/new');
  });
});
