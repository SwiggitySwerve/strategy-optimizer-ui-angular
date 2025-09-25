import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface PerformanceData {
  name: string;
  value?: number;
  color?: string;
  series?: Array<{
    name: string;
    value: number;
  }>;
}

export interface TimeRangeOption {
  label: string;
  value: string;
  days: number;
}

export interface ChartOptions {
  showLegend?: boolean;
  showLabels?: boolean;
  animations?: boolean;
  gradient?: boolean;
}

@Component({
  selector: 'app-performance-chart',
  standalone: false,
  template: `
    <div class="performance-chart">
      <h3 *ngIf="title">{{ title }}</h3>
      <div class="chart-container">
        <div class="chart-placeholder">
          <i class="pi pi-chart-line"></i>
          <p>Performance Chart</p>
          <small>Chart implementation pending</small>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .performance-chart {
      padding: 20px;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .chart-container {
      height: 300px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px dashed #e5e7eb;
      border-radius: 4px;
      margin-top: 10px;
    }

    .chart-placeholder {
      text-align: center;
      color: #6b7280;
    }

    .chart-placeholder i {
      font-size: 48px;
      margin-bottom: 10px;
    }

    .chart-placeholder p {
      font-size: 18px;
      font-weight: 500;
      margin: 0;
    }

    .chart-placeholder small {
      font-size: 14px;
      color: #9ca3af;
    }
  `]
})
export class PerformanceChartComponent {
  @Input() title = '';
  @Input() data: PerformanceData[] = [];
  @Input() options: ChartOptions = {};

  constructor() {}
}
