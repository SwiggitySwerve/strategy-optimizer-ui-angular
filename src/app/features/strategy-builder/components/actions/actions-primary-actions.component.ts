import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ActionStatus {
  action: 'validate' | 'save' | 'publish' | 'backtest';
  status: 'idle' | 'running' | 'success' | 'error';
  message?: string;
  timestamp?: number;
  progress?: number;
}

@Component({
  selector: 'app-actions-primary-actions',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="actions-row primary-actions">
      <!-- Validate Action -->
      <button
        type="button"
        class="action-btn validate-btn"
        [class.running]="getActionStatus('validate').status === 'running'"
        [class.success]="getActionStatus('validate').status === 'success'"
        [class.error]="getActionStatus('validate').status === 'error'"
        [disabled]="isActionDisabled('validate')"
        (click)="validate.emit()"
        title="Validate Strategy"
      >
        <i class="pi pi-check-circle action-icon"></i>
        <span class="action-label">Validate</span>
        <div class="action-status" *ngIf="getActionStatus('validate').status !== 'idle'">
          <i class="pi" [class]="getStatusIcon('validate')"></i>
        </div>
      </button>

      <!-- Save Action -->
      <button
        type="button"
        class="action-btn save-btn"
        [class.running]="getActionStatus('save').status === 'running'"
        [class.success]="getActionStatus('save').status === 'success'"
        [class.error]="getActionStatus('save').status === 'error'"
        [disabled]="isActionDisabled('save')"
        (click)="save.emit()"
        title="Save Strategy"
      >
        <i class="pi pi-save action-icon"></i>
        <span class="action-label">Save</span>
        <div class="action-status" *ngIf="getActionStatus('save').status !== 'idle'">
          <i class="pi" [class]="getStatusIcon('save')"></i>
        </div>
      </button>

      <!-- Publish Action -->
      <button
        type="button"
        class="action-btn publish-btn"
        [class.running]="getActionStatus('publish').status === 'running'"
        [class.success]="getActionStatus('publish').status === 'success'"
        [class.error]="getActionStatus('publish').status === 'error'"
        [disabled]="isActionDisabled('publish')"
        (click)="publish.emit()"
        title="Publish Strategy"
      >
        <i class="pi pi-upload action-icon"></i>
        <span class="action-label">Publish</span>
        <div class="action-status" *ngIf="getActionStatus('publish').status !== 'idle'">
          <i class="pi" [class]="getStatusIcon('publish')"></i>
        </div>
      </button>

      <!-- Backtest Action -->
      <button
        type="button"
        class="action-btn backtest-btn"
        [class.running]="getActionStatus('backtest').status === 'running'"
        [class.success]="getActionStatus('backtest').status === 'success'"
        [class.error]="getActionStatus('backtest').status === 'error'"
        [disabled]="isActionDisabled('backtest')"
        (click)="backtest.emit()"
        title="Run Backtest"
      >
        <i class="pi pi-chart-line action-icon"></i>
        <span class="action-label">Backtest</span>
        <div class="action-status" *ngIf="getActionStatus('backtest').status !== 'idle'">
          <i class="pi" [class]="getStatusIcon('backtest')"></i>
        </div>
      </button>
    </div>
  `,
  styles: [`
    .actions-row {
      padding: var(--space-3);
      display: flex;
      gap: var(--space-2);
    }

    .primary-actions {
      justify-content: space-between;
    }

    .action-btn {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-1);
      padding: var(--space-2);
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-md);
      background: var(--theme-bg-primary);
      color: var(--theme-text-primary);
      cursor: pointer;
      transition: all 0.2s ease;
      position: relative;
      min-height: 60px;
    }

    .action-btn:hover:not(:disabled) {
      border-color: var(--theme-accent);
      background: var(--theme-accent-light);
      transform: translateY(-1px);
      box-shadow: var(--shadow-sm);
    }

    .action-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .action-btn.running {
      border-color: var(--theme-info);
      background: rgba(59, 130, 246, 0.1);
    }

    .action-btn.success {
      border-color: var(--theme-success);
      background: rgba(34, 197, 94, 0.1);
    }

    .action-btn.error {
      border-color: var(--theme-error);
      background: rgba(239, 68, 68, 0.1);
    }

    .action-icon {
      font-size: var(--font-size-lg);
      margin-bottom: var(--space-1);
    }

    .action-label {
      font-size: var(--font-size-xs);
      font-weight: 500;
      text-align: center;
    }

    .action-status {
      position: absolute;
      top: var(--space-1);
      right: var(--space-1);
      width: 16px;
      height: 16px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: var(--font-size-xs);
    }

    .action-btn.running .action-status {
      background: var(--theme-info);
      color: white;
    }

    .action-btn.success .action-status {
      background: var(--theme-success);
      color: white;
    }

    .action-btn.error .action-status {
      background: var(--theme-error);
      color: white;
    }

    /* Button specific colors */
    .validate-btn:not(.running):not(.success):not(.error) {
      border-color: var(--theme-success);
    }

    .validate-btn:not(.running):not(.success):not(.error) .action-icon {
      color: var(--theme-success);
    }

    .save-btn:not(.running):not(.success):not(.error) {
      border-color: var(--theme-primary);
    }

    .save-btn:not(.running):not(.success):not(.error) .action-icon {
      color: var(--theme-primary);
    }

    .publish-btn:not(.running):not(.success):not(.error) {
      border-color: var(--theme-warning);
    }

    .publish-btn:not(.running):not(.success):not(.error) .action-icon {
      color: var(--theme-warning);
    }

    .backtest-btn:not(.running):not(.success):not(.error) {
      border-color: var(--theme-info);
    }

    .backtest-btn:not(.running):not(.success):not(.error) .action-icon {
      color: var(--theme-info);
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .actions-row {
        padding: var(--space-2);
        gap: var(--space-1);
      }

      .action-btn {
        min-height: 50px;
        padding: var(--space-1-5);
      }

      .action-icon {
        font-size: var(--font-size-base);
      }

      .action-label {
        font-size: var(--font-size-xs);
      }

      .action-status {
        width: 14px;
        height: 14px;
        font-size: var(--font-size-xs);
      }
    }

    @media (max-width: 480px) {
      .primary-actions {
        flex-wrap: wrap;
      }

      .action-btn {
        flex: 1 1 calc(50% - var(--space-1));
        min-height: 45px;
      }
    }
  `]
})
export class ActionsPrimaryActionsComponent {
  @Input() actionStatuses: ActionStatus[] = [];
  @Output() validate = new EventEmitter<void>();
  @Output() save = new EventEmitter<void>();
  @Output() publish = new EventEmitter<void>();
  @Output() backtest = new EventEmitter<void>();

  getActionStatus(action: string): ActionStatus {
    return this.actionStatuses.find(status => status.action === action) ||
           { action: action as any, status: 'idle' };
  }

  isActionDisabled(action: string): boolean {
    const status = this.getActionStatus(action);
    return status.status === 'running';
  }

  getStatusIcon(action: string): string {
    const status = this.getActionStatus(action);
    switch (status.status) {
      case 'running': return 'pi-spin pi-spinner';
      case 'success': return 'pi-check';
      case 'error': return 'pi-times';
      default: return '';
    }
  }
}
