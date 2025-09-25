import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';

export interface PortfolioRisk {
  totalValue: number;
  dailyPnL: number;
  var95: number;
  exposure: number;
}

export interface RiskAlert {
  id: string;
  type: string;
  message: string;
  severity: string;
}

@Component({
  selector: 'app-risk-overview-cards',
  standalone: true,
  imports: [CommonModule, CardModule],
  template: `
    <div class="risk-overview-cards">
      <p-card class="risk-card">
        <ng-template pTemplate="header">
          <div class="card-header">
            <i class="pi pi-chart-line card-icon"></i>
            <span class="card-title">Portfolio Value</span>
          </div>
        </ng-template>
        <div class="card-value">{{ portfolioRisk?.totalValue | currency:'USD':'symbol':'1.0-0' }}</div>
        <div class="card-subtitle">Total portfolio exposure</div>
      </p-card>

      <p-card class="risk-card">
        <ng-template pTemplate="header">
          <div class="card-header">
            <i class="pi pi-trending-up card-icon"></i>
            <span class="card-title">Daily P&L</span>
          </div>
        </ng-template>
        <div class="card-value" [class]="(portfolioRisk?.dailyPnL ?? 0) >= 0 ? 'positive' : 'negative'">
          {{ portfolioRisk?.dailyPnL | currency:'USD':'symbol':'1.0-0' }}
        </div>
        <div class="card-subtitle">Today's unrealized P&L</div>
      </p-card>

      <p-card class="risk-card">
        <ng-template pTemplate="header">
          <div class="card-header">
            <i class="pi pi-shield card-icon"></i>
            <span class="card-title">VaR (95%)</span>
          </div>
        </ng-template>
        <div class="card-value">{{ portfolioRisk?.var95 | currency:'USD':'symbol':'1.0-0' }}</div>
        <div class="card-subtitle">Value at Risk</div>
      </p-card>

      <p-card class="risk-card">
        <ng-template pTemplate="header">
          <div class="card-header">
            <i class="pi pi-exclamation-triangle card-icon"></i>
            <span class="card-title">Active Alerts</span>
          </div>
        </ng-template>
        <div class="card-value">{{ riskAlerts.length || 0 }}</div>
        <div class="card-subtitle">Risk alerts requiring attention</div>
      </p-card>
    </div>
  `,
  styles: [`
    .risk-overview-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 24px;
    }

    .risk-card {
      border-radius: 12px;
      border: 1px solid #e5e7eb;
      transition: all 0.3s ease;
    }

    .risk-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
    }

    .card-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 0;
    }

    .card-icon {
      font-size: 24px;
      color: #3b82f6;
    }

    .card-title {
      font-size: 16px;
      font-weight: 600;
      color: #374151;
    }

    .card-value {
      font-size: 28px;
      font-weight: 700;
      color: #1e293b;
      margin: 12px 0 8px 0;
    }

    .card-value.positive {
      color: #10b981;
    }

    .card-value.negative {
      color: #ef4444;
    }

    .card-subtitle {
      font-size: 14px;
      color: #6b7280;
      font-weight: 500;
    }

    .risk-card ::ng-deep .p-card-body {
      padding: 24px;
    }
  `]
})
export class RiskOverviewCardsComponent {
  @Input() portfolioRisk: PortfolioRisk | null = null;
  @Input() riskAlerts: RiskAlert[] = [];
}