import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';

export interface PerformanceMetric {
  label: string;
  value: number;
  change: number;
  changePercent: number;
  icon: string;
  color: string;
  format: 'currency' | 'percent' | 'number' | 'ratio';
}

@Component({
  selector: 'app-performance-metrics',
  standalone: true,
  imports: [CommonModule, DecimalPipe],
  template: `
    <div class="metrics-grid" *ngIf="metrics.length > 0">
      <div class="metric-card" *ngFor="let metric of metrics">
        <div class="metric-header">
          <div class="metric-icon" [style.background-color]="metric.color + '20'">
            <i [class]="metric.icon" [style.color]="metric.color"></i>
          </div>
          <div class="metric-info">
            <span class="metric-label">{{ metric.label }}</span>
            <div class="metric-change" [class]="getChangeClass(metric.changePercent)">
              <i class="pi" [class]="getChangeIcon(metric.changePercent)"></i>
              {{ metric.changePercent | number:'1.1-1' }}%
            </div>
          </div>
        </div>
        <div class="metric-value">
          <span class="value" [class]="getValueClass(metric)">
            {{ formatMetricValue(metric) }}
          </span>
          <span class="change-value" [class]="getChangeClass(metric.changePercent)">
            {{ formatChangeValue(metric) }}
          </span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
      margin-bottom: 32px;
    }

    .metric-card {
      background: white;
      padding: 24px;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
      transition: all 0.3s ease;
    }

    .metric-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 32px rgba(0,0,0,0.12);
    }

    .metric-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 16px;
    }

    .metric-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
    }

    .metric-info {
      flex: 1;
    }

    .metric-label {
      display: block;
      font-size: 14px;
      font-weight: 500;
      color: #64748b;
      margin-bottom: 4px;
    }

    .metric-change {
      font-size: 12px;
      font-weight: 600;
      padding: 4px 8px;
      border-radius: 12px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .metric-change.positive {
      background: #dcfce7;
      color: #166534;
    }

    .metric-change.negative {
      background: #fef2f2;
      color: #dc2626;
    }

    .metric-value {
      display: flex;
      align-items: baseline;
      gap: 8px;
    }

    .value {
      font-size: 28px;
      font-weight: 700;
      color: #1e293b;
    }

    .change-value {
      font-size: 14px;
      font-weight: 600;
    }

    /* Dark mode styles */
    .dark .metric-card {
      background: #1f2937;
    }

    .dark .metric-change.positive {
      background: #14532d;
      color: #4ade80;
    }

    .dark .metric-change.negative {
      background: #7f1d1d;
      color: #f87171;
    }

    .dark .value {
      color: #f9fafb;
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .metrics-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class PerformanceMetricsComponent {
  @Input() metrics: PerformanceMetric[] = [];

  formatMetricValue(metric: PerformanceMetric): string {
    switch (metric.format) {
      case 'currency':
        return '$' + metric.value.toFixed(2);
      case 'percent':
        return metric.value.toFixed(2) + '%';
      case 'ratio':
        return metric.value.toFixed(2);
      case 'number':
      default:
        return metric.value.toLocaleString();
    }
  }

  formatChangeValue(metric: PerformanceMetric): string {
    const prefix = metric.change >= 0 ? '+' : '';
    switch (metric.format) {
      case 'currency':
        return prefix + '$' + Math.abs(metric.change).toFixed(2);
      case 'percent':
        return prefix + Math.abs(metric.change).toFixed(2) + '%';
      case 'ratio':
        return prefix + Math.abs(metric.change).toFixed(2);
      case 'number':
      default:
        return prefix + Math.abs(metric.change).toLocaleString();
    }
  }

  getChangeClass(changePercent: number): string {
    return changePercent >= 0 ? 'positive' : 'negative';
  }

  getChangeIcon(changePercent: number): string {
    return changePercent >= 0 ? 'pi-chevron-up' : 'pi-chevron-down';
  }

  getValueClass(metric: PerformanceMetric): string {
    if (metric.label === 'Max Drawdown') {
      return 'negative';
    }
    return metric.value >= 0 ? 'positive' : 'negative';
  }
}
