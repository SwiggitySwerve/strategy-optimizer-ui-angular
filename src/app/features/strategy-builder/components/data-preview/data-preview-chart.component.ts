import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgxChartsModule, Color, ScaleType } from '@swimlane/ngx-charts';
import { PreviewData, NodeDataOutput } from './data-preview-panel.component';

@Component({
  selector: 'app-data-preview-chart',
  standalone: true,
  imports: [CommonModule, FormsModule, NgxChartsModule],
  template: `
    <div class="chart-view">
      <div class="chart-controls">
        <select [(ngModel)]="selectedMetric" (ngModelChange)="updateChartData()">
          <option value="">Select Metric...</option>
          <option *ngFor="let output of currentOutputs" [value]="output.id">
            {{ output.label }}
          </option>
        </select>
      </div>

      <div class="chart-container" *ngIf="chartData && chartData.length > 0">
        <ngx-charts-line-chart
          [view]="[800, 400]"
          [scheme]="colorScheme"
          [results]="chartData"
          [gradient]="true"
          [xAxis]="true"
          [yAxis]="true"
          [legend]="true"
          [showXAxisLabel]="true"
          [showYAxisLabel]="true"
          [xAxisLabel]="'Time'"
          [yAxisLabel]="getYAxisLabel()"
          [autoScale]="true">
        </ngx-charts-line-chart>
      </div>

      <div class="no-data" *ngIf="!chartData || chartData.length === 0">
        <div class="empty-icon">📈</div>
        <h4>No Chart Data</h4>
        <p>Select a metric to visualize its values over time</p>
      </div>
    </div>
  `,
  styles: [`
    .chart-view {
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      padding: var(--space-4);
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .chart-controls {
      display: flex;
      justify-content: center;
    }

    .chart-controls select {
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

    .chart-controls select:focus {
      border-color: var(--input-focus-border);
      box-shadow: var(--input-focus-shadow);
    }

    .chart-container {
      background: var(--theme-bg-secondary);
      border-radius: var(--radius-md);
      padding: var(--space-4);
      display: flex;
      justify-content: center;
    }

    :host ::ng-deep ngx-charts-line-chart {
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

      .line {
        stroke-width: 2px;
      }
    }

    .no-data {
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

    .no-data h4 {
      margin: 0 0 var(--space-2) 0;
      font-size: var(--font-size-lg);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .no-data p {
      margin: 0;
      font-size: var(--font-size-sm);
      max-width: 300px;
      line-height: 1.5;
    }

    /* Responsive adjustments */
    @media (max-width: 1024px) {
      .chart-container {
        padding: var(--space-3);
      }

      :host ::ng-deep ngx-charts-line-chart {
        width: 100% !important;
        height: 350px !important;
      }
    }

    @media (max-width: 768px) {
      .chart-view {
        padding: var(--space-3);
      }

      .chart-controls select {
        min-width: 150px;
      }

      :host ::ng-deep ngx-charts-line-chart {
        width: 100% !important;
        height: 300px !important;
      }
    }

    @media (max-width: 480px) {
      .chart-view {
        padding: var(--space-2);
      }

      .chart-container {
        padding: var(--space-2);
      }

      :host ::ng-deep ngx-charts-line-chart {
        width: 100% !important;
        height: 250px !important;
      }

      .no-data {
        padding: var(--space-8);
      }
    }
  `]
})
export class DataPreviewChartComponent {
  @Input() previewData: PreviewData[] = [];
  @Input() currentOutputs: NodeDataOutput[] = [];

  selectedMetric = '';
  chartData: any[] = [];

  // Chart color scheme
  colorScheme: Color = {
    name: 'dataScheme',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']
  };

  ngOnChanges(): void {
    this.updateChartData();
  }

  updateChartData(): void {
    if (!this.selectedMetric || !this.previewData.length) {
      this.chartData = [];
      return;
    }

    // Find the selected output
    const selectedOutput = this.currentOutputs.find(output => output.id === this.selectedMetric);
    if (!selectedOutput) {
      this.chartData = [];
      return;
    }

    // Create chart data from preview data
    this.chartData = [{
      name: selectedOutput.label,
      series: this.previewData
        .filter(data => data.outputs.some(output => output.id === this.selectedMetric))
        .map(data => {
          const output = data.outputs.find(output => output.id === this.selectedMetric);
          return {
            name: new Date(data.timestamp).toLocaleTimeString(),
            value: output ? this.extractNumericValue(output.value) : 0
          };
        })
    }];
  }

  private extractNumericValue(value: any): number {
    if (typeof value === 'number') {
      return value;
    }
    if (typeof value === 'boolean') {
      return value ? 1 : 0;
    }
    if (typeof value === 'string') {
      const parsed = parseFloat(value);
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  }

  getYAxisLabel(): string {
    if (!this.selectedMetric) return 'Value';

    const selectedOutput = this.currentOutputs.find(output => output.id === this.selectedMetric);
    if (selectedOutput?.metadata?.units) {
      return `${selectedOutput.label} (${selectedOutput.metadata.units})`;
    }

    return selectedOutput?.label || 'Value';
  }
}
