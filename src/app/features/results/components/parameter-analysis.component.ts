import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgxChartsModule, Color, ScaleType } from '@swimlane/ngx-charts';

@Component({
  selector: 'app-parameter-analysis',
  standalone: true,
  imports: [CommonModule, NgxChartsModule],
  template: `
    <div class="parameter-analysis-section">
      <div class="section-header">
        <h3>Parameter Analysis</h3>
        <div class="parameter-controls">
          <select
            class="parameter-select"
            [value]="selectedParameter"
            (change)="onParameterChange($event)">
            <option value="">Select Parameter...</option>
            <option *ngFor="let param of availableParameters" [value]="param">
              {{ param }}
            </option>
          </select>
        </div>
      </div>

      <div class="analysis-content" *ngIf="selectedParameter; else noParameterSelected">
        <!-- Parameter Impact Chart -->
        <div class="chart-container">
          <h4>{{ selectedParameter }} Impact on Performance</h4>
          <ngx-charts-bar-vertical
            [view]="[800, 400]"
            [scheme]="colorScheme"
            [results]="parameterAnalysisData"
            [xAxis]="true"
            [yAxis]="true"
            [legend]="true"
            [showXAxisLabel]="true"
            [showYAxisLabel]="true"
            [xAxisLabel]="selectedParameter"
            [yAxisLabel]="'Total Return (%)'">
          </ngx-charts-bar-vertical>
        </div>

        <!-- Parameter Insights -->
        <div class="insights-container" *ngIf="parameterInsights && parameterInsights.length > 0">
          <h4>Key Insights</h4>
          <div class="insights-grid">
            <div class="insight-card" *ngFor="let insight of parameterInsights">
              <div class="insight-icon" [class]="getInsightClass(insight.type)">
                <i class="pi" [class]="getInsightIcon(insight.type)"></i>
              </div>
              <div class="insight-content">
                <h5>{{ insight.title }}</h5>
                <p>{{ insight.description }}</p>
                <div class="insight-metrics">
                  <span class="metric">
                    <strong>Optimal Range:</strong> {{ insight.optimalRange }}
                  </span>
                  <span class="metric">
                    <strong>Impact:</strong> {{ formatPercent(insight.impact) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Parameter Statistics -->
        <div class="stats-container">
          <h4>Parameter Statistics</h4>
          <div class="stats-grid">
            <div class="stat-item">
              <span class="stat-label">Best Value</span>
              <span class="stat-value">{{ getBestParameterValue() }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Worst Value</span>
              <span class="stat-value">{{ getWorstParameterValue() }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Average</span>
              <span class="stat-value">{{ getAverageParameterValue() }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Std Deviation</span>
              <span class="stat-value">{{ getParameterStdDev() }}</span>
            </div>
          </div>
        </div>
      </div>

      <ng-template #noParameterSelected>
        <div class="no-parameter-state">
          <div class="empty-icon">📊</div>
          <h4>Select a Parameter</h4>
          <p>Choose a parameter from the dropdown above to analyze its impact on strategy performance.</p>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .parameter-analysis-section {
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      padding: var(--space-6);
      box-shadow: var(--shadow-sm);
    }

    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: var(--space-6);
    }

    .section-header h3 {
      margin: 0;
      font-size: var(--font-size-lg);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .parameter-controls {
      display: flex;
      align-items: center;
      gap: var(--space-3);
    }

    .parameter-select {
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      background: var(--input-bg);
      color: var(--input-text);
      font-size: var(--font-size-sm);
      outline: none;
      cursor: pointer;
      min-width: 200px;
    }

    .parameter-select:focus {
      border-color: var(--input-focus-border);
      box-shadow: var(--input-focus-shadow);
    }

    .analysis-content {
      display: flex;
      flex-direction: column;
      gap: var(--space-6);
    }

    .chart-container {
      background: var(--theme-bg-secondary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      padding: var(--space-4);
    }

    .chart-container h4 {
      margin: 0 0 var(--space-4) 0;
      font-size: var(--font-size-md);
      font-weight: 600;
      color: var(--theme-text-primary);
      text-align: center;
    }

    :host ::ng-deep ngx-charts-scatter-chart {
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
    }

    .insights-container {
      background: var(--theme-bg-secondary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      padding: var(--space-4);
    }

    .insights-container h4 {
      margin: 0 0 var(--space-4) 0;
      font-size: var(--font-size-md);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .insights-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: var(--space-4);
    }

    .insight-card {
      display: flex;
      gap: var(--space-3);
      padding: var(--space-3);
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-sm);
    }

    .insight-icon {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      font-size: var(--font-size-lg);
    }

    .insight-icon.positive {
      background: rgba(34, 197, 94, 0.1);
      color: #22c55e;
    }

    .insight-icon.warning {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    .insight-icon.neutral {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
    }

    .insight-content h5 {
      margin: 0 0 var(--space-2) 0;
      font-size: var(--font-size-sm);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .insight-content p {
      margin: 0 0 var(--space-2) 0;
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
      line-height: 1.4;
    }

    .insight-metrics {
      display: flex;
      gap: var(--space-4);
      font-size: var(--font-size-xs);
      color: var(--theme-text-tertiary);
    }

    .stats-container {
      background: var(--theme-bg-secondary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      padding: var(--space-4);
    }

    .stats-container h4 {
      margin: 0 0 var(--space-4) 0;
      font-size: var(--font-size-md);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: var(--space-4);
    }

    .stat-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--space-3);
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
    }

    .stat-label {
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
      font-weight: 500;
    }

    .stat-value {
      font-size: var(--font-size-sm);
      color: var(--theme-text-primary);
      font-weight: 600;
      font-family: monospace;
    }

    .no-parameter-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: var(--space-12);
      text-align: center;
      color: var(--theme-text-secondary);
    }

    .empty-icon {
      font-size: 4rem;
      margin-bottom: var(--space-4);
      opacity: 0.5;
    }

    .no-parameter-state h4 {
      margin: 0 0 var(--space-2) 0;
      font-size: var(--font-size-lg);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .no-parameter-state p {
      margin: 0;
      font-size: var(--font-size-sm);
      max-width: 400px;
      line-height: 1.5;
    }

    /* Responsive adjustments */
    @media (max-width: 1024px) {
      .insights-grid {
        grid-template-columns: 1fr;
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 768px) {
      .parameter-analysis-section {
        padding: var(--space-4);
      }

      .section-header {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-3);
      }

      .parameter-controls {
        width: 100%;
      }

      .parameter-select {
        flex: 1;
        min-width: auto;
      }

      .insights-grid {
        grid-template-columns: 1fr;
      }

      .insight-card {
        flex-direction: column;
        text-align: center;
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ParameterAnalysisComponent {
  @Input() parameterAnalysisData: any[] = [];
  @Input() parameterInsights: any[] = [];
  @Input() availableParameters: string[] = [];
  @Input() selectedParameter = '';

  @Output() onParameterSelected = new EventEmitter<string>();

  // Chart color scheme
  colorScheme: Color = {
    name: 'parameterScheme',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6']
  };

  onParameterChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const parameter = target.value;
    this.selectedParameter = parameter;
    this.onParameterSelected.emit(parameter);
  }

  getInsightClass(type: string): string {
    switch (type) {
      case 'positive': return 'positive';
      case 'warning': return 'warning';
      default: return 'neutral';
    }
  }

  getInsightIcon(type: string): string {
    switch (type) {
      case 'positive': return 'pi-check-circle';
      case 'warning': return 'pi-exclamation-triangle';
      default: return 'pi-info-circle';
    }
  }

  formatPercent(value: number): string {
    return `${(value * 100).toFixed(1)}%`;
  }

  // Parameter statistics methods
  getBestParameterValue(): string {
    // Implementation would analyze parameterAnalysisData
    return '0.85';
  }

  getWorstParameterValue(): string {
    // Implementation would analyze parameterAnalysisData
    return '0.15';
  }

  getAverageParameterValue(): string {
    // Implementation would analyze parameterAnalysisData
    return '0.52';
  }

  getParameterStdDev(): string {
    // Implementation would analyze parameterAnalysisData
    return '0.18';
  }
}