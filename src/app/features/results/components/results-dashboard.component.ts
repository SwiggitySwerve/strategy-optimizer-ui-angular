import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { Subject, combineLatest } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ActivatedRoute } from '@angular/router';
import { ResultsDashboardLayoutComponent } from './results-dashboard-layout.component';
import { SharedModule } from '../../../shared/shared.module';

import { AppState } from '../../../store/app.state';
import * as ResultsSelectors from '../../../store/selectors/results.selectors';
import * as ResultsActions from '../../../store/actions/results.actions';
import * as DriftActions from '../state/drift.actions';
import * as DriftSelectors from '../state/drift.selectors';
import { DriftVisualizationViewModel } from './drift-visualization.component';

interface PerformanceMetric {
  label: string;
  value: number;
  change: number;
  changePercent: number;
  icon: string;
  color: string;
  format: 'currency' | 'percent' | 'number' | 'ratio';
}

interface StrategyComparison {
  id: string;
  name: string;
  totalReturn: number;
  sharpeRatio: number;
  maxDrawdown: number;
  winRate: number;
  totalTrades: number;
  profitFactor: number;
  parameters: Record<string, any>;
}

@Component({
  selector: 'app-results-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    ResultsDashboardLayoutComponent,
    SharedModule,
  ],
  template: `
    <app-results-dashboard-layout
      [dashboardState]="dashboardState"
      [results]="results$ | async"
      (onExportReport)="exportReport()"
      (onRefreshData)="refreshData()"
      (onStrategySelected)="onStrategySelected($event)"
      (onParameterSelected)="onParameterSelected($event)">
    </app-results-dashboard-layout>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class ResultsDashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private store = inject(Store<AppState>);
  private route = inject(ActivatedRoute);
  private activeCampaignId: string | null = null;

  // Observables
  results$ = this.store.select(ResultsSelectors.selectResults);
  private driftSeries$ = this.store.select(DriftSelectors.selectParameterDriftChartSeries);
  private varianceSeries$ = this.store.select(DriftSelectors.selectScoreVarianceChartSeries);
  private driftAlerts$ = this.store.select(DriftSelectors.selectDriftAlerts);
  private behaviorAlerts$ = this.store.select(DriftSelectors.selectBehaviorAlerts);
  private regimeAlerts$ = this.store.select(DriftSelectors.selectRegimeAlerts);
  private driftLoading$ = this.store.select(DriftSelectors.selectDriftIsLoading);
  private driftLastUpdated$ = this.store.select(DriftSelectors.selectDriftLastUpdated);

  // Component state
  performanceMetrics: any[] = [];
  performanceChartData: any[] = [];
  riskMetricsData: any[] = [];
  drawdownChartData: any[] = [];
  sharpeChartData: any[] = [];
  strategyComparisons: any[] = [];
  sortedStrategies: any[] = [];
  parameterAnalysisData: any[] = [];
  parameterInsights: any[] = [];
  availableParameters: string[] = [];
  driftVisualizationState: DriftVisualizationViewModel = {
    parameterSeries: [],
    scoreVarianceSeries: [],
    alerts: [],
    behaviorAlerts: [],
    regimeAlerts: [],
    isLoading: false,
    lastUpdated: null,
  };

  // Layout state for the layout component
  get dashboardState() {
    return {
      performanceMetrics: this.performanceMetrics,
      performanceChartData: this.performanceChartData,
      riskMetricsData: this.riskMetricsData,
      drawdownChartData: this.drawdownChartData,
      sharpeChartData: this.sharpeChartData,
      strategyComparisons: this.strategyComparisons,
      sortedStrategies: this.sortedStrategies,
      parameterAnalysisData: this.parameterAnalysisData,
      parameterInsights: this.parameterInsights,
      availableParameters: this.availableParameters,
      driftState: this.driftVisualizationState,
      isLoading: false
    };
  }

  ngOnInit(): void {
    this.route.paramMap
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        const campaignId = params.get('campaignId');
        if (campaignId && campaignId !== this.activeCampaignId) {
          this.activeCampaignId = campaignId;
          this.store.dispatch(DriftActions.loadParameterDrift({ campaignId }));
        }
      });

    // Subscribe to results data
    this.results$.pipe(takeUntil(this.destroy$)).subscribe(results => {
      if (results) {
        this.initializeDashboardData(results);
        if (!this.activeCampaignId && results.length > 0) {
          const candidate = (results[0] as any).campaign_id || (results[0] as any).campaignId;
          if (candidate) {
            this.activeCampaignId = candidate;
            this.store.dispatch(DriftActions.loadParameterDrift({ campaignId: candidate }));
          }
        }
      }
    });

    combineLatest([
      this.driftSeries$,
      this.varianceSeries$,
      this.driftAlerts$,
      this.behaviorAlerts$,
      this.regimeAlerts$,
      this.driftLoading$,
      this.driftLastUpdated$,
    ])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([parameterSeries, varianceSeries, alerts, behaviorAlerts, regimeAlerts, isLoading, lastUpdated]) => {
        this.driftVisualizationState = {
          parameterSeries,
          scoreVarianceSeries: varianceSeries,
          alerts,
          behaviorAlerts,
          regimeAlerts,
          isLoading,
          lastUpdated,
        };
      });

    // Load initial data
    this.store.dispatch(ResultsActions.loadResults({}));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeDashboardData(results: any): void {
    // Initialize performance metrics
    this.performanceMetrics = [
      {
        label: 'Total Return',
        value: 15.7,
        change: 2.3,
        changePercent: 17.1,
        icon: 'pi pi-chart-line',
        color: '#10b981',
        format: 'percent'
      },
      {
        label: 'Sharpe Ratio',
        value: 1.85,
        change: 0.15,
        changePercent: 8.8,
        icon: 'pi pi-trophy',
        color: '#3b82f6',
        format: 'ratio'
      },
      {
        label: 'Max Drawdown',
        value: -8.3,
        change: -1.2,
        changePercent: -16.9,
        icon: 'pi pi-arrow-down',
        color: '#ef4444',
        format: 'percent'
      },
      {
        label: 'Win Rate',
        value: 62.5,
        change: 3.7,
        changePercent: 6.3,
        icon: 'pi pi-check-circle',
        color: '#f59e0b',
        format: 'percent'
      }
    ];

    // Initialize chart data (simplified)
    this.performanceChartData = [
      {
        name: 'Strategy A',
        series: [
          { name: 'Jan', value: 10.2 },
          { name: 'Feb', value: 12.5 },
          { name: 'Mar', value: 15.7 }
        ]
      }
    ];

    this.riskMetricsData = [
      {
        name: 'Sharpe Ratio',
        value: 1.85
      },
      {
        name: 'Sortino Ratio',
        value: 1.42
      }
    ];

    // Initialize strategy comparisons
    this.sortedStrategies = [
      {
        id: 'strat-1',
        name: 'Conservative Strategy',
        totalReturn: 0.157,
        sharpeRatio: 1.85,
        maxDrawdown: -0.083,
        winRate: 0.625,
        totalTrades: 245,
        profitFactor: 1.67,
        parameters: { stopLoss: 0.02, takeProfit: 0.04 }
      },
      {
        id: 'strat-2',
        name: 'Aggressive Strategy',
        totalReturn: 0.223,
        sharpeRatio: 1.42,
        maxDrawdown: -0.156,
        winRate: 0.587,
        totalTrades: 312,
        profitFactor: 1.89,
        parameters: { stopLoss: 0.03, takeProfit: 0.06 }
      }
    ];

    this.availableParameters = ['stopLoss', 'takeProfit', 'riskMultiplier'];
  }

  exportReport(): void {
    console.log('Exporting report...');
    // Implementation for report export
  }

  refreshData(): void {
    console.log('Refreshing data...');
    this.store.dispatch(ResultsActions.loadResults({}));
  }

  onStrategySelected(strategy: any): void {
    console.log('Strategy selected:', strategy);
    // Implementation for strategy selection
  }

  onParameterSelected(parameter: string): void {
    console.log('Parameter selected:', parameter);
    // Implementation for parameter selection
  }
}
