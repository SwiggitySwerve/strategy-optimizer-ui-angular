import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

interface PerformanceMetric {
  label: string;
  value: number;
  change: number;
  changePercent: number;
  icon: string;
  color: string;
  format: 'currency' | 'percent' | 'number' | 'ratio';
}

@Component({
  selector: 'app-performance-metrics-grid',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="metrics-grid" *ngIf="metrics && metrics.length > 0">
      <div class="metric-card" *ngFor="let metric of metrics; trackBy: trackByMetric">
        <div class="metric-header">
          <div class="metric-icon" [style.background-color]="getIconBackgroundColor(metric)">
            <i [class]="metric.icon" [style.color]="metric.color"></i>
          </div>
          <div class="metric-info">
            <span class="metric-label">{{ metric.label }}</span>
            <div class="metric-change" [class]="getChangeClass(metric.changePercent)">
              <i class="pi" [class]="getChangeIcon(metric.changePercent)"></i>
              {{ formatPercent(metric.changePercent) }}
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
      gap: var(--space-4);
      margin-bottom: var(--space-6);
    }

    .metric-card {
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      padding: var(--space-4);
      box-shadow: var(--shadow-sm);
      transition: all 0.2s ease;
      position: relative;
      overflow: hidden;
    }

    .metric-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
      border-color: var(--theme-accent);
    }

    .metric-header {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      margin-bottom: var(--space-3);
    }

    .metric-icon {
      width: 48px;
      height: 48px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .metric-icon i {
      font-size: var(--font-size-xl);
      color: inherit;
    }

    .metric-info {
      flex: 1;
      min-width: 0;
    }

    .metric-label {
      display: block;
      font-size: var(--font-size-sm);
      font-weight: 500;
      color: var(--theme-text-secondary);
      margin-bottom: var(--space-1);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .metric-change {
      display: flex;
      align-items: center;
      gap: var(--space-1);
      font-size: var(--font-size-xs);
      font-weight: 600;
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-sm);
      width: fit-content;
    }

    .metric-change.positive {
      background: rgba(34, 197, 94, 0.1);
      color: #22c55e;
    }

    .metric-change.negative {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    .metric-change.neutral {
      background: rgba(156, 163, 175, 0.1);
      color: #6b7280;
    }

    .metric-change i {
      font-size: var(--font-size-xs);
    }

    .metric-value {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }

    .value {
      font-size: var(--font-size-2xl);
      font-weight: 700;
      line-height: 1.2;
      color: var(--theme-text-primary);
    }

    .value.positive {
      color: #22c55e;
    }

    .value.negative {
      color: #ef4444;
    }

    .value.neutral {
      color: #6b7280;
    }

    .change-value {
      font-size: var(--font-size-sm);
      font-weight: 500;
      opacity: 0.8;
    }

    .change-value.positive {
      color: #22c55e;
    }

    .change-value.negative {
      color: #ef4444;
    }

    .change-value.neutral {
      color: #6b7280;
    }

    /* Responsive adjustments */
    @media (max-width: 1024px) {
      .metrics-grid {
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: var(--space-3);
      }
    }

    @media (max-width: 768px) {
      .metrics-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: var(--space-3);
      }

      .metric-card {
        padding: var(--space-3);
      }

      .metric-header {
        gap: var(--space-2);
      }

      .metric-icon {
        width: 40px;
        height: 40px;
      }

      .metric-icon i {
        font-size: var(--font-size-lg);
      }

      .value {
        font-size: var(--font-size-xl);
      }
    }

    @media (max-width: 480px) {
      .metrics-grid {
        grid-template-columns: 1fr;
      }

      .metric-card {
        padding: var(--space-3);
      }

      .metric-header {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-2);
      }

      .metric-info {
        width: 100%;
      }

      .value {
        font-size: var(--font-size-lg);
      }
    }
  `]
})
export class PerformanceMetricsGridComponent {
  @Input() metrics: PerformanceMetric[] = [];

  trackByMetric(index: number, metric: PerformanceMetric): string {
    return metric.label;
  }

  getIconBackgroundColor(metric: PerformanceMetric): string {
    return metric.color + '20'; // Add transparency
  }

  getChangeClass(changePercent: number): string {
    if (changePercent > 0) return 'positive';
    if (changePercent < 0) return 'negative';
    return 'neutral';
  }

  getChangeIcon(changePercent: number): string {
    if (changePercent > 0) return 'pi-arrow-up';
    if (changePercent < 0) return 'pi-arrow-down';
    return 'pi-minus';
  }

  getValueClass(metric: PerformanceMetric): string {
    if (metric.changePercent > 0) return 'positive';
    if (metric.changePercent < 0) return 'negative';
    return 'neutral';
  }

  formatPercent(value: number): string {
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  }

  formatMetricValue(metric: PerformanceMetric): string {
    switch (metric.format) {
      case 'currency':
        return `$${metric.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      case 'percent':
        return `${(metric.value * 100).toFixed(2)}%`;
      case 'ratio':
        return metric.value.toFixed(2);
      default:
        return metric.value.toLocaleString('en-US');
    }
  }

  formatChangeValue(metric: PerformanceMetric): string {
    const sign = metric.change >= 0 ? '+' : '';
    switch (metric.format) {
      case 'currency':
        return `${sign}$${Math.abs(metric.change).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      case 'percent':
        return `${sign}${(Math.abs(metric.change) * 100).toFixed(2)}%`;
      case 'ratio':
        return `${sign}${Math.abs(metric.change).toFixed(2)}`;
      default:
        return `${sign}${Math.abs(metric.change).toLocaleString('en-US')}`;
    }
  }
}
