// Visual regression tests using Applitools
describe('Visual Regression Tests', () => {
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

    // Mock dashboard data
    cy.intercept('GET', '**/api/dashboard', {
      statusCode: 200,
      body: {
        metrics: {
          totalStrategies: 5,
          activeCampaigns: 2,
          totalReturn: 12.5,
          sharpeRatio: 1.8
        },
        recentStrategies: [
          {
            id: '1',
            name: 'RSI Strategy',
            status: 'active',
            performance: 8.5
          }
        ],
        recentCampaigns: [
          {
            id: '1',
            name: 'Optimization Campaign',
            status: 'running',
            progress: 65,
            bestResult: 14.2
          }
        ]
      }
    }).as('getDashboard');

    // Configure Applitools Eyes
    cy.eyesOpen({
      appName: 'Trading Strategy Optimizer',
      testName: 'Dashboard Visual Test',
      browser: { width: 1200, height: 800 }
    });
  });

  afterEach(() => {
    cy.eyesClose();
  });

  it('should match dashboard visual baseline', () => {
    cy.visit('/dashboard');
    cy.wait('@authCheck');
    cy.wait('@getDashboard');

    // Wait for dashboard to fully load
    cy.contains('Trading Strategy Dashboard').should('be.visible');

    // Take visual snapshot
    cy.eyesCheckWindow({
      tag: 'Dashboard Page',
      target: 'window',
      fully: true
    });
  });

  it('should match navigation menu visual baseline', () => {
    cy.visit('/dashboard');
    cy.wait('@authCheck');

    // Check navigation component
    cy.get('nav').should('be.visible');

    cy.eyesCheckWindow({
      tag: 'Navigation Menu',
      target: 'region',
      selector: 'nav'
    });
  });

  it('should match metrics cards visual baseline', () => {
    cy.visit('/dashboard');
    cy.wait('@authCheck');
    cy.wait('@getDashboard');

    // Check metrics cards
    cy.get('.metric-card').should('have.length.at.least', 4);

    cy.eyesCheckWindow({
      tag: 'Metrics Cards',
      target: 'region',
      selector: '.metric-card'
    });
  });

  it('should match strategy builder canvas visual baseline', () => {
    // Mock strategy data
    cy.intercept('GET', '**/api/v1/strategies', {
      statusCode: 200,
      body: {
        data: [
          {
            id: '1',
            name: 'Test Strategy',
            status: 'active',
            strategy_type: 'rsi_mean_reversion'
          }
        ]
      }
    }).as('getStrategies');

    cy.visit('/strategies');
    cy.wait('@authCheck');
    cy.wait('@getStrategies');

    // Navigate to strategy builder
    cy.contains('Test Strategy').click();

    // Check flow canvas
    cy.get('.flow-canvas').should('be.visible');

    cy.eyesCheckWindow({
      tag: 'Strategy Builder Canvas',
      target: 'region',
      selector: '.flow-canvas'
    });
  });

  it('should match data table visual baseline', () => {
    // Mock strategies data
    cy.intercept('GET', '**/api/v1/strategies', {
      statusCode: 200,
      body: {
        data: [
          {
            id: '1',
            name: 'RSI Strategy',
            status: 'active',
            strategy_type: 'rsi_mean_reversion',
            created_at: '2024-01-01T00:00:00Z'
          },
          {
            id: '2',
            name: 'MACD Strategy',
            status: 'active',
            strategy_type: 'macd_crossover',
            created_at: '2024-01-02T00:00:00Z'
          }
        ]
      }
    }).as('getStrategies');

    cy.visit('/strategies');
    cy.wait('@authCheck');
    cy.wait('@getStrategies');

    // Check data table
    cy.get('table').should('be.visible');

    cy.eyesCheckWindow({
      tag: 'Strategies Data Table',
      target: 'region',
      selector: 'table'
    });
  });

  it('should match form components visual baseline', () => {
    cy.visit('/strategies');
    cy.wait('@authCheck');

    // Click create strategy button
    cy.contains('Create Strategy').click();

    // Check form modal
    cy.get('.modal').should('be.visible');

    cy.eyesCheckWindow({
      tag: 'Strategy Creation Form',
      target: 'region',
      selector: '.modal'
    });
  });

  it('should match chart components visual baseline', () => {
    // Mock results data
    cy.intercept('GET', '**/api/v1/results', {
      statusCode: 200,
      body: {
        data: [
          {
            id: '1',
            campaign_id: '1',
            strategy_name: 'Test Strategy',
            performance_metrics: {
              total_return: 15.8,
              sharpe_ratio: 2.1
            },
            equity_curve: [
              { date: '2023-01-01', equity: 10000 },
              { date: '2023-02-01', equity: 10500 },
              { date: '2023-03-01', equity: 11158 }
            ]
          }
        ]
      }
    }).as('getResults');

    cy.visit('/results');
    cy.wait('@authCheck');
    cy.wait('@getResults');

    // Check chart components
    cy.get('.performance-chart').should('be.visible');

    cy.eyesCheckWindow({
      tag: 'Performance Chart',
      target: 'region',
      selector: '.performance-chart'
    });
  });

  it('should match mobile responsive layout', () => {
    cy.viewport(375, 667); // iPhone size

    cy.visit('/dashboard');
    cy.wait('@authCheck');
    cy.wait('@getDashboard');

    cy.eyesCheckWindow({
      tag: 'Mobile Dashboard Layout',
      target: 'window',
      fully: true
    });
  });

  it('should match dark theme visual baseline', () => {
    // Set dark theme
    cy.window().then((win) => {
      win.document.documentElement.setAttribute('data-theme', 'dark');
    });

    cy.visit('/dashboard');
    cy.wait('@authCheck');
    cy.wait('@getDashboard');

    cy.eyesCheckWindow({
      tag: 'Dashboard Dark Theme',
      target: 'window',
      fully: true
    });
  });
});
