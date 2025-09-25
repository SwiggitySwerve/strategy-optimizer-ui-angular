describe('Strategy Navigation Test', () => {
  beforeEach(() => {
    // Mock strategies data
    cy.intercept('GET', '**/strategies', {
      statusCode: 200,
      body: [
        {
          id: 'test-strategy-1',
          name: 'Test Strategy 1',
          description: 'A test strategy for navigation testing',
          status: 'draft',
          createdAt: '2023-01-01T00:00:00Z',
          updatedAt: '2023-01-01T00:00:00Z',
          tags: ['test', 'navigation'],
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

    cy.visit('/strategies');
    cy.wait('@getStrategies');
  });

  it('should navigate to strategy builder when clicking on strategy card', () => {
    // Check if strategy card is visible
    cy.get('[data-cy="strategy-card"]').should('be.visible');
    
    // Click on the strategy card
    cy.get('[data-cy="strategy-card"]').first().click();
    
    // Check if URL changed to strategy builder route
    cy.url().should('include', '/strategies/test-strategy-1');
    
    // Take a screenshot to verify the navigation
    cy.screenshot('strategy-navigation-success');
  });

  it('should show console logs when clicking strategy card', () => {
    // Enable console logging
    cy.window().then((win) => {
      cy.spy(win.console, 'log').as('consoleLog');
    });

    // Click on the strategy card
    cy.get('[data-cy="strategy-card"]').first().click();
    
    // Check if console logs were called
    cy.get('@consoleLog').should('have.been.calledWith', '🎯 Strategy card clicked:');
    cy.get('@consoleLog').should('have.been.calledWith', '📤 Emitting cardClick event with strategy ID:');
    cy.get('@consoleLog').should('have.been.calledWith', '🚀 openStrategy called with strategy:');
    cy.get('@consoleLog').should('have.been.calledWith', '📍 Navigating to:');
  });
});
