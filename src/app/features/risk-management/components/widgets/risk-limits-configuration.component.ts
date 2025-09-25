import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputNumberModule } from 'primeng/inputnumber';

export interface RiskLimits {
  maxPositionSize: number;
  maxDrawdown: number;
  maxDailyLoss: number;
  maxLeverage: number;
  maxConcentration: number;
  maxCorrelation: number;
  stopLossThreshold: number;
  takeProfitThreshold: number;
  maxPortfolioValue?: number;
  maxDrawdownPercent?: number;
  maxVar95?: number;
  maxSinglePositionPercent?: number;
  maxConcentrationPercent?: number;
  maxVolatility?: number;
}

@Component({
  selector: 'app-risk-limits-configuration',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, CardModule, InputNumberModule],
  template: `
    <p-card class="limits-card">
      <ng-template pTemplate="header">
        <h3>Risk Limits Configuration</h3>
      </ng-template>

      <form class="limits-form">
        <div class="form-grid">
          <div class="form-field">
            <label for="maxPositionSize">Max Position Size ($)</label>
            <p-inputNumber
              id="maxPositionSize"
              [(ngModel)]="limits.maxPositionSize"
              name="maxPositionSize"
              mode="currency"
              currency="USD"
              locale="en-US"
            ></p-inputNumber>
          </div>

          <div class="form-field">
            <label for="maxDrawdown">Max Drawdown ($)</label>
            <p-inputNumber
              id="maxDrawdown"
              [(ngModel)]="limits.maxDrawdown"
              name="maxDrawdown"
              mode="currency"
              currency="USD"
              locale="en-US"
            ></p-inputNumber>
          </div>

          <div class="form-field">
            <label for="maxDailyLoss">Max Daily Loss ($)</label>
            <p-inputNumber
              id="maxDailyLoss"
              [(ngModel)]="limits.maxDailyLoss"
              name="maxDailyLoss"
              mode="currency"
              currency="USD"
              locale="en-US"
            ></p-inputNumber>
          </div>

          <div class="form-field">
            <label for="maxLeverage">Max Leverage</label>
            <p-inputNumber
              id="maxLeverage"
              [(ngModel)]="limits.maxLeverage"
              name="maxLeverage"
              [min]="1"
              [max]="10"
              suffix="x"
            ></p-inputNumber>
          </div>

          <div class="form-field">
            <label for="maxConcentration">Max Concentration (%)</label>
            <p-inputNumber
              id="maxConcentration"
              [(ngModel)]="limits.maxConcentration"
              name="maxConcentration"
              [min]="0"
              [max]="100"
              suffix="%"
            ></p-inputNumber>
          </div>

          <div class="form-field">
            <label for="maxCorrelation">Max Correlation</label>
            <p-inputNumber
              id="maxCorrelation"
              [(ngModel)]="limits.maxCorrelation"
              name="maxCorrelation"
              [min]="0"
              [max]="1"
              [step]="0.1"
            ></p-inputNumber>
          </div>

          <div class="form-field">
            <label for="stopLossThreshold">Stop Loss Threshold (%)</label>
            <p-inputNumber
              id="stopLossThreshold"
              [(ngModel)]="limits.stopLossThreshold"
              name="stopLossThreshold"
              [min]="0"
              [max]="50"
              suffix="%"
            ></p-inputNumber>
          </div>

          <div class="form-field">
            <label for="takeProfitThreshold">Take Profit Threshold (%)</label>
            <p-inputNumber
              id="takeProfitThreshold"
              [(ngModel)]="limits.takeProfitThreshold"
              name="takeProfitThreshold"
              [min]="0"
              [max]="100"
              suffix="%"
            ></p-inputNumber>
          </div>
        </div>

        <div class="form-actions">
          <p-button
            label="Save Limits"
            icon="pi pi-save"
            (onClick)="saveLimits.emit()"
          ></p-button>
          <p-button
            label="Reset to Default"
            icon="pi pi-refresh"
            severity="secondary"
            (onClick)="resetLimits.emit()"
          ></p-button>
        </div>
      </form>
    </p-card>
  `,
  styles: [`
    .limits-card {
      height: 100%;
    }

    .limits-form {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 16px;
    }

    .form-field {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .form-field label {
      font-size: 14px;
      font-weight: 600;
      color: #374151;
    }

    .form-actions {
      display: flex;
      gap: 12px;
      justify-content: center;
      padding-top: 16px;
      border-top: 1px solid #e5e7eb;
    }
  `]
})
export class RiskLimitsConfigurationComponent {
  @Input() limits: RiskLimits = {
    maxPositionSize: 1000000,
    maxDrawdown: 100000,
    maxDailyLoss: 50000,
    maxLeverage: 3,
    maxConcentration: 25,
    maxCorrelation: 0.7,
    stopLossThreshold: 10,
    takeProfitThreshold: 20
  };

  @Output() saveLimits = new EventEmitter<void>();
  @Output() resetLimits = new EventEmitter<void>();
}