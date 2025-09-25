import { Component, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../shared/shared.module';
import { FlowCanvasWrapperComponent } from './flow-canvas/flow-canvas-wrapper.component';
import { OutlinePanelComponent } from './outline-panel/outline-panel.component';
import { VersionsPanelComponent } from './versions-panel/versions-panel.component';
import { StrategyFooterComponent } from './strategy-footer.component';
import { CanvasToolbarState } from './canvas-toolbar/canvas-toolbar.component';
import { FullscreenManagerService, PanelType } from './fullscreen/fullscreen-manager.service';
import { ResponsiveLayoutService } from '../services/responsive-layout.service';
import { inject } from '@angular/core';
import { ManualCanvasVersion } from '../../../store/app.state';

export interface StrategyBuilderLayoutState {
  // Panel visibility states - now managed by service
  activePanel: PanelType;

  // Data states
  selectedNode: any;
  currentStrategy: any;
  nodeTemplates: any[];
  footerStats: any;
  currentStrategySettings: any;
  currentCanvasSettings: any;
  hasUnsavedChanges: boolean;
  showKeyboardShortcuts: boolean;
}

@Component({
  selector: 'app-strategy-builder-layout',
  standalone: true,
  imports: [
    CommonModule,
    SharedModule,
    FlowCanvasWrapperComponent,
    OutlinePanelComponent,
    VersionsPanelComponent,
    StrategyFooterComponent
  ],
  template: `
    <div class="strategy-builder-container">
      <!-- Main Builder Area -->
      <div class="builder-main">
        <!-- Main Canvas Area -->
        <div class="builder-canvas-area"
             [class.versions-panel-visible]="isPanelVisible('versions')"
             [class.outline-panel-visible]="isPanelVisible('outline')"
             [class.both-panels-visible]="isPanelVisible('versions') && isPanelVisible('outline')">
          <app-flow-canvas-wrapper
            #flowCanvas
            [readOnly]="false"
            [toolbarState]="getToolbarState()"
            [nodeTemplates]="layoutState.nodeTemplates"
            (nodeSelected)="nodeSelected.emit($event)"
            (nodeDoubleClicked)="nodeDoubleClicked.emit($event)"
            (canvasChanged)="canvasChanged.emit($event)"
            (saveDraft)="saveDraft.emit()"
            (createCampaign)="createCampaign.emit()"
            (publishStrategy)="publishStrategy.emit()"
            (openSettings)="openCanvasSettings.emit()"
            (openDataPreview)="openDataPreview.emit()"
            (openValidation)="openValidation.emit()"
            (validateStrategy)="validateStrategy.emit()"
            (toggleFullscreen)="toggleFullscreen.emit()"
            (autoValidateChange)="onAutoValidateChange($event)"
            (autoSaveChange)="onAutoSaveChange($event)"
            (hideAllPanels)="hideAllPanels.emit()"
            (debugCanvas)="debugCanvas.emit()"
          ></app-flow-canvas-wrapper>
        </div>

        <!-- Outline Panel - Top Position -->
        <div class="builder-outline-panel-top" [class.visible]="isPanelVisible('outline')">
          <app-outline-panel
            [nodes]="getCanvasNodes()"
            [connections]="getCanvasConnections()"
            (nodeSelected)="outlineNodeSelected.emit($event)"
            (groupCreated)="groupCreated.emit($event)"
            (groupUpdated)="groupUpdated.emit($event)"
            (groupDeleted)="groupDeleted.emit($event)"
            (nodeGrouped)="nodeGrouped.emit($event)"
            (nodeUngrouped)="nodeUngrouped.emit($event)"
            (nodeVisibilityToggled)="nodeVisibilityToggled.emit($event)"
            (nodeLockToggled)="nodeLockToggled.emit($event)"
          ></app-outline-panel>
        </div>

        <!-- Versions Panel - Top Position -->
        <div class="builder-versions-panel-top" [class.visible]="isPanelVisible('versions')">
          <app-versions-panel
            [currentCanvasData]="getCurrentCanvasData()"
            [strategyId]="layoutState.currentStrategy?.id"
            [manualVersions]="manualVersions"
            (versionReverted)="versionReverted.emit($event)"
            (manualVersionReverted)="manualVersionReverted.emit($event)"
            (manualVersionRenamed)="manualVersionRenamed.emit($event)"
            (snapshotCreated)="snapshotCreated.emit($event)"
          ></app-versions-panel>
        </div>






      </div>

      <!-- Footer -->
      <app-strategy-footer
        *ngIf="!shouldHideFooter"
        [stats]="layoutState.footerStats"
        (toggleOutlinePanel)="toggleOutlinePanel.emit()"
        (toggleVersionsPanel)="toggleVersionsPanel.emit()"

        (showHelp)="showHelp.emit()"
      ></app-strategy-footer>
    </div>
  `,
  styles: [`
    .strategy-builder-container {
      height: 100%;
      width: 100%;
      max-width: 100%;
      display: flex;
      flex-direction: column;
      background: var(--theme-bg-primary);
      overflow: hidden;
      --builder-footer-height: 48px;
      --builder-breadcrumbs-height: 48px;
      position: relative;
    }

    .builder-main {
      flex: 1;
      display: flex;
      overflow: hidden;
      position: relative;
      width: 100%;
      min-width: 0;
    }

    .builder-canvas-area {
      flex: 1;
      position: relative;
      overflow: hidden;
      transition: margin-top 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      min-height: 0;
      height: 100%;
      width: 100%;
      max-width: 100%;
      background-image:
        linear-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.08) 1px, transparent 1px);
      background-size: 20px 20px;
      background-position: 0 0;
      background-color: var(--theme-bg-primary);
      display: flex;
      flex-direction: column;

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-image:
          radial-gradient(circle at 10px 10px, rgba(255, 255, 255, 0.02) 1px, transparent 1px);
        background-size: 20px 20px;
        pointer-events: none;
        z-index: 10;
      }

      &.versions-panel-visible {
        margin-top: 280px;
      }

      &.outline-panel-visible {
        margin-top: 320px;
      }

      &.both-panels-visible {
        margin-top: 600px;
      }
    }

    /* Only hide the specific top panels that were blocking */
    .builder-outline-panel-top,
    .builder-versions-panel-top {
      display: none;
      visibility: hidden;
      opacity: 0;
      transform: translateY(-100%);
      pointer-events: none;
    }

    /* Panel overlays - Proper z-index hierarchy */
    .builder-outline-panel-top {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 320px;
      background: var(--theme-bg-secondary);
      border-bottom: 1px solid var(--theme-border-primary);
      transform: translateY(-100%);
      transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      z-index: 5;
      display: flex;
      flex-direction: column;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);

      &.visible {
        transform: translateY(0);
      }
    }

    .builder-versions-panel-top {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 280px;
      background: var(--theme-bg-secondary);
      border-bottom: 1px solid var(--theme-border-primary);
      transform: translateY(-100%);
      transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      z-index: 5;
      display: flex;
      flex-direction: column;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);

      &.visible {
        transform: translateY(0);
      }
    }







    @media (max-width: 768px) {
      .builder-canvas-area {
        margin-top: 0;
      }
    }
  `]
})
export class StrategyBuilderLayoutComponent {
  @Input() layoutState!: StrategyBuilderLayoutState;
  @Input() getCanvasNodes!: () => any[];
  @Input() getCanvasConnections!: () => any[];
  @Input() getCurrentCanvasData!: () => any;
  @Input() isStrategyValid!: () => boolean;
  @Input() isStrategyPublished!: () => boolean;
  @Input() manualVersions: ManualCanvasVersion[] = [];

  @ViewChild('flowCanvas') flowCanvas!: FlowCanvasWrapperComponent;

  private fullscreenManager = inject(FullscreenManagerService);
  private responsiveLayoutService = inject(ResponsiveLayoutService);

  ngOnInit() {
    // Ensure no panels are visible by default to show the full canvas
    this.ensureNoPanelsVisible();
    
    // Force clear any blocking overlays after a short delay
    setTimeout(() => {
      this.forceClearAllOverlays();
    }, 100);
  }

  // Panel visibility helper
  isPanelVisible(panelType: PanelType): boolean {
    return this.fullscreenManager.isPanelVisible(panelType);
  }

  // Public method to force clear all overlays (can be called from parent)
  public forceClearCanvas(): void {
    this.forceClearAllOverlays();
  }

  // Debug method to check what's blocking the canvas
  public debugCanvasBlockers(): void {
    console.log('=== Canvas Blocker Debug ===');
    console.log('Active panel:', this.fullscreenManager.activePanel);
    console.log('Focus mode:', this.fullscreenManager.isFocusMode);
    
    // Check for visible panels
    const outlinePanel = document.querySelector('.builder-outline-panel-top');
    const versionsPanel = document.querySelector('.builder-versions-panel-top');
    
    console.log('Outline panel visible:', outlinePanel?.classList.contains('visible'));
    console.log('Versions panel visible:', versionsPanel?.classList.contains('visible'));
    
    // Check for any elements with high z-index that might be blocking
    const blockingElements = document.querySelectorAll('[style*="z-index"]');
    console.log('Elements with z-index:', blockingElements.length);
    
    // Check for any overlays or panels
    const overlays = document.querySelectorAll('[class*="overlay"], [class*="panel"]');
    console.log('Overlay/panel elements:', overlays.length);
    
    // Check body classes
    console.log('Body classes:', document.body.className);
    
    console.log('=== End Debug ===');
  }

  // Ensure no panels are visible by default
  private ensureNoPanelsVisible(): void {
    // Hide outline panel
    if (this.fullscreenManager.isPanelVisible('outline')) {
      this.fullscreenManager.hidePanel('outline');
    }
    // Hide versions panel
    if (this.fullscreenManager.isPanelVisible('versions')) {
      this.fullscreenManager.hidePanel('versions');
    }
    // Hide property panel
    if (this.fullscreenManager.isPanelVisible('property')) {
      this.fullscreenManager.hidePanel('property');
    }
  }

  // Force clear all overlays and blocking elements
  private forceClearAllOverlays(): void {
    // Force hide all panels through the service
    this.fullscreenManager.hideAllPanels();
    
    // Force hide any visible panels
    const panels = document.querySelectorAll('.builder-outline-panel-top, .builder-versions-panel-top');
    panels.forEach(panel => {
      (panel as HTMLElement).style.display = 'none';
      (panel as HTMLElement).style.visibility = 'hidden';
      (panel as HTMLElement).style.opacity = '0';
      (panel as HTMLElement).style.transform = 'translateY(-100%)';
      (panel as HTMLElement).style.pointerEvents = 'none';
    });
    
    // Check if focus mode is active and exit it
    if (this.fullscreenManager.isFocusMode) {
      this.fullscreenManager.exitFocusMode();
    }
    
    // Force remove any focus mode classes from body
    document.body.classList.remove('focus-mode');
    
    // Log current state for debugging
    console.log('Current panel state:', this.fullscreenManager.activePanel);
    console.log('Focus mode:', this.fullscreenManager.isFocusMode);
    console.log('Force cleared all overlays');
  }
  
  get shouldHideFooter(): boolean {
    return this.responsiveLayoutService.currentScreen.category === 'mobile';
  }

  // Canvas events
  @Output() nodeSelected = new EventEmitter<any>();
  @Output() nodeDoubleClicked = new EventEmitter<any>();
  @Output() canvasChanged = new EventEmitter<any>();
  @Output() saveDraft = new EventEmitter<void>();
  @Output() createCampaign = new EventEmitter<void>();
  @Output() publishStrategy = new EventEmitter<void>();
  @Output() openCanvasSettings = new EventEmitter<void>();
  @Output() openDataPreview = new EventEmitter<void>();
  @Output() openValidation = new EventEmitter<void>();
  @Output() autoValidateChange = new EventEmitter<boolean>();
  @Output() autoSaveChange = new EventEmitter<boolean>();

  // Panel events
  @Output() outlineNodeSelected = new EventEmitter<any>();
  @Output() groupCreated = new EventEmitter<any>();
  @Output() groupUpdated = new EventEmitter<any>();
  @Output() groupDeleted = new EventEmitter<any>();
  @Output() nodeGrouped = new EventEmitter<any>();
  @Output() nodeUngrouped = new EventEmitter<any>();
  @Output() nodeVisibilityToggled = new EventEmitter<any>();
  @Output() nodeLockToggled = new EventEmitter<any>();

  @Output() versionReverted = new EventEmitter<any>();
  @Output() snapshotCreated = new EventEmitter<any>();
  @Output() manualVersionReverted = new EventEmitter<ManualCanvasVersion>();
  @Output() manualVersionRenamed = new EventEmitter<{ versionId: string; name: string; promoted?: boolean }>();

  @Output() strategySettingsChanged = new EventEmitter<any>();
  @Output() settingsPanelClosed = new EventEmitter<void>();

  @Output() canvasSettingsChanged = new EventEmitter<any>();
  @Output() canvasSettingsPanelClosed = new EventEmitter<void>();



  @Output() nodeUpdated = new EventEmitter<any>();

  // Footer events
  @Output() toggleOutlinePanel = new EventEmitter<void>();
  @Output() toggleVersionsPanel = new EventEmitter<void>();

  @Output() validateStrategy = new EventEmitter<void>();
  @Output() showHelp = new EventEmitter<void>();
  @Output() toggleFullscreen = new EventEmitter<void>();
  @Output() hideAllPanels = new EventEmitter<void>();
  @Output() debugCanvas = new EventEmitter<void>();

  getToolbarState(): CanvasToolbarState {
    const nodes = this.getCanvasNodes();
    const connections = this.getCanvasConnections();
    
    return {
      nodeCount: nodes ? nodes.length : 0,
      connectionCount: connections ? connections.length : 0,
      validationStatus: this.layoutState.footerStats?.validationStatus || 'Empty',
      validationStatusClass: this.layoutState.footerStats?.validationStatusClass || 'text-gray-500',
      hasUnsavedChanges: this.layoutState.footerStats?.hasUnsavedChanges || false,
      isPublished: this.isStrategyPublished(),
      isValid: this.isStrategyValid(),
      lastSavedAt: this.layoutState.footerStats?.lastSavedAt,
      autoValidate: this.layoutState.footerStats?.autoValidate || false,
      autoSave: this.layoutState.footerStats?.autoSave || false
    };
  }

  onAutoValidateChange(event: any): void {
    const enabled = event?.target?.checked ?? event;
    this.autoValidateChange.emit(enabled);
  }

  onAutoSaveChange(event: any): void {
    const enabled = event?.target?.checked ?? event;
    this.autoSaveChange.emit(enabled);
  }
}
