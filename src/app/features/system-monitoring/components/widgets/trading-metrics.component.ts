import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TradingMetrics } from '../../../../core/services/performance-monitor-wrapper.service';

@Component({
  selector: 'app-trading-metrics',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="trading-metrics" *ngIf="tradingMetrics">
      <h2 class="section-title">Trading Performance</h2>

      <div class="trading-grid">
        <!-- Order Processing -->
        <div class="metric-card">
          <div class="card-header">
            <div class="card-icon">
              <i class="pi pi-shopping-cart"></i>
            </div>
            <h3>Order Processing</h3>
          </div>

          <div class="metric-values">
            <div class="metric-item">
              <span class="label">Orders/sec</span>
              <span class="value">{{ 15 }}</span>
            </div>
            <div class="metric-item">
              <span class="label">Avg Processing Time</span>
              <span class="value" [class]="getProcessingTimeClass(25)">
                {{ 25 }}ms
              </span>
            </div>
            <div class="metric-item">
              <span class="label">Queue Size</span>
              <span class="value">{{ 3 }}</span>
            </div>
            <div class="metric-item">
              <span class="label">Failed Orders</span>
              <span class="value">{{ 2 }}</span>
            </div>
          </div>
        </div>

        <!-- Market Data -->
        <div class="metric-card">
          <div class="card-header">
            <div class="card-icon">
              <i class="pi pi-chart-bar"></i>
            </div>
            <h3>Market Data</h3>
          </div>

          <div class="metric-values">
            <div class="metric-item">
              <span class="label">Updates/sec</span>
              <span class="value">{{ 250 }}</span>
            </div>
            <div class="metric-item">
              <span class="label">Latency</span>
              <span class="value" [class]="getLatencyClass(15)">
                {{ 15 }}ms
              </span>
            </div>
            <div class="metric-item">
              <span class="label">Data Sources</span>
              <span class="value">{{ 8 }}</span>
            </div>
            <div class="metric-item">
              <span class="label">Stale Updates</span>
              <span class="value">{{ 1 }}</span>
            </div>
          </div>
        </div>

        <!-- Risk Management -->
        <div class="metric-card">
          <div class="card-header">
            <div class="card-icon">
              <i class="pi pi-shield"></i>
            </div>
            <h3>Risk Management</h3>
          </div>

          <div class="metric-values">
            <div class="metric-item">
              <span class="label">Positions Monitored</span>
              <span class="value">{{ 45 }}</span>
            </div>
            <div class="metric-item">
              <span class="label">Risk Alerts</span>
              <span class="value">{{ 3 }}</span>
            </div>
            <div class="metric-item">
              <span class="label">Auto Stops</span>
              <span class="value">{{ 1 }}</span>
            </div>
            <div class="metric-item">
              <span class="label">Compliance Checks</span>
              <span class="value">{{ 98 }}</span>
            </div>
          </div>
        </div>

        <!-- Strategy Execution -->
        <div class="metric-card">
          <div class="card-header">
            <div class="card-icon">
              <i class="pi pi-play-circle"></i>
            </div>
            <h3>Strategy Execution</h3>
          </div>

          <div class="metric-values">
            <div class="metric-item">
              <span class="label">Active Strategies</span>
              <span class="value">{{ tradingMetrics.strategyExecution.activeStrategies }}</span>
            </div>
            <div class="metric-item">
              <span class="label">Signals Generated</span>
              <span class="value">{{ tradingMetrics.strategyExecution.signalsGenerated }}</span>
            </div>
            <div class="metric-item">
              <span class="label">Execution Latency</span>
              <span class="value" [class]="getExecutionLatencyClass(tradingMetrics.strategyExecution.averageExecutionLatency)">
                {{ tradingMetrics.strategyExecution.averageExecutionLatency | number:'1.0-0' }}ms
              </span>
            </div>
            <div class="metric-item">
              <span class="label">Failed Executions</span>
              <span class="value">{{ tradingMetrics.strategyExecution.failedExecutions }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .trading-metrics {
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

    .trading-grid {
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

    .card-header h3 {
      margin: 0;
      font-size: var(--font-size-lg);
      font-weight: 600;
      color: var(--theme-text-primary);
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
      .trading-metrics {
        padding: var(--space-4);
      }

      .trading-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: var(--space-3);
      }

      .section-title {
        font-size: var(--font-size-lg);
      }
    }

    @media (max-width: 768px) {
      .trading-metrics {
        padding: var(--space-3);
      }

      .trading-grid {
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

      .card-header h3 {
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
      .trading-metrics {
        padding: var(--space-2);
      }

      .section-title {
        font-size: var(--font-size-base);
        margin-bottom: var(--space-3);
      }

      .metric-card {
        padding: var(--space-2);
      }

      .card-header {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-1);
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
export class TradingMetricsComponent {
  @Input() tradingMetrics: TradingMetrics | null = null;

  getProcessingTimeClass(time: number): string {
    if (time > 100) return 'critical';
    if (time > 50) return 'warning';
    return 'good';
  }

  getLatencyClass(latency: number): string {
    if (latency > 100) return 'critical';
    if (latency > 50) return 'warning';
    return 'good';
  }

  getExecutionLatencyClass(latency: number): string {
    if (latency > 200) return 'critical';
    if (latency > 100) return 'warning';
    return 'good';
  }
}
