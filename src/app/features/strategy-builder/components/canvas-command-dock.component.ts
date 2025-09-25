import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';

import { CanvasToolbarState } from './canvas-toolbar/canvas-toolbar.component';
import { CanvasSettingsModalComponent, CanvasSettings } from './canvas-toolbar/canvas-settings-modal.component';
import { FlowCanvasLayoutService } from '../../../flow-canvas/services/layout.service';
import { SharedModule } from '../../../shared/shared.module';
import { FullscreenManagerService } from './fullscreen/fullscreen-manager.service';
import { CanvasQuickSettingsComponent } from './canvas-quick-settings.component';

@Component({
  selector: 'app-canvas-command-dock',
  standalone: true,
  imports: [CommonModule, SharedModule, CanvasSettingsModalComponent, CanvasQuickSettingsComponent],
  template: `
    <div class="command-dock" data-cy="canvas-command-dock">
      <div class="dock-group stats-group">
        <div
          class="stat-chip"
          [pTooltip]="state.nodeCount + ' nodes'"
          tooltipPosition="left"
        >
          <i class="pi pi-sitemap"></i>
          <span>{{ state.nodeCount }}</span>
        </div>
        <div
          class="stat-chip"
          [pTooltip]="state.connectionCount + ' connections'"
          tooltipPosition="left"
        >
          <i class="pi pi-link"></i>
          <span>{{ state.connectionCount }}</span>
        </div>
        <div
          class="stat-chip validation"
          [ngClass]="state.validationStatusClass"
          [pTooltip]="'Validation: ' + state.validationStatus"
          tooltipPosition="left"
        >
          <i class="pi pi-check-circle"></i>
        </div>
      </div>

      <div class="dock-group">
        <button
          class="command-button"
          (click)="saveDraft.emit()"
          [disabled]="state.nodeCount === 0"
          pTooltip="Save Draft (Ctrl+S)"
          tooltipPosition="left"
        >
          <i class="pi pi-save"></i>
        </button>
        <button
          class="command-button"
          (click)="validateStrategy.emit()"
          [disabled]="state.nodeCount === 0"
          pTooltip="Validate Strategy (F5)"
          tooltipPosition="left"
        >
          <i class="pi pi-check-circle"></i>
        </button>
      </div>

      <div class="dock-group">
        <button
          class="command-button"
          (click)="publishStrategy.emit()"
          [disabled]="!state.isValid || state.nodeCount === 0"
          pTooltip="Publish Strategy (F6)"
          tooltipPosition="left"
        >
          <i class="pi pi-upload"></i>
        </button>
        <button
          class="command-button"
          (click)="createCampaign.emit()"
          [disabled]="!state.isValid || state.nodeCount === 0"
          pTooltip="Create Campaign (F7)"
          tooltipPosition="left"
        >
          <i class="pi pi-chart-bar"></i>
        </button>
      </div>

      <div class="dock-group">
        <button
          class="command-button"
          (click)="openComponentPalette.emit()"
          pTooltip="Add Components (Space)"
          tooltipPosition="left"
        >
          <i class="pi pi-plus-circle"></i>
        </button>
        <button
          class="command-button"
          (click)="openDataPreview.emit()"
          pTooltip="Data Preview (Ctrl+P)"
          tooltipPosition="left"
        >
          <i class="pi pi-chart-line"></i>
        </button>
      </div>

      <div class="dock-group zoom-group">
        <button
          class="command-button"
          (click)="zoomOut.emit()"
          pTooltip="Zoom Out (Ctrl+-)"
          tooltipPosition="left"
        >
          <i class="pi pi-minus"></i>
        </button>
        <span class="zoom-display">{{ state.zoomLevel || 100 }}%</span>
        <button
          class="command-button"
          (click)="zoomIn.emit()"
          pTooltip="Zoom In (Ctrl+=)"
          tooltipPosition="left"
        >
          <i class="pi pi-plus"></i>
        </button>
      </div>

      <div class="dock-group">
        <app-canvas-quick-settings
          [isFocusMode]="fullscreenManager.isFocusMode"
          (openCanvasSettings)="showCanvasSettingsModal = true"
          (toggleFocusMode)="toggleFocusMode()"
          (hideAllPanels)="hideAllPanels.emit()"
          (debugCanvas)="debugCanvas.emit()"
        ></app-canvas-quick-settings>
        <button
          class="command-button"
          (click)="autoAlign.emit()"
          pTooltip="Auto Align & Fit"
          tooltipPosition="left"
        >
          <i class="pi pi-arrows-alt"></i>
        </button>
      </div>
    </div>

    <app-canvas-settings-modal
      *ngIf="showCanvasSettingsModal"
      [settings]="currentCanvasSettings"
      (settingsChanged)="onCanvasSettingsChanged($event)"
      (modalClosed)="showCanvasSettingsModal = false"
    ></app-canvas-settings-modal>
  `,
  styles: [
    `
      :host {
        position: absolute;
        top: var(--space-6);
        right: var(--space-6);
        z-index: 30;
        pointer-events: none;
        display: block;
      }

      .command-dock {
        pointer-events: auto;
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
        padding: var(--space-3);
        background: rgba(15, 23, 42, 0.78);
        border: 1px solid var(--theme-border-primary);
        border-radius: var(--radius-xl);
        box-shadow: var(--shadow-lg);
        backdrop-filter: blur(12px);
        max-width: 220px;
        max-height: calc(100vh - var(--space-8));
        overflow-y: auto;
      }

      .dock-group {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-1-5);
      }

      .command-button {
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
      }

      .command-button i {
        font-size: 15px;
        line-height: 1;
      }

      .command-button:hover {
        background: rgba(255, 255, 255, 0.12);
        border-color: var(--theme-border-primary);
        color: var(--theme-text-primary);
        transform: translateY(-1px);
      }

      .command-button:active {
        transform: translateY(0);
      }

      .command-button:disabled {
        opacity: 0.45;
        cursor: not-allowed;
        transform: none;
      }

      .command-button.active {
        background: var(--primary-500);
        border-color: var(--primary-500);
        color: var(--theme-text-on-primary, #fff);
      }

      .stats-group {
        display: flex;
        gap: var(--space-1-5);
      }

      .stat-chip {
        min-width: 36px;
        height: 36px;
        padding: 0 var(--space-2);
        border-radius: var(--radius-md);
        border: 1px solid var(--theme-border-secondary);
        background: rgba(255, 255, 255, 0.04);
        color: var(--theme-text-secondary);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--space-1);
        font-size: 12px;
        font-weight: 500;
      }

      .stat-chip i {
        font-size: 14px;
      }

      .stat-chip.validation {
        width: 36px;
        padding: 0;
        justify-content: center;
      }

      .zoom-group {
        align-items: center;
      }

      .zoom-display {
        font-size: 12px;
        font-weight: 600;
        color: var(--theme-text-primary);
        min-width: 44px;
        text-align: center;
      }

      @media (max-width: 1024px) {
        :host {
          top: var(--space-4);
          right: var(--space-4);
        }

        .command-dock {
          max-width: 200px;
        }
      }

      @media (max-width: 768px) {
        :host {
          position: fixed;
          top: auto;
          bottom: var(--space-4);
          right: var(--space-4);
        }

        .command-dock {
          flex-direction: row;
          flex-wrap: wrap;
          max-width: min(320px, 100vw - var(--space-6));
          max-height: none;
        }

        .dock-group {
          flex: 1 1 100%;
        }

        .stats-group {
          justify-content: flex-start;
        }
      }
    `
  ]
})
export class CanvasCommandDockComponent {
  @Input() state!: CanvasToolbarState;

  @Output() validateStrategy = new EventEmitter<void>();
  @Output() saveDraft = new EventEmitter<void>();
  @Output() publishStrategy = new EventEmitter<void>();
  @Output() createCampaign = new EventEmitter<void>();
  @Output() openDataPreview = new EventEmitter<void>();
  @Output() openCanvasSettings = new EventEmitter<void>();
  @Output() openComponentPalette = new EventEmitter<void>();
  @Output() toggleFullscreen = new EventEmitter<void>();
  @Output() autoValidateChange = new EventEmitter<boolean>();
  @Output() autoSaveChange = new EventEmitter<boolean>();
  @Output() zoomIn = new EventEmitter<void>();
  @Output() zoomOut = new EventEmitter<void>();
  @Output() autoAlign = new EventEmitter<void>();
  @Output() hideAllPanels = new EventEmitter<void>();
  @Output() debugCanvas = new EventEmitter<void>();

  readonly fullscreenManager = inject(FullscreenManagerService);
  private readonly layoutService = inject(FlowCanvasLayoutService);

  showCanvasSettingsModal = false;
  currentCanvasSettings: CanvasSettings | null = null;

  get autoValidate(): boolean {
    return this.state?.autoValidate ?? false;
  }

  get autoSave(): boolean {
    return this.state?.autoSave ?? false;
  }

  toggleFocusMode(): void {
    this.fullscreenManager.toggleFocusMode();
  }

  onCanvasSettingsChanged(settings: CanvasSettings): void {
    this.currentCanvasSettings = settings;
    this.applyGridSettings(settings);
    this.openCanvasSettings.emit();
  }

  toggleAutoValidate(): void {
    const newValue = !this.state?.autoValidate;
    this.autoValidateChange.emit(newValue);
  }

  toggleAutoSave(): void {
    const newValue = !this.state?.autoSave;
    this.autoSaveChange.emit(newValue);
  }

  private applyGridSettings(settings: CanvasSettings): void {
    if (!settings.grid) {
      return;
    }

    this.layoutService.setGridVisibility(settings.grid.visible);
    this.layoutService.setGridSize(settings.grid.size ?? 20);
    this.layoutService.setGridOpacity(settings.grid.opacity ?? 0.12);
    this.layoutService.toggleSnapToGrid(settings.grid.snapToGrid);
  }
}
