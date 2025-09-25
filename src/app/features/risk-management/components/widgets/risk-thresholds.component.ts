import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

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

export interface RiskThresholdsConfig {
  showSaveButton?: boolean;
  showResetButton?: boolean;
  showAdvancedOptions?: boolean;
}

@Component({
  selector: 'app-risk-thresholds',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="risk-limits-section">
      <div class="section-header">
        <h3>Risk Limits Configuration</h3>
        <div class="section-actions">
          <button 
            *ngIf="config.showSaveButton"
            class="btn btn-primary" 
            (click)="saveRiskLimits.emit()"
          >
            <i class="pi pi-save"></i>
            Save Limits
          </button>
          <button 
            *ngIf="config.showResetButton"
            class="btn btn-outline" 
            (click)="resetRiskLimits.emit()"
          >
            <i class="pi pi-refresh"></i>
            Reset to Defaults
          </button>
        </div>
      </div>
      
      <div class="limits-grid">
        <div class="limit-item">
          <label for="maxPositionSize">Max Position Size ($)</label>
          <input
            type="number"
            id="maxPositionSize"
            [(ngModel)]="riskLimits.maxPositionSize"
            class="form-control"
            min="10000"
            step="10000"
          >
        </div>

        <div class="limit-item">
          <label for="maxDrawdown">Max Drawdown (%)</label>
          <input
            type="number"
            id="maxDrawdown"
            [(ngModel)]="riskLimits.maxDrawdown"
            class="form-control"
            min="5"
            max="50"
            step="1"
          >
        </div>

        <div class="limit-item">
          <label for="maxDailyLoss">Max Daily Loss ($)</label>
          <input
            type="number"
            id="maxDailyLoss"
            [(ngModel)]="riskLimits.maxDailyLoss"
            class="form-control"
            min="1000"
            step="1000"
          >
        </div>

        <div class="limit-item">
          <label for="maxLeverage">Max Leverage (x)</label>
          <input
            type="number"
            id="maxLeverage"
            [(ngModel)]="riskLimits.maxLeverage"
            class="form-control"
            min="1"
            max="10"
            step="0.5"
          >
        </div>

        <div class="limit-item">
          <label for="maxConcentration">Max Concentration (%)</label>
          <input
            type="number"
            id="maxConcentration"
            [(ngModel)]="riskLimits.maxConcentration"
            class="form-control"
            min="10"
            max="100"
            step="5"
          >
        </div>

        <div class="limit-item">
          <label for="stopLossThreshold">Stop Loss Threshold (%)</label>
          <input
            type="number"
            id="stopLossThreshold"
            [(ngModel)]="riskLimits.stopLossThreshold"
            class="form-control"
            min="1"
            max="20"
            step="1"
          >
        </div>

        <div 
          *ngIf="config.showAdvancedOptions"
          class="limit-item"
        >
          <label for="maxCorrelation">Max Correlation</label>
          <input
            type="number"
            id="maxCorrelation"
            [(ngModel)]="riskLimits.maxCorrelation"
            class="form-control"
            min="0"
            max="1"
            step="0.1"
          >
        </div>

        <div 
          *ngIf="config.showAdvancedOptions"
          class="limit-item"
        >
          <label for="takeProfitThreshold">Take Profit Threshold (%)</label>
          <input
            type="number"
            id="takeProfitThreshold"
            [(ngModel)]="riskLimits.takeProfitThreshold"
            class="form-control"
            min="5"
            max="50"
            step="1"
          >
        </div>
      </div>
    </div>
  `,
  styles: [`
    .risk-limits-section {
      background: white;
      border-radius: 12px;
      box-shadow: var(--shadow-sm);
      overflow: hidden;
      margin-bottom: 32px;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      border-bottom: 1px solid var(--neutral-200);
      background: var(--neutral-50);
    }

    .section-header h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: var(--neutral-900);
    }

    .section-actions {
      display: flex;
      gap: 8px;
    }

    .btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 16px;
      border: none;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .btn-primary {
      background: var(--primary-500);
      color: white;
    }

    .btn-primary:hover {
      background: var(--primary-600);
    }

    .btn-outline {
      background: transparent;
      color: var(--neutral-700);
      border: 1px solid var(--neutral-300);
    }

    .btn-outline:hover {
      background: var(--neutral-50);
      border-color: var(--neutral-400);
    }

    .limits-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      padding: 24px;
    }

    .limit-item {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .limit-item label {
      font-size: 14px;
      font-weight: 500;
      color: var(--neutral-700);
    }

    .form-control {
      padding: 10px 12px;
      border: 1px solid var(--neutral-300);
      border-radius: 6px;
      font-size: 14px;
      transition: all var(--transition-fast);
      background: white;
    }

    .form-control:focus {
      outline: none;
      border-color: var(--primary-500);
      box-shadow: 0 0 0 3px var(--primary-100);
    }

    .form-control:hover {
      border-color: var(--neutral-400);
    }

    /* Responsive Design */
    @media (max-width: 1200px) {
      .limits-grid {
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      }
    }

    @media (max-width: 768px) {
      .section-header {
        padding: 16px 20px;
      }

      .limits-grid {
        padding: 20px;
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class RiskThresholdsComponent {
  @Input() riskLimits: RiskLimits = {
    maxPositionSize: 1000000,
    maxDrawdown: 20,
    maxDailyLoss: 100000,
    maxLeverage: 3,
    maxConcentration: 25,
    maxCorrelation: 0.7,
    stopLossThreshold: 10,
    takeProfitThreshold: 20
  };

  @Input() config: RiskThresholdsConfig = {
    showSaveButton: true,
    showResetButton: true,
    showAdvancedOptions: false
  };

  @Output() saveRiskLimits = new EventEmitter<void>();
  @Output() resetRiskLimits = new EventEmitter<void>();
}
