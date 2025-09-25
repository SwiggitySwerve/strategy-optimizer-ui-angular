import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Subject, combineLatest } from 'rxjs';
import { takeUntil, map } from 'rxjs/operators';
import { Color, ScaleType } from '@swimlane/ngx-charts';
import { CommonModule, DecimalPipe, AsyncPipe } from '@angular/common';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { ButtonModule } from 'primeng/button';
import { SharedModule } from '../../../shared/shared.module';

import { AppState } from '../../../store/app.state';
import * as ResultsSelectors from '../../../store/selectors/results.selectors';
import * as ResultsActions from '../../../store/actions/results.actions';

@Component({
  selector: 'app-results-charts',
  standalone: true,
  imports: [
    CommonModule,
    DecimalPipe,
    AsyncPipe,
    NgxChartsModule,
    ButtonModule,
    SharedModule
  ],
  template: `
    <div class="results-charts-container">
      <div class="charts-header">
        <h3>Performance Analytics</h3>
        <div class="chart-controls">
          <p-button
            label="Refresh"
            icon="pi pi-refresh"
            styleClass="p-button-sm p-button-secondary"
            (onClick)="refreshData()"
            [loading]="isLoading$ | async"
          ></p-button>
          <p-button
            label="Export"
            icon="pi pi-download"
            styleClass="p-button-sm p-button-primary"
            (onClick)="exportCharts()"
          ></p-button>
        </div>
      </div>

      <div class="charts-grid">
        <!-- Performance Overview -->
        <div class="chart-card">
          <h4>Performance Overview</h4>
          <ngx-charts-line-chart
            [view]="[400, 300]"
            [scheme]="colorScheme"
            [results]="performanceData"
            [gradient]="true"
            [xAxis]="true"
            [yAxis]="true"
            [legend]="true"
            [showXAxisLabel]="true"
            [showYAxisLabel]="true"
            [xAxisLabel]="'Time'"
            [yAxisLabel]="'Returns (%)'"

            [timeline]="true"
          >
          </ngx-charts-line-chart>
        </div>

        <!-- Risk Metrics -->
        <div class="chart-card">
          <h4>Risk Metrics</h4>
          <ngx-charts-bar-vertical
            [view]="[400, 300]"
            [scheme]="colorScheme"
            [results]="riskMetrics"
            [xAxis]="true"
            [yAxis]="true"
            [legend]="true"
            [showXAxisLabel]="true"
            [showYAxisLabel]="true"
            [xAxisLabel]="'Metric'"
            [yAxisLabel]="'Value'"

          >
          </ngx-charts-bar-vertical>
        </div>

        <!-- Sharpe Ratio Over Time -->
        <div class="chart-card">
          <h4>Sharpe Ratio Trend</h4>
          <div class="data-table">
            <div class="table-row header">
              <span>Date</span>
              <span>Sharpe Ratio</span>
            </div>
            <div class="table-row" *ngFor="let item of sharpeRatioData[0]?.series || []">
              <span>{{ item.name }}</span>
              <span [class]="getPerformanceClass(item.value)">{{ item.value | number:'1.3-3' }}</span>
            </div>
          </div>
        </div>

        <!-- Drawdown Analysis -->
        <div class="chart-card">
          <h4>Drawdown Analysis</h4>
          <div class="data-table">
            <div class="table-row header">
              <span>Date</span>
              <span>Drawdown (%)</span>
            </div>
            <div class="table-row" *ngFor="let item of drawdownData[0]?.series || []">
              <span>{{ item.name }}</span>
              <span class="negative">{{ item.value | number:'1.2-2' }}</span>
            </div>
          </div>
        </div>

        <!-- Asset Allocation -->
        <div class="chart-card">
          <h4>Asset Allocation</h4>
          <div class="asset-list">
            <div class="asset-item" *ngFor="let asset of assetAllocationData">
              <span class="asset-name">{{ asset.name }}</span>
              <span class="asset-value">{{ asset.value }}%</span>
            </div>
          </div>
        </div>

        <!-- Risk Metrics Table -->
        <div class="chart-card">
          <h4>Risk Metrics</h4>
          <div class="metrics-table">
            <div class="metric-row" *ngFor="let metric of riskMetrics">
              <span class="metric-name">{{ metric.name }}</span>
              <span class="metric-value">{{ metric.value | number:'1.2-2' }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Performance Summary Cards -->
      <div class="summary-cards">
        <div class="summary-card">
          <div class="card-header">
            <i class="pi pi-chart-line"></i>
            <span>Total Return</span>
          </div>
          <div class="card-value positive">
            {{ (summaryMetrics$ | async)?.performance_metrics?.total_return | number:'1.2-2' }}%
          </div>
        </div>

        <div class="summary-card">
          <div class="card-header">
            <i class="pi pi-shield"></i>
            <span>Sharpe Ratio</span>
          </div>
          <div class="card-value">
            {{ (summaryMetrics$ | async)?.performance_metrics?.sharpe_ratio | number:'1.3-3' }}
          </div>
        </div>

        <div class="summary-card">
          <div class="card-header">
            <i class="pi pi-exclamation-triangle"></i>
            <span>Max Drawdown</span>
          </div>
          <div class="card-value negative">
            {{ (summaryMetrics$ | async)?.performance_metrics?.max_drawdown | number:'1.2-2' }}%
          </div>
        </div>

        <div class="summary-card">
          <div class="card-header">
            <i class="pi pi-calendar"></i>
            <span>Profit Factor</span>
          </div>
          <div class="card-value">
            {{ (summaryMetrics$ | async)?.performance_metrics?.profit_factor | number:'1.2-2' }}
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .results-charts-container {
      padding: 20px;
      background: #f8fafc;
      min-height: 100vh;
    }

    .charts-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
      padding: 20px;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .charts-header h3 {
      margin: 0;
      color: #374151;
      font-size: 24px;
      font-weight: 600;
    }

    .chart-controls {
      display: flex;
      gap: 12px;
    }

    .charts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }

    .chart-card {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      height: fit-content;
    }

    .chart-card h4 {
      margin: 0 0 20px 0;
      color: #374151;
      font-size: 18px;
      font-weight: 600;
      text-align: center;
    }

    .summary-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
    }

    .summary-card {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      text-align: center;
    }

    .card-header {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-bottom: 12px;
      color: #6b7280;
      font-size: 14px;
      font-weight: 500;
    }

    .card-header i {
      font-size: 16px;
    }

    .card-value {
      font-size: 28px;
      font-weight: 700;
      color: #374151;
    }

    .card-value.positive {
      color: #10b981;
    }

    .card-value.negative {
      color: #ef4444;
    }

    /* Chart styling */
    :host ::ng-deep .ngx-charts {
      font-family: inherit;
    }

    :host ::ng-deep .ngx-charts .axis-label {
      font-size: 12px;
      fill: #6b7280;
    }

    :host ::ng-deep .ngx-charts .axis text {
      font-size: 11px;
      fill: #6b7280;
    }

    :host ::ng-deep .ngx-charts .legend-title {
      font-size: 12px;
      font-weight: 600;
    }

    /* Asset allocation and metrics table styling */
    .asset-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .asset-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 12px;
      background: #f8fafc;
      border-radius: 6px;
      border-left: 4px solid #3b82f6;
    }

    .asset-name {
      font-weight: 500;
      color: #374151;
    }

    .asset-value {
      font-weight: 600;
      color: #1e293b;
    }

    .metrics-table {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .metric-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 12px;
      background: #f8fafc;
      border-radius: 4px;
    }

    .metric-name {
      font-size: 14px;
      color: #6b7280;
    }

    .metric-value {
      font-weight: 600;
      color: #1e293b;
    }

    /* Data table styles */
    .data-table {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .table-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 12px;
      border-radius: 4px;
      transition: background-color 0.2s;
    }

    .table-row:hover {
      background-color: #f8fafc;
    }

    .table-row.header {
      background-color: #f1f5f9;
      font-weight: 600;
      color: #374151;
      cursor: default;
    }

    .table-row.header:hover {
      background-color: #f1f5f9;
    }

    .table-row span {
      flex: 1;
      text-align: left;
    }

    .table-row span:first-child {
      flex: 2;
    }

    .table-row .negative {
      color: #ef4444;
      font-weight: 600;
    }

    .table-row .positive {
      color: #10b981;
      font-weight: 600;
    }
  `]
})
export class ResultsChartsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // Chart configuration
  colorScheme: Color = {
    name: 'tradingScheme',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6']
  };

  drawdownScheme: Color = {
    name: 'drawdownScheme',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#ef4444', '#f97316']
  };

  pieScheme: Color = {
    name: 'pieScheme',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']
  };

  correlationScheme: Color = {
    name: 'correlationScheme',
    selectable: true,
    group: ScaleType.Linear,
    domain: ['#ef4444', '#fbbf24', '#10b981']
  };

  // Chart data
  performanceData: any[] = [];
  riskMetrics: any[] = [];
  sharpeRatioData: any[] = [];
  drawdownData: any[] = [];
  assetAllocationData: any[] = [];
  correlationData: any[] = [];

  private store = inject(Store<AppState>);

  // Observable streams
  isLoading$ = this.store.select(ResultsSelectors.selectIsLoading);
  summaryMetrics$ = this.store.select(ResultsSelectors.selectBestResult);

  ngOnInit(): void {
    // Load results data
    this.loadResultsData();

    // Subscribe to results data changes
    combineLatest([
      this.store.select(ResultsSelectors.selectResults),
      this.store.select(ResultsSelectors.selectBestResult)
    ]).pipe(
      takeUntil(this.destroy$),
      map(([results, bestResult]) => ({ results, bestResult }))
    ).subscribe(({ results, bestResult }) => {
      if (results && results.length > 0) {
        this.processResultsData(results);
      }
      if (bestResult) {
        this.processBestResultData(bestResult);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadResultsData(): void {
    // Dispatch action to load results data
    this.store.dispatch(ResultsActions.loadResults({}));
  }

  refreshData(): void {
    this.loadResultsData();
  }

  exportCharts(): void {
    // Implement chart export functionality
    console.log('Exporting charts...');
    // This would typically generate PDF or image exports
  }

  private processResultsData(results: any[]): void {
    // Process performance data for line chart
    this.performanceData = [
      {
        name: 'Portfolio Returns',
        series: results.map((result, index) => ({
          name: new Date(result.created_at).toLocaleDateString(),
          value: result.metrics?.total_return || 0
        }))
      },
      {
        name: 'Sharpe Ratio',
        series: results.map((result, index) => ({
          name: new Date(result.created_at).toLocaleDateString(),
          value: result.metrics?.sharpe_ratio || 0
        }))
      }
    ];

    // Process Sharpe ratio data
    this.sharpeRatioData = [
      {
        name: 'Sharpe Ratio',
        series: results.map((result, index) => ({
          name: new Date(result.created_at).toLocaleDateString(),
          value: result.metrics?.sharpe_ratio || 0
        }))
      }
    ];

    // Process drawdown data
    this.drawdownData = [
      {
        name: 'Drawdown',
        series: results.map((result, index) => ({
          name: new Date(result.created_at).toLocaleDateString(),
          value: Math.abs(result.metrics?.max_drawdown || 0)
        }))
      }
    ];
  }

  private processBestResultData(bestResult: any): void {
    // Process risk metrics for bar chart
    this.riskMetrics = [
      {
        name: 'Win Rate',
        value: bestResult.metrics?.win_rate || 0
      },
      {
        name: 'Total Trades',
        value: bestResult.metrics?.total_trades || 0
      },
      {
        name: 'Profit Factor',
        value: bestResult.metrics?.profit_factor || 0
      },
      {
        name: 'Max Drawdown',
        value: bestResult.metrics?.max_drawdown || 0
      }
    ];

    // Process asset allocation for pie chart
    if (bestResult.strategy?.symbol) {
      this.assetAllocationData = [{
        name: bestResult.strategy.symbol,
        value: 100
      }];
    }

    // Generate sample correlation data
    this.correlationData = this.generateCorrelationData();
  }

  private generateCorrelationData(): any[] {
    const assets = ['BTC', 'ETH', 'AAPL', 'GOOGL', 'TSLA'];
    const data: any[] = [];

    assets.forEach((asset1, i) => {
      assets.forEach((asset2, j) => {
        data.push({
          name: asset1,
          value: asset2,
          correlation: Math.random() * 2 - 1 // Random correlation between -1 and 1
        });
      });
    });

    return data;
  }

  // Helper methods
  getPerformanceClass(performance: number): string {
    return performance >= 0 ? 'positive' : 'negative';
  }
}
