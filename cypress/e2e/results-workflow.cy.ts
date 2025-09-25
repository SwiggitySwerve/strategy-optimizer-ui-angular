describe('Results Analysis Workflow', () => {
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

    // Mock results API
    cy.intercept('GET', '**/api/v1/results', {
      statusCode: 200,
      body: {
        data: [
          {
            id: '1',
            campaign_id: '1',
            strategy_id: '1',
            strategy_name: 'RSI Momentum Strategy',
            performance_metrics: {
              total_return: 15.8,
              sharpe_ratio: 2.1,
              max_drawdown: 6.2,
              win_rate: 68.5,
              profit_factor: 1.45,
              avg_trade_return: 0.8,
              total_trades: 245
            },
            backtest_period: {
              start_date: '2023-01-01',
              end_date: '2023-12-31',
              total_days: 365
            },
            risk_metrics: {
              volatility: 12.5,
              beta: 0.8,
              alpha: 3.2,
              sortino_ratio: 1.8,
              calmar_ratio: 2.5
            },
            created_at: '2024-01-01T00:00:00Z'
          },
          {
            id: '2',
            campaign_id: '2',
            strategy_id: '2',
            strategy_name: 'MACD Crossover Strategy',
            performance_metrics: {
              total_return: 12.3,
              sharpe_ratio: 1.7,
              max_drawdown: 8.1,
              win_rate: 62.1,
              profit_factor: 1.32,
              avg_trade_return: 0.6,
              total_trades: 189
            },
            backtest_period: {
              start_date: '2023-01-01',
              end_date: '2023-12-31',
              total_days: 365
            },
            risk_metrics: {
              volatility: 15.2,
              beta: 1.1,
              alpha: 2.1,
              sortino_ratio: 1.5,
              calmar_ratio: 1.5
            },
            created_at: '2024-01-02T00:00:00Z'
          }
        ],
        message: 'Success',
        success: true
      }
    }).as('getResults');

    // Mock detailed result API
    cy.intercept('GET', '**/api/v1/results/1', {
      statusCode: 200,
      body: {
        data: {
          id: '1',
          campaign_id: '1',
          strategy_id: '1',
          strategy_name: 'RSI Momentum Strategy',
          performance_metrics: {
            total_return: 15.8,
            sharpe_ratio: 2.1,
            max_drawdown: 6.2,
            win_rate: 68.5,
            profit_factor: 1.45,
            avg_trade_return: 0.8,
            total_trades: 245
          },
          backtest_period: {
            start_date: '2023-01-01',
            end_date: '2023-12-31',
            total_days: 365
          },
          risk_metrics: {
            volatility: 12.5,
            beta: 0.8,
            alpha: 3.2,
            sortino_ratio: 1.8,
            calmar_ratio: 2.5
          },
          trades: [
            {
              id: '1',
              entry_date: '2023-01-15',
              exit_date: '2023-01-20',
              entry_price: 100.0,
              exit_price: 105.0,
              quantity: 100,
              side: 'long',
              pnl: 500,
              commission: 5
            }
          ],
          equity_curve: [
            { date: '2023-01-01', equity: 10000 },
            { date: '2023-02-01', equity: 10250 },
            { date: '2023-03-01', equity: 10800 }
          ]
        },
        message: 'Success',
        success: true
      }
    }).as('getResultDetail');

    // Mock results export
    cy.intercept('POST', '**/api/v1/results/export', {
      statusCode: 200,
      body: {
        message: 'Export started successfully',
        download_url: '/api/v1/results/download/export-123.csv'
      }
    }).as('exportResults');

    // Mock results comparison
    cy.intercept('POST', '**/api/v1/results/compare', {
      statusCode: 200,
      body: {
        data: {
          comparison: {
            winner: '1',
            metrics_comparison: {
              total_return: { strategy1: 15.8, strategy2: 12.3 },
              sharpe_ratio: { strategy1: 2.1, strategy2: 1.7 },
              max_drawdown: { strategy1: 6.2, strategy2: 8.1 }
            }
          }
        },
        message: 'Comparison completed',
        success: true
      }
    }).as('compareResults');
  });

  it('should display results overview with performance metrics', () => {
    cy.visit('/results');
    cy.wait('@authCheck');
    cy.wait('@getResults');

    // Check page title
    cy.get('h1').should('contain', 'Strategy Results');

    // Check results table is displayed
    cy.contains('RSI Momentum Strategy').should('be.visible');
    cy.contains('MACD Crossover Strategy').should('be.visible');

    // Check performance metrics are displayed
    cy.contains('15.8%').should('be.visible'); // total return
    cy.contains('2.1').should('be.visible'); // sharpe ratio
    cy.contains('68.5%').should('be.visible'); // win rate
  });

  it('should filter and sort results', () => {
    cy.visit('/results');
    cy.wait('@authCheck');
    cy.wait('@getResults');

    // Test sorting by total return
    cy.contains('Total Return').click();
    cy.get('.sort-indicator').should('be.visible');

    // Test filtering by date range
    cy.get('input[name="start_date"]').type('2023-01-01');
    cy.get('input[name="end_date"]').type('2023-12-31');
    cy.contains('Apply Filter').click();

    // Should still show results within date range
    cy.contains('RSI Momentum Strategy').should('be.visible');

    // Test filtering by performance threshold
    cy.get('input[name="min_return"]').type('10');
    cy.contains('Apply Filter').click();

    // Should show both strategies (both above 10%)
    cy.contains('RSI Momentum Strategy').should('be.visible');
    cy.contains('MACD Crossover Strategy').should('be.visible');
  });

  it('should view detailed result analysis', () => {
    cy.visit('/results');
    cy.wait('@authCheck');
    cy.wait('@getResults');

    // Click on a result to view details
    cy.contains('RSI Momentum Strategy').click();

    // Should navigate to result detail page
    cy.url().should('include', '/results/1');

    // Wait for detailed data to load
    cy.wait('@getResultDetail');

    // Check detailed metrics are displayed
    cy.contains('Detailed Analysis').should('be.visible');
    cy.contains('15.8%').should('be.visible');
    cy.contains('2.1').should('be.visible');
    cy.contains('6.2%').should('be.visible');

    // Check risk metrics
    cy.contains('Volatility: 12.5%').should('be.visible');
    cy.contains('Beta: 0.8').should('be.visible');
    cy.contains('Alpha: 3.2').should('be.visible');

    // Check trade details
    cy.contains('Trade History').should('be.visible');
    cy.contains('Jan 15, 2023').should('be.visible');
    cy.contains('$500').should('be.visible');
  });

  it('should display equity curve and performance charts', () => {
    cy.visit('/results/1');
    cy.wait('@authCheck');
    cy.wait('@getResultDetail');

    // Check if charts are rendered
    cy.get('.equity-chart').should('be.visible');
    cy.get('.performance-chart').should('be.visible');

    // Check chart controls
    cy.contains('1M').should('be.visible');
    cy.contains('3M').should('be.visible');
    cy.contains('1Y').should('be.visible');

    // Test chart time period selection
    cy.contains('3M').click();
    cy.get('.equity-chart').should('be.visible');
  });

  it('should export results data', () => {
    cy.visit('/results');
    cy.wait('@authCheck');
    cy.wait('@getResults');

    // Select results to export
    cy.get('input[type="checkbox"]').first().check();

    // Click export button
    cy.contains('Export').click();

    // Select export format
    cy.contains('CSV').click();

    // Confirm export
    cy.get('button').contains('Export').click();

    // Wait for export API call
    cy.wait('@exportResults');

    // Should show success message
    cy.contains('Export started successfully').should('be.visible');

    // Should provide download link
    cy.get('a[href*="/api/v1/results/download/"]').should('be.visible');
  });

  it('should compare multiple strategies', () => {
    cy.visit('/results');
    cy.wait('@authCheck');
    cy.wait('@getResults');

    // Select multiple results for comparison
    cy.get('input[type="checkbox"]').first().check();
    cy.get('input[type="checkbox"]').eq(1).check();

    // Click compare button
    cy.contains('Compare').click();

    // Should navigate to comparison page
    cy.url().should('include', '/results/compare');

    // Wait for comparison data
    cy.wait('@compareResults');

    // Check comparison results are displayed
    cy.contains('Strategy Comparison').should('be.visible');
    cy.contains('Winner: RSI Momentum Strategy').should('be.visible');

    // Check comparison metrics table
    cy.contains('Total Return').should('be.visible');
    cy.contains('15.8%').should('be.visible');
    cy.contains('12.3%').should('be.visible');
  });

  it('should display risk analysis and metrics', () => {
    cy.visit('/results/1');
    cy.wait('@authCheck');
    cy.wait('@getResultDetail');

    // Navigate to risk analysis tab
    cy.contains('Risk Analysis').click();

    // Check risk metrics are displayed
    cy.contains('Risk Metrics').should('be.visible');
    cy.contains('Volatility').should('be.visible');
    cy.contains('12.5%').should('be.visible');
    cy.contains('Sortino Ratio').should('be.visible');
    cy.contains('1.8').should('be.visible');
    cy.contains('Calmar Ratio').should('be.visible');
    cy.contains('2.5').should('be.visible');

    // Check drawdown analysis
    cy.contains('Drawdown Analysis').should('be.visible');
    cy.contains('Maximum Drawdown').should('be.visible');
    cy.contains('6.2%').should('be.visible');
  });

  it('should handle results with no data gracefully', () => {
    // Mock empty results
    cy.intercept('GET', '**/api/v1/results', {
      statusCode: 200,
      body: {
        data: [],
        message: 'No results found',
        success: true
      }
    }).as('getEmptyResults');

    cy.visit('/results');
    cy.wait('@authCheck');
    cy.wait('@getEmptyResults');

    // Should show empty state
    cy.contains('No strategy results found').should('be.visible');
    cy.contains('Create your first optimization campaign').should('be.visible');

    // Should show call-to-action button
    cy.get('button').contains('Create Campaign').should('be.visible');
  });

  it('should handle results API errors gracefully', () => {
    // Mock API error
    cy.intercept('GET', '**/api/v1/results', {
      statusCode: 500,
      body: {
        message: 'Internal server error',
        success: false
      }
    }).as('getResultsError');

    cy.visit('/results');
    cy.wait('@authCheck');
    cy.wait('@getResultsError');

    // Should show error state
    cy.contains('Failed to load results').should('be.visible');
    cy.contains('Try Again').should('be.visible');

    // Click retry button
    cy.contains('Try Again').click();
    cy.wait('@getResults'); // Should retry with original mock
  });

  it('should provide results insights and recommendations', () => {
    cy.visit('/results/1');
    cy.wait('@authCheck');
    cy.wait('@getResultDetail');

    // Check if insights section is displayed
    cy.contains('Strategy Insights').should('be.visible');

    // Check performance insights
    cy.contains('Strong performance with').should('be.visible');
    cy.contains('15.8% total return').should('be.visible');

    // Check risk insights
    cy.contains('Moderate risk profile').should('be.visible');
    cy.contains('6.2% maximum drawdown').should('be.visible');

    // Check recommendations
    cy.contains('Recommendations').should('be.visible');
    cy.contains('Consider increasing position sizes').should('be.visible');
  });
});
