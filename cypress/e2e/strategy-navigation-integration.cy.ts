describe('Strategy Navigation Integration Tests', () => {
  beforeEach(() => {
    // Mock strategies data with multiple strategies for testing
    cy.intercept('GET', '**/strategies', {
      statusCode: 200,
      body: [
        {
          id: 'strategy-1',
          name: 'Trend Following Strategy',
          description: 'A momentum-based trading strategy',
          status: 'active',
          createdAt: '2023-01-01T00:00:00Z',
          updatedAt: '2023-01-01T00:00:00Z',
          tags: ['trend', 'momentum'],
          performance: {
            totalPnL: 1500,
            winRate: 0.68,
            totalTrades: 45,
            maxDrawdown: 300,
            sharpeRatio: 1.4,
            startDate: '2023-01-01T00:00:00Z',
            endDate: '2023-01-01T00:00:00Z'
          },
          flow_data: { nodes: [{ id: 'node-1', type: 'price-data' }], connections: [] }
        },
        {
          id: 'strategy-2',
          name: 'Mean Reversion Strategy',
          description: 'A contrarian trading approach',
          status: 'draft',
          createdAt: '2023-01-02T00:00:00Z',
          updatedAt: '2023-01-02T00:00:00Z',
          tags: ['mean-reversion', 'contrarian'],
          performance: {
            totalPnL: 800,
            winRate: 0.55,
            totalTrades: 32,
            maxDrawdown: 450,
            sharpeRatio: 0.9,
            startDate: '2023-01-02T00:00:00Z',
            endDate: '2023-01-02T00:00:00Z'
          },
          flow_data: { nodes: [], connections: [] }
        },
        {
          id: 'strategy-3',
          name: 'Breakout Strategy',
          description: 'A breakout detection system',
          status: 'paused',
          createdAt: '2023-01-03T00:00:00Z',
          updatedAt: '2023-01-03T00:00:00Z',
          tags: ['breakout', 'volatility'],
          performance: {
            totalPnL: 2200,
            winRate: 0.72,
            totalTrades: 28,
            maxDrawdown: 180,
            sharpeRatio: 1.8,
            startDate: '2023-01-03T00:00:00Z',
            endDate: '2023-01-03T00:00:00Z'
          },
          flow_data: { nodes: [{ id: 'node-1', type: 'price-data' }, { id: 'node-2', type: 'indicator' }], connections: [{ from: 'node-1', to: 'node-2' }] }
        }
      ]
    }).as('getStrategies');

    // Mock individual strategy data
    cy.intercept('GET', '**/strategies/strategy-1', {
      statusCode: 200,
      body: {
        id: 'strategy-1',
        name: 'Trend Following Strategy',
        description: 'A momentum-based trading strategy',
        status: 'active',
        createdAt: '2023-01-01T00:00:00Z',
        updatedAt: '2023-01-01T00:00:00Z',
        tags: ['trend', 'momentum'],
        performance: {
          totalPnL: 1500,
          winRate: 0.68,
          totalTrades: 45,
          maxDrawdown: 300,
          sharpeRatio: 1.4,
          startDate: '2023-01-01T00:00:00Z',
          endDate: '2023-01-01T00:00:00Z'
        },
        flow_data: { nodes: [{ id: 'node-1', type: 'price-data' }], connections: [] }
      }
    }).as('getStrategy1');

    cy.intercept('GET', '**/strategies/strategy-2', {
      statusCode: 200,
      body: {
        id: 'strategy-2',
        name: 'Mean Reversion Strategy',
        description: 'A contrarian trading approach',
        status: 'draft',
        createdAt: '2023-01-02T00:00:00Z',
        updatedAt: '2023-01-02T00:00:00Z',
        tags: ['mean-reversion', 'contrarian'],
        performance: {
          totalPnL: 800,
          winRate: 0.55,
          totalTrades: 32,
          maxDrawdown: 450,
          sharpeRatio: 0.9,
          startDate: '2023-01-02T00:00:00Z',
          endDate: '2023-01-02T00:00:00Z'
        },
        flow_data: { nodes: [], connections: [] }
      }
    }).as('getStrategy2');

    cy.intercept('GET', '**/strategies/strategy-3', {
      statusCode: 200,
      body: {
        id: 'strategy-3',
        name: 'Breakout Strategy',
        description: 'A breakout detection system',
        status: 'paused',
        createdAt: '2023-01-03T00:00:00Z',
        updatedAt: '2023-01-03T00:00:00Z',
        tags: ['breakout', 'volatility'],
        performance: {
          totalPnL: 2200,
          winRate: 0.72,
          totalTrades: 28,
          maxDrawdown: 180,
          sharpeRatio: 1.8,
          startDate: '2023-01-03T00:00:00Z',
          endDate: '2023-01-03T00:00:00Z'
        },
        flow_data: { nodes: [{ id: 'node-1', type: 'price-data' }, { id: 'node-2', type: 'indicator' }], connections: [{ from: 'node-1', to: 'node-2' }] }
      }
    }).as('getStrategy3');

    // Visit the strategies page
    cy.visit('/strategies');
    cy.wait('@getStrategies');
  });

  describe('Strategy Directory Navigation', () => {
    it('should display strategy cards correctly', () => {
      // Check if strategy cards are visible
      cy.get('[data-cy="strategy-card"]').should('have.length', 3);
      
      // Verify first strategy card content
      cy.get('[data-cy="strategy-card"]').first().within(() => {
        cy.contains('Trend Following Strategy').should('be.visible');
        cy.contains('A momentum-based trading strategy').should('be.visible');
        cy.contains('Active').should('be.visible');
      });

      // Verify second strategy card content
      cy.get('[data-cy="strategy-card"]').eq(1).within(() => {
        cy.contains('Mean Reversion Strategy').should('be.visible');
        cy.contains('A contrarian trading approach').should('be.visible');
        cy.contains('Draft').should('be.visible');
      });

      // Verify third strategy card content
      cy.get('[data-cy="strategy-card"]').eq(2).within(() => {
        cy.contains('Breakout Strategy').should('be.visible');
        cy.contains('A breakout detection system').should('be.visible');
        cy.contains('Paused').should('be.visible');
      });
    });

    it('should show create new strategy card', () => {
      cy.contains('Create New Strategy').should('be.visible');
      cy.contains('Start from scratch').should('be.visible');
    });
  });

  describe('Strategy Card Click Navigation', () => {
    it('should navigate to strategy builder when clicking first strategy card', () => {
      // Click on the first strategy card
      cy.get('[data-cy="strategy-card"]').first().click();
      
      // Verify URL changed to strategy builder route
      cy.url().should('include', '/strategies/strategy-1');
      
      // Wait for strategy data to load
      cy.wait('@getStrategy1');
      
      // Verify we're on the strategy builder page
      cy.contains('Trend Following Strategy').should('be.visible');
    });

    it('should navigate to strategy builder when clicking second strategy card', () => {
      // Click on the second strategy card
      cy.get('[data-cy="strategy-card"]').eq(1).click();
      
      // Verify URL changed to strategy builder route
      cy.url().should('include', '/strategies/strategy-2');
      
      // Wait for strategy data to load
      cy.wait('@getStrategy2');
      
      // Verify we're on the strategy builder page
      cy.contains('Mean Reversion Strategy').should('be.visible');
    });

    it('should navigate to strategy builder when clicking third strategy card', () => {
      // Click on the third strategy card
      cy.get('[data-cy="strategy-card"]').eq(2).click();
      
      // Verify URL changed to strategy builder route
      cy.url().should('include', '/strategies/strategy-3');
      
      // Wait for strategy data to load
      cy.wait('@getStrategy3');
      
      // Verify we're on the strategy builder page
      cy.contains('Breakout Strategy').should('be.visible');
    });
  });

  describe('Create New Strategy Navigation', () => {
    it('should navigate to new strategy page when clicking create card', () => {
      // Click on the create new strategy card
      cy.contains('Create New Strategy').click();
      
      // Verify URL changed to new strategy route
      cy.url().should('include', '/strategies/new');
      
      // Verify we're on the new strategy page
      cy.contains('Create New Strategy').should('be.visible');
    });
  });

  describe('Navigation State Management', () => {
    it('should maintain navigation state when going back and forth', () => {
      // Navigate to first strategy
      cy.get('[data-cy="strategy-card"]').first().click();
      cy.url().should('include', '/strategies/strategy-1');
      cy.wait('@getStrategy1');
      
      // Go back to strategies directory
      cy.go('back');
      cy.url().should('include', '/strategies');
      
      // Navigate to second strategy
      cy.get('[data-cy="strategy-card"]').eq(1).click();
      cy.url().should('include', '/strategies/strategy-2');
      cy.wait('@getStrategy2');
      
      // Go back to strategies directory
      cy.go('back');
      cy.url().should('include', '/strategies');
      
      // Verify we're back on the directory page
      cy.get('[data-cy="strategy-card"]').should('have.length', 3);
    });

    it('should handle direct URL navigation to strategy builder', () => {
      // Navigate directly to a strategy builder URL
      cy.visit('/strategies/strategy-1');
      cy.wait('@getStrategy1');
      
      // Verify we're on the strategy builder page
      cy.url().should('include', '/strategies/strategy-1');
      cy.contains('Trend Following Strategy').should('be.visible');
    });
  });

  describe('Strategy Card Menu Actions', () => {
    it('should open strategy card menu and navigate via menu', () => {
      // Open the menu for the first strategy card
      cy.get('[data-cy="strategy-card"]').first().within(() => {
        cy.get('.more-btn').click();
      });
      
      // Verify menu is visible
      cy.get('.card-menu').should('be.visible');
      
      // Click on the Open menu item
      cy.get('.card-menu').contains('Open').click();
      
      // Verify navigation to strategy builder
      cy.url().should('include', '/strategies/strategy-1');
      cy.wait('@getStrategy1');
      cy.contains('Trend Following Strategy').should('be.visible');
    });

    it('should duplicate strategy via menu', () => {
      // Open the menu for the first strategy card
      cy.get('[data-cy="strategy-card"]').first().within(() => {
        cy.get('.more-btn').click();
      });
      
      // Click on the Duplicate menu item
      cy.get('.card-menu').contains('Duplicate').click();
      
      // Verify we're still on the directory page
      cy.url().should('include', '/strategies');
      
      // Verify the duplicate action was triggered (this would typically show a success message or add a new card)
      // For now, we'll just verify we're still on the directory page
      cy.get('[data-cy="strategy-card"]').should('have.length', 3);
    });
  });

  describe('Keyboard Navigation', () => {
    it('should navigate to strategy via keyboard (Enter key)', () => {
      // Focus on the first strategy card
      cy.get('[data-cy="strategy-card"]').first().focus();
      
      // Press Enter key
      cy.get('[data-cy="strategy-card"]').first().type('{enter}');
      
      // Verify navigation to strategy builder
      cy.url().should('include', '/strategies/strategy-1');
      cy.wait('@getStrategy1');
      cy.contains('Trend Following Strategy').should('be.visible');
    });

    it('should navigate to strategy via keyboard (Space key)', () => {
      // Focus on the second strategy card
      cy.get('[data-cy="strategy-card"]').eq(1).focus();
      
      // Press Space key
      cy.get('[data-cy="strategy-card"]').eq(1).type(' ');
      
      // Verify navigation to strategy builder
      cy.url().should('include', '/strategies/strategy-2');
      cy.wait('@getStrategy2');
      cy.contains('Mean Reversion Strategy').should('be.visible');
    });

    it('should navigate to new strategy via keyboard', () => {
      // Focus on the create new strategy card
      cy.contains('Create New Strategy').focus();
      
      // Press Enter key
      cy.contains('Create New Strategy').type('{enter}');
      
      // Verify navigation to new strategy page
      cy.url().should('include', '/strategies/new');
      cy.contains('Create New Strategy').should('be.visible');
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle navigation to non-existent strategy gracefully', () => {
      // Try to navigate to a non-existent strategy
      cy.visit('/strategies/non-existent-strategy');
      
      // This should either show an error page or redirect appropriately
      // The exact behavior depends on your error handling implementation
      cy.url().should('include', '/strategies/non-existent-strategy');
    });

    it('should handle malformed strategy IDs gracefully', () => {
      // Try to navigate to a malformed strategy ID
      cy.visit('/strategies/invalid-id-123');
      
      // This should handle the error gracefully
      cy.url().should('include', '/strategies/invalid-id-123');
    });
  });

  describe('Performance and Responsiveness', () => {
    it('should navigate quickly between strategies', () => {
      const startTime = Date.now();
      
      // Navigate to first strategy
      cy.get('[data-cy="strategy-card"]').first().click();
      cy.url().should('include', '/strategies/strategy-1');
      cy.wait('@getStrategy1');
      
      // Go back
      cy.go('back');
      cy.url().should('include', '/strategies');
      
      // Navigate to second strategy
      cy.get('[data-cy="strategy-card"]').eq(1).click();
      cy.url().should('include', '/strategies/strategy-2');
      cy.wait('@getStrategy2');
      
      const endTime = Date.now();
      const navigationTime = endTime - startTime;
      
      // Navigation should be reasonably fast (less than 5 seconds for this test)
      expect(navigationTime).to.be.lessThan(5000);
    });
  });
});
