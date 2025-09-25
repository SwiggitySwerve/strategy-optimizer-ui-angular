import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface RiskMetrics {
  sharpeRatio: number;
  maxDrawdown: number;
  volatility: number;
  winRate: number;
  totalTrades: number;
  avgTradeSize: number;
}

@Component({
  selector: 'app-risk-metrics-grid',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="risk-metrics-grid">
      <h3>Risk Metrics</h3>
      <div class="metrics-grid" *ngIf="metrics">
        <div class="metric-card">
          <div class="metric-header">
            <span class="metric-title">Sharpe Ratio</span>
            <span class="metric-value">{{ metrics.sharpeRatio | number:'1.2-2' }}</span>
          </div>
          <div class="metric-bar">
            <div class="bar-fill" [style.width.%]="minValue(metrics.sharpeRatio * 20, 100)"></div>
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-header">
            <span class="metric-title">Max Drawdown</span>
            <span class="metric-value">{{ metrics.maxDrawdown | percent:'1.1-1' }}</span>
          </div>
          <div class="metric-bar">
            <div class="bar-fill negative" [style.width.%]="minValue(metrics.maxDrawdown * 100, 100)"></div>
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-header">
            <span class="metric-title">Volatility</span>
            <span class="metric-value">{{ metrics.volatility | percent:'1.1-1' }}</span>
          </div>
          <div class="metric-bar">
            <div class="bar-fill warning" [style.width.%]="minValue(metrics.volatility * 100, 100)"></div>
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-header">
            <span class="metric-title">Win Rate</span>
            <span class="metric-value">{{ metrics.winRate | percent:'1.0-0' }}</span>
          </div>
          <div class="metric-bar">
            <div class="bar-fill positive" [style.width.%]="metrics.winRate * 100"></div>
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-header">
            <span class="metric-title">Total Trades</span>
            <span class="metric-value">{{ metrics.totalTrades }}</span>
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-header">
            <span class="metric-title">Avg Trade Size</span>
            <span class="metric-value">{{ metrics.avgTradeSize | currency:'USD':'symbol':'1.0-0' }}</span>
          </div>
        </div>
      </div>
      <div *ngIf="!metrics" class="loading-state">
        Loading risk metrics...
      </div>
    </div>
  `,
  styles: [`
    .risk-metrics-grid {
      background: white;
      border-radius: 8px;
      padding: 1rem;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1rem;
      margin-top: 1rem;
    }
    .metric-card {
      border: 1px solid #e5e7eb;
      border-radius: 6px;
      padding: 1rem;
    }
    .metric-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
    }
    .metric-title {
      font-size: 0.875rem;
      color: #6b7280;
    }
    .metric-value {
      font-size: 1.125rem;
      font-weight: 600;
      color: #111827;
    }
    .metric-bar {
      height: 4px;
      background: #e5e7eb;
      border-radius: 2px;
      overflow: hidden;
    }
    .bar-fill {
      height: 100%;
      background: #3b82f6;
      transition: width 0.3s ease;
    }
    .bar-fill.positive {
      background: #10b981;
    }
    .bar-fill.negative {
      background: #ef4444;
    }
    .bar-fill.warning {
      background: #f59e0b;
    }
    .loading-state {
      text-align: center;
      color: #6b7280;
      padding: 3rem;
    }
  `]
})
export class RiskMetricsGridComponent {
  @Input() metrics: RiskMetrics | null = null;
  @Input() chartData: any[] = [];
  @Input() config: any = {};

  minValue(a: number, b: number): number {
    return Math.min(a, b);
  }

  maxValue(a: number, b: number): number {
    return Math.max(a, b);
  }
}
