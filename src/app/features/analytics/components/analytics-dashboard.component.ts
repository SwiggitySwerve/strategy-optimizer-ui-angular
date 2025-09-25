import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { DropdownModule } from 'primeng/dropdown';

import { Subject, combineLatest, takeUntil } from 'rxjs';

import { AnalyticsService, PerformanceMetrics, PortfolioAnalytics, StrategyComparison } from '../../../core/services/analytics.service';
import { SharedModule } from '../../../shared/shared.module';
import { DataTableComponent } from '../../../shared/components/data-display/data-table.component';
import { TradingChartComponent } from '../../../shared/components/data-display/trading-chart.component';

interface DashboardConfig {
  selectedTimeRange: string;
  selectedStrategy: string;
  showBenchmarkComparison: boolean;
  showRiskMetrics: boolean;
}

@Component({
  selector: 'app-analytics-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    CardModule,
    ChartModule,
    TableModule,
    DropdownModule,
    SharedModule,
    DataTableComponent,
    TradingChartComponent
  ],
  template: `
    <div class="analytics-dashboard">
      <!-- Header -->
      <div class="dashboard-header">
        <div class="header-content">
          <h1>Advanced Analytics Dashboard</h1>
          <p class="header-subtitle">Comprehensive performance analysis and strategy insights</p>
        </div>

        <div class="header-controls">
          <p-select
            [(ngModel)]="config.selectedTimeRange"
            placeholder="Select Time Range"
            (onChange)="onTimeRangeChange()"
            styleClass="mr-2"
          ></p-select>

          <p-select
            [(ngModel)]="config.selectedStrategy"
            placeholder="Select Strategy"
            (onChange)="onStrategyChange()"
            styleClass="mr-2"
          ></p-select>

          <p-button
            label="Export Report"
            icon="pi pi-download"
            (onClick)="exportReport()"
          ></p-button>
        </div>
      </div>

      <!-- Key Metrics Cards -->
      <div class="metrics-grid" *ngIf="performanceMetrics">
        <p-card class="metric-card">
          <ng-template pTemplate="header">
            <div class="metric-header">
              <i class="pi pi-chart-line metric-icon"></i>
              <span class="metric-title">Total Return</span>
            </div>
          </ng-template>
          <div class="metric-value">{{ performanceMetrics.totalReturn | percent:'1.2-2' }}</div>
          <div class="metric-subtitle">Since inception</div>
        </p-card>

        <p-card class="metric-card">
          <ng-template pTemplate="header">
            <div class="metric-header">
              <i class="pi pi-shield metric-icon"></i>
              <span class="metric-title">Sharpe Ratio</span>
            </div>
          </ng-template>
          <div class="metric-value">{{ performanceMetrics.sharpeRatio | number:'1.2-2' }}</div>
          <div class="metric-subtitle">Risk-adjusted return</div>
        </p-card>

        <p-card class="metric-card">
          <ng-template pTemplate="header">
            <div class="metric-header">
              <i class="pi pi-exclamation-triangle metric-icon"></i>
              <span class="metric-title">Max Drawdown</span>
            </div>
          </ng-template>
          <div class="metric-value">{{ performanceMetrics.maxDrawdown | percent:'1.2-2' }}</div>
          <div class="metric-subtitle">Worst peak-to-trough</div>
        </p-card>

        <p-card class="metric-card">
          <ng-template pTemplate="header">
            <div class="metric-header">
              <i class="pi pi-check-circle metric-icon"></i>
              <span class="metric-title">Win Rate</span>
            </div>
          </ng-template>
          <div class="metric-value">{{ performanceMetrics.winRate | percent:'1.0-0' }}</div>
          <div class="metric-subtitle">Successful trades</div>
        </p-card>
      </div>

      <!-- Main Content Grid -->
      <div class="dashboard-grid">
        <!-- Performance Chart -->
        <div class="chart-section">
          <p-card class="chart-card">
            <ng-template pTemplate="header">
              <div class="card-header">
                <h3>Performance Chart</h3>
                <div class="chart-controls">
                  <p-button
                    label="Toggle Benchmark"
                    icon="pi pi-chart-bar"
                    [outlined]="!config.showBenchmarkComparison"
                    (onClick)="toggleBenchmarkComparison()"
                  ></p-button>
                </div>
              </div>
            </ng-template>

            <app-trading-chart
              title="Strategy Performance"
              [chartData]="performanceChartData"
              [timePeriods]="timeRangeOptions"
              [showExportButton]="true"
              (timePeriodChange)="onChartTimePeriodChange($event)"
              (export)="exportChart()"
            ></app-trading-chart>
          </p-card>
        </div>

        <!-- Risk Metrics -->
        <div class="risk-section" *ngIf="config.showRiskMetrics">
          <p-card class="risk-card">
            <ng-template pTemplate="header">
              <h3>Risk Analysis</h3>
            </ng-template>

            <div class="risk-metrics">
              <div class="risk-metric" *ngIf="portfolioAnalytics">
                <div class="metric-label">Portfolio Volatility</div>
                <div class="metric-value">{{ portfolioAnalytics.volatility | percent:'1.2-2' }}</div>
              </div>

              <div class="risk-metric" *ngIf="portfolioAnalytics">
                <div class="metric-label">VaR (95%)</div>
                <div class="metric-value">{{ portfolioAnalytics.valueAtRisk95 | percent:'1.2-2' }}</div>
              </div>

              <div class="risk-metric" *ngIf="performanceMetrics">
                <div class="metric-label">Calmar Ratio</div>
                <div class="metric-value">{{ performanceMetrics.calmarRatio | number:'1.2-2' }}</div>
              </div>
            </div>
          </p-card>
        </div>

        <!-- Strategy Comparison Table -->
        <div class="comparison-section">
          <p-card class="comparison-card">
            <ng-template pTemplate="header">
              <div class="card-header">
                <h3>Strategy Comparison</h3>
                <p-button
                  label="Add Strategy"
                  icon="pi pi-plus"
                  size="small"
                  (onClick)="addStrategyToComparison()"
                ></p-button>
              </div>
            </ng-template>

            <app-data-table
              [data]="strategyComparisons"
              [columns]="comparisonColumns"
              [actions]="comparisonActions"
              emptyMessage="No strategies to compare"
            ></app-data-table>
          </p-card>
        </div>

        <!-- Attribution Analysis -->
        <div class="attribution-section">
          <p-card class="attribution-card">
            <ng-template pTemplate="header">
              <h3>Performance Attribution</h3>
            </ng-template>

            <div class="attribution-chart">
              <p-chart
                type="doughnut"
                [data]="attributionChartData"
                [options]="attributionChartOptions"
              ></p-chart>
            </div>

            <div class="attribution-legend">
              <div class="legend-item" *ngFor="let item of attributionData">
                <div class="legend-color" [style.background-color]="item.color"></div>
                <div class="legend-text">
                  <span class="legend-label">{{ item.label }}</span>
                  <span class="legend-value">{{ item.value | percent:'1.1-1' }}</span>
                </div>
              </div>
            </div>
          </p-card>
        </div>
      </div>

      <!-- Detailed Analytics Tabs (Future Enhancement) -->
      <div class="analytics-tabs">
        <p-card class="tabs-placeholder">
          <div class="placeholder-content">
            <i class="pi pi-chart-bar placeholder-icon"></i>
            <h4>Advanced Analytics Modules</h4>
            <p>Additional analytics features will be available here:</p>
            <ul>
              <li>Monte Carlo Simulations</li>
              <li>Stress Testing Scenarios</li>
              <li>Factor Attribution Analysis</li>
              <li>Custom KPI Dashboards</li>
            </ul>
          </div>
        </p-card>
      </div>
    </div>
  `,
  styles: [`
    .analytics-dashboard {
      padding: 24px;
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
      min-height: 100vh;
    }

    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 32px;
      padding: 24px;
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    }

    .header-content h1 {
      margin: 0 0 8px 0;
      font-size: 32px;
      font-weight: 800;
      color: #1e293b;
    }

    .header-subtitle {
      margin: 0;
      font-size: 16px;
      color: #6b7280;
      font-weight: 400;
    }

    .header-controls {
      display: flex;
      gap: 16px;
      align-items: center;
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
      margin-bottom: 32px;
    }

    .metric-card {
      border-radius: 12px;
      border: 1px solid #e5e7eb;
      transition: all 0.3s ease;
    }

    .metric-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
    }

    .metric-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 0;
    }

    .metric-icon {
      font-size: 24px;
      color: #3b82f6;
    }

    .metric-title {
      font-size: 16px;
      font-weight: 600;
      color: #374151;
    }

    .metric-card ::ng-deep .p-card-body {
      padding: 24px;
    }

    .metric-value {
      font-size: 32px;
      font-weight: 800;
      color: #1e293b;
      margin: 8px 0;
    }

    .metric-subtitle {
      font-size: 14px;
      color: #6b7280;
      font-weight: 500;
    }

    .dashboard-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-bottom: 32px;
    }

    .chart-section,
    .risk-section,
    .comparison-section,
    .attribution-section {
      grid-column: span 1;
    }

    .chart-section {
      grid-column: 1 / -1;
    }

    .chart-card,
    .risk-card,
    .comparison-card,
    .attribution-card {
      height: 100%;
      border-radius: 12px;
      border: 1px solid #e5e7eb;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0;
    }

    .card-header h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #374151;
    }

    .chart-controls {
      display: flex;
      gap: 8px;
    }

    .risk-metrics {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }

    .risk-metric {
      text-align: center;
      padding: 16px;
      background: #f8fafc;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
    }

    .metric-label {
      font-size: 14px;
      color: #6b7280;
      margin-bottom: 8px;
      font-weight: 500;
    }

    .risk-metric .metric-value {
      font-size: 24px;
      font-weight: 700;
      color: #1e293b;
    }

    .attribution-chart {
      height: 300px;
      margin-bottom: 24px;
    }

    .attribution-legend {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px;
      background: #f8fafc;
      border-radius: 6px;
    }

    .legend-color {
      width: 16px;
      height: 16px;
      border-radius: 50%;
    }

    .legend-text {
      flex: 1;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .legend-label {
      font-size: 14px;
      color: #374151;
      font-weight: 500;
    }

    .legend-value {
      font-size: 14px;
      color: #6b7280;
      font-weight: 600;
    }

    .analytics-tabs {
      margin-top: 32px;
    }

    .tabs-placeholder {
      text-align: center;
      padding: 48px 24px;
      background: white;
      border-radius: 12px;
      border: 2px dashed #d1d5db;
    }

    .placeholder-content {
      max-width: 400px;
      margin: 0 auto;
    }

    .placeholder-icon {
      font-size: 48px;
      color: #9ca3af;
      margin-bottom: 16px;
    }

    .placeholder-content h4 {
      margin: 0 0 16px 0;
      font-size: 20px;
      font-weight: 600;
      color: #374151;
    }

    .placeholder-content p {
      margin: 0 0 16px 0;
      color: #6b7280;
      font-size: 16px;
    }

    .placeholder-content ul {
      text-align: left;
      margin: 0;
      padding-left: 20px;
    }

    .placeholder-content li {
      margin-bottom: 8px;
      color: #6b7280;
      font-size: 14px;
    }

    /* Responsive Design */
    @media (max-width: 1024px) {
      .dashboard-grid {
        grid-template-columns: 1fr;
        gap: 20px;
      }

      .chart-section {
        grid-column: span 1;
      }

      .metrics-grid {
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: 20px;
      }
    }

    @media (max-width: 768px) {
      .analytics-dashboard {
        padding: 16px;
      }

      .dashboard-header {
        flex-direction: column;
        gap: 16px;
        padding: 20px;
      }

      .header-controls {
        flex-wrap: wrap;
        justify-content: center;
      }

      .metrics-grid {
        grid-template-columns: 1fr;
        gap: 16px;
      }

      .metric-value {
        font-size: 28px;
      }
    }

    @media (max-width: 480px) {
      .analytics-dashboard {
        padding: 12px;
      }

      .dashboard-header {
        padding: 16px;
      }

      .header-content h1 {
        font-size: 24px;
      }

      .risk-metrics {
        grid-template-columns: 1fr;
        gap: 12px;
      }
    }
  `]
})
export class AnalyticsDashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // Component data
  performanceMetrics: PerformanceMetrics | null = null;
  portfolioAnalytics: PortfolioAnalytics | null = null;
  strategyComparisons: StrategyComparison[] = [];

  // Chart data
  performanceChartData: any[] = [];
  attributionChartData: any = {};
  attributionChartOptions: any = {};

  // Configuration
  config: DashboardConfig = {
    selectedTimeRange: '1M',
    selectedStrategy: '',
    showBenchmarkComparison: true,
    showRiskMetrics: true
  };

  // Options
  timeRangeOptions = [
    { label: '1 Week', value: '1W' },
    { label: '1 Month', value: '1M' },
    { label: '3 Months', value: '3M' },
    { label: '6 Months', value: '6M' },
    { label: '1 Year', value: '1Y' },
    { label: 'All Time', value: 'ALL' }
  ];

  strategyOptions = [
    { label: 'All Strategies', value: '' },
    { label: 'Strategy A', value: 'strategy-a' },
    { label: 'Strategy B', value: 'strategy-b' },
    { label: 'Strategy C', value: 'strategy-c' }
  ];

  // Table configuration
  comparisonColumns: any[] = [
    { key: 'strategyName', label: 'Strategy', sortable: true, type: 'text' as const },
    { key: 'performance.totalReturn', label: 'Total Return', sortable: true, type: 'currency' as const },
    { key: 'performance.sharpeRatio', label: 'Sharpe Ratio', sortable: true, type: 'number' as const },
    { key: 'performance.maxDrawdown', label: 'Max Drawdown', sortable: true, type: 'percentage' as const },
    { key: 'performance.winRate', label: 'Win Rate', sortable: true, type: 'percentage' as const }
  ];

  comparisonActions = [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      action: (item: StrategyComparison) => this.viewStrategyDetails(item)
    },
    {
      label: 'Compare',
      icon: 'pi pi-chart-bar',
      action: (item: StrategyComparison) => this.addToComparison(item)
    }
  ];

  // Attribution data
  attributionData = [
    { label: 'Security Selection', value: 0.35, color: '#3b82f6' },
    { label: 'Asset Allocation', value: 0.25, color: '#10b981' },
    { label: 'Interaction', value: 0.15, color: '#f59e0b' },
    { label: 'Timing', value: 0.10, color: '#ef4444' },
    { label: 'Currency', value: 0.08, color: '#8b5cf6' },
    { label: 'Other', value: 0.07, color: '#6b7280' }
  ];

  constructor(private analyticsService: AnalyticsService) {}

  ngOnInit(): void {
    this.initializeAnalytics();
    this.setupAttributionChart();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeAnalytics(): void {
    // Load performance metrics
    combineLatest([
      this.analyticsService.getPerformanceMetrics(),
      this.analyticsService.getPortfolioAnalytics()
    ]).pipe(takeUntil(this.destroy$)).subscribe(([metrics, portfolio]) => {
      if (metrics && metrics.length > 0) {
        this.performanceMetrics = metrics[0];
      }
      this.portfolioAnalytics = portfolio;

      this.updateChartData();
    });

    // Load strategy comparisons
    this.analyticsService.getStrategyComparisons()
      .pipe(takeUntil(this.destroy$))
      .subscribe(comparisons => {
        this.strategyComparisons = comparisons;
      });
  }

  private updateChartData(): void {
    // Generate sample performance chart data
    this.performanceChartData = [
      {
        name: 'Strategy Performance',
        series: this.generateSampleTimeSeries(30, 1000, 0.001)
      }
    ];

    if (this.config.showBenchmarkComparison) {
      this.performanceChartData.push({
        name: 'Benchmark (S&P 500)',
        series: this.generateSampleTimeSeries(30, 1000, 0.0008)
      });
    }
  }

  private generateSampleTimeSeries(days: number, startValue: number, dailyReturn: number): any[] {
    const series = [];
    let currentValue = startValue;

    for (let i = 0; i < days; i++) {
      currentValue *= (1 + dailyReturn + (Math.random() - 0.5) * 0.02);
      series.push({
        name: new Date(Date.now() - (days - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        value: currentValue
      });
    }

    return series;
  }

  private setupAttributionChart(): void {
    this.attributionChartData = {
      labels: this.attributionData.map(item => item.label),
      datasets: [{
        data: this.attributionData.map(item => item.value * 100),
        backgroundColor: this.attributionData.map(item => item.color),
        hoverBackgroundColor: this.attributionData.map(item => item.color),
        borderWidth: 0
      }]
    };

    this.attributionChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: (context: any) => {
              return `${context.label}: ${context.parsed}%`;
            }
          }
        }
      }
    };
  }

  // Event handlers
  onTimeRangeChange(): void {
    // Update analytics data based on selected time range
    console.log('Time range changed:', this.config.selectedTimeRange);
    this.updateChartData();
  }

  onStrategyChange(): void {
    // Filter analytics data based on selected strategy
    console.log('Strategy changed:', this.config.selectedStrategy);
  }

  onChartTimePeriodChange(period: string): void {
    this.config.selectedTimeRange = period;
    this.updateChartData();
  }

  toggleBenchmarkComparison(): void {
    this.config.showBenchmarkComparison = !this.config.showBenchmarkComparison;
    this.updateChartData();
  }

  exportReport(): void {
    // Export comprehensive analytics report
    console.log('Exporting analytics report...');
  }

  exportChart(): void {
    // Export performance chart
    console.log('Exporting chart...');
  }

  viewStrategyDetails(strategy: StrategyComparison): void {
    // Navigate to detailed strategy view
    console.log('Viewing strategy details:', strategy);
  }

  addToComparison(strategy: StrategyComparison): void {
    // Add strategy to comparison
    console.log('Adding to comparison:', strategy);
  }

  addStrategyToComparison(): void {
    // Open strategy selection dialog
    console.log('Adding strategy to comparison...');
  }
}
