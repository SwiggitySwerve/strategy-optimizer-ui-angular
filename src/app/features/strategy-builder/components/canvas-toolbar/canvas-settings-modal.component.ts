import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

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
  selector: 'app-canvas-settings-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="modal-overlay" (click)="onOverlayClick($event)">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>Canvas Settings</h3>
          <button type="button" class="btn-close" (click)="onClose()" title="Close">
            <i class="pi pi-times"></i>
          </button>
        </div>

        <form [formGroup]="settingsForm" (ngSubmit)="onSave()" class="modal-body">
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
              <div class="form-group">
                <label for="snapSize">Snap Size</label>
                <select id="snapSize" class="form-control" formControlName="snapSize">
                  <option value="5">5px</option>
                  <option value="10">10px</option>
                  <option value="20">20px</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Appearance Settings -->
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
            </div>
          </div>

          <!-- Performance Settings -->
          <div class="form-section">
            <h4>Performance</h4>

            <div class="form-row">
              <div class="form-group">
                <label for="renderQuality">Render Quality</label>
                <select id="renderQuality" class="form-control" formControlName="renderQuality">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div class="form-group">
                <label for="maxNodes">Max Nodes</label>
                <input id="maxNodes" type="number" class="form-control" formControlName="maxNodes" min="100" max="10000">
              </div>
            </div>

            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" formControlName="enableVirtualization">
                <span class="checkmark"></span>
                Enable Virtualization
              </label>
            </div>
          </div>
        </form>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" (click)="resetToDefaults()">
            <i class="pi pi-refresh"></i>
            Reset to Defaults
          </button>
          <div class="footer-actions">
            <button type="button" class="btn btn-secondary" (click)="onClose()">Cancel</button>
            <button type="submit" class="btn btn-primary" (click)="onSave()">
              <i class="pi pi-check"></i>
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      backdrop-filter: blur(4px);
    }

    .modal-content {
      background: var(--theme-bg-elevated);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-xl);
      width: 90vw;
      max-width: 600px;
      max-height: 90vh;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    .modal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-4);
      border-bottom: 1px solid var(--theme-border-secondary);
      background: var(--theme-bg-primary);
    }

    .modal-header h3 {
      margin: 0;
      font-size: var(--font-size-lg);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .btn-close {
      background: none;
      border: none;
      color: var(--theme-text-secondary);
      font-size: var(--font-size-lg);
      cursor: pointer;
      padding: var(--space-2);
      border-radius: var(--radius-sm);
      transition: all 0.2s ease;
    }

    .btn-close:hover {
      background: var(--theme-bg-secondary);
      color: var(--theme-text-primary);
    }

    .modal-body {
      padding: var(--space-4);
      overflow-y: auto;
      flex: 1;
    }

    .form-section {
      margin-bottom: var(--space-6);
    }

    .form-section h4 {
      margin: 0 0 var(--space-3) 0;
      font-size: var(--font-size-md);
      font-weight: 600;
      color: var(--theme-text-primary);
      border-bottom: 1px solid var(--theme-border-secondary);
      padding-bottom: var(--space-2);
    }

    .form-group {
      margin-bottom: var(--space-3);
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-3);
    }

    .form-group label {
      display: block;
      margin-bottom: var(--space-2);
      font-weight: 500;
      color: var(--theme-text-primary);
    }

    .form-control {
      width: 100%;
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-md);
      background: var(--theme-bg-primary);
      color: var(--theme-text-primary);
      font-size: var(--font-size-sm);
      transition: all 0.2s ease;
    }

    .form-control:focus {
      outline: none;
      border-color: var(--primary-500);
      box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
    }

    .form-helper {
      margin-top: var(--space-1);
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      cursor: pointer;
      font-weight: 500;
      color: var(--theme-text-primary);
    }

    .checkbox-label input[type="checkbox"] {
      margin-right: var(--space-2);
      width: 16px;
      height: 16px;
    }

    .modal-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-4);
      border-top: 1px solid var(--theme-border-secondary);
      background: var(--theme-bg-primary);
    }

    .footer-actions {
      display: flex;
      gap: var(--space-2);
    }

    .btn {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-4);
      border: 1px solid transparent;
      border-radius: var(--radius-md);
      font-size: var(--font-size-sm);
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      text-decoration: none;
    }

    .btn-primary {
      background: var(--primary-500);
      color: white;
      border-color: var(--primary-500);
    }

    .btn-primary:hover {
      background: var(--primary-600);
      border-color: var(--primary-600);
    }

    .btn-secondary {
      background: var(--theme-bg-secondary);
      color: var(--theme-text-primary);
      border-color: var(--theme-border-secondary);
    }

    .btn-secondary:hover {
      background: var(--theme-bg-tertiary);
      border-color: var(--theme-border-primary);
    }

    /* Responsive */
    @media (max-width: 768px) {
      .modal-content {
        width: 95vw;
        margin: var(--space-2);
      }

      .form-row {
        grid-template-columns: 1fr;
      }

      .modal-footer {
        flex-direction: column;
        gap: var(--space-3);
        align-items: stretch;
      }

      .footer-actions {
        justify-content: center;
      }
    }
  `]
})
export class CanvasSettingsModalComponent {
  @Input() settings: CanvasSettings | null = null;
  @Output() settingsChanged = new EventEmitter<CanvasSettings>();
  @Output() modalClosed = new EventEmitter<void>();

  private fb = inject(FormBuilder);

  settingsForm: FormGroup;

  constructor() {
    this.settingsForm = this.fb.group({
      gridVisible: [true],
      gridSize: [20],
      snapToGrid: [true],
      snapSize: [20],
      gridOpacity: [0.3],
      nodeTheme: ['light'],
      connectionStyle: ['bezier'],
      animationEnabled: [false],
      renderQuality: ['medium'],
      maxNodes: [1000],
      enableVirtualization: [true]
    });
  }

  ngOnInit() {
    if (this.settings) {
      this.settingsForm.patchValue({
        gridVisible: this.settings.grid.visible,
        gridSize: this.settings.grid.size,
        snapToGrid: this.settings.grid.snapToGrid,
        snapSize: this.settings.grid.snapSize,
        gridOpacity: this.settings.grid.opacity,
        nodeTheme: this.settings.theme.nodeTheme,
        connectionStyle: this.settings.theme.connectionStyle,
        animationEnabled: this.settings.theme.animationEnabled,
        renderQuality: this.settings.performance.renderQuality,
        maxNodes: this.settings.performance.maxNodes,
        enableVirtualization: this.settings.performance.enableVirtualization
      });
    } else {
      // Apply default grid settings immediately
      this.applyDefaultGridSettings();
    }
  }

  private applyDefaultGridSettings(): void {
    const canvasArea = document.querySelector('.builder-canvas-area') as HTMLElement;
    if (canvasArea) {
      canvasArea.style.backgroundImage = `
        linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)
      `;
      canvasArea.style.backgroundSize = '20px 20px';
      canvasArea.style.backgroundPosition = '0 0';
    }
  }

  onSave() {
    if (this.settingsForm.valid) {
      const formValue = this.settingsForm.value;
      const updatedSettings: CanvasSettings = {
        grid: {
          visible: formValue.gridVisible,
          size: formValue.gridSize,
          snapToGrid: formValue.snapToGrid,
          snapSize: formValue.snapSize,
          opacity: formValue.gridOpacity,
          color: '#666666'
        },
        theme: {
          canvasBackground: '#1a1a1a',
          nodeTheme: formValue.nodeTheme,
          connectionStyle: formValue.connectionStyle,
          animationEnabled: formValue.animationEnabled
        },
        minimap: {
          visible: true,
          size: 'medium',
          position: 'bottom-right',
          opacity: 0.8
        },
        performance: {
          maxNodes: formValue.maxNodes,
          connectionLimit: 1000,
          enableVirtualization: formValue.enableVirtualization,
          renderQuality: formValue.renderQuality
        },
        view: {
          defaultZoom: 1,
          zoomSpeed: 0.1,
          panSpeed: 1,
          showCoordinates: false,
          showNodeIds: false
        }
      };

      this.settingsChanged.emit(updatedSettings);
      this.onClose();
    }
  }

  resetToDefaults() {
    this.settingsForm.patchValue({
      gridVisible: true,
      gridSize: 20,
      snapToGrid: true,
      snapSize: 20,
      gridOpacity: 0.3,
      nodeTheme: 'light',
      connectionStyle: 'bezier',
      animationEnabled: false,
      renderQuality: 'medium',
      maxNodes: 1000,
      enableVirtualization: true
    });
  }

  onClose() {
    this.modalClosed.emit();
  }

  onOverlayClick(event: Event) {
    if (event.target === event.currentTarget) {
      this.onClose();
    }
  }
}
