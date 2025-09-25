import { DashboardComponent } from '../../src/app/features/dashboard/components/dashboard.component';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';

describe('DashboardComponent', () => {
  it('should display dashboard with metrics', () => {
    const mockStore = {
      select: jest.fn().mockReturnValue(of({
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
      })),
      dispatch: jest.fn()
    };

    cy.mount(DashboardComponent, {
      imports: [RouterTestingModule],
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Check if dashboard title is displayed
    cy.get('h1').should('contain', 'Trading Strategy Dashboard');

    // Check if metrics cards are displayed
    cy.contains('Total Strategies').should('be.visible');
    cy.contains('5').should('be.visible');
    cy.contains('Active Campaigns').should('be.visible');
    cy.contains('2').should('be.visible');
    cy.contains('Total Return').should('be.visible');
    cy.contains('12.5%').should('be.visible');
    cy.contains('Sharpe Ratio').should('be.visible');
    cy.contains('1.8').should('be.visible');
  });

  it('should display recent strategies section', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        metrics: {
          totalStrategies: 0,
          activeCampaigns: 0,
          totalReturn: 0,
          sharpeRatio: 0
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
        recentCampaigns: []
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(DashboardComponent, {
      imports: [RouterTestingModule],
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Check if recent strategies section is displayed
    cy.contains('Active Strategies').should('be.visible');
    cy.contains('RSI Momentum Strategy').should('be.visible');
    cy.contains('8.5%').should('be.visible');
    cy.contains('15.2%').should('be.visible');
  });

  it('should display recent campaigns section', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        metrics: {
          totalStrategies: 0,
          activeCampaigns: 0,
          totalReturn: 0,
          sharpeRatio: 0
        },
        recentStrategies: [],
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
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(DashboardComponent, {
      imports: [RouterTestingModule],
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Check if recent campaigns section is displayed
    cy.contains('Recent Campaigns').should('be.visible');
    cy.contains('Optimization Campaign #1').should('be.visible');
    cy.contains('65%').should('be.visible');
    cy.contains('14.2%').should('be.visible');
  });

  it('should have navigation links', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        metrics: {
          totalStrategies: 0,
          activeCampaigns: 0,
          totalReturn: 0,
          sharpeRatio: 0
        },
        recentStrategies: [],
        recentCampaigns: []
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(DashboardComponent, {
      imports: [RouterTestingModule],
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Check if navigation links are present
    cy.get('a[routerLink="/strategies"]').should('be.visible');
    cy.get('a[routerLink="/campaigns"]').should('be.visible');
    cy.get('a[routerLink="/results"]').should('be.visible');
  });

  it('should handle loading state', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of(null)),
      dispatch: jasmine.createSpy()
    };

    cy.mount(DashboardComponent, {
      imports: [RouterTestingModule],
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Should show loading spinner
    cy.get('.loading-spinner').should('be.visible');
  });

  it('should handle error state', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        error: 'Failed to load dashboard data'
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(DashboardComponent, {
      imports: [RouterTestingModule],
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Should show error message
    cy.contains('Failed to load dashboard data').should('be.visible');
    cy.contains('Try Again').should('be.visible');
  });

  it('should refresh dashboard data', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        metrics: {
          totalStrategies: 5,
          activeCampaigns: 2,
          totalReturn: 12.5,
          sharpeRatio: 1.8
        },
        recentStrategies: [],
        recentCampaigns: []
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(DashboardComponent, {
      imports: [RouterTestingModule],
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Click refresh button
    cy.contains('Refresh').click();

    // Should dispatch refresh action
    expect(mockStore.dispatch).toHaveBeenCalled();
  });
});
