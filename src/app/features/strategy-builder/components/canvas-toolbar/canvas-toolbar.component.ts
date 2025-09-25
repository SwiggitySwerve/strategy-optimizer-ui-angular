import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../../shared/shared.module';
import { FlowCanvasLayoutService } from '../../../../flow-canvas/services/layout.service';
import { FullscreenManagerService } from '../fullscreen/fullscreen-manager.service';
import { AutoSaveService } from '../../services/auto-save.service';
import { CanvasSettingsModalComponent, CanvasSettings } from './canvas-settings-modal.component';

export interface CanvasToolbarState {
  nodeCount: number;
  connectionCount: number;
  validationStatus: string;
  validationStatusClass: string;
  hasUnsavedChanges: boolean;
  isPublished: boolean;
  isValid: boolean;
  lastSavedAt?: Date;
  autoValidate?: boolean;
  autoSave?: boolean;
  runningAction?: string;
  actionProgress?: number;
  lastActionResult?: any;
  zoomLevel?: number;
}

@Component({
  selector: 'app-canvas-toolbar',
  standalone: true,
  imports: [CommonModule, SharedModule, CanvasSettingsModalComponent],
  template: `
    <div class="canvas-toolbar" data-cy="canvas-toolbar">
      <!-- Left Section: Quick Stats & Navigation -->
      <div class="toolbar-section toolbar-left">


        <!-- Strategy Stats -->
        <div class="stats-group">
          <button class="toolbar-btn stat-btn" [pTooltip]="state.nodeCount + ' nodes'" tooltipPosition="bottom">
            <i class="pi pi-sitemap"></i>
            <span class="stat-count">{{ state.nodeCount }}</span>
          </button>
          <button class="toolbar-btn stat-btn" [pTooltip]="state.connectionCount + ' connections'" tooltipPosition="bottom">
            <i class="pi pi-link"></i>
            <span class="stat-count">{{ state.connectionCount }}</span>
          </button>
          <button class="toolbar-btn stat-btn validation-btn" [class]="state.validationStatusClass" [pTooltip]="'Validation: ' + state.validationStatus" tooltipPosition="bottom">
            <i class="pi pi-check-circle"></i>
          </button>
        </div>
      </div>

      <!-- Center Section: Primary Actions -->
      <div class="toolbar-section toolbar-center">
        <!-- Strategy Actions Group -->
        <div class="action-group">
          <button class="toolbar-btn action-btn" (click)="saveDraft.emit()" [disabled]="state.nodeCount === 0" pTooltip="Save Draft (Ctrl+S)" tooltipPosition="bottom">
            <i class="pi pi-save"></i>
          </button>
          <button class="toolbar-btn action-btn" (click)="validateStrategy.emit()" [disabled]="state.nodeCount === 0" pTooltip="Validate Strategy (F5)" tooltipPosition="bottom">
            <i class="pi pi-check-circle"></i>
          </button>
        </div>

        <!-- Publishing Actions Group -->
        <div class="action-group">
          <button class="toolbar-btn action-btn" (click)="publishStrategy.emit()" [disabled]="!state.isValid || state.nodeCount === 0" pTooltip="Publish Strategy (F6)" tooltipPosition="bottom">
            <i class="pi pi-upload"></i>
          </button>
          <button class="toolbar-btn action-btn" (click)="createCampaign.emit()" [disabled]="!state.isValid || state.nodeCount === 0" pTooltip="Create Campaign (F7)" tooltipPosition="bottom">
            <i class="pi pi-chart-bar"></i>
          </button>
        </div>

        <!-- Zoom Controls Group -->
        <div class="action-group zoom-controls">
          <button class="toolbar-btn zoom-btn" (click)="zoomOut.emit()" pTooltip="Zoom Out (Ctrl+-)" tooltipPosition="bottom">
            <i class="pi pi-minus"></i>
          </button>
          <span class="zoom-text">{{ state.zoomLevel || 100 }}%</span>
          <button class="toolbar-btn zoom-btn" (click)="zoomIn.emit()" pTooltip="Zoom In (Ctrl+=)" tooltipPosition="bottom">
            <i class="pi pi-plus"></i>
          </button>
        </div>
      </div>

      <!-- Right Section: Tools & Settings -->
      <div class="toolbar-section toolbar-right">
        <!-- Canvas Tools Group -->
        <div class="action-group">
          <button class="toolbar-btn tool-btn" (click)="openComponentPalette.emit()" pTooltip="Add Components (Space)" tooltipPosition="bottom">
            <i class="pi pi-plus-circle"></i>
          </button>
          <button class="toolbar-btn tool-btn" (click)="openDataPreview.emit()" pTooltip="Data Preview (Ctrl+P)" tooltipPosition="bottom">
            <i class="pi pi-chart-line"></i>
          </button>
        </div>

        <!-- View Controls Group -->
        <div class="action-group">
          <button class="toolbar-btn tool-btn" (click)="showCanvasSettingsModal = true" pTooltip="Canvas Settings" tooltipPosition="bottom">
            <i class="pi pi-cog"></i>
          </button>
          <button class="toolbar-btn tool-btn" (click)="toggleFocusMode()" [class.active]="fullscreenManager.isFocusMode" pTooltip="Focus Mode (F11)" tooltipPosition="bottom">
            <i class="pi pi-compress"></i>
          </button>
          <button class="toolbar-btn tool-btn" (click)="autoAlign.emit()" pTooltip="Auto Align & Fit" tooltipPosition="bottom">
            <i class="pi pi-arrows-alt"></i>
          </button>
          <button class="toolbar-btn tool-btn" (click)="hideAllPanels.emit()" pTooltip="Hide All Panels" tooltipPosition="bottom">
            <i class="pi pi-times"></i>
          </button>
          <button class="toolbar-btn tool-btn" (click)="debugCanvas.emit()" pTooltip="Debug Canvas" tooltipPosition="bottom">
            <i class="pi pi-bug"></i>
          </button>
        </div>

        <!-- Auto-save indicator -->
        <div class="autosave-indicator" *ngIf="(autoSaveService.state$ | async)" data-cy="autosave-indicator">
          <i [class]="getAutoSaveIcon()"></i>
          <span [pTooltip]="getAutoSaveTooltip()">{{ getAutoSaveText() }}</span>
        </div>
      </div>
    </div>

    <!-- Canvas Settings Modal -->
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
        display: contents;
      }
    `
  ]
})
export class CanvasToolbarComponent {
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

  public fullscreenManager = inject(FullscreenManagerService);
  public autoSaveService = inject(AutoSaveService);
  private readonly layoutService = inject(FlowCanvasLayoutService);

  // Modal state
  showCanvasSettingsModal = false;
  currentCanvasSettings: CanvasSettings | null = null;

  // Computed properties for easier template access
  get autoValidate(): boolean {
    return this.state.autoValidate || false;
  }

  get autoSave(): boolean {
    return this.state.autoSave || false;
  }

  toggleFocusMode(): void {
    this.fullscreenManager.toggleFocusMode();
  }

  onCanvasSettingsChanged(settings: CanvasSettings): void {
    this.currentCanvasSettings = settings;
    this.applyGridSettings(settings);
    this.openCanvasSettings.emit();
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

  getLastSavedText(): string {
    if (!this.state.lastSavedAt) return '';
    
    const now = new Date();
    const diff = now.getTime() - this.state.lastSavedAt.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Saved just now';
    if (minutes === 1) return 'Saved 1 min ago';
    if (minutes < 60) return `Saved ${minutes} mins ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours === 1) return 'Saved 1 hour ago';
    return `Saved ${hours} hours ago`;
  }

  getAutoSaveIcon(): string {
    const indicator = this.autoSaveService.getStatusIndicator();
    return indicator.icon;
  }

  getAutoSaveText(): string {
    return this.autoSaveService.getLastSavedText();
  }

  getAutoSaveTooltip(): string {
    const indicator = this.autoSaveService.getStatusIndicator();
    return indicator.tooltip;
  }

  toggleAutoValidate(): void {
    const newValue = !this.state.autoValidate;
    this.autoValidateChange.emit(newValue);
  }

  toggleAutoSave(): void {
    const newValue = !this.state.autoSave;
    this.autoSaveChange.emit(newValue);
  }
}
