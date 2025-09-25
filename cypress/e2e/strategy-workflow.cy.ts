describe('Strategy Creation and Management Workflow', () => {
  beforeEach(() => {
    // Mock authentication (if needed)
    cy.intercept('GET', '**/auth/me', {
      statusCode: 200,
      body: {
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        role: 'user'
      }
    }).as('authCheck');

    // Mock strategies API (matches Angular API service endpoints)
    cy.intercept('GET', '**/strategies', {
      statusCode: 200,
      body: [
        {
          id: '1',
          name: 'Existing RSI Strategy',
          description: 'A test RSI strategy',
          status: 'active',
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
          author: 'user1',
          version: '1.0.0'
        }
      ]
    }).as('getStrategies');

    // Mock strategy creation
    cy.intercept('POST', '**/strategies', {
      statusCode: 201,
      body: {
        id: '2',
        name: 'New MACD Strategy',
        description: 'MACD crossover strategy',
        status: 'draft',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        author: 'user1',
        version: '1.0.0'
      }
    }).as('createStrategy');

    // Mock strategy update
    cy.intercept('PUT', '**/strategies/1', {
      statusCode: 200,
      body: {
        id: '1',
        name: 'Updated RSI Strategy',
        description: 'Updated RSI strategy description',
        status: 'active',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        author: 'user1',
        version: '1.0.1'
      }
    }).as('updateStrategy');

    // Mock strategy deletion
    cy.intercept('DELETE', '**/strategies/1', {
      statusCode: 204
    }).as('deleteStrategy');

    // Mock node templates
    cy.intercept('GET', '**/strategies/templates/nodes', {
      statusCode: 200,
      body: [
        {
          id: 'price-data',
          name: 'Price Data',
          type: 'data',
          category: 'Data Sources',
          description: 'Historical price data source'
        },
        {
          id: 'sma-indicator',
          name: 'Simple Moving Average',
          type: 'indicator',
          category: 'Technical Indicators',
          description: 'SMA indicator'
        }
      ]
    }).as('getNodeTemplates');

    // Mock strategy templates
    cy.intercept('GET', '**/strategies/templates/strategies', {
      statusCode: 200,
      body: [
        {
          id: 'trend-following',
          name: 'Trend Following Strategy',
          description: 'Follow market trends',
          category: 'Trend',
          difficulty: 'intermediate'
        }
      ]
    }).as('getStrategyTemplates');
  });

  it('should display strategies list with existing strategies', () => {
    cy.visit('/strategies');
    cy.wait('@getStrategies');

    // Check page title - adjust based on actual app structure
    cy.get('h1, .page-title, .strategy-title').should('exist');

    // Check if strategies are displayed
    cy.contains('Existing RSI Strategy').should('be.visible');
    cy.contains('active').should('be.visible');
  });

  it('should create a new strategy successfully', () => {
    cy.visit('/strategies');
    cy.wait('@authCheck');
    cy.wait('@getStrategies');

    // Click create new strategy button
    cy.contains('Create Strategy').click();

    // Fill in strategy form
    cy.get('input[name="name"]').type('New MACD Strategy');
    cy.get('textarea[name="description"]').type('MACD crossover strategy');
    cy.get('select[name="strategy_type"]').select('macd_crossover');

    // Submit form
    cy.get('button[type="submit"]').click();

    // Wait for API call and verify success
    cy.wait('@createStrategy');

    // Should show success message
    cy.contains('Strategy created successfully').should('be.visible');

    // Should redirect or update the list
    cy.contains('New MACD Strategy').should('be.visible');
  });

  it('should edit an existing strategy', () => {
    cy.visit('/strategies');
    cy.wait('@authCheck');
    cy.wait('@getStrategies');

    // Find and click edit button for existing strategy
    cy.contains('Existing RSI Strategy')
      .parent()
      .find('button')
      .contains('Edit')
      .click();

    // Update strategy details
    cy.get('input[name="name"]').clear().type('Updated RSI Strategy');
    cy.get('textarea[name="description"]').clear().type('Updated RSI strategy description');

    // Submit form
    cy.get('button[type="submit"]').click();

    // Wait for API call and verify success
    cy.wait('@updateStrategy');

    // Should show success message and updated data
    cy.contains('Strategy updated successfully').should('be.visible');
    cy.contains('Updated RSI Strategy').should('be.visible');
  });

  it('should delete a strategy with confirmation', () => {
    cy.visit('/strategies');
    cy.wait('@authCheck');
    cy.wait('@getStrategies');

    // Find and click delete button for existing strategy
    cy.contains('Existing RSI Strategy')
      .parent()
      .find('button')
      .contains('Delete')
      .click();

    // Confirm deletion in modal
    cy.contains('Confirm Delete').should('be.visible');
    cy.contains('Are you sure you want to delete this strategy?').should('be.visible');
    cy.get('button').contains('Delete').click();

    // Wait for API call and verify success
    cy.wait('@deleteStrategy');

    // Should show success message
    cy.contains('Strategy deleted successfully').should('be.visible');

    // Strategy should be removed from list
    cy.contains('Existing RSI Strategy').should('not.exist');
  });

  it('should validate strategy form fields', () => {
    cy.visit('/strategies');
    cy.wait('@authCheck');
    cy.wait('@getStrategies');

    // Click create new strategy button
    cy.contains('Create Strategy').click();

    // Submit empty form
    cy.get('button[type="submit"]').click();

    // Should show validation errors
    cy.contains('Name is required').should('be.visible');

    // Fill only name and submit
    cy.get('input[name="name"]').type('Test Strategy');
    cy.get('button[type="submit"]').click();

    // Should show error for missing strategy type
    cy.contains('Strategy type is required').should('be.visible');
  });

  it('should filter and search strategies', () => {
    cy.visit('/strategies');
    cy.wait('@authCheck');
    cy.wait('@getStrategies');

    // Test search functionality
    cy.get('input[placeholder*="search"]').type('RSI');
    cy.contains('Existing RSI Strategy').should('be.visible');

    // Test filter by status
    cy.get('select[name="status"]').select('active');
    cy.contains('Existing RSI Strategy').should('be.visible');

    // Test filter by type
    cy.get('select[name="type"]').select('rsi_mean_reversion');
    cy.contains('Existing RSI Strategy').should('be.visible');
  });
});
