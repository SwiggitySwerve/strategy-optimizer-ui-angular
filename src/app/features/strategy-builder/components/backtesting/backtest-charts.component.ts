/* Backtest Charts Component - Chart visualization for backtest results */
import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { Color, ScaleType } from '@swimlane/ngx-charts';

export interface ChartDataPoint {
  timestamp: string;
  equity: number;
  drawdown: number;
}

export interface BacktestResult {
  id: string;
  strategyName: string;
  equityCurve: ChartDataPoint[];
  drawdownCurve: ChartDataPoint[];
  totalReturn: number;
  maxDrawdown: number;
}

@Component({
  selector: 'app-backtest-charts',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    CardModule,
    NgxChartsModule
  ],
  template: `
    <div class="backtest-charts">
      <!-- Charts Header -->
      <div class="charts-header">
        <h3>Performance Charts</h3>
        <div class="header-actions">
          <p-button
            label="Export Chart"
            icon="pi pi-download"
            styleClass="p-button-secondary p-button-sm"
            (onClick)="exportChart()"
            [disabled]="!selectedBacktest"
          ></p-button>
        </div>
      </div>

      <!-- Chart Selection -->
      <div class="chart-selection" *ngIf="availableBacktests.length > 0">
        <label for="backtestSelect">Select Backtest:</label>
        <select
          id="backtestSelect"
          [(ngModel)]="selectedBacktestId"
          (change)="onBacktestChange()"
          class="chart-select"
        >
          <option value="">Choose a backtest...</option>
          <option
            *ngFor="let backtest of availableBacktests"
            [value]="backtest.id"
          >
            {{ backtest.strategyName }} ({{ backtest.totalReturn | number:'1.2-2' }}%)
          </option>
        </select>
      </div>

      <!-- Charts Container -->
      <div class="charts-container" *ngIf="selectedBacktest">
        <!-- Equity Curve Chart -->
        <p-card class="chart-card">
          <ng-template pTemplate="header">
            <div class="chart-header">
              <h4>Equity Curve</h4>
              <div class="chart-metrics">
                <span class="metric">
                  <span class="metric-label">Total Return:</span>
                  <span class="metric-value" [class]="getReturnClass(selectedBacktest.totalReturn)">
                    {{ selectedBacktest.totalReturn | number:'1.2-2' }}%
                  </span>
                </span>
              </div>
            </div>
          </ng-template>

          <ng-template pTemplate="content">
            <div class="chart-container">
              <ngx-charts-line-chart
                [results]="equityChartData"
                [xAxis]="true"
                [yAxis]="true"
                [legend]="true"
                [showXAxisLabel]="true"
                [showYAxisLabel]="true"
                xAxisLabel="Date"
                yAxisLabel="Portfolio Value ($)"
                [timeline]="false"
                [autoScale]="true"
                [curve]="curveMonotoneX"
                [scheme]="chartScheme"
                [gradient]="false"
                [roundDomains]="false"
                [tooltipDisabled]="false"
                [animations]="true"
                [xAxisTickFormatting]="xAxisTickFormatting"
                [yAxisTickFormatting]="yAxisTickFormatting"
                (select)="onChartSelect($event)"
              >
              </ngx-charts-line-chart>
            </div>
          </ng-template>
        </p-card>

        <!-- Drawdown Chart -->
        <p-card class="chart-card">
          <ng-template pTemplate="header">
            <div class="chart-header">
              <h4>Drawdown Analysis</h4>
              <div class="chart-metrics">
                <span class="metric">
                  <span class="metric-label">Max Drawdown:</span>
                  <span class="metric-value negative">
                    {{ selectedBacktest.maxDrawdown | number:'1.2-2' }}%
                  </span>
                </span>
              </div>
            </div>
          </ng-template>

          <ng-template pTemplate="content">
            <div class="chart-container">
              <ngx-charts-area-chart
                [results]="drawdownChartData"
                [xAxis]="true"
                [yAxis]="true"
                [legend]="false"
                [showXAxisLabel]="true"
                [showYAxisLabel]="true"
                xAxisLabel="Date"
                yAxisLabel="Drawdown (%)"
                [timeline]="false"
                [autoScale]="true"
                [curve]="curveMonotoneX"
                [scheme]="chartScheme"
                [gradient]="true"
                [roundDomains]="false"
                [tooltipDisabled]="false"
                [animations]="true"
                [xAxisTickFormatting]="xAxisTickFormatting"
                [yAxisTickFormatting]="drawdownYAxisTickFormatting"
                (select)="onChartSelect($event)"
              >
              </ngx-charts-area-chart>
            </div>
          </ng-template>
        </p-card>

        <!-- Performance Metrics -->
        <div class="performance-metrics">
          <div class="metrics-grid">
            <div class="metric-item">
              <span class="metric-label">Total Return</span>
              <span class="metric-value" [class]="getReturnClass(selectedBacktest.totalReturn)">
                {{ selectedBacktest.totalReturn | number:'1.2-2' }}%
              </span>
            </div>
            <div class="metric-item">
              <span class="metric-label">Max Drawdown</span>
              <span class="metric-value negative">
                {{ selectedBacktest.maxDrawdown | number:'1.2-2' }}%
              </span>
            </div>
            <div class="metric-item">
              <span class="metric-label">Data Points</span>
              <span class="metric-value">
                {{ selectedBacktest.equityCurve.length }}
              </span>
            </div>
            <div class="metric-item">
              <span class="metric-label">Time Period</span>
              <span class="metric-value">
                {{ getTimePeriod() }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- No Data State -->
      <div class="no-data-state" *ngIf="!selectedBacktest && availableBacktests.length > 0">
        <div class="no-data-content">
          <i class="pi pi-chart-line text-4xl text-gray-400 mb-4"></i>
          <h4 class="text-lg font-medium text-gray-900 mb-2">Select a Backtest</h4>
          <p class="text-gray-600">Choose a backtest from the dropdown above to view charts</p>
        </div>
      </div>

      <!-- Empty State -->
      <div class="empty-state" *ngIf="availableBacktests.length === 0">
        <div class="empty-content">
          <i class="pi pi-chart-line text-4xl text-gray-400 mb-4"></i>
          <h4 class="text-lg font-medium text-gray-900 mb-2">No Backtest Data</h4>
          <p class="text-gray-600">Run some backtests to see performance charts here</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .backtest-charts {
      margin-bottom: 24px;
    }

    .charts-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .charts-header h3 {
      margin: 0;
      color: #1e293b;
      font-size: 1.25rem;
      font-weight: 600;
    }

    .header-actions {
      display: flex;
      gap: 12px;
    }

    .chart-selection {
      margin-bottom: 24px;
    }

    .chart-selection label {
      display: block;
      margin-bottom: 8px;
      color: #374151;
      font-weight: 500;
      font-size: 0.875rem;
    }

    .chart-select {
      width: 100%;
      max-width: 400px;
      padding: 8px 12px;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      font-size: 0.875rem;
      background: white;
    }

    .chart-select:focus {
      outline: none;
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    .charts-container {
      display: grid;
      gap: 24px;
    }

    .chart-card {
      border: 1px solid #e5e7eb;
    }

    .chart-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px;
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      border-radius: 8px 8px 0 0;
    }

    .chart-header h4 {
      margin: 0;
      color: #1e293b;
      font-size: 1.125rem;
      font-weight: 600;
    }

    .chart-metrics {
      display: flex;
      gap: 16px;
    }

    .metric {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 2px;
    }

    .metric-label {
      color: #6b7280;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .metric-value {
      font-weight: 600;
      font-size: 0.875rem;
    }

    .metric-value.positive {
      color: #059669;
    }

    .metric-value.negative {
      color: #dc2626;
    }

    .chart-container {
      height: 400px;
      padding: 20px;
    }

    .performance-metrics {
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 24px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
    }

    .metric-item {
      display: flex;
      flex-direction: column;
      gap: 8px;
      text-align: center;
    }

    .metric-label {
      color: #6b7280;
      font-size: 0.875rem;
      font-weight: 500;
    }

    .metric-value {
      font-size: 1.25rem;
      font-weight: 700;
      color: #1e293b;
    }

    .metric-value.positive {
      color: #059669;
    }

    .metric-value.negative {
      color: #dc2626;
    }

    .no-data-state,
    .empty-state {
      text-align: center;
      padding: 40px 20px;
    }

    .no-data-content,
    .empty-content {
      max-width: 300px;
      margin: 0 auto;
    }

    @media (max-width: 768px) {
      .charts-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 16px;
      }

      .chart-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }

      .chart-metrics {
        align-self: stretch;
        justify-content: space-between;
      }

      .metrics-grid {
        grid-template-columns: 1fr;
      }

      .chart-container {
        height: 300px;
        padding: 16px;
      }
    }
  `]
})
export class BacktestChartsComponent implements OnInit, OnChanges {
  @Input() availableBacktests: BacktestResult[] = [];
  @Output() exportChartEvent = new EventEmitter<void>();
  @Output() chartSelectEvent = new EventEmitter<any>();

  selectedBacktestId: string = '';
  selectedBacktest: BacktestResult | null = null;

  // Chart configuration
  chartScheme: Color = {
    name: 'custom',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#3b82f6', '#ef4444', '#10b981', '#f59e0b']
  };

  curveMonotoneX: any = 'monotoneX';

  ngOnInit(): void {
    // Initialize with first backtest if available
    if (this.availableBacktests.length > 0) {
      this.selectedBacktestId = this.availableBacktests[0].id;
      this.selectedBacktest = this.availableBacktests[0];
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['availableBacktests'] && this.availableBacktests.length > 0) {
      if (!this.selectedBacktestId || !this.availableBacktests.find(b => b.id === this.selectedBacktestId)) {
        this.selectedBacktestId = this.availableBacktests[0].id;
        this.selectedBacktest = this.availableBacktests[0];
      }
    }
  }

  onBacktestChange(): void {
    this.selectedBacktest = this.availableBacktests.find(b => b.id === this.selectedBacktestId) || null;
  }

  get equityChartData(): any[] {
    if (!this.selectedBacktest) return [];

    return [{
      name: 'Portfolio Value',
      series: this.selectedBacktest.equityCurve.map(point => ({
        name: new Date(point.timestamp),
        value: point.equity
      }))
    }];
  }

  get drawdownChartData(): any[] {
    if (!this.selectedBacktest) return [];

    return [{
      name: 'Drawdown',
      series: this.selectedBacktest.drawdownCurve.map(point => ({
        name: new Date(point.timestamp),
        value: point.drawdown
      }))
    }];
  }

  getReturnClass(returnValue: number): string {
    if (returnValue > 0) return 'positive';
    if (returnValue < 0) return 'negative';
    return 'neutral';
  }

  getTimePeriod(): string {
    if (!this.selectedBacktest || this.selectedBacktest.equityCurve.length < 2) return 'N/A';

    const startDate = new Date(this.selectedBacktest.equityCurve[0].timestamp);
    const endDate = new Date(this.selectedBacktest.equityCurve[this.selectedBacktest.equityCurve.length - 1].timestamp);
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return '1 day';
    if (diffDays < 7) return `${diffDays} days`;
    if (diffDays < 30) return `${Math.round(diffDays / 7)} weeks`;
    if (diffDays < 365) return `${Math.round(diffDays / 30)} months`;
    return `${Math.round(diffDays / 365)} years`;
  }

  xAxisTickFormatting = (value: Date): string => {
    return value.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  yAxisTickFormatting = (value: number): string => {
    return `$${value.toLocaleString()}`;
  };

  drawdownYAxisTickFormatting = (value: number): string => {
    return `${value.toFixed(2)}%`;
  };

  onChartSelect(event: any): void {
    this.chartSelectEvent.emit(event);
  }

  exportChart(): void {
    this.exportChartEvent.emit();
  }
}
