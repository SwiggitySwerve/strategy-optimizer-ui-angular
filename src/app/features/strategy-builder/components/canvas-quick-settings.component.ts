import { CommonModule } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, Output, inject } from '@angular/core';
import { TooltipModule } from 'primeng/tooltip';
import { map } from 'rxjs';

import { ClickOutsideDirective } from '../../../shared/directives/click-outside.directive';
import { AutoSaveService, AutoSaveState } from '../services/auto-save.service';

interface AutoSaveViewModel {
  state: AutoSaveState;
  indicator: ReturnType<AutoSaveService['getStatusIndicator']>;
  text: string;
}

@Component({
  selector: 'app-canvas-quick-settings',
  standalone: true,
  imports: [CommonModule, TooltipModule, ClickOutsideDirective],
  template: `
    <div class="quick-settings" [class.open]="panelOpen">
      <button
        type="button"
        class="quick-settings-trigger"
        (click)="togglePanel()"
        [attr.aria-expanded]="panelOpen"
        aria-haspopup="true"
        [pTooltip]="'Canvas quick settings'"
        tooltipPosition="left"
        data-cy="canvas-quick-settings-trigger"
      >
        <i class="pi pi-sliders-h" aria-hidden="true"></i>
        <span class="sr-only">Open canvas quick settings</span>

        <ng-container *ngIf="autoSaveViewModel$ | async as autoSave">
          <span
            class="autosave-badge"
            [ngClass]="autoSave.indicator.color"
            data-cy="autosave-indicator"
            [pTooltip]="autoSave.indicator.tooltip"
            tooltipPosition="left"
          >
            <i [class]="autoSave.indicator.icon" aria-hidden="true"></i>
          </span>
        </ng-container>
      </button>

      <div
        class="quick-settings-panel"
        *ngIf="panelOpen"
        appClickOutside
        (appClickOutside)="closePanel()"
        role="menu"
        aria-label="Canvas quick settings"
      >
        <button
          type="button"
          class="panel-item"
          (click)="onOpenCanvasSettings()"
          role="menuitem"
          [pTooltip]="'Canvas Settings'"
          tooltipPosition="left"
        >
          <i class="pi pi-cog" aria-hidden="true"></i>
          <span>Canvas Settings</span>
        </button>

        <button
          type="button"
          class="panel-item"
          (click)="onToggleFocusMode()"
          role="menuitem"
          [class.active]="isFocusMode"
          [attr.aria-pressed]="isFocusMode"
          [pTooltip]="'Focus Mode (F11)'"
          tooltipPosition="left"
        >
          <i class="pi pi-compress" aria-hidden="true"></i>
          <span>Focus Mode</span>
          <span class="state">{{ isFocusMode ? 'On' : 'Off' }}</span>
        </button>

        <button
          type="button"
          class="panel-item"
          (click)="onHideAllPanels()"
          role="menuitem"
          [pTooltip]="'Hide All Panels'"
          tooltipPosition="left"
        >
          <i class="pi pi-times" aria-hidden="true"></i>
          <span>Hide All Panels</span>
        </button>

        <button
          type="button"
          class="panel-item"
          (click)="onDebugCanvas()"
          role="menuitem"
          [pTooltip]="'Debug Canvas'"
          tooltipPosition="left"
        >
          <i class="pi pi-bug" aria-hidden="true"></i>
          <span>Debug Canvas</span>
        </button>

        <div class="panel-divider" role="separator"></div>

        <ng-container *ngIf="autoSaveViewModel$ | async as autoSave">
          <div class="panel-item autosave-status" data-cy="autosave-status">
            <span class="status-icon">
              <i [class]="autoSave.indicator.icon" [ngClass]="autoSave.indicator.color" aria-hidden="true"></i>
            </span>
            <div class="autosave-text">
              <span class="label">Auto-save</span>
              <span class="value">{{ autoSave.text }}</span>
            </div>
            <span class="state">{{ autoSave.state.enabled ? 'On' : 'Off' }}</span>
          </div>
        </ng-container>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        position: relative;
        display: inline-flex;
      }

      .quick-settings {
        position: relative;
        display: inline-flex;
      }

      .quick-settings-trigger {
        width: 36px;
        height: 36px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--radius-md);
        border: 1px solid var(--theme-border-secondary);
        background: rgba(255, 255, 255, 0.05);
        color: var(--theme-text-secondary);
        transition: all 0.2s ease;
        cursor: pointer;
        position: relative;
      }

      .quick-settings-trigger:hover {
        background: rgba(255, 255, 255, 0.12);
        border-color: var(--theme-border-primary);
        color: var(--theme-text-primary);
        transform: translateY(-1px);
      }

      .quick-settings-trigger:focus-visible {
        outline: 2px solid var(--primary-400);
        outline-offset: 2px;
      }

      .quick-settings-trigger:active {
        transform: translateY(0);
      }

      .quick-settings-trigger .pi {
        font-size: 15px;
      }

      .autosave-badge {
        position: absolute;
        top: -4px;
        right: -4px;
        width: 18px;
        height: 18px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 9999px;
        background: rgba(15, 23, 42, 0.9);
        border: 1px solid var(--theme-border-primary);
        font-size: 11px;
      }

      .autosave-badge .pi {
        font-size: 10px;
      }

      .quick-settings-panel {
        position: absolute;
        top: 0;
        right: calc(100% + var(--space-2, 8px));
        min-width: 220px;
        padding: var(--space-3);
        background: rgba(15, 23, 42, 0.92);
        border: 1px solid var(--theme-border-primary);
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-lg);
        display: flex;
        flex-direction: column;
        gap: var(--space-1-5);
        z-index: 50;
      }

      .panel-item {
        width: 100%;
        display: flex;
        align-items: center;
        gap: var(--space-2);
        border: none;
        background: transparent;
        color: var(--theme-text-secondary);
        padding: var(--space-1-5) var(--space-2);
        border-radius: var(--radius-md);
        transition: all 0.2s ease;
        cursor: pointer;
        text-align: left;
      }

      .panel-item .pi {
        font-size: 14px;
      }

      .panel-item:hover,
      .panel-item:focus-visible {
        background: rgba(255, 255, 255, 0.08);
        color: var(--theme-text-primary);
      }

      .panel-item.active {
        background: rgba(59, 130, 246, 0.15);
        color: var(--primary-300);
      }

      .panel-item .state {
        margin-left: auto;
        font-size: 11px;
        font-weight: 600;
        color: var(--theme-text-tertiary);
      }

      .panel-divider {
        height: 1px;
        width: 100%;
        background: var(--theme-border-secondary);
        opacity: 0.5;
        margin: var(--space-1) 0;
      }

      .autosave-status {
        align-items: flex-start;
        gap: var(--space-2);
      }

      .autosave-status .status-icon {
        display: inline-flex;
        width: 20px;
        justify-content: center;
        margin-top: 2px;
      }

      .autosave-text {
        display: flex;
        flex-direction: column;
        gap: 2px;
        font-size: 12px;
      }

      .autosave-text .label {
        font-weight: 600;
        color: var(--theme-text-primary);
      }

      .autosave-text .value {
        font-size: 11px;
        color: var(--theme-text-tertiary);
      }

      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        border: 0;
      }

      @media (max-width: 768px) {
        .quick-settings-panel {
          right: auto;
          left: 0;
          top: calc(100% + var(--space-2, 8px));
        }
      }
    `
  ]
})
export class CanvasQuickSettingsComponent {
  @Input() isFocusMode = false;

  @Output() openCanvasSettings = new EventEmitter<void>();
  @Output() toggleFocusMode = new EventEmitter<void>();
  @Output() hideAllPanels = new EventEmitter<void>();
  @Output() debugCanvas = new EventEmitter<void>();

  readonly autoSaveService = inject(AutoSaveService);

  readonly autoSaveViewModel$ = this.autoSaveService.state$.pipe(
    map((state) => {
      const indicator = this.autoSaveService.getStatusIndicator();
      return {
        state,
        indicator,
        text: this.autoSaveService.getLastSavedText()
      } as AutoSaveViewModel;
    })
  );

  panelOpen = false;

  togglePanel(): void {
    this.panelOpen = !this.panelOpen;
  }

  closePanel(): void {
    this.panelOpen = false;
  }

  onOpenCanvasSettings(): void {
    this.openCanvasSettings.emit();
    this.closePanel();
  }

  onToggleFocusMode(): void {
    this.toggleFocusMode.emit();
    this.closePanel();
  }

  onHideAllPanels(): void {
    this.hideAllPanels.emit();
    this.closePanel();
  }

  onDebugCanvas(): void {
    this.debugCanvas.emit();
    this.closePanel();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.panelOpen) {
      this.closePanel();
    }
  }
}
