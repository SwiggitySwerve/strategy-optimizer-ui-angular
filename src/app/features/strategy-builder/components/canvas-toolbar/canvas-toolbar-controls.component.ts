import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../../shared/shared.module';
import { FullscreenManagerService } from '../fullscreen/fullscreen-manager.service';

@Component({
  selector: 'app-canvas-toolbar-controls',
  standalone: true,
  imports: [CommonModule, SharedModule],
  template: `
    <!-- Separator -->
    <div class="toolbar-separator"></div>

    <div class="control-group">
      <!-- Main Control Buttons -->
      <p-button
        icon="pi pi-plus-circle"
        styleClass="p-button-text p-button-sm toolbar-btn-primary"
        (onClick)="openComponentPalette.emit()"
        pTooltip="Add Components (Space)"
        tooltipPosition="bottom"
        data-cy="add-components-btn"
      ></p-button>

      <p-button
        icon="pi pi-chart-line"
        styleClass="p-button-text p-button-sm toolbar-btn-info"
        (onClick)="openDataPreview.emit()"
        pTooltip="Data Preview (Ctrl+P)"
        tooltipPosition="bottom"
        data-cy="data-preview-btn"
      ></p-button>

      <p-button
        icon="pi pi-sliders-h"
        styleClass="p-button-text p-button-sm toolbar-btn-secondary"
        (onClick)="openCanvasSettings.emit()"
        pTooltip="Canvas Settings"
        tooltipPosition="bottom"
        data-cy="canvas-settings-btn"
      ></p-button>

      <!-- Auto Actions Toggle -->
      <div class="auto-actions-group">
        <p-button
          [icon]="autoValidate ? 'pi pi-check-square' : 'pi pi-square'"
          styleClass="p-button-text p-button-sm toolbar-btn-success"
          [class.active]="autoValidate"
          (onClick)="toggleAutoValidate.emit()"
          pTooltip="Auto-validate on changes"
          tooltipPosition="bottom"
          data-cy="auto-validate-btn"
        ></p-button>

        <p-button
          [icon]="autoSave ? 'pi pi-save' : 'pi pi-save'"
          styleClass="p-button-text p-button-sm toolbar-btn-warning"
          [class.active]="autoSave"
          (onClick)="toggleAutoSave.emit()"
          pTooltip="Auto-save on changes"
          tooltipPosition="bottom"
          data-cy="auto-save-btn"
        ></p-button>
      </div>

      <!-- Separator -->
      <div class="control-separator"></div>

      <p-button
        [icon]="fullscreenManager.isFocusMode ? 'pi pi-compress' : 'pi pi-arrows-alt'"
        styleClass="p-button-text p-button-sm toolbar-btn-success"
        [class.active]="fullscreenManager.isFocusMode"
        (onClick)="toggleFocusMode.emit()"
        [pTooltip]="fullscreenManager.isFocusMode ? 'Exit Focus Mode (Esc)' : 'Focus Mode (F11)'"
        tooltipPosition="bottom"
        data-cy="focus-mode-btn"
      ></p-button>
    </div>
  `,
  styles: [`
    .toolbar-separator {
      width: 1px;
      height: 24px;
      background: var(--theme-border-secondary);
      margin: 0 var(--space-2);
      opacity: 0.6;
    }

    .control-group {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      background: var(--theme-bg-primary);
      border-radius: var(--radius-md);
      padding: 4px;
      border: 1px solid var(--theme-border-secondary);
    }

    .control-group .p-button {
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

    .control-group .p-button:hover {
      transform: translateY(-1px);
      box-shadow: var(--shadow-sm);
      outline: 2px solid var(--primary-400);
      outline-offset: 1px;
    }

    .control-group .p-button:focus {
      outline: 2px solid var(--primary-500);
      outline-offset: 1px;
    }

    :host-context([data-theme="dark"]) .control-group .p-button:hover {
      outline-color: var(--primary-400);
    }

    :host-context([data-theme="dark"]) .control-group .p-button:focus {
      outline-color: var(--primary-500);
    }

    .control-group .p-button:active {
      transform: translateY(0);
    }

    .control-group .p-button .pi {
      transition: all 0.2s ease;
    }

    .control-group .p-button:hover .pi {
      transform: scale(1.1);
    }

    .auto-actions-group {
      display: flex;
      align-items: center;
      gap: var(--space-1);
      background: var(--theme-bg-primary);
      border-radius: var(--radius-sm);
      padding: 2px;
      border: 1px solid var(--theme-border-secondary);
    }

    .auto-actions-group .p-button {
      width: 28px;
      height: 28px;
      border-radius: var(--radius-xs);
    }

    .control-separator {
      width: 1px;
      height: 20px;
      background: var(--theme-border-secondary);
      margin: 0 var(--space-1);
      opacity: 0.5;
    }

    /* Custom button color classes */
    .toolbar-btn-primary {
      color: var(--primary-600);
    }

    .toolbar-btn-primary:hover {
      background: rgba(59, 130, 246, 0.08);
      color: var(--primary-700);
      outline-color: var(--primary-500);
    }

    :host-context([data-theme="dark"]) .toolbar-btn-primary {
      color: var(--primary-400);
    }

    :host-context([data-theme="dark"]) .toolbar-btn-primary:hover {
      background: rgba(59, 130, 246, 0.15);
      color: var(--primary-300);
      outline-color: var(--primary-400);
    }

    .toolbar-btn-info {
      color: var(--info-600);
    }

    .toolbar-btn-info:hover {
      background: rgba(14, 165, 233, 0.08);
      color: var(--info-700);
      outline-color: var(--info-500);
    }

    :host-context([data-theme="dark"]) .toolbar-btn-info {
      color: var(--info-400);
    }

    :host-context([data-theme="dark"]) .toolbar-btn-info:hover {
      background: rgba(14, 165, 233, 0.15);
      color: var(--info-300);
      outline-color: var(--info-400);
    }

    .toolbar-btn-secondary {
      color: var(--theme-text-secondary);
    }

    .toolbar-btn-secondary:hover {
      background: rgba(0, 0, 0, 0.05);
      color: var(--theme-text-primary);
      outline-color: var(--theme-border-primary);
    }

    :host-context([data-theme="dark"]) .toolbar-btn-secondary {
      color: var(--theme-text-secondary);
    }

    :host-context([data-theme="dark"]) .toolbar-btn-secondary:hover {
      background: rgba(255, 255, 255, 0.08);
      color: var(--theme-text-primary);
      outline-color: var(--theme-border-primary);
    }

    .toolbar-btn-success {
      color: var(--success-600);
    }

    .toolbar-btn-success:hover {
      background: rgba(34, 197, 94, 0.08);
      color: var(--success-700);
      outline-color: var(--success-500);
    }

    .toolbar-btn-success.active {
      background: rgba(34, 197, 94, 0.2);
      color: var(--success-200);
      box-shadow: 0 0 0 2px rgba(34, 197, 94, 0.3);
    }

    :host-context([data-theme="dark"]) .toolbar-btn-success {
      color: var(--success-400);
    }

    :host-context([data-theme="dark"]) .toolbar-btn-success:hover {
      background: rgba(34, 197, 94, 0.15);
      color: var(--success-300);
      outline-color: var(--success-400);
    }

    :host-context([data-theme="dark"]) .toolbar-btn-success.active {
      background: rgba(34, 197, 94, 0.2);
      color: var(--success-200);
      box-shadow: 0 0 0 2px rgba(34, 197, 94, 0.3);
    }

    .toolbar-btn-warning {
      color: var(--warning-600);
    }

    .toolbar-btn-warning:hover {
      background: rgba(245, 158, 11, 0.08);
      color: var(--warning-700);
      outline-color: var(--warning-500);
    }

    .toolbar-btn-warning.active {
      background: rgba(245, 158, 11, 0.2);
      color: var(--warning-200);
      box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.3);
    }

    :host-context([data-theme="dark"]) .toolbar-btn-warning {
      color: var(--warning-400);
    }

    :host-context([data-theme="dark"]) .toolbar-btn-warning:hover {
      background: rgba(245, 158, 11, 0.15);
      color: var(--warning-300);
      outline-color: var(--warning-400);
    }

    :host-context([data-theme="dark"]) .toolbar-btn-warning.active {
      background: rgba(245, 158, 11, 0.2);
      color: var(--warning-200);
      box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.3);
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .toolbar-separator {
        display: none;
      }

      .control-group {
        gap: var(--space-1);
      }

      .control-group .p-button {
        width: 32px;
        height: 32px;
      }

      .control-group .p-button .pi {
        font-size: 14px;
      }

      .auto-actions-group .p-button {
        width: 24px;
        height: 24px;
      }

      .auto-actions-group .p-button .pi {
        font-size: 12px;
      }
    }

    @media (max-width: 480px) {
      .control-group {
        gap: var(--space-0-5);
      }

      .control-group .p-button {
        width: 28px;
        height: 28px;
      }

      .control-group .p-button .pi {
        font-size: 12px;
      }

      .auto-actions-group .p-button {
        width: 20px;
        height: 20px;
      }

      .auto-actions-group .p-button .pi {
        font-size: 10px;
      }
    }
  `]
})
export class CanvasToolbarControlsComponent {
  @Input() autoValidate: boolean = false;
  @Input() autoSave: boolean = false;

  @Output() openComponentPalette = new EventEmitter<void>();
  @Output() openDataPreview = new EventEmitter<void>();
  @Output() openCanvasSettings = new EventEmitter<void>();
  @Output() toggleAutoValidate = new EventEmitter<void>();
  @Output() toggleAutoSave = new EventEmitter<void>();
  @Output() toggleFocusMode = new EventEmitter<void>();

  public fullscreenManager = inject(FullscreenManagerService);
}

