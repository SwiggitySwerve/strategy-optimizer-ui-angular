describe('Dashboard', () => {
  beforeEach(() => {
    // Mock the API responses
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
            name: 'RSI Momentum Strategy',
            status: 'active',
            performance: 8.5,
            risk: 15.2
          }
        ],
        recentCampaigns: [
          {
            id: '1',
            name: 'Optimization Campaign #1',
            status: 'running',
            progress: 65,
            bestResult: 14.2,
            totalStrategies: 10
          }
        ]
      }
    }).as('getDashboard');

    // Visit the dashboard
    cy.visit('/dashboard');
    cy.wait('@getDashboard');
  });

  it('should display dashboard with metrics', () => {
    // Check if the dashboard loads
    cy.get('h1').should('contain', 'Trading Strategy Dashboard');

    // Check if metrics cards are displayed
    cy.get('.metric-card').should('have.length.at.least', 4);

    // Check specific metrics
    cy.contains('Total Strategies').should('be.visible');
    cy.contains('Active Campaigns').should('be.visible');
    cy.contains('Total Return').should('be.visible');
    cy.contains('Sharpe Ratio').should('be.visible');
  });

  it('should display recent strategies', () => {
    // Check if recent strategies section exists
    cy.contains('Active Strategies').should('be.visible');

    // Check if strategy item is displayed
    cy.contains('RSI Momentum Strategy').should('be.visible');
    cy.contains('8.5%').should('be.visible');
  });

  it('should display recent campaigns', () => {
    // Check if recent campaigns section exists
    cy.contains('Recent Campaigns').should('be.visible');

    // Check if campaign item is displayed
    cy.contains('Optimization Campaign #1').should('be.visible');
    cy.contains('65%').should('be.visible');
  });

  it('should have navigation links', () => {
    // Check if navigation is present
    cy.get('nav').should('be.visible');

    // Check navigation links
    cy.contains('Dashboard').should('be.visible');
    cy.contains('Strategies').should('be.visible');
    cy.contains('Campaigns').should('be.visible');
    cy.contains('Results').should('be.visible');
  });

  it('should refresh dashboard data', () => {
    // Click refresh button
    cy.get('button').contains('Refresh').click();

    // Should trigger API call again
    cy.wait('@getDashboard');
  });
});
