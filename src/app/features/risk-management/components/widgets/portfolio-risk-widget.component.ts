import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface PortfolioRisk {
  totalValue: number;
  dailyReturn: number;
  currentDrawdown: number;
  volatility: number;
}

export interface RiskAlert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  category: string;
  message: string;
  severity: number;
  timestamp: Date;
  acknowledged: boolean;
  suggestedActions: string[];
}

export interface RiskOverviewConfig {
  showCriticalAlerts?: boolean;
  showWarnings?: boolean;
  showDailyReturn?: boolean;
  showDrawdown?: boolean;
  showPortfolioValue?: boolean;
  showVolatility?: boolean;
}

@Component({
  selector: 'app-portfolio-risk-widget',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="risk-overview" *ngIf="portfolioRisk">
      <div 
        *ngIf="config.showCriticalAlerts && getCriticalAlerts().length > 0"
        class="overview-card critical"
      >
        <div class="card-icon">
          <i class="pi pi-exclamation-triangle"></i>
        </div>
        <div class="card-content">
          <div class="card-value">{{ getCriticalAlerts().length }}</div>
          <div class="card-label">Critical Alerts</div>
        </div>
      </div>

      <div 
        *ngIf="config.showWarnings && getWarningAlerts().length > 0"
        class="overview-card warning"
      >
        <div class="card-icon">
          <i class="pi pi-exclamation-circle"></i>
        </div>
        <div class="card-content">
          <div class="card-value">{{ getWarningAlerts().length }}</div>
          <div class="card-label">Warnings</div>
        </div>
      </div>

      <div 
        *ngIf="config.showDailyReturn"
        class="overview-card info"
      >
        <div class="card-icon">
          <i class="pi pi-chart-line"></i>
        </div>
        <div class="card-content">
          <div class="card-value" [class]="getReturnClass(portfolioRisk.dailyReturn)">
            {{ portfolioRisk.dailyReturn | number:'1.2-2' }}%
          </div>
          <div class="card-label">Daily Return</div>
        </div>
      </div>

      <div 
        *ngIf="config.showDrawdown"
        class="overview-card" 
        [class]="getDrawdownClass(portfolioRisk.currentDrawdown)"
      >
        <div class="card-icon">
          <i class="pi pi-arrow-down"></i>
        </div>
        <div class="card-content">
          <div class="card-value">{{ portfolioRisk.currentDrawdown | number:'1.2-2' }}%</div>
          <div class="card-label">Current Drawdown</div>
        </div>
      </div>

      <div 
        *ngIf="config.showPortfolioValue"
        class="overview-card"
      >
        <div class="card-icon">
          <i class="pi pi-dollar"></i>
        </div>
        <div class="card-content">
          <div class="card-value">{{ portfolioRisk.totalValue | number:'1.0-0' }}</div>
          <div class="card-label">Portfolio Value</div>
        </div>
      </div>

      <div 
        *ngIf="config.showVolatility"
        class="overview-card"
      >
        <div class="card-icon">
          <i class="pi pi-percentage"></i>
        </div>
        <div class="card-content">
          <div class="card-value">{{ portfolioRisk.volatility | number:'1.2-2' }}%</div>
          <div class="card-label">Volatility</div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .risk-overview {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 32px;
    }

    .overview-card {
      background: white;
      border-radius: 12px;
      padding: 24px;
      box-shadow: var(--shadow-sm);
      display: flex;
      align-items: center;
      gap: 16px;
      border-left: 4px solid var(--neutral-300);
      transition: all var(--transition-fast);
    }

    .overview-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
    }

    .overview-card.critical {
      border-left-color: var(--danger-500);
      background: var(--danger-50);
    }

    .overview-card.warning {
      border-left-color: var(--warning-500);
      background: var(--warning-50);
    }

    .overview-card.info {
      border-left-color: var(--primary-500);
      background: var(--primary-50);
    }

    .overview-card.positive {
      border-left-color: var(--success-500);
      background: var(--success-50);
    }

    .overview-card.negative {
      border-left-color: var(--danger-500);
      background: var(--danger-50);
    }

    .card-icon {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      color: white;
    }

    .overview-card.critical .card-icon {
      background: var(--danger-500);
    }

    .overview-card.warning .card-icon {
      background: var(--warning-500);
    }

    .overview-card.info .card-icon {
      background: var(--primary-500);
    }

    .overview-card.positive .card-icon {
      background: var(--success-500);
    }

    .overview-card.negative .card-icon {
      background: var(--danger-500);
    }

    .card-content {
      flex: 1;
    }

    .card-value {
      font-size: 28px;
      font-weight: 700;
      margin-bottom: 4px;
    }

    .card-value.positive {
      color: var(--success-600);
    }

    .card-value.negative {
      color: var(--danger-600);
    }

    .card-value.neutral {
      color: var(--neutral-600);
    }

    .card-label {
      font-size: 14px;
      color: var(--neutral-600);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .risk-overview {
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      }

      .overview-card {
        padding: 16px;
      }

      .card-value {
        font-size: 20px;
      }
    }

    @media (max-width: 640px) {
      .overview-card {
        padding: 16px;
      }

      .card-icon {
        width: 40px;
        height: 40px;
        font-size: 20px;
      }
    }
  `]
})
export class PortfolioRiskWidgetComponent {
  @Input() portfolioRisk: PortfolioRisk | null = null;
  @Input() riskAlerts: RiskAlert[] = [];
  @Input() config: RiskOverviewConfig = {
    showCriticalAlerts: true,
    showWarnings: true,
    showDailyReturn: true,
    showDrawdown: true,
    showPortfolioValue: true,
    showVolatility: true
  };

  @Output() cardClick = new EventEmitter<{ type: string; value: any }>();

  getCriticalAlerts(): RiskAlert[] {
    return this.riskAlerts.filter(a => a.type === 'critical');
  }

  getWarningAlerts(): RiskAlert[] {
    return this.riskAlerts.filter(a => a.type === 'warning');
  }

  getReturnClass(returnValue: number): string {
    if (returnValue > 0) return 'positive';
    if (returnValue < 0) return 'negative';
    return 'neutral';
  }

  getDrawdownClass(drawdown: number): string {
    if (drawdown > 15) return 'negative';
    if (drawdown > 10) return 'warning';
    return 'positive';
  }
}
