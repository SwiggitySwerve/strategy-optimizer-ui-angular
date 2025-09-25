describe('Campaign Execution Workflow', () => {
  beforeEach(() => {
    // Mock authentication
    cy.intercept('GET', '**/api/auth/me', {
      statusCode: 200,
      body: {
        user: {
          id: '1',
          email: 'test@example.com',
          name: 'Test User',
          roles: ['user']
        }
      }
    }).as('authCheck');

    // Mock campaigns API
    cy.intercept('GET', '**/api/v1/campaigns', {
      statusCode: 200,
      body: {
        data: [
          {
            id: '1',
            name: 'RSI Optimization Campaign',
            description: 'Optimize RSI parameters',
            status: 'running',
            strategy_id: '1',
            created_at: '2024-01-01T00:00:00Z',
            updated_at: '2024-01-01T00:00:00Z',
            progress: 65,
            best_result: 12.5,
            total_strategies: 100,
            completed_strategies: 65,
            start_date: '2024-01-01T00:00:00Z',
            end_date: null
          }
        ],
        message: 'Success',
        success: true
      }
    }).as('getCampaigns');

    // Mock campaign creation
    cy.intercept('POST', '**/api/v1/campaigns', {
      statusCode: 201,
      body: {
        data: {
          id: '2',
          name: 'MACD Optimization Campaign',
          description: 'Optimize MACD parameters',
          status: 'pending',
          strategy_id: '2',
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
          progress: 0,
          best_result: 0,
          total_strategies: 50,
          completed_strategies: 0,
          start_date: null,
          end_date: null
        },
        message: 'Campaign created successfully',
        success: true
      }
    }).as('createCampaign');

    // Mock campaign start
    cy.intercept('POST', '**/api/v1/campaigns/2/start', {
      statusCode: 200,
      body: {
        data: {
          id: '2',
          name: 'MACD Optimization Campaign',
          status: 'running',
          start_date: '2024-01-01T00:00:00Z'
        },
        message: 'Campaign started successfully',
        success: true
      }
    }).as('startCampaign');

    // Mock campaign stop
    cy.intercept('POST', '**/api/v1/campaigns/1/stop', {
      statusCode: 200,
      body: {
        data: {
          id: '1',
          name: 'RSI Optimization Campaign',
          status: 'completed',
          end_date: '2024-01-01T00:00:00Z'
        },
        message: 'Campaign stopped successfully',
        success: true
      }
    }).as('stopCampaign');

    // Mock campaign results
    cy.intercept('GET', '**/api/v1/campaigns/1/results', {
      statusCode: 200,
      body: {
        data: [
          {
            id: '1',
            strategy_parameters: { rsi_period: 14, overbought: 70, oversold: 30 },
            performance_metrics: {
              total_return: 12.5,
              sharpe_ratio: 1.8,
              max_drawdown: 8.2,
              win_rate: 65.5
            },
            backtest_results: {
              start_date: '2023-01-01',
              end_date: '2023-12-31',
              total_trades: 150
            }
          }
        ],
        message: 'Success',
        success: true
      }
    }).as('getCampaignResults');
  });

  it('should display campaigns list with running campaigns', () => {
    cy.visit('/campaigns');
    cy.wait('@authCheck');
    cy.wait('@getCampaigns');

    // Check page title
    cy.get('h1').should('contain', 'Optimization Campaigns');

    // Check if campaigns table/list is displayed
    cy.contains('RSI Optimization Campaign').should('be.visible');
    cy.contains('Running').should('be.visible');
    cy.contains('65%').should('be.visible');
    cy.contains('12.5%').should('be.visible');
  });

  it('should create a new optimization campaign', () => {
    cy.visit('/campaigns');
    cy.wait('@authCheck');
    cy.wait('@getCampaigns');

    // Click create new campaign button
    cy.contains('Create Campaign').click();

    // Fill in campaign form
    cy.get('input[name="name"]').type('MACD Optimization Campaign');
    cy.get('textarea[name="description"]').type('Optimize MACD parameters');
    cy.get('select[name="strategy"]').select('2'); // MACD strategy
    cy.get('input[name="total_strategies"]').type('50');

    // Submit form
    cy.get('button[type="submit"]').click();

    // Wait for API call and verify success
    cy.wait('@createCampaign');

    // Should show success message
    cy.contains('Campaign created successfully').should('be.visible');

    // Should show new campaign in list
    cy.contains('MACD Optimization Campaign').should('be.visible');
    cy.contains('Pending').should('be.visible');
  });

  it('should start a pending campaign', () => {
    // First create a campaign
    cy.visit('/campaigns');
    cy.wait('@authCheck');
    cy.wait('@getCampaigns');

    cy.contains('Create Campaign').click();
    cy.get('input[name="name"]').type('MACD Optimization Campaign');
    cy.get('textarea[name="description"]').type('Optimize MACD parameters');
    cy.get('select[name="strategy"]').select('2');
    cy.get('input[name="total_strategies"]').type('50');
    cy.get('button[type="submit"]').click();
    cy.wait('@createCampaign');

    // Now start the campaign
    cy.contains('MACD Optimization Campaign')
      .parent()
      .find('button')
      .contains('Start')
      .click();

    // Confirm start action
    cy.contains('Start Campaign').should('be.visible');
    cy.get('button').contains('Start').click();

    // Wait for API call and verify success
    cy.wait('@startCampaign');

    // Should show success message and updated status
    cy.contains('Campaign started successfully').should('be.visible');
    cy.contains('Running').should('be.visible');
  });

  it('should stop a running campaign', () => {
    cy.visit('/campaigns');
    cy.wait('@authCheck');
    cy.wait('@getCampaigns');

    // Find and click stop button for running campaign
    cy.contains('RSI Optimization Campaign')
      .parent()
      .find('button')
      .contains('Stop')
      .click();

    // Confirm stop action
    cy.contains('Stop Campaign').should('be.visible');
    cy.contains('Are you sure you want to stop this campaign?').should('be.visible');
    cy.get('button').contains('Stop').click();

    // Wait for API call and verify success
    cy.wait('@stopCampaign');

    // Should show success message and updated status
    cy.contains('Campaign stopped successfully').should('be.visible');
    cy.contains('Completed').should('be.visible');
  });

  it('should display campaign progress and real-time updates', () => {
    cy.visit('/campaigns');
    cy.wait('@authCheck');
    cy.wait('@getCampaigns');

    // Check progress bar is displayed
    cy.contains('RSI Optimization Campaign')
      .parent()
      .find('.progress-bar')
      .should('be.visible');

    // Check progress percentage
    cy.contains('65%').should('be.visible');

    // Check statistics
    cy.contains('65 / 100').should('be.visible'); // completed/total
    cy.contains('12.5%').should('be.visible'); // best result

    // Mock WebSocket progress updates
    cy.intercept('GET', '**/api/v1/campaigns/1/progress', {
      statusCode: 200,
      body: {
        progress: 75,
        completed_strategies: 75,
        best_result: 14.2
      }
    }).as('getProgress');

    // Trigger progress update
    cy.contains('Refresh').click();
    cy.wait('@getProgress');

    // Should show updated progress
    cy.contains('75%').should('be.visible');
    cy.contains('14.2%').should('be.visible');
  });

  it('should view campaign results and performance metrics', () => {
    cy.visit('/campaigns');
    cy.wait('@authCheck');
    cy.wait('@getCampaigns');

    // Click on campaign to view details
    cy.contains('RSI Optimization Campaign').click();

    // Should navigate to campaign detail page
    cy.url().should('include', '/campaigns/1');

    // Wait for results to load
    cy.wait('@getCampaignResults');

    // Check results are displayed
    cy.contains('Campaign Results').should('be.visible');
    cy.contains('12.5%').should('be.visible'); // total return
    cy.contains('1.8').should('be.visible'); // sharpe ratio
    cy.contains('8.2%').should('be.visible'); // max drawdown
    cy.contains('65.5%').should('be.visible'); // win rate

    // Check strategy parameters
    cy.contains('RSI Period: 14').should('be.visible');
    cy.contains('Overbought: 70').should('be.visible');
    cy.contains('Oversold: 30').should('be.visible');
  });

  it('should validate campaign form fields', () => {
    cy.visit('/campaigns');
    cy.wait('@authCheck');
    cy.wait('@getCampaigns');

    // Click create new campaign button
    cy.contains('Create Campaign').click();

    // Submit empty form
    cy.get('button[type="submit"]').click();

    // Should show validation errors
    cy.contains('Name is required').should('be.visible');
    cy.contains('Strategy is required').should('be.visible');

    // Fill only name and submit
    cy.get('input[name="name"]').type('Test Campaign');
    cy.get('button[type="submit"]').click();

    // Should show error for missing strategy
    cy.contains('Strategy is required').should('be.visible');
  });

  it('should handle campaign errors gracefully', () => {
    // Mock campaign creation failure
    cy.intercept('POST', '**/api/v1/campaigns', {
      statusCode: 400,
      body: {
        message: 'Invalid strategy parameters',
        errors: {
          total_strategies: 'Must be between 10 and 1000'
        }
      }
    }).as('createCampaignError');

    cy.visit('/campaigns');
    cy.wait('@authCheck');
    cy.wait('@getCampaigns');

    // Try to create campaign with invalid data
    cy.contains('Create Campaign').click();
    cy.get('input[name="name"]').type('Invalid Campaign');
    cy.get('select[name="strategy"]').select('2');
    cy.get('input[name="total_strategies"]').type('5'); // Invalid: too small
    cy.get('button[type="submit"]').click();

    // Wait for error response
    cy.wait('@createCampaignError');

    // Should show error message
    cy.contains('Invalid strategy parameters').should('be.visible');
    cy.contains('Must be between 10 and 1000').should('be.visible');
  });
});
