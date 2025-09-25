import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ActionResult {
  status: 'success' | 'error' | 'warning';
  title: string;
  details?: string;
  metrics?: Array<{
    label: string;
    value: string | number;
  }>;
  actions?: Array<{
    label: string;
    action: string;
    type?: 'primary' | 'secondary' | 'danger';
  }>;
  timestamp: number;
}

@Component({
  selector: 'app-actions-results-summary',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="results-summary" *ngIf="showResults && result">
      <div class="result-header">
        <h5>Last Action Result</h5>
        <button type="button" class="btn-icon close-btn" (click)="close.emit()">
          ✕
        </button>
      </div>
      <div class="result-content">
        <div class="result-status" [class]="getResultStatusClass()">
          <i class="pi" [class]="getResultStatusIcon()"></i>
          <span class="result-title">{{ result.title }}</span>
        </div>
        <div class="result-details" *ngIf="result.details">
          <p>{{ result.details }}</p>
        </div>
        <div class="result-metrics" *ngIf="result.metrics && result.metrics.length > 0">
          <div class="metric-item" *ngFor="let metric of result.metrics">
            <span class="metric-label">{{ metric.label }}:</span>
            <span class="metric-value">{{ metric.value }}</span>
          </div>
        </div>
        <div class="result-actions" *ngIf="result.actions && result.actions.length > 0">
          <button
            type="button"
            class="btn btn-sm"
            [class]="getActionBtnClass(action)"
            *ngFor="let action of result.actions"
            (click)="actionClick.emit(action)"
          >
            {{ action.label }}
          </button>
        </div>
        <div class="result-timestamp">
          <small>{{ result.timestamp | date:'short' }}</small>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .results-summary {
      padding: var(--space-3);
      border-top: 1px solid var(--theme-border-primary);
      background: var(--theme-bg-secondary);
      border-radius: 0 0 var(--radius-lg) var(--radius-lg);
    }

    .result-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-2);
    }

    .result-header h5 {
      margin: 0;
      font-size: var(--font-size-sm);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .btn-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-sm);
      background: transparent;
      color: var(--theme-text-secondary);
      font-size: var(--font-size-sm);
      cursor: pointer;
      transition: all 0.2s ease;
      text-decoration: none;
    }

    .btn-icon:hover {
      background: var(--theme-bg-primary);
      border-color: var(--theme-error);
      color: var(--theme-error);
    }

    .close-btn {
      font-size: var(--font-size-xs);
      line-height: 1;
    }

    .result-content {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .result-status {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2);
      border-radius: var(--radius-md);
      font-weight: 500;
    }

    .result-status.success {
      background: rgba(34, 197, 94, 0.1);
      color: var(--theme-success);
    }

    .result-status.error {
      background: rgba(239, 68, 68, 0.1);
      color: var(--theme-error);
    }

    .result-status.warning {
      background: rgba(245, 158, 11, 0.1);
      color: var(--theme-warning);
    }

    .result-status i {
      font-size: var(--font-size-base);
    }

    .result-title {
      font-size: var(--font-size-sm);
      font-weight: 600;
    }

    .result-details p {
      margin: 0;
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
      line-height: 1.4;
    }

    .result-metrics {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }

    .metric-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--space-1) var(--space-2);
      background: var(--theme-bg-primary);
      border-radius: var(--radius-sm);
      font-size: var(--font-size-xs);
    }

    .metric-label {
      color: var(--theme-text-secondary);
      font-weight: 500;
    }

    .metric-value {
      color: var(--theme-text-primary);
      font-weight: 600;
      font-family: monospace;
    }

    .result-actions {
      display: flex;
      gap: var(--space-2);
      flex-wrap: wrap;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: var(--space-1) var(--space-2);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-sm);
      background: transparent;
      color: var(--theme-text-primary);
      font-size: var(--font-size-xs);
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      text-decoration: none;
    }

    .btn:hover {
      background: var(--theme-bg-primary);
      border-color: var(--theme-accent);
      color: var(--theme-accent);
    }

    .btn-sm {
      padding: var(--space-1) var(--space-2);
      font-size: var(--font-size-xs);
    }

    .btn.primary {
      background: var(--theme-accent);
      border-color: var(--theme-accent);
      color: var(--theme-accent-text);
    }

    .btn.primary:hover {
      background: var(--theme-accent-hover);
      border-color: var(--theme-accent-hover);
    }

    .btn.danger {
      border-color: var(--theme-error);
      color: var(--theme-error);
    }

    .btn.danger:hover {
      background: rgba(239, 68, 68, 0.1);
    }

    .result-timestamp {
      align-self: flex-end;
      margin-top: var(--space-1);
    }

    .result-timestamp small {
      color: var(--theme-text-tertiary);
      font-size: var(--font-size-xs);
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .results-summary {
        padding: var(--space-2);
      }

      .result-header {
        margin-bottom: var(--space-1-5);
      }

      .result-header h5 {
        font-size: var(--font-size-xs);
      }

      .result-status {
        padding: var(--space-1-5);
        gap: var(--space-1-5);
      }

      .result-status i {
        font-size: var(--font-size-sm);
      }

      .result-title {
        font-size: var(--font-size-xs);
      }

      .result-details p {
        font-size: var(--font-size-xs);
      }

      .metric-item {
        padding: var(--space-1);
        font-size: var(--font-size-xs);
      }

      .result-actions {
        gap: var(--space-1);
      }

      .btn {
        padding: var(--space-0-5) var(--space-1-5);
        font-size: var(--font-size-xs);
      }
    }

    @media (max-width: 480px) {
      .results-summary {
        padding: var(--space-1-5);
      }

      .result-actions {
        flex-direction: column;
      }

      .btn {
        width: 100%;
      }
    }
  `]
})
export class ActionsResultsSummaryComponent {
  @Input() showResults: boolean = false;
  @Input() result: ActionResult | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() actionClick = new EventEmitter<any>();

  getResultStatusClass(): string {
    return this.result?.status || 'info';
  }

  getResultStatusIcon(): string {
    switch (this.result?.status) {
      case 'success': return 'pi-check-circle';
      case 'error': return 'pi-times-circle';
      case 'warning': return 'pi-exclamation-triangle';
      default: return 'pi-info-circle';
    }
  }

  getActionBtnClass(action: any): string {
    const typeClass = action.type || 'secondary';
    return `btn ${typeClass}`;
  }
}
