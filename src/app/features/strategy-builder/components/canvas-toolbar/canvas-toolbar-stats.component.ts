import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../../shared/shared.module';

@Component({
  selector: 'app-canvas-toolbar-stats',
  standalone: true,
  imports: [CommonModule, SharedModule],
  template: `
    <div class="stat-group">
      <p-button
        styleClass="p-button-text p-button-sm stat-button"
        [pTooltip]="nodeCount + ' nodes'"
        tooltipPosition="bottom"
        data-cy="node-count"
      >
        <i class="pi pi-sitemap stat-icon-primary"></i>
      </p-button>

      <p-button
        styleClass="p-button-text p-button-sm stat-button"
        [pTooltip]="connectionCount + ' connections'"
        tooltipPosition="bottom"
        data-cy="connection-count"
      >
        <i class="pi pi-link stat-icon-info"></i>
      </p-button>

      <p-button
        styleClass="p-button-text p-button-sm stat-button"
        [class]="validationStatusClass"
        [pTooltip]="'Validation: ' + validationStatus"
        tooltipPosition="bottom"
        data-cy="validation-status"
      >
        <i class="pi pi-check-circle stat-icon-validation"></i>
      </p-button>
    </div>
  `,
  styles: [`
    .stat-group {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      background: var(--theme-bg-primary);
      border-radius: var(--radius-md);
      padding: 4px;
      border: 1px solid var(--theme-border-secondary);
    }

    .stat-button {
      width: 32px;
      height: 32px;
      border-radius: var(--radius-sm);
      transition: all 0.2s ease;
      position: relative;
      padding: 0;
      border: none;
      background: transparent;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .stat-button:hover {
      transform: translateY(-1px);
      box-shadow: var(--shadow-sm);
      outline: 2px solid var(--primary-400);
      outline-offset: 1px;
      background: rgba(59, 130, 246, 0.08);
    }

    .stat-button:focus {
      outline: 2px solid var(--primary-500);
      outline-offset: 1px;
    }

    :host-context([data-theme="dark"]) .stat-button:hover {
      background: rgba(59, 130, 246, 0.15);
      outline-color: var(--primary-400);
    }

    :host-context([data-theme="dark"]) .stat-button:focus {
      outline-color: var(--primary-500);
    }

    .stat-button .pi {
      font-size: 14px;
      line-height: 1;
      transition: all 0.2s ease;
    }

    .stat-button:hover .pi {
      transform: scale(1.1);
    }

    /* Stat icon colors */
    .stat-icon-primary {
      color: var(--primary-600);
    }

    :host-context([data-theme="dark"]) .stat-icon-primary {
      color: var(--primary-400);
    }

    .stat-icon-info {
      color: var(--info-600);
    }

    :host-context([data-theme="dark"]) .stat-icon-info {
      color: var(--info-400);
    }

    .stat-icon-validation {
      color: var(--success-600);
    }

    :host-context([data-theme="dark"]) .stat-icon-validation {
      color: var(--success-400);
    }

    /* Validation status specific colors */
    .stat-button.text-green-600 .stat-icon-validation {
      color: var(--success-600);
    }

    .stat-button.text-amber-600 .stat-icon-validation {
      color: var(--warning-600);
    }

    .stat-button.text-red-600 .stat-icon-validation {
      color: var(--error-600);
    }

    :host-context([data-theme="dark"]) .stat-button.text-green-600 .stat-icon-validation {
      color: var(--success-400);
    }

    :host-context([data-theme="dark"]) .stat-button.text-amber-600 .stat-icon-validation {
      color: var(--warning-400);
    }

    :host-context([data-theme="dark"]) .stat-button.text-red-600 .stat-icon-validation {
      color: var(--error-400);
    }

    /* Responsive design */
    @media (max-width: 1024px) {
      .stat-group {
        display: none;
      }
    }
  `]
})
export class CanvasToolbarStatsComponent {
  @Input() nodeCount: number = 0;
  @Input() connectionCount: number = 0;
  @Input() validationStatus: string = 'Empty';
  @Input() validationStatusClass: string = 'text-gray-500';
}

