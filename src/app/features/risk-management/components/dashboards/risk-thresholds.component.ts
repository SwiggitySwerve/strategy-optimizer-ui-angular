import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { CardModule } from 'primeng/card';

export interface RiskLimits {
  maxPositionSize: number;
  maxDrawdown: number;
  maxDailyLoss: number;
  maxLeverage: number;
  maxConcentration: number;
  maxCorrelation: number;
  stopLossThreshold: number;
  takeProfitThreshold: number;
}

@Component({
  selector: 'app-risk-thresholds',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, InputNumberModule, CardModule],
  template: `
    <p-card class="risk-thresholds-card">
      <ng-template pTemplate="header">
        <div class="card-header">
          <h3>Risk Thresholds</h3>
          <p-button
            label="Update Limits"
            icon="pi pi-save"
            size="small"
            (onClick)="updateLimits()"
          ></p-button>
        </div>
      </ng-template>

      <div class="thresholds-grid" *ngIf="limits || riskLimits">
        <div class="threshold-group">
          <h4>Position Limits</h4>
          <div class="form-field">
            <label for="maxPositionSize">Max Position Size ($)</label>
            <p-inputNumber
              id="maxPositionSize"
              [(ngModel)]="currentLimits.maxPositionSize"
              name="maxPositionSize"
              [min]="1000"
              [max]="10000000"
              suffix=" USD"
            ></p-inputNumber>
          </div>
          <div class="form-field">
            <label for="maxConcentration">Max Concentration (%)</label>
            <p-inputNumber
              id="maxConcentration"
              [(ngModel)]="currentLimits.maxConcentration"
              name="maxConcentration"
              [min]="0"
              [max]="100"
              suffix="%"
            ></p-inputNumber>
          </div>
        </div>

        <div class="threshold-group">
          <h4>Risk Limits</h4>
          <div class="form-field">
            <label for="maxDrawdown">Max Drawdown (%)</label>
            <p-inputNumber
              id="maxDrawdown"
              [(ngModel)]="currentLimits.maxDrawdown"
              name="maxDrawdown"
              [min]="0"
              [max]="50"
              suffix="%"
            ></p-inputNumber>
          </div>
          <div class="form-field">
            <label for="maxDailyLoss">Max Daily Loss ($)</label>
            <p-inputNumber
              id="maxDailyLoss"
              [(ngModel)]="currentLimits.maxDailyLoss"
              name="maxDailyLoss"
              [min]="100"
              [max]="1000000"
              suffix=" USD"
            ></p-inputNumber>
          </div>
        </div>

        <div class="threshold-group">
          <h4>Leverage & Correlation</h4>
          <div class="form-field">
            <label for="maxLeverage">Max Leverage</label>
            <p-inputNumber
              id="maxLeverage"
              [(ngModel)]="currentLimits.maxLeverage"
              name="maxLeverage"
              [min]="1"
              [max]="10"
              suffix="x"
            ></p-inputNumber>
          </div>
          <div class="form-field">
            <label for="maxCorrelation">Max Correlation</label>
            <p-inputNumber
              id="maxCorrelation"
              [(ngModel)]="currentLimits.maxCorrelation"
              name="maxCorrelation"
              [min]="0"
              [max]="1"
              [step]="0.1"
            ></p-inputNumber>
          </div>
        </div>

        <div class="threshold-group">
          <h4>Trade Thresholds</h4>
          <div class="form-field">
            <label for="stopLossThreshold">Stop Loss Threshold (%)</label>
            <p-inputNumber
              id="stopLossThreshold"
              [(ngModel)]="currentLimits.stopLossThreshold"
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
              [(ngModel)]="currentLimits.takeProfitThreshold"
              name="takeProfitThreshold"
              [min]="0"
              [max]="100"
              suffix="%"
            ></p-inputNumber>
          </div>
        </div>
      </div>

      <div *ngIf="!limits" class="loading-state">
        Loading risk limits...
      </div>
    </p-card>
  `,
  styles: [`
    .risk-thresholds-card {
      height: 100%;
    }
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .thresholds-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 2rem;
      margin-top: 1rem;
    }
    .threshold-group {
      background: #f9fafb;
      border-radius: 8px;
      padding: 1rem;
    }
    .threshold-group h4 {
      margin: 0 0 1rem 0;
      color: #111827;
      font-size: 1rem;
    }
    .form-field {
      margin-bottom: 1rem;
    }
    .form-field:last-child {
      margin-bottom: 0;
    }
    .form-field label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 500;
      color: #374151;
    }
    .loading-state {
      text-align: center;
      color: #6b7280;
      padding: 3rem;
    }
  `]
})
export class RiskThresholdsComponent {
  @Input() limits: RiskLimits | null = null;
  @Input() riskLimits: RiskLimits | null = null;
  @Input() config: any = {};
  @Output() limitsUpdated = new EventEmitter<RiskLimits>();

  get currentLimits(): RiskLimits {
    return this.limits || this.riskLimits || {
      maxPositionSize: 10000,
      maxDrawdown: 10,
      maxDailyLoss: 1000,
      maxLeverage: 5,
      maxConcentration: 25,
      maxCorrelation: 0.7,
      stopLossThreshold: 5,
      takeProfitThreshold: 10
    };
  }

  updateLimits(): void {
    if (this.limits) {
      this.limitsUpdated.emit({ ...this.limits });
    }
  }
}
