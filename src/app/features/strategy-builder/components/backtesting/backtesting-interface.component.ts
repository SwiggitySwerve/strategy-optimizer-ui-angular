import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';

@Component({
  selector: 'app-backtesting-interface',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, CardModule, InputTextModule],
  template: `
    <p-card class="backtesting-card">
      <ng-template pTemplate="header">
        <div class="card-header">
          <h3>Backtesting Interface</h3>
          <p-button
            label="Run Backtest"
            icon="pi pi-play"
            size="small"
            (onClick)="runBacktest()"
            [loading]="isRunning"
          ></p-button>
        </div>
      </ng-template>

      <div class="backtesting-content">
        <div class="config-section">
          <div class="form-field">
            <label for="startDate">Start Date</label>
            <input
              pInputText
              id="startDate"
              type="date"
              [(ngModel)]="config.startDate"
              name="startDate"
            >
          </div>
          <div class="form-field">
            <label for="endDate">End Date</label>
            <input
              pInputText
              id="endDate"
              type="date"
              [(ngModel)]="config.endDate"
              name="endDate"
            >
          </div>
          <div class="form-field">
            <label for="initialCapital">Initial Capital</label>
            <input
              pInputText
              id="initialCapital"
              type="number"
              [(ngModel)]="config.initialCapital"
              name="initialCapital"
              placeholder="10000"
            >
          </div>
        </div>

        <div class="results-section" *ngIf="results">
          <h4>Backtest Results</h4>
          <div class="metrics-grid">
            <div class="metric-item">
              <span class="metric-label">Total Return</span>
              <span class="metric-value">{{ results.totalReturn | percent }}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">Sharpe Ratio</span>
              <span class="metric-value">{{ results.sharpeRatio | number:'1.2-2' }}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">Max Drawdown</span>
              <span class="metric-value">{{ results.maxDrawdown | percent }}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">Win Rate</span>
              <span class="metric-value">{{ results.winRate | percent }}</span>
            </div>
          </div>
        </div>

        <div *ngIf="!results && !isRunning" class="empty-state">
          Configure your backtest parameters and click "Run Backtest" to begin.
        </div>
      </div>
    </p-card>
  `,
  styles: [`
    .backtesting-card {
      height: 100%;
    }
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .backtesting-content {
      padding: 1rem 0;
    }
    .config-section {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }
    .form-field {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .form-field label {
      font-weight: 500;
      color: #374151;
    }
    .form-field input {
      padding: 0.5rem;
      border: 1px solid #d1d5db;
      border-radius: 6px;
    }
    .results-section {
      margin-top: 2rem;
    }
    .results-section h4 {
      margin-bottom: 1rem;
      color: #111827;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 1rem;
    }
    .metric-item {
      background: #f9fafb;
      padding: 1rem;
      border-radius: 6px;
      text-align: center;
    }
    .metric-label {
      display: block;
      font-size: 0.875rem;
      color: #6b7280;
      margin-bottom: 0.25rem;
    }
    .metric-value {
      display: block;
      font-size: 1.25rem;
      font-weight: 600;
      color: #111827;
    }
    .empty-state {
      text-align: center;
      color: #6b7280;
      padding: 3rem 1rem;
      background: #f9fafb;
      border-radius: 8px;
    }
  `]
})
export class BacktestingInterfaceComponent {
  @Input() isRunning = false;
  @Input() results: any = null;

  @Output() backtestRun = new EventEmitter<any>();

  config = {
    startDate: '',
    endDate: '',
    initialCapital: 10000
  };

  runBacktest(): void {
    this.backtestRun.emit(this.config);
  }
}
