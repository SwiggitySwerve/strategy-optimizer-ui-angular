/* Backtest Progress Component - Progress tracking and monitoring */
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ProgressBarModule } from 'primeng/progressbar';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { TagModule } from 'primeng/tag';

export interface BacktestProgress {
  id: string;
  strategyName: string;
  progress: number;
  status: 'queued' | 'running' | 'completed' | 'failed';
  startTime: string;
  estimatedCompletion?: string;
  currentStep?: string;
  errorMessage?: string;
}

export interface RunningBacktest {
  id: string;
  strategyName: string;
  startTime: string;
  progress: number;
  currentStep: string;
  estimatedCompletion: string;
}

@Component({
  selector: 'app-backtest-progress',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    CardModule,
    ProgressBarModule,
    ProgressSpinnerModule,
    TagModule
  ],
  template: `
    <div class="backtest-progress">
      <!-- Progress Header -->
      <div class="progress-header">
        <h3>Backtest Progress</h3>
        <div class="header-actions">
          <p-button
            label="Cancel All"
            icon="pi pi-times"
            styleClass="p-button-danger p-button-sm"
            (onClick)="cancelAllBacktests()"
            [disabled]="runningBacktests.length === 0"
          ></p-button>
        </div>
      </div>

      <!-- Running Backtests -->
      <div class="running-backtests" *ngIf="runningBacktests.length > 0">
        <h4>Currently Running</h4>
        <div class="backtest-cards">
          <div class="backtest-card" *ngFor="let backtest of runningBacktests">
            <div class="card-header">
              <div class="strategy-info">
                <h5>{{ backtest.strategyName }}</h5>
                <p class="current-step">{{ backtest.currentStep }}</p>
              </div>
              <div class="status-indicator">
                <p-progressSpinner
                  [style]="{width: '20px', height: '20px'}"
                  strokeWidth="4"
                  fill="var(--surface-ground)"
                  animationDuration=".5s"
                ></p-progressSpinner>
              </div>
            </div>

            <div class="progress-section">
              <div class="progress-info">
                <span class="progress-label">Progress</span>
                <span class="progress-percentage">{{ backtest.progress }}%</span>
              </div>
              <p-progressBar
                [value]="backtest.progress"
                [showValue]="false"
                styleClass="progress-bar"
              ></p-progressBar>
            </div>

            <div class="time-info">
              <div class="time-item">
                <span class="time-label">Started:</span>
                <span class="time-value">{{ backtest.startTime | date:'HH:mm:ss' }}</span>
              </div>
              <div class="time-item">
                <span class="time-label">ETA:</span>
                <span class="time-value">{{ backtest.estimatedCompletion | date:'HH:mm:ss' }}</span>
              </div>
            </div>

            <div class="card-actions">
              <p-button
                label="Cancel"
                icon="pi pi-times"
                styleClass="p-button-danger p-button-sm"
                (onClick)="cancelBacktest(backtest.id)"
              ></p-button>
            </div>
          </div>
        </div>
      </div>

      <!-- Queued Backtests -->
      <div class="queued-backtests" *ngIf="queuedBacktests.length > 0">
        <h4>Queued Backtests</h4>
        <div class="backtest-list">
          <div class="queued-item" *ngFor="let backtest of queuedBacktests">
            <div class="item-info">
              <div class="strategy-name">{{ backtest.strategyName }}</div>
              <div class="queue-position">Position: {{ getQueuePosition(backtest.id) }}</div>
            </div>
            <div class="item-actions">
              <p-button
                label="Remove"
                icon="pi pi-times"
                styleClass="p-button-text p-button-sm"
                (onClick)="removeFromQueue(backtest.id)"
              ></p-button>
            </div>
          </div>
        </div>
      </div>

      <!-- Completed Backtests -->
      <div class="completed-backtests" *ngIf="completedBacktests.length > 0">
        <h4>Recently Completed</h4>
        <div class="completed-list">
          <div class="completed-item" *ngFor="let backtest of completedBacktests">
            <div class="item-info">
              <div class="strategy-name">{{ backtest.strategyName }}</div>
              <div class="completion-time">
                Completed: {{ backtest.startTime | date:'HH:mm:ss' }}
              </div>
            </div>
            <div class="status-tag">
              <p-tag
                [value]="backtest.status"
                [severity]="getStatusSeverity(backtest.status)"
              ></p-tag>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div class="empty-state" *ngIf="runningBacktests.length === 0 && queuedBacktests.length === 0">
        <div class="empty-content">
          <i class="pi pi-chart-line text-4xl text-gray-400 mb-4"></i>
          <h4 class="text-lg font-medium text-gray-900 mb-2">No Active Backtests</h4>
          <p class="text-gray-600">Start a new backtest to see progress here</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .backtest-progress {
      margin-bottom: 24px;
    }

    .progress-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .progress-header h3 {
      margin: 0;
      color: #1e293b;
      font-size: 1.25rem;
      font-weight: 600;
    }

    .header-actions {
      display: flex;
      gap: 12px;
    }

    .running-backtests,
    .queued-backtests,
    .completed-backtests {
      margin-bottom: 24px;
    }

    .running-backtests h4,
    .queued-backtests h4,
    .completed-backtests h4 {
      margin: 0 0 16px 0;
      color: #374151;
      font-size: 1.125rem;
      font-weight: 600;
    }

    .backtest-cards {
      display: grid;
      gap: 16px;
    }

    .backtest-card {
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 20px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 16px;
    }

    .strategy-info h5 {
      margin: 0 0 4px 0;
      color: #1e293b;
      font-size: 1rem;
      font-weight: 600;
    }

    .current-step {
      margin: 0;
      color: #6b7280;
      font-size: 0.875rem;
    }

    .status-indicator {
      display: flex;
      align-items: center;
    }

    .progress-section {
      margin-bottom: 16px;
    }

    .progress-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .progress-label {
      color: #6b7280;
      font-size: 0.875rem;
      font-weight: 500;
    }

    .progress-percentage {
      color: #1e293b;
      font-weight: 600;
      font-size: 0.875rem;
    }

    .progress-bar {
      height: 8px;
    }

    .time-info {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 16px;
    }

    .time-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .time-label {
      color: #6b7280;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .time-value {
      color: #1e293b;
      font-size: 0.875rem;
      font-weight: 600;
    }

    .card-actions {
      display: flex;
      justify-content: flex-end;
    }

    .backtest-list,
    .completed-list {
      display: grid;
      gap: 12px;
    }

    .queued-item,
    .completed-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 6px;
      padding: 16px;
    }

    .item-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .strategy-name {
      color: #1e293b;
      font-weight: 500;
      font-size: 0.875rem;
    }

    .queue-position,
    .completion-time {
      color: #6b7280;
      font-size: 0.75rem;
    }

    .item-actions {
      display: flex;
      gap: 8px;
    }

    .status-tag {
      display: flex;
      align-items: center;
    }

    .empty-state {
      text-align: center;
      padding: 40px 20px;
    }

    .empty-content {
      max-width: 300px;
      margin: 0 auto;
    }

    @media (max-width: 768px) {
      .progress-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 16px;
      }

      .time-info {
        grid-template-columns: 1fr;
        gap: 12px;
      }

      .queued-item,
      .completed-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }

      .item-actions {
        align-self: flex-end;
      }
    }
  `]
})
export class BacktestProgressComponent {
  @Input() runningBacktests: RunningBacktest[] = [];
  @Input() queuedBacktests: BacktestProgress[] = [];
  @Input() completedBacktests: BacktestProgress[] = [];

  @Output() cancelBacktestEvent = new EventEmitter<string>();
  @Output() cancelAllBacktestsEvent = new EventEmitter<void>();
  @Output() removeFromQueueEvent = new EventEmitter<string>();

  getQueuePosition(backtestId: string): number {
    const index = this.queuedBacktests.findIndex(b => b.id === backtestId);
    return index >= 0 ? index + 1 : 0;
  }

  getStatusSeverity(status: string): 'secondary' | 'success' | 'info' | 'warning' | 'danger' | 'contrast' {
    switch (status) {
      case 'completed':
        return 'success';
      case 'failed':
        return 'danger';
      case 'running':
        return 'warning';
      case 'queued':
        return 'info';
      default:
        return 'info';
    }
  }

  cancelBacktest(backtestId: string): void {
    this.cancelBacktestEvent.emit(backtestId);
  }

  cancelAllBacktests(): void {
    this.cancelAllBacktestsEvent.emit();
  }

  removeFromQueue(backtestId: string): void {
    this.removeFromQueueEvent.emit(backtestId);
  }
}
