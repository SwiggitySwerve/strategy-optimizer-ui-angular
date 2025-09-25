import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ApplicationMetrics {
  responseTime: {
    average: number;
    p95: number;
    p99: number;
  };
  throughput: {
    requestsPerSecond: number;
    transactionsPerSecond: number;
    dataProcessed: number;
  };
  memory: {
    heapUsed: number;
    heapTotal: number;
    rss: number;
  };
  performance: {
    fps: number;
    renderTime: number;
    domUpdates: number;
  };
}

export interface MetricCard {
  title: string;
  metrics: MetricItem[];
}

export interface MetricItem {
  label: string;
  value: string;
  cssClass?: string;
}

export interface ResourceUsageConfig {
  showPercentiles?: boolean;
  showMemoryDetails?: boolean;
  showPerformanceMetrics?: boolean;
}

@Component({
  selector: 'app-resource-usage-widget',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="performance-metrics" *ngIf="applicationMetrics">
      <div class="metrics-grid">
        <div class="metric-card" *ngFor="let card of metricCards">
          <h3>{{ card.title }}</h3>
          <div class="metric-values">
            <div 
              class="metric-item" 
              *ngFor="let metric of card.metrics">
              <span class="label">{{ metric.label }}</span>
              <span class="value" [class]="metric.cssClass">
                {{ metric.value }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .performance-metrics {
      margin-bottom: 2rem;
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .metric-card {
      background: var(--neutral-50);
      border: 1px solid var(--neutral-200);
      border-radius: 0.75rem;
      padding: 1.5rem;
      transition: all 0.2s ease;
    }

    .metric-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      border-color: var(--primary-200);
    }

    .metric-card h3 {
      margin: 0 0 1rem 0;
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--neutral-800);
      border-bottom: 1px solid var(--neutral-200);
      padding-bottom: 0.5rem;
    }

    .metric-values {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .metric-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.5rem 0;
    }

    .metric-item:not(:last-child) {
      border-bottom: 1px solid var(--neutral-100);
    }

    .label {
      font-size: 0.875rem;
      color: var(--neutral-600);
      font-weight: 500;
    }

    .value {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--neutral-900);
    }

    /* Performance classes */
    .value.excellent {
      color: var(--success-600);
    }

    .value.good {
      color: var(--success-500);
    }

    .value.warning {
      color: var(--warning-600);
    }

    .value.critical {
      color: var(--error-600);
    }

    /* Dark mode */
    :host-context([data-theme="dark"]) .metric-card {
      background: var(--neutral-100);
      border-color: var(--neutral-300);
    }

    :host-context([data-theme="dark"]) .metric-card h3 {
      color: var(--neutral-200);
      border-bottom-color: var(--neutral-300);
    }

    :host-context([data-theme="dark"]) .label {
      color: var(--neutral-400);
    }

    :host-context([data-theme="dark"]) .value {
      color: var(--neutral-100);
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .metrics-grid {
        grid-template-columns: 1fr;
        gap: 1rem;
      }

      .metric-card {
        padding: 1rem;
      }

      .metric-card h3 {
        font-size: 1rem;
      }
    }
  `]
})
export class ResourceUsageWidgetComponent {
  @Input() applicationMetrics: ApplicationMetrics | null = null;
  @Input() config: ResourceUsageConfig = {
    showPercentiles: true,
    showMemoryDetails: true,
    showPerformanceMetrics: true
  };

  @Output() metricClick = new EventEmitter<{ title: string; metric: string }>();

  get metricCards(): MetricCard[] {
    if (!this.applicationMetrics) return [];

    const cards: MetricCard[] = [];

    // Response Time Card
    cards.push({
      title: 'Response Time',
      metrics: [
        {
          label: 'Average',
          value: `${this.applicationMetrics.responseTime.average.toFixed(0)}ms`,
          cssClass: this.getResponseTimeClass(this.applicationMetrics.responseTime.average)
        },
        ...(this.config.showPercentiles ? [
          {
            label: 'P95',
            value: `${this.applicationMetrics.responseTime.p95.toFixed(0)}ms`
          },
          {
            label: 'P99',
            value: `${this.applicationMetrics.responseTime.p99.toFixed(0)}ms`
          }
        ] : [])
      ]
    });

    // Throughput Card
    cards.push({
      title: 'Throughput',
      metrics: [
        {
          label: 'Requests/sec',
          value: this.applicationMetrics.throughput.requestsPerSecond.toFixed(0)
        },
        {
          label: 'Transactions/sec',
          value: this.applicationMetrics.throughput.transactionsPerSecond.toFixed(0)
        },
        {
          label: 'Data Processed',
          value: `${(this.applicationMetrics.throughput.dataProcessed / (1024 * 1024)).toFixed(1)} MB`
        }
      ]
    });

    // Memory Card
    if (this.config.showMemoryDetails) {
      cards.push({
        title: 'Application Memory',
        metrics: [
          {
            label: 'Heap Used',
            value: `${(this.applicationMetrics.memory.heapUsed / (1024 * 1024)).toFixed(1)} MB`
          },
          {
            label: 'Heap Total',
            value: `${(this.applicationMetrics.memory.heapTotal / (1024 * 1024)).toFixed(1)} MB`
          },
          {
            label: 'RSS',
            value: `${(this.applicationMetrics.memory.rss / (1024 * 1024)).toFixed(1)} MB`
          }
        ]
      });
    }

    // Performance Card
    if (this.config.showPerformanceMetrics) {
      cards.push({
        title: 'UI Performance',
        metrics: [
          {
            label: 'FPS',
            value: this.applicationMetrics.performance.fps.toFixed(0),
            cssClass: this.getFpsClass(this.applicationMetrics.performance.fps)
          },
          {
            label: 'Render Time',
            value: `${this.applicationMetrics.performance.renderTime.toFixed(0)}ms`
          },
          {
            label: 'DOM Updates',
            value: this.applicationMetrics.performance.domUpdates.toFixed(0)
          }
        ]
      });
    }

    return cards;
  }

  private getResponseTimeClass(responseTime: number): string {
    if (responseTime < 100) return 'excellent';
    if (responseTime < 200) return 'good';
    if (responseTime < 500) return 'warning';
    return 'critical';
  }

  private getFpsClass(fps: number): string {
    if (fps >= 60) return 'excellent';
    if (fps >= 30) return 'good';
    if (fps >= 15) return 'warning';
    return 'critical';
  }
}
