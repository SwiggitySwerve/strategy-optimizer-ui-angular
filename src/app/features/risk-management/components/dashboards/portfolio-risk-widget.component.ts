import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface PortfolioRisk {
  totalValue: number;
  dailyPnL: number;
  var95: number;
  exposure: number;
}

@Component({
  selector: 'app-portfolio-risk-widget',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="portfolio-risk-widget">
      <h3>Portfolio Risk</h3>
      <div class="risk-metrics" *ngIf="portfolioRisk">
        <div class="metric-item">
          <span class="metric-label">Total Value</span>
          <span class="metric-value">{{ portfolioRisk.totalValue | currency:'USD':'symbol':'1.0-0' }}</span>
        </div>
        <div class="metric-item">
          <span class="metric-label">Daily P&L</span>
          <span class="metric-value" [class]="portfolioRisk.dailyPnL >= 0 ? 'positive' : 'negative'">
            {{ portfolioRisk.dailyPnL >= 0 ? '+' : '' }}{{ portfolioRisk.dailyPnL | currency:'USD':'symbol':'1.0-0' }}
          </span>
        </div>
        <div class="metric-item">
          <span class="metric-label">VaR (95%)</span>
          <span class="metric-value">{{ portfolioRisk.var95 | currency:'USD':'symbol':'1.0-0' }}</span>
        </div>
        <div class="metric-item">
          <span class="metric-label">Exposure</span>
          <span class="metric-value">{{ portfolioRisk.exposure | percent:'1.1-1' }}</span>
        </div>
      </div>
      <div *ngIf="!portfolioRisk" class="loading-state">
        Loading portfolio risk data...
      </div>
    </div>
  `,
  styles: [`
    .portfolio-risk-widget {
      background: white;
      border-radius: 8px;
      padding: 1rem;
    }
    .risk-metrics {
      display: grid;
      gap: 1rem;
      margin-top: 1rem;
    }
    .metric-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem;
      border: 1px solid #e5e7eb;
      border-radius: 6px;
    }
    .metric-label {
      font-size: 0.875rem;
      color: #6b7280;
    }
    .metric-value {
      font-size: 1.125rem;
      font-weight: 600;
      color: #111827;
    }
    .metric-value.positive {
      color: #10b981;
    }
    .metric-value.negative {
      color: #ef4444;
    }
    .loading-state {
      text-align: center;
      color: #6b7280;
      padding: 2rem;
    }
  `]
})
export class PortfolioRiskWidgetComponent {
  @Input() portfolioRisk: PortfolioRisk | null = null;
}
