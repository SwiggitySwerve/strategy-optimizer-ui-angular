import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { Color, ScaleType } from '@swimlane/ngx-charts';

@Component({
  selector: 'app-performance-charts',
  standalone: true,
  imports: [CommonModule, NgxChartsModule],
  template: `
    <div class="charts-section">
      <div class="chart-row">
        <!-- Portfolio Returns Chart -->
        <div class="chart-container">
          <h3>Portfolio Returns Over Time</h3>
          <ngx-charts-line-chart
            [view]="[600, 400]"
            [scheme]="colorScheme"
            [results]="performanceChartData"
            [gradient]="true"
            [xAxis]="true"
            [yAxis]="true"
            [legend]="true"
            [showXAxisLabel]="true"
            [showYAxisLabel]="true"
            [xAxisLabel]="'Date'"
            [yAxisLabel]="'Returns (%)'"
            [autoScale]="true">
          </ngx-charts-line-chart>
        </div>

        <!-- Risk Metrics Chart -->
        <div class="chart-container">
          <h3>Risk Metrics</h3>
          <ngx-charts-bar-vertical
            [view]="[600, 400]"
            [scheme]="colorScheme"
            [results]="riskMetricsData"
            [xAxis]="true"
            [yAxis]="true"
            [legend]="true"
            [showXAxisLabel]="true"
            [showYAxisLabel]="true"
            [xAxisLabel]="'Strategy'"
            [yAxisLabel]="'Value'">
          </ngx-charts-bar-vertical>
        </div>
      </div>

      <div class="chart-row">
        <!-- Drawdown Chart -->
        <div class="chart-container">
          <h3>Maximum Drawdown</h3>
          <ngx-charts-area-chart
            [view]="[600, 400]"
            [scheme]="drawdownScheme"
            [results]="drawdownChartData"
            [gradient]="true"
            [xAxis]="true"
            [yAxis]="true"
            [legend]="true"
            [showXAxisLabel]="true"
            [showYAxisLabel]="true"
            [xAxisLabel]="'Date'"
            [yAxisLabel]="'Drawdown (%)'"
            [autoScale]="true">
          </ngx-charts-area-chart>
        </div>

        <!-- Sharpe Ratio Chart -->
        <div class="chart-container">
          <h3>Sharpe Ratio Trend</h3>
          <ngx-charts-line-chart
            [view]="[600, 400]"
            [scheme]="sharpeScheme"
            [results]="sharpeChartData"
            [xAxis]="true"
            [yAxis]="true"
            [legend]="true"
            [showXAxisLabel]="true"
            [showYAxisLabel]="true"
            [xAxisLabel]="'Date'"
            [yAxisLabel]="'Sharpe Ratio'"
            [autoScale]="true">
          </ngx-charts-line-chart>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .charts-section {
      display: flex;
      flex-direction: column;
      gap: var(--space-6);
    }

    .chart-row {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: var(--space-6);
    }

    .chart-container {
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      padding: var(--space-4);
      box-shadow: var(--shadow-sm);
    }

    .chart-container h3 {
      margin: 0 0 var(--space-4) 0;
      font-size: var(--font-size-lg);
      font-weight: 600;
      color: var(--theme-text-primary);
      text-align: center;
    }

    :host ::ng-deep ngx-charts-line-chart,
    :host ::ng-deep ngx-charts-bar-vertical,
    :host ::ng-deep ngx-charts-area-chart {
      .chart-container {
        background: transparent !important;
      }

      .gridline-path {
        stroke: var(--theme-border-secondary);
      }

      .axis-label,
      .axis-tick text {
        fill: var(--theme-text-secondary);
        font-size: var(--font-size-sm);
      }

      .legend-title,
      .legend-label {
        fill: var(--theme-text-primary);
        font-size: var(--font-size-sm);
      }
    }

    /* Responsive adjustments */
    @media (max-width: 1200px) {
      .chart-row {
        grid-template-columns: 1fr;
        gap: var(--space-4);
      }

      .chart-container {
        padding: var(--space-3);
      }
    }

    @media (max-width: 768px) {
      .charts-section {
        gap: var(--space-4);
      }

      .chart-container h3 {
        font-size: var(--font-size-base);
        margin-bottom: var(--space-3);
      }

      :host ::ng-deep ngx-charts-line-chart,
      :host ::ng-deep ngx-charts-bar-vertical,
      :host ::ng-deep ngx-charts-area-chart {
        width: 100% !important;
        height: 300px !important;
      }
    }

    @media (max-width: 480px) {
      .chart-container {
        padding: var(--space-2);
      }

      .chart-container h3 {
        font-size: var(--font-size-sm);
        margin-bottom: var(--space-2);
      }

      :host ::ng-deep ngx-charts-line-chart,
      :host ::ng-deep ngx-charts-bar-vertical,
      :host ::ng-deep ngx-charts-area-chart {
        width: 100% !important;
        height: 250px !important;
      }
    }
  `]
})
export class PerformanceChartsComponent {
  @Input() performanceChartData: any[] = [];
  @Input() riskMetricsData: any[] = [];
  @Input() drawdownChartData: any[] = [];
  @Input() sharpeChartData: any[] = [];

  // Chart color schemes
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

  sharpeScheme: Color = {
    name: 'sharpeScheme',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#3b82f6']
  };
}