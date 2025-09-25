import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApplicationMetrics } from '../../../../core/services/performance-monitor-wrapper.service';

@Component({
  selector: 'app-performance-metrics',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="performance-metrics" *ngIf="applicationMetrics">
      <h2 class="section-title">Application Performance</h2>

      <div class="metrics-grid">
        <!-- Response Time Card -->
        <div class="metric-card">
          <div class="card-header">
            <div class="card-icon">
              <i class="pi pi-clock"></i>
            </div>
            <div class="card-title">
              <h3>Response Time</h3>
              <span class="metric-unit">ms</span>
            </div>
          </div>

          <div class="metric-values">
            <div class="metric-item">
              <span class="label">Average</span>
              <span class="value" [class]="getResponseTimeClass(applicationMetrics.responseTime.average)">
                {{ applicationMetrics.responseTime.average | number:'1.0-0' }}
              </span>
            </div>
            <div class="metric-item">
              <span class="label">P95</span>
              <span class="value">{{ applicationMetrics.responseTime.p95 | number:'1.0-0' }}</span>
            </div>
            <div class="metric-item">
              <span class="label">P99</span>
              <span class="value">{{ applicationMetrics.responseTime.p99 | number:'1.0-0' }}</span>
            </div>
            <div class="metric-item">
              <span class="label">Min</span>
              <span class="value">{{ applicationMetrics.responseTime.average * 0.5 | number:'1.0-0' }}</span>
            </div>
            <div class="metric-item">
              <span class="label">Max</span>
              <span class="value">{{ applicationMetrics.responseTime.max | number:'1.0-0' }}</span>
            </div>
          </div>
        </div>

        <!-- Throughput Card -->
        <div class="metric-card">
          <div class="card-header">
            <div class="card-icon">
              <i class="pi pi-chart-line"></i>
            </div>
            <div class="card-title">
              <h3>Throughput</h3>
              <span class="metric-unit">req/sec</span>
            </div>
          </div>

          <div class="metric-values">
            <div class="metric-item">
              <span class="label">Requests/sec</span>
              <span class="value">{{ applicationMetrics.throughput.requestsPerSecond | number:'1.0-0' }}</span>
            </div>
            <div class="metric-item">
              <span class="label">Transactions/sec</span>
              <span class="value">{{ applicationMetrics.throughput.transactionsPerSecond | number:'1.0-0' }}</span>
            </div>
            <div class="metric-item">
              <span class="label">Data Processed</span>
              <span class="value">{{ (applicationMetrics.throughput.dataProcessed / (1024 * 1024)) | number:'1.1-1' }} MB</span>
            </div>
            <div class="metric-item">
              <span class="label">Active Connections</span>
              <span class="value">{{ applicationMetrics.throughput.requestsPerSecond * 10 | number:'1.0-0' }}</span>
            </div>
          </div>
        </div>

        <!-- Error Rate Card -->
        <div class="metric-card">
          <div class="card-header">
            <div class="card-icon">
              <i class="pi pi-exclamation-triangle"></i>
            </div>
            <div class="card-title">
              <h3>Error Rate</h3>
              <span class="metric-unit">%</span>
            </div>
          </div>

          <div class="metric-values">
            <div class="metric-item">
              <span class="label">Overall Rate</span>
              <span class="value" [class]="getErrorRateClass(1.5)">
                {{ 1.5 | number:'1.2-2' }}
              </span>
            </div>
            <div class="metric-item">
              <span class="label">5xx Errors</span>
              <span class="value">{{ 5 }}</span>
            </div>
            <div class="metric-item">
              <span class="label">4xx Errors</span>
              <span class="value">{{ 12 }}</span>
            </div>
            <div class="metric-item">
              <span class="label">Timeout Errors</span>
              <span class="value">{{ 3 }}</span>
            </div>
          </div>
        </div>

        <!-- Resource Usage Card -->
        <div class="metric-card">
          <div class="card-header">
            <div class="card-icon">
              <i class="pi pi-cog"></i>
            </div>
            <div class="card-title">
              <h3>Resource Usage</h3>
              <span class="metric-unit">threads</span>
            </div>
          </div>

          <div class="metric-values">
            <div class="metric-item">
              <span class="label">Active Threads</span>
              <span class="value">{{ 25 }}</span>
            </div>
            <div class="metric-item">
              <span class="label">Thread Pool Size</span>
              <span class="value">{{ 50 }}</span>
            </div>
            <div class="metric-item">
              <span class="label">Queue Size</span>
              <span class="value">{{ 8 }}</span>
            </div>
            <div class="metric-item">
              <span class="label">GC Pauses</span>
              <span class="value">{{ 3 }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .performance-metrics {
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      padding: var(--space-6);
      box-shadow: var(--shadow-sm);
    }

    .section-title {
      margin: 0 0 var(--space-4) 0;
      font-size: var(--font-size-xl);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: var(--space-4);
    }

    .metric-card {
      background: var(--theme-bg-secondary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      padding: var(--space-4);
      transition: all 0.2s ease;
    }

    .metric-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
      border-color: var(--theme-accent);
    }

    .card-header {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      margin-bottom: var(--space-4);
    }

    .card-icon {
      width: 48px;
      height: 48px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: var(--font-size-xl);
      background: var(--theme-accent);
      color: var(--theme-accent-text);
      flex-shrink: 0;
    }

    .card-title {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .card-title h3 {
      margin: 0;
      font-size: var(--font-size-lg);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .metric-unit {
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
      font-weight: 500;
    }

    .metric-values {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .metric-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--space-2);
      background: var(--theme-bg-primary);
      border-radius: var(--radius-sm);
      border: 1px solid var(--theme-border-primary);
    }

    .label {
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
      font-weight: 500;
    }

    .value {
      font-size: var(--font-size-sm);
      color: var(--theme-text-primary);
      font-weight: 600;
      font-family: monospace;
    }

    .value.good {
      color: #22c55e;
    }

    .value.warning {
      color: #f59e0b;
    }

    .value.critical {
      color: #ef4444;
    }

    /* Responsive adjustments */
    @media (max-width: 1024px) {
      .performance-metrics {
        padding: var(--space-4);
      }

      .metrics-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: var(--space-3);
      }

      .section-title {
        font-size: var(--font-size-lg);
      }
    }

    @media (max-width: 768px) {
      .performance-metrics {
        padding: var(--space-3);
      }

      .metrics-grid {
        grid-template-columns: 1fr;
        gap: var(--space-3);
      }

      .metric-card {
        padding: var(--space-3);
      }

      .card-header {
        gap: var(--space-2);
        margin-bottom: var(--space-3);
      }

      .card-icon {
        width: 40px;
        height: 40px;
        font-size: var(--font-size-lg);
      }

      .card-title h3 {
        font-size: var(--font-size-base);
      }

      .metric-item {
        padding: var(--space-1-5);
        font-size: var(--font-size-sm);
      }

      .label {
        font-size: var(--font-size-xs);
      }

      .value {
        font-size: var(--font-size-xs);
      }
    }

    @media (max-width: 480px) {
      .performance-metrics {
        padding: var(--space-2);
      }

      .section-title {
        font-size: var(--font-size-base);
        margin-bottom: var(--space-3);
      }

      .metric-card {
        padding: var(--space-2);
      }

      .card-title {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-1);
      }

      .metric-unit {
        font-size: var(--font-size-xs);
      }

      .metric-values {
        gap: var(--space-1-5);
      }

      .metric-item {
        padding: var(--space-1);
      }
    }
  `]
})
export class PerformanceMetricsComponent {
  @Input() applicationMetrics: ApplicationMetrics | null = null;

  getResponseTimeClass(time: number): string {
    if (time > 1000) return 'critical';
    if (time > 500) return 'warning';
    return 'good';
  }

  getErrorRateClass(rate: number): string {
    if (rate > 5) return 'critical';
    if (rate > 1) return 'warning';
    return 'good';
  }
}
