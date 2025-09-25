import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../../shared/shared.module';

@Component({
  selector: 'app-canvas-toolbar-actions',
  standalone: true,
  imports: [CommonModule, SharedModule],
  template: `
    <div class="action-group primary-actions">
      <p-button
        icon="pi pi-search"
        styleClass="p-button-text p-button-sm action-btn-info"
        (onClick)="validateStrategy.emit()"
        [disabled]="nodeCount === 0"
        pTooltip="Validate strategy (F5)"
        tooltipPosition="bottom"
        data-cy="validate-btn"
      ></p-button>

      <p-button
        icon="pi pi-save"
        styleClass="p-button-text p-button-sm"
        [class]="hasUnsavedChanges ? 'action-btn-warning' : 'action-btn-secondary'"
        (onClick)="saveDraft.emit()"
        [disabled]="nodeCount === 0"
        pTooltip="Save draft (Ctrl+S)"
        tooltipPosition="bottom"
        data-cy="save-btn"
      ></p-button>

      <p-button
        icon="pi pi-upload"
        styleClass="p-button-text p-button-sm action-btn-success"
        (onClick)="publishStrategy.emit()"
        [disabled]="!isValid || nodeCount === 0"
        pTooltip="Publish strategy (F6)"
        tooltipPosition="bottom"
        data-cy="publish-btn"
      ></p-button>

      <p-button
        icon="pi pi-chart-bar"
        styleClass="p-button-text p-button-sm action-btn-primary"
        (onClick)="createCampaign.emit()"
        [disabled]="!isValid || nodeCount === 0"
        pTooltip="Run backtest (F7)"
        tooltipPosition="bottom"
        data-cy="backtest-btn"
      ></p-button>
    </div>
  `,
  styles: [`
    .action-group {
      display: flex;
      align-items: center;
      gap: var(--space-1);
      background: var(--theme-bg-primary);
      border-radius: var(--radius-md);
      padding: 4px;
      border: 1px solid var(--theme-border-secondary);
    }

    .primary-actions .p-button {
      width: 36px;
      height: 36px;
      border-radius: var(--radius-sm);
      transition: all 0.2s ease;
      position: relative;
      overflow: hidden;
      padding: 0;
      border: none;
      background: transparent;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .primary-actions .p-button:hover {
      transform: translateY(-1px);
      box-shadow: var(--shadow-sm);
      outline: 2px solid var(--primary-400);
      outline-offset: 1px;
    }

    .primary-actions .p-button:focus {
      outline: 2px solid var(--primary-500);
      outline-offset: 1px;
    }

    :host-context([data-theme="dark"]) .primary-actions .p-button:hover {
      outline-color: var(--primary-400);
    }

    :host-context([data-theme="dark"]) .primary-actions .p-button:focus {
      outline-color: var(--primary-500);
    }

    .primary-actions .p-button .pi {
      font-size: 16px;
      line-height: 1;
      transition: all 0.2s ease;
    }

    .primary-actions .p-button:hover .pi {
      transform: scale(1.1);
    }

    /* Custom action button color classes */
    .action-btn-primary {
      color: var(--primary-600);
    }

    .action-btn-primary:hover {
      background: rgba(59, 130, 246, 0.08);
      color: var(--primary-700);
      outline-color: var(--primary-500);
    }

    :host-context([data-theme="dark"]) .action-btn-primary {
      color: var(--primary-400);
    }

    :host-context([data-theme="dark"]) .action-btn-primary:hover {
      background: rgba(59, 130, 246, 0.15);
      color: var(--primary-300);
      outline-color: var(--primary-400);
    }

    .action-btn-info {
      color: var(--info-600);
    }

    .action-btn-info:hover {
      background: rgba(14, 165, 233, 0.08);
      color: var(--info-700);
      outline-color: var(--info-500);
    }

    :host-context([data-theme="dark"]) .action-btn-info {
      color: var(--info-400);
    }

    :host-context([data-theme="dark"]) .action-btn-info:hover {
      background: rgba(14, 165, 233, 0.15);
      color: var(--info-300);
      outline-color: var(--info-400);
    }

    .action-btn-secondary {
      color: var(--theme-text-secondary);
    }

    .action-btn-secondary:hover {
      background: rgba(0, 0, 0, 0.05);
      color: var(--theme-text-primary);
      outline-color: var(--theme-border-primary);
    }

    :host-context([data-theme="dark"]) .action-btn-secondary {
      color: var(--theme-text-secondary);
    }

    :host-context([data-theme="dark"]) .action-btn-secondary:hover {
      background: rgba(255, 255, 255, 0.08);
      color: var(--theme-text-primary);
      outline-color: var(--theme-border-primary);
    }

    .action-btn-warning {
      color: var(--warning-600);
    }

    .action-btn-warning:hover {
      background: rgba(245, 158, 11, 0.08);
      color: var(--warning-700);
      outline-color: var(--warning-500);
    }

    :host-context([data-theme="dark"]) .action-btn-warning {
      color: var(--warning-400);
    }

    :host-context([data-theme="dark"]) .action-btn-warning:hover {
      background: rgba(245, 158, 11, 0.15);
      color: var(--warning-300);
      outline-color: var(--warning-400);
    }

    .action-btn-success {
      color: var(--success-600);
    }

    .action-btn-success:hover {
      background: rgba(34, 197, 94, 0.08);
      color: var(--success-700);
      outline-color: var(--success-500);
    }

    :host-context([data-theme="dark"]) .action-btn-success {
      color: var(--success-400);
    }

    :host-context([data-theme="dark"]) .action-btn-success:hover {
      background: rgba(34, 197, 94, 0.15);
      color: var(--success-300);
      outline-color: var(--success-400);
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .action-group {
        gap: var(--space-0-5);
      }

      .primary-actions .p-button {
        width: 32px;
        height: 32px;
      }

      .primary-actions .p-button .pi {
        font-size: 14px;
      }
    }

    @media (max-width: 480px) {
      .primary-actions .p-button {
        width: 28px;
        height: 28px;
      }

      .primary-actions .p-button .pi {
        font-size: 12px;
      }
    }
  `]
})
export class CanvasToolbarActionsComponent {
  @Input() nodeCount: number = 0;
  @Input() isValid: boolean = true;
  @Input() hasUnsavedChanges: boolean = false;

  @Output() validateStrategy = new EventEmitter<void>();
  @Output() saveDraft = new EventEmitter<void>();
  @Output() publishStrategy = new EventEmitter<void>();
  @Output() createCampaign = new EventEmitter<void>();
}

