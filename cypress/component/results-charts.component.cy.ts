import { ResultsChartsComponent } from '../../src/app/features/results/components/results-charts.component';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';

describe('ResultsChartsComponent', () => {
  it('should render performance chart with data', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        result: {
          id: '1',
          performance_metrics: {
            total_return: 15.8,
            sharpe_ratio: 2.1,
            max_drawdown: 6.2,
            win_rate: 68.5
          },
          equity_curve: [
            { date: '2023-01-01', equity: 10000 },
            { date: '2023-02-01', equity: 10250 },
            { date: '2023-03-01', equity: 10800 },
            { date: '2023-04-01', equity: 11580 }
          ],
          trades: [
            { entry_date: '2023-01-15', pnl: 500 },
            { entry_date: '2023-02-10', pnl: 300 },
            { entry_date: '2023-03-05', pnl: -200 }
          ]
        }
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(ResultsChartsComponent, {
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Check if charts are rendered
    cy.get('.performance-chart').should('be.visible');
    cy.get('.equity-chart').should('be.visible');
    cy.get('.trades-chart').should('be.visible');

    // Check if chart controls are present
    cy.contains('1M').should('be.visible');
    cy.contains('3M').should('be.visible');
    cy.contains('1Y').should('be.visible');
    cy.contains('All').should('be.visible');
  });

  it('should display equity curve correctly', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        result: {
          equity_curve: [
            { date: '2023-01-01', equity: 10000 },
            { date: '2023-02-01', equity: 10250 },
            { date: '2023-03-01', equity: 10800 },
            { date: '2023-04-01', equity: 11580 }
          ]
        }
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(ResultsChartsComponent, {
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Check if equity chart is rendered
    cy.get('.equity-chart').should('be.visible');

    // Check if equity values are displayed
    cy.contains('10,000').should('be.visible');
    cy.contains('11,580').should('be.visible');
  });

  it('should display performance metrics in chart', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        result: {
          performance_metrics: {
            total_return: 15.8,
            sharpe_ratio: 2.1,
            max_drawdown: 6.2,
            win_rate: 68.5,
            profit_factor: 1.45
          }
        }
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(ResultsChartsComponent, {
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Check if performance metrics chart is rendered
    cy.get('.metrics-chart').should('be.visible');

    // Check if metrics are displayed
    cy.contains('Total Return').should('be.visible');
    cy.contains('15.8%').should('be.visible');
    cy.contains('Sharpe Ratio').should('be.visible');
    cy.contains('2.1').should('be.visible');
  });

  it('should handle chart time period selection', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        result: {
          equity_curve: [
            { date: '2023-01-01', equity: 10000 },
            { date: '2023-02-01', equity: 10250 },
            { date: '2023-03-01', equity: 10800 }
          ]
        }
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(ResultsChartsComponent, {
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Test 1 month period
    cy.contains('1M').click();
    cy.get('.equity-chart').should('be.visible');

    // Test 3 month period
    cy.contains('3M').click();
    cy.get('.equity-chart').should('be.visible');

    // Test 1 year period
    cy.contains('1Y').click();
    cy.get('.equity-chart').should('be.visible');
  });

  it('should handle chart type switching', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        result: {
          equity_curve: [
            { date: '2023-01-01', equity: 10000 },
            { date: '2023-02-01', equity: 10250 }
          ]
        }
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(ResultsChartsComponent, {
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Test line chart
    cy.contains('Line').click();
    cy.get('.line-chart').should('be.visible');

    // Test bar chart
    cy.contains('Bar').click();
    cy.get('.bar-chart').should('be.visible');

    // Test area chart
    cy.contains('Area').click();
    cy.get('.area-chart').should('be.visible');
  });

  it('should display trade markers on chart', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        result: {
          equity_curve: [
            { date: '2023-01-01', equity: 10000 },
            { date: '2023-02-01', equity: 10250 }
          ],
          trades: [
            {
              entry_date: '2023-01-15',
              exit_date: '2023-01-20',
              entry_price: 100,
              exit_price: 105,
              quantity: 100,
              side: 'long',
              pnl: 500
            }
          ]
        }
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(ResultsChartsComponent, {
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Check if trade markers are displayed
    cy.get('.trade-marker').should('be.visible');

    // Check if trade details are shown on hover
    cy.get('.trade-marker').trigger('mouseover');
    cy.contains('$500').should('be.visible');
    cy.contains('Long').should('be.visible');
  });

  it('should handle empty data gracefully', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        result: {
          equity_curve: [],
          trades: [],
          performance_metrics: {}
        }
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(ResultsChartsComponent, {
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Should show empty state
    cy.contains('No chart data available').should('be.visible');
  });

  it('should handle loading state', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of(null)),
      dispatch: jasmine.createSpy()
    };

    cy.mount(ResultsChartsComponent, {
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Should show loading spinner
    cy.get('.chart-loading').should('be.visible');
  });

  it('should handle error state', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        error: 'Failed to load chart data'
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(ResultsChartsComponent, {
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Should show error message
    cy.contains('Failed to load chart data').should('be.visible');
    cy.contains('Retry').should('be.visible');
  });

  it('should support chart export functionality', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        result: {
          equity_curve: [
            { date: '2023-01-01', equity: 10000 },
            { date: '2023-02-01', equity: 10250 }
          ]
        }
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(ResultsChartsComponent, {
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Test PNG export
    cy.contains('Export PNG').click();
    expect(mockStore.dispatch).toHaveBeenCalled();

    // Test SVG export
    cy.contains('Export SVG').click();
    expect(mockStore.dispatch).toHaveBeenCalled();
  });

  it('should support chart zoom and pan', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        result: {
          equity_curve: [
            { date: '2023-01-01', equity: 10000 },
            { date: '2023-02-01', equity: 10250 },
            { date: '2023-03-01', equity: 10800 }
          ]
        }
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(ResultsChartsComponent, {
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Test zoom in
    cy.get('.chart-container').trigger('wheel', { deltaY: -100 });
    cy.get('.chart-container').should('be.visible');

    // Test zoom out
    cy.get('.chart-container').trigger('wheel', { deltaY: 100 });
    cy.get('.chart-container').should('be.visible');

    // Test pan
    cy.get('.chart-container')
      .trigger('mousedown', { button: 0 })
      .trigger('mousemove', { clientX: 200, clientY: 200 })
      .trigger('mouseup');
  });
});
