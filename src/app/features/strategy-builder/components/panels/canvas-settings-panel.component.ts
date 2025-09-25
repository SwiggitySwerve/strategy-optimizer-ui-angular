import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DraggablePanelDirective } from '../flow-canvas/directives/draggable-panel.directive';

export interface CanvasSettings {
  // Grid settings
  grid: {
    visible: boolean;
    size: number;
    snapToGrid: boolean;
    snapSize: number;
    opacity: number;
    color: string;
  };

  // Theme settings
  theme: {
    canvasBackground: string;
    nodeTheme: 'light' | 'dark' | 'auto';
    connectionStyle: 'straight' | 'bezier' | 'step';
    animationEnabled: boolean;
  };

  // Minimap settings
  minimap: {
    visible: boolean;
    size: 'small' | 'medium' | 'large';
    position: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
    opacity: number;
  };

  // Performance settings
  performance: {
    maxNodes: number;
    connectionLimit: number;
    enableVirtualization: boolean;
    renderQuality: 'low' | 'medium' | 'high';
  };

  // View settings
  view: {
    defaultZoom: number;
    zoomSpeed: number;
    panSpeed: number;
    showCoordinates: boolean;
    showNodeIds: boolean;
  };
}

@Component({
  selector: 'app-canvas-settings-panel',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DraggablePanelDirective],
  template: `
    <div class="canvas-settings-panel" appDraggablePanel dragRootSelector=".builder-canvas-area" dragHandleSelector=".panel-header" storageKey="canvasSettingsPos">
      <div class="panel-header">
        <h3>Canvas Settings</h3>
        <div class="header-actions">
          <button type="button" class="btn-icon" (click)="resetToDefaults()" title="Reset to defaults">
            <i class="pi pi-refresh"></i>
          </button>
        </div>
      </div>

      <form [formGroup]="settingsForm" (ngSubmit)="onSave()" class="panel-content">
        <!-- Grid Settings -->
        <div class="form-section">
          <h4>Grid & Snapping</h4>

          <div class="form-group">
            <label class="checkbox-label">
              <input type="checkbox" formControlName="gridVisible">
              <span class="checkmark"></span>
              Show Grid
            </label>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="gridSize">Grid Size</label>
              <select id="gridSize" class="form-control" formControlName="gridSize">
                <option value="10">10px</option>
                <option value="20">20px</option>
                <option value="25">25px</option>
                <option value="50">50px</option>
              </select>
            </div>
            <div class="form-group">
              <label for="gridOpacity">Opacity</label>
              <input id="gridOpacity" type="range" class="form-control" formControlName="gridOpacity" min="0.1" max="1" step="0.1">
              <div class="form-helper">{{ settingsForm.get('gridOpacity')?.value * 100 }}%</div>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" formControlName="snapToGrid">
                <span class="checkmark"></span>
                Snap to Grid
              </label>
            </div>
            <div class="form-group" *ngIf="settingsForm.get('snapToGrid')?.value">
              <label for="snapSize">Snap Size</label>
              <select id="snapSize" class="form-control" formControlName="snapSize">
                <option value="5">5px</option>
                <option value="10">10px</option>
                <option value="20">20px</option>
                <option value="25">25px</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Theme Settings -->
        <div class="form-section">
          <h4>Appearance & Theme</h4>

          <div class="form-row">
            <div class="form-group">
              <label for="nodeTheme">Node Theme</label>
              <select id="nodeTheme" class="form-control" formControlName="nodeTheme">
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="auto">Auto</option>
              </select>
            </div>
            <div class="form-group">
              <label for="connectionStyle">Connection Style</label>
              <select id="connectionStyle" class="form-control" formControlName="connectionStyle">
                <option value="straight">Straight</option>
                <option value="bezier">Curved</option>
                <option value="step">Step</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="checkbox-label">
              <input type="checkbox" formControlName="animationEnabled">
              <span class="checkmark"></span>
              Enable Animations
            </label>
            <div class="form-helper">Smooth transitions and effects</div>
          </div>

          <div class="form-group">
            <label for="canvasBackground">Canvas Background</label>
            <input id="canvasBackground" type="color" class="form-control color-input" formControlName="canvasBackground">
          </div>
        </div>

        <!-- Minimap Settings -->
        <div class="form-section">
          <h4>Minimap</h4>

          <div class="form-group">
            <label class="checkbox-label">
              <input type="checkbox" formControlName="minimapVisible">
              <span class="checkmark"></span>
              Show Minimap
            </label>
          </div>

          <div class="form-row" *ngIf="settingsForm.get('minimapVisible')?.value">
            <div class="form-group">
              <label for="minimapSize">Size</label>
              <select id="minimapSize" class="form-control" formControlName="minimapSize">
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </div>
            <div class="form-group">
              <label for="minimapPosition">Position</label>
              <select id="minimapPosition" class="form-control" formControlName="minimapPosition">
                <option value="bottom-right">Bottom Right</option>
                <option value="bottom-left">Bottom Left</option>
                <option value="top-right">Top Right</option>
                <option value="top-left">Top Left</option>
              </select>
            </div>
          </div>

          <div class="form-group" *ngIf="settingsForm.get('minimapVisible')?.value">
            <label for="minimapOpacity">Opacity</label>
            <input id="minimapOpacity" type="range" class="form-control" formControlName="minimapOpacity" min="0.3" max="1" step="0.1">
            <div class="form-helper">{{ settingsForm.get('minimapOpacity')?.value * 100 }}%</div>
          </div>
        </div>

        <!-- Performance Settings -->
        <div class="form-section">
          <h4>Performance</h4>

          <div class="form-row">
            <div class="form-group">
              <label for="renderQuality">Render Quality</label>
              <select id="renderQuality" class="form-control" formControlName="renderQuality">
                <option value="low">Low (Fast)</option>
                <option value="medium">Medium</option>
                <option value="high">High (Slow)</option>
              </select>
            </div>
            <div class="form-group">
              <label for="maxNodes">Max Nodes</label>
              <input id="maxNodes" type="number" class="form-control" formControlName="maxNodes" min="50" max="1000" step="50">
              <div class="form-helper">Maximum nodes before optimization</div>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="connectionLimit">Connection Limit</label>
              <input id="connectionLimit" type="number" class="form-control" formControlName="connectionLimit" min="100" max="2000" step="100">
              <div class="form-helper">Maximum connections before optimization</div>
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" formControlName="enableVirtualization">
                <span class="checkmark"></span>
                Virtual Scrolling
              </label>
              <div class="form-helper">Only render visible nodes</div>
            </div>
          </div>
        </div>

        <!-- View Settings -->
        <div class="form-section">
          <h4>View & Navigation</h4>

          <div class="form-row">
            <div class="form-group">
              <label for="defaultZoom">Default Zoom (%)</label>
              <input id="defaultZoom" type="number" class="form-control" formControlName="defaultZoom" min="25" max="300" step="25">
            </div>
            <div class="form-group">
              <label for="zoomSpeed">Zoom Speed</label>
              <input id="zoomSpeed" type="range" class="form-control" formControlName="zoomSpeed" min="0.5" max="2" step="0.1">
              <div class="form-helper">{{ settingsForm.get('zoomSpeed')?.value }}x</div>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="panSpeed">Pan Speed</label>
              <input id="panSpeed" type="range" class="form-control" formControlName="panSpeed" min="0.5" max="2" step="0.1">
              <div class="form-helper">{{ settingsForm.get('panSpeed')?.value }}x</div>
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" formControlName="showCoordinates">
                <span class="checkmark"></span>
                Show Coordinates
              </label>
            </div>
          </div>

          <div class="form-group">
            <label class="checkbox-label">
              <input type="checkbox" formControlName="showNodeIds">
              <span class="checkmark"></span>
              Show Node IDs
            </label>
            <div class="form-helper">Display internal node identifiers</div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="form-actions">
          <button type="submit" class="btn btn-primary" [disabled]="!settingsForm.valid">
            <i class="pi pi-save"></i>
            Apply Settings
          </button>
          <button type="button" class="btn btn-secondary" (click)="onCancel()">
            <i class="pi pi-times"></i>
            Cancel
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .canvas-settings-panel {
      width: 450px;
      height: 100%;
      background: var(--theme-bg-elevated);
      border-left: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      display: flex;
      flex-direction: column;
      box-shadow: var(--shadow-lg);
    }

    .panel-header {
      padding: var(--space-4);
      border-bottom: 1px solid var(--theme-border-primary);
      background: var(--theme-bg-secondary);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .panel-header h3 {
      margin: 0;
      font-size: var(--font-size-lg);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .header-actions {
      display: flex;
      gap: var(--space-2);
    }

    .btn-icon {
      width: 32px;
      height: 32px;
      border: none;
      background: transparent;
      border-radius: var(--radius-sm);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--theme-text-secondary);
      transition: all 0.2s ease;
    }

    .btn-icon:hover {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-primary);
    }

    .panel-content {
      flex: 1;
      padding: var(--space-4);
      overflow-y: auto;
    }

    .form-section {
      margin-bottom: var(--space-6);
      padding: var(--space-4);
      background: var(--theme-bg-primary);
      border-radius: var(--radius-md);
      border: 1px solid var(--theme-border-secondary);
    }

    .form-section h4 {
      margin: 0 0 var(--space-4) 0;
      font-size: var(--font-size-base);
      font-weight: 600;
      color: var(--theme-text-primary);
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }

    .form-section h4::before {
      content: '';
      width: 4px;
      height: 16px;
      background: var(--theme-primary);
      border-radius: var(--radius-sm);
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-3);
    }

    .form-group {
      margin-bottom: var(--space-4);
    }

    .form-group label {
      display: block;
      margin-bottom: var(--space-1-5);
      font-size: var(--font-size-sm);
      font-weight: 500;
      color: var(--theme-text-primary);
    }

    .form-control {
      width: 100%;
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-sm);
      background: var(--input-bg);
      color: var(--input-text);
      font-size: var(--font-size-sm);
      transition: border-color 0.2s ease;
    }

    .form-control:focus {
      outline: none;
      border-color: var(--input-focus-border);
      box-shadow: var(--input-focus-shadow);
    }

    .form-control[type="range"] {
      -webkit-appearance: none;
      height: 6px;
      background: var(--theme-bg-tertiary);
      outline: none;
      border-radius: var(--radius-sm);
    }

    .form-control[type="range"]::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: var(--theme-primary);
      cursor: pointer;
    }

    .form-control[type="range"]::-moz-range-thumb {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: var(--theme-primary);
      cursor: pointer;
      border: none;
    }

    .color-input {
      height: 40px;
      cursor: pointer;
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      cursor: pointer;
      font-weight: 500;
    }

    .checkbox-label input[type="checkbox"] {
      display: none;
    }

    .checkmark {
      width: 18px;
      height: 18px;
      border: 2px solid var(--theme-border-primary);
      border-radius: var(--radius-sm);
      position: relative;
      transition: all 0.2s ease;
    }

    .checkbox-label input[type="checkbox"]:checked + .checkmark {
      background: var(--theme-primary);
      border-color: var(--theme-primary);
    }

    .checkbox-label input[type="checkbox"]:checked + .checkmark::after {
      content: '✓';
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      color: white;
      font-size: 12px;
      font-weight: bold;
    }

    .form-helper {
      margin-top: var(--space-1);
      font-size: var(--font-size-xs);
      color: var(--theme-text-tertiary);
    }

    .form-actions {
      display: flex;
      gap: var(--space-2);
      margin-top: var(--space-6);
      padding-top: var(--space-4);
      border-top: 1px solid var(--theme-border-primary);
    }

    .btn {
      padding: var(--space-2) var(--space-4);
      border-radius: var(--radius-sm);
      font-size: var(--font-size-sm);
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: var(--space-2);
      transition: all 0.2s ease;
      border: none;
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-primary {
      background: var(--theme-primary);
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: var(--theme-primary-hover);
    }

    .btn-secondary {
      background: var(--theme-bg-secondary);
      color: var(--theme-text-secondary);
      border: 1px solid var(--theme-border-secondary);
    }

    .btn-secondary:hover {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-primary);
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .canvas-settings-panel {
        width: 100%;
        max-width: 450px;
        height: auto;
        max-height: 80vh;
      }

      .form-row {
        grid-template-columns: 1fr;
        gap: var(--space-4);
      }
    }
  `]
})
export class CanvasSettingsPanelComponent implements OnChanges {
  @Input() currentSettings?: Partial<CanvasSettings>;
  @Output() settingsChanged = new EventEmitter<CanvasSettings>();
  @Output() panelClosed = new EventEmitter<void>();

  settingsForm!: FormGroup;

  private defaultSettings: CanvasSettings = {
    grid: {
      visible: true,
      size: 20,
      snapToGrid: true,
      snapSize: 10,
      opacity: 0.3,
      color: '#e5e7eb'
    },
    theme: {
      canvasBackground: '#ffffff',
      nodeTheme: 'light',
      connectionStyle: 'bezier',
      animationEnabled: true
    },
    minimap: {
      visible: true,
      size: 'medium',
      position: 'bottom-right',
      opacity: 0.8
    },
    performance: {
      maxNodes: 200,
      connectionLimit: 500,
      enableVirtualization: false,
      renderQuality: 'medium'
    },
    view: {
      defaultZoom: 100,
      zoomSpeed: 1,
      panSpeed: 1,
      showCoordinates: false,
      showNodeIds: false
    }
  };

  private fb = inject(FormBuilder);

  constructor() {
    this.initializeForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['currentSettings'] && this.currentSettings) {
      this.updateFormWithSettings(this.currentSettings);
    }
  }

  private initializeForm(): void {
    this.settingsForm = this.fb.group({
      // Grid settings
      gridVisible: [this.defaultSettings.grid.visible],
      gridSize: [this.defaultSettings.grid.size, Validators.required],
      snapToGrid: [this.defaultSettings.grid.snapToGrid],
      snapSize: [this.defaultSettings.grid.snapSize],
      gridOpacity: [this.defaultSettings.grid.opacity, [Validators.min(0.1), Validators.max(1)]],

      // Theme settings
      nodeTheme: [this.defaultSettings.theme.nodeTheme, Validators.required],
      connectionStyle: [this.defaultSettings.theme.connectionStyle, Validators.required],
      animationEnabled: [this.defaultSettings.theme.animationEnabled],
      canvasBackground: [this.defaultSettings.theme.canvasBackground, Validators.required],

      // Minimap settings
      minimapVisible: [this.defaultSettings.minimap.visible],
      minimapSize: [this.defaultSettings.minimap.size],
      minimapPosition: [this.defaultSettings.minimap.position],
      minimapOpacity: [this.defaultSettings.minimap.opacity, [Validators.min(0.3), Validators.max(1)]],

      // Performance settings
      renderQuality: [this.defaultSettings.performance.renderQuality, Validators.required],
      maxNodes: [this.defaultSettings.performance.maxNodes, [Validators.min(50), Validators.max(1000)]],
      connectionLimit: [this.defaultSettings.performance.connectionLimit, [Validators.min(100), Validators.max(2000)]],
      enableVirtualization: [this.defaultSettings.performance.enableVirtualization],

      // View settings
      defaultZoom: [this.defaultSettings.view.defaultZoom, [Validators.min(25), Validators.max(300)]],
      zoomSpeed: [this.defaultSettings.view.zoomSpeed, [Validators.min(0.5), Validators.max(2)]],
      panSpeed: [this.defaultSettings.view.panSpeed, [Validators.min(0.5), Validators.max(2)]],
      showCoordinates: [this.defaultSettings.view.showCoordinates],
      showNodeIds: [this.defaultSettings.view.showNodeIds]
    });
  }

  private updateFormWithSettings(settings: Partial<CanvasSettings>): void {
    const mergedSettings = { ...this.defaultSettings, ...settings };

    this.settingsForm.patchValue({
      // Grid
      gridVisible: mergedSettings.grid.visible,
      gridSize: mergedSettings.grid.size,
      snapToGrid: mergedSettings.grid.snapToGrid,
      snapSize: mergedSettings.grid.snapSize,
      gridOpacity: mergedSettings.grid.opacity,

      // Theme
      nodeTheme: mergedSettings.theme.nodeTheme,
      connectionStyle: mergedSettings.theme.connectionStyle,
      animationEnabled: mergedSettings.theme.animationEnabled,
      canvasBackground: mergedSettings.theme.canvasBackground,

      // Minimap
      minimapVisible: mergedSettings.minimap.visible,
      minimapSize: mergedSettings.minimap.size,
      minimapPosition: mergedSettings.minimap.position,
      minimapOpacity: mergedSettings.minimap.opacity,

      // Performance
      renderQuality: mergedSettings.performance.renderQuality,
      maxNodes: mergedSettings.performance.maxNodes,
      connectionLimit: mergedSettings.performance.connectionLimit,
      enableVirtualization: mergedSettings.performance.enableVirtualization,

      // View
      defaultZoom: mergedSettings.view.defaultZoom,
      zoomSpeed: mergedSettings.view.zoomSpeed,
      panSpeed: mergedSettings.view.panSpeed,
      showCoordinates: mergedSettings.view.showCoordinates,
      showNodeIds: mergedSettings.view.showNodeIds
    });
  }

  onSave(): void {
    if (!this.settingsForm.valid) return;

    const formValue = this.settingsForm.value;
    const settings: CanvasSettings = {
      grid: {
        visible: formValue.gridVisible,
        size: formValue.gridSize,
        snapToGrid: formValue.snapToGrid,
        snapSize: formValue.snapSize,
        opacity: formValue.gridOpacity,
        color: '#e5e7eb' // Default grid color
      },
      theme: {
        canvasBackground: formValue.canvasBackground,
        nodeTheme: formValue.nodeTheme,
        connectionStyle: formValue.connectionStyle,
        animationEnabled: formValue.animationEnabled
      },
      minimap: {
        visible: formValue.minimapVisible,
        size: formValue.minimapSize,
        position: formValue.minimapPosition,
        opacity: formValue.minimapOpacity
      },
      performance: {
        maxNodes: formValue.maxNodes,
        connectionLimit: formValue.connectionLimit,
        enableVirtualization: formValue.enableVirtualization,
        renderQuality: formValue.renderQuality
      },
      view: {
        defaultZoom: formValue.defaultZoom,
        zoomSpeed: formValue.zoomSpeed,
        panSpeed: formValue.panSpeed,
        showCoordinates: formValue.showCoordinates,
        showNodeIds: formValue.showNodeIds
      }
    };

    this.settingsChanged.emit(settings);
  }

  onCancel(): void {
    this.panelClosed.emit();
  }

  resetToDefaults(): void {
    this.updateFormWithSettings(this.defaultSettings);
  }
}
