
import { Component, OnInit, OnDestroy, inject, ViewChild, HostListener } from '@angular/core';
import { ActivatedRoute, Router, ParamMap, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { CommonModule } from '@angular/common';

import * as StrategiesActions from '../../../store/actions/strategies.actions';
import * as StrategiesSelectors from '../../../store/selectors/strategies.selectors';
import { AppState, Strategy, ManualCanvasVersion, FlowData } from '../../../store/app.state';
import { StrategyVersionDetail } from '../../../core/services/api.service';

// Import SharedModule for PrimeNG components
import { SharedModule } from '../../../shared/shared.module';
import { StrategyBuilderLayoutComponent, StrategyBuilderLayoutState } from './strategy-builder-layout.component';
import { StrategyBuilderModalsComponent, StrategyBuilderModalsState } from './modals/strategy-builder-modals.component';
import { FlowCanvasWrapperComponent } from './flow-canvas/flow-canvas-wrapper.component';
import type { FlowNode, FlowConnection } from './flow-canvas';
import { NodeTemplate } from './flow-canvas/templates/node-templates';
import { NodeFactoryService } from './flow-canvas/services/node-factory.service';
import { CanvasChromeService } from './flow-canvas/services/canvas-chrome.service';
import { Subject, debounceTime, takeUntil, firstValueFrom } from 'rxjs';
import { filter, take } from 'rxjs/operators';
import * as UiActions from '../../../store/actions/ui.actions';
import { StrategyInfo, StrategyStats } from './strategy-builder.types';
import { OutlinePanelComponent, NodeGroup } from './outline-panel/outline-panel.component';
import { StrategySettings } from './panels/strategy-settings-panel.component';
import { CanvasSettings } from './panels/canvas-settings-panel.component';
import { FullscreenManagerService, PanelType } from './fullscreen/fullscreen-manager.service';
import { InlineStatusService } from './inline-indicators/inline-status.service';
import { StrategyOperationsService, ValidationResult } from '../services/strategy-operations.service';
import { AutoSaveService } from '../services/auto-save.service';
import { KeyboardShortcutsService } from '../services/keyboard-shortcuts.service';
import { Actions } from '@ngrx/effects';
import { serializeCanvasState, CanvasSerializationMetadata } from './flow-canvas/utils/canvas-serialization.util';
import { CanvasValidationService } from './flow-canvas/services/validation.service';

// Import all required components
import { StrategyBuilderFooterComponent } from './strategy-builder-footer.component';
import { CanvasSettingsPanelComponent } from './panels/canvas-settings-panel.component';
import { VersionsPanelComponent } from './versions-panel/versions-panel.component';
import { GuidedTourTabComponent } from './panels/guided-tour-tab.component';
import { KeyboardShortcutsTabComponent } from './panels/keyboard-shortcuts-tab.component';
import { HelpTabComponent } from './panels/help-tab.component';
import { StrategySettingsPanelComponent } from './panels/strategy-settings-panel.component';
import { CanvasCommandDockComponent } from './canvas-command-dock.component';
import { CanvasQuickSettingsComponent } from './canvas-quick-settings.component';
import { FloatingComponentPaletteComponent } from './floating-palette/floating-component-palette.component';
import { StrategyCardComponent } from './strategy-card.component';
import { StrategiesDirectoryComponent } from './strategies-directory.component';
import { StrategySidebarComponent } from './strategy-sidebar.component';
import { StrategySearchBarComponent } from './strategy-search-bar.component';
import { BacktestConfigurationComponent } from './backtesting/backtest-configuration.component';
import { BacktestProgressComponent } from './backtesting/backtest-progress.component';
import { BacktestResultsComponent } from './backtesting/backtest-results.component';
import { ValidationPanelComponent } from './validation/validation-panel.component';
import { ValidationFiltersComponent } from './validation/validation-filters.component';
import { ValidationIssuesListComponent } from './validation/validation-issues-list.component';
import { ValidationIssueDetailComponent } from './validation/validation-issue-detail.component';
import { VersionListComponent } from './versions-panel/version-list.component';
import { CurrentVersionInfoComponent } from './versions-panel/current-version-info.component';
import { VersionDiffComponent } from './versions-panel/version-diff.component';
import { PropertyPanelComponent } from './property-panel/property-panel.component';
import { NodeBasicPropertiesComponent } from './property-panel/node-basic-properties.component';
import { NodeSpecificPropertiesComponent } from './property-panel/node-specific-properties.component';
import { NodeConnectionsComponent } from './property-panel/node-connections.component';
import { KeyboardShortcutsComponent } from './keyboard-shortcuts.component';

interface CanvasSaveStatusSnapshot {
  saving: boolean;
  lastSavedAt: string | null;
  error: string | null;
  source: 'manual' | 'auto' | null;
}

interface ManualVersionRenameEvent {
  versionId: string;
  name: string;
  promoted?: boolean;
}

@Component({
  selector: 'app-strategy-builder',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    SharedModule,
    StrategyBuilderLayoutComponent,
    StrategyBuilderFooterComponent,
    CanvasSettingsPanelComponent,
    StrategyBuilderModalsComponent,
    VersionsPanelComponent,
    OutlinePanelComponent,
    GuidedTourTabComponent,
    KeyboardShortcutsTabComponent,
    HelpTabComponent,
    StrategySettingsPanelComponent,
    CanvasCommandDockComponent,
    CanvasQuickSettingsComponent,
    FlowCanvasWrapperComponent,
    FloatingComponentPaletteComponent,
    StrategyCardComponent,
    StrategiesDirectoryComponent,
    StrategySidebarComponent,
    StrategySearchBarComponent,
    BacktestConfigurationComponent,
    BacktestProgressComponent,
    BacktestResultsComponent,
    ValidationPanelComponent,
    ValidationFiltersComponent,
    ValidationIssuesListComponent,
    ValidationIssueDetailComponent,
    VersionListComponent,
    CurrentVersionInfoComponent,
    VersionDiffComponent,
    PropertyPanelComponent,
    NodeBasicPropertiesComponent,
    NodeSpecificPropertiesComponent,
    NodeConnectionsComponent,
    KeyboardShortcutsComponent
  ],
  templateUrl: './strategy-builder.component.html',
  styleUrls: ['./strategy-builder.component.css']
})
export class StrategyBuilderComponent implements OnInit, OnDestroy {
  private store = inject(Store<AppState>);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fullscreenManager = inject(FullscreenManagerService);
  private chrome = inject(CanvasChromeService);
  private inlineStatus = inject(InlineStatusService);
  private strategyOperations = inject(StrategyOperationsService);
  private canvasValidation = inject(CanvasValidationService);
  public autoSave = inject(AutoSaveService);
  public keyboardShortcuts = inject(KeyboardShortcutsService);
  private actions$ = inject(Actions);
  private nodeFactory = inject(NodeFactoryService);

  // ViewChild reference to flow canvas
  @ViewChild(FlowCanvasWrapperComponent)
  set flowCanvasRef(component: FlowCanvasWrapperComponent | undefined) {
    this.flowCanvas = component ?? null;

    if (!this.flowCanvas) {
      return;
    }

    if (this.deferredCanvasData) {
      this.loadCanvasIntoWrapper(this.deferredCanvasData);
      this.deferredCanvasData = null;
    } else if (!this.hasHydratedCanvas && this.currentStrategy) {
      const canvasData = this.currentStrategy.canvas_data || this.currentStrategy.flow_data;
      if (canvasData) {
        this.loadCanvasIntoWrapper(canvasData);
      }
    }
  }

  private flowCanvas: FlowCanvasWrapperComponent | null = null;
  private deferredCanvasData: FlowData | null = null;
  private hasHydratedCanvas = false;

  // Component state
  currentStrategy: Strategy | null = null;
  selectedNode: FlowNode | null = null;
  hasUnsavedChanges = false;
  manualVersions: ManualCanvasVersion[] = [];
  lastSavedAt: Date | null = null;
  private lastCanvasSaveStatus: CanvasSaveStatusSnapshot = {
    saving: false,
    lastSavedAt: null,
    error: null,
    source: null
  };

  // Node templates (shared list)
  nodeTemplates: NodeTemplate[] = [];

  // Strategy settings
  currentStrategySettings: Partial<StrategySettings> = {};

  // Canvas settings
  currentCanvasSettings: Partial<CanvasSettings> = {};

  // Canvas state
  canvasNodeCount = 0;
  canvasConnectionCount = 0;
  validationStatus = 'Needs validation';
  validationStatusClass = 'text-amber-600';
  validationResult: ValidationResult | null = null;
  isDirty = false;

  // Auto-save functionality
  private saveRequests$ = new Subject<void>();

  // Cleanup subject for subscriptions
  private destroy$ = new Subject<void>();

  // Observables
  isLoading$ = this.store.select(StrategiesSelectors.selectIsLoading);
  selectedStrategy$ = this.store.select(StrategiesSelectors.selectSelectedStrategy);

  // Layout state for the layout component
  get layoutState(): StrategyBuilderLayoutState {
    return {
      activePanel: this.fullscreenManager.activePanel, // Use centralized panel management
      selectedNode: this.selectedNode,
      currentStrategy: this.currentStrategy,
      nodeTemplates: this.nodeTemplates,
      footerStats: this.footerStats,
      currentStrategySettings: this.currentStrategySettings,
      currentCanvasSettings: this.currentCanvasSettings,
      hasUnsavedChanges: this.hasUnsavedChanges,
      showKeyboardShortcuts: false
    };
  }

  // Modals state for the modals component
  get modalsState(): StrategyBuilderModalsState {
    return {
      showKeyboardShortcuts: false,
      nodes: this.getCanvasNodes(),
      connections: this.getCanvasConnections(),
      isStrategyValid: this.isStrategyValid(),
      hasUnsavedChanges: this.hasUnsavedChanges,
      isStrategyPublished: this.isStrategyPublished()
    };
  }

  // Computed properties
  get footerStats(): StrategyStats {
    return {
      nodeCount: this.canvasNodeCount,
      connectionCount: this.canvasConnectionCount,
      validationStatus: this.validationStatus,
      validationStatusClass: this.validationStatusClass,
      hasUnsavedChanges: this.hasUnsavedChanges,
      lastSavedAt: this.lastSavedAt,
      autoSave: this.autoSave.isEnabled
    };
  }

  ngOnInit(): void {
    this.chrome.enterFocusMode();
    this.fullscreenManager.enterFocusMode();

    this.nodeFactory.templates$
      .pipe(takeUntil(this.destroy$))
      .subscribe(templates => {
        this.nodeTemplates = templates;
      });

    // Set up auto-save functionality
    this.setupAutoSave();

    // Subscribe to route parameter changes
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params: ParamMap) => {
      const strategyId = params.get('id');
      console.log('📍 Route parameter changed - strategyId:', strategyId);

      if (strategyId) {
        console.log('🚀 Dispatching loadStrategy action for strategyId:', strategyId);
        this.store.dispatch(StrategiesActions.loadStrategy({ strategyId }));
      }
    });

    // Subscribe to strategy changes
    this.selectedStrategy$
      .pipe(takeUntil(this.destroy$))
      .subscribe((strategy: Strategy | null) => {
        console.log('📦 Strategy loaded from store:', strategy);
        if (strategy) {
          this.currentStrategy = strategy;
          this.lastSavedAt = strategy.updatedAt ? new Date(strategy.updatedAt) : null;

          const canvasData = strategy.canvas_data || strategy.flow_data;
          if (canvasData) {
            if (this.flowCanvas) {
              this.loadCanvasIntoWrapper(canvasData);
            } else {
              this.deferredCanvasData = canvasData;
            }
          }
        } else {
          console.log('⚠️ No strategy data received');
        }
      });

    this.store.select(StrategiesSelectors.selectManualCanvasVersionsForSelected)
      .pipe(takeUntil(this.destroy$))
      .subscribe(versions => {
        this.manualVersions = versions;
      });

    this.store.select(StrategiesSelectors.selectCanvasSaveStatus)
      .pipe(takeUntil(this.destroy$))
      .subscribe(status => {
        this.handleCanvasSaveStatus(status);
      });

    this.strategyOperations.lastValidationResult$
      .pipe(takeUntil(this.destroy$))
      .subscribe(result => {
        this.validationResult = result;
        this.updateValidationStatus(result ?? null);
      });

    // Debounced auto-save (fallback)
    this.saveRequests$
      .pipe(debounceTime(600))
      .subscribe(() => {
        void this.saveStrategy();
      });
  }

  private setupAutoSave(): void {
    // Set up auto-save callback
    this.autoSave.setSaveCallback(async () => {
      return this.performAutoSave();
    });

    // Register keyboard shortcut handlers
    this.keyboardShortcuts.registerHandler('save', () => this.saveStrategy());
    this.keyboardShortcuts.registerHandler('validate', () => this.validateStrategy());
    this.keyboardShortcuts.registerHandler('add-component', () => this.showComponentPalette());
    this.keyboardShortcuts.registerHandler('help', () => this.openKeyboardShortcuts());
    this.keyboardShortcuts.registerHandler('toggle-catalog', () => this.chrome.toggleCatalog());
    this.keyboardShortcuts.registerHandler('toggle-outline', () => this.chrome.toggleOutline());
    this.keyboardShortcuts.registerHandler('toggle-versions', () => this.chrome.toggleVersions());
    this.keyboardShortcuts.registerHandler('toggle-footer', () => this.chrome.toggleFooter());
  }

  private handleCanvasSaveStatus(status: CanvasSaveStatusSnapshot): void {
    const previous = this.lastCanvasSaveStatus;

    if (status.saving && !previous.saving) {
      const message = status.source === 'auto' ? 'Auto-saving…' : 'Saving…';
      this.inlineStatus.showStatus(
        {
          type: 'save',
          message
        },
        false
      );
    }

    if (!status.saving && previous.saving) {
      if (status.error) {
        const failureMessage =
          status.source === 'auto'
            ? status.error || 'Auto-save failed. Please save manually.'
            : status.error || 'Failed to save strategy';
        this.inlineStatus.showSaveStatus(failureMessage, false);
      } else if (status.lastSavedAt) {
        this.inlineStatus.showSaveStatus('All changes saved', true);
      }
    } else if (!status.saving && status.error && status.error !== previous.error) {
      this.inlineStatus.showSaveStatus(status.error, false);
    }

    if (status.lastSavedAt && status.lastSavedAt !== previous.lastSavedAt) {
      this.lastSavedAt = new Date(status.lastSavedAt);
    }

    this.lastCanvasSaveStatus = { ...status };
  }

  private async performAutoSave(): Promise<boolean> {
    if (!this.currentStrategy || !this.hasUnsavedChanges) {
      return true; // Nothing to save
    }

    const success = await this.saveCanvasChanges('auto');
    if (!success) {
      console.error('Auto-save error: failed to persist strategy canvas');
    }
    return success;
  }

  private async saveCanvasChanges(source: 'manual' | 'auto'): Promise<boolean> {
    if (!this.currentStrategy) {
      if (source === 'manual') {
        this.inlineStatus.showError('Save failed', 'No strategy loaded to save.');
      }
      return false;
    }

    const rawCanvas = this.getCurrentCanvasData();
    if (!rawCanvas) {
      if (source === 'manual') {
        this.inlineStatus.showError('Save failed', 'Unable to retrieve canvas data.');
      }
      return false;
    }

    if (source === 'manual' && this.currentStrategy?.id) {
      try {
        await firstValueFrom(
          this.canvasValidation.validate(
            this.currentStrategy.id,
            rawCanvas.nodes,
            rawCanvas.connections,
            rawCanvas.metadata
          ).pipe(take(1))
        );
      } catch (error) {
        console.warn('Pre-save validation failed', error);
      }
    }

    const latestValidation = this.canvasValidation.getLatestResult();
    if (latestValidation && !latestValidation.isValid) {
      const errorCount = latestValidation.errors.length;
      const summary = errorCount === 1
        ? '1 validation error must be resolved before saving.'
        : `${errorCount} validation errors must be resolved before saving.`;
      const firstError = latestValidation.errors[0];
      const detail = firstError?.message ?? summary;

      this.inlineStatus.showValidationError('Unable to save strategy', detail);
      if (source === 'manual') {
        this.store.dispatch(UiActions.showNotification({
          notification: {
            type: 'error',
            title: 'Resolve validation errors',
            message: `${summary} ${detail !== summary ? `Latest error: ${detail}` : ''}`.trim(),
            autoClose: false
          }
        }));
      }
      return false;
    }

    const serialized = serializeCanvasState(rawCanvas.nodes, rawCanvas.connections, {
      existingMetadata: (this.currentStrategy.canvas_data?.metadata || this.currentStrategy.flow_data?.metadata) as Record<string, any> | undefined
    });

    const strategyId = this.currentStrategy.id;

    this.store.dispatch(StrategiesActions.updateStrategyCanvas({
      strategyId,
      canvas: serialized.canvas,
      source
    }));

    try {
      const result = await firstValueFrom(
        this.actions$.pipe(
          filter(action =>
            action.type === StrategiesActions.updateStrategyCanvasSuccess.type ||
            action.type === StrategiesActions.updateStrategyCanvasFailure.type
          ),
          filter(action => action.strategyId === strategyId),
          take(1)
        )
      );

      if (result.type === StrategiesActions.updateStrategyCanvasSuccess.type) {
        this.hasUnsavedChanges = false;
        this.updatePersistedCanvasMetadata(serialized.metadata);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Save canvas error:', error);
      if (source === 'manual') {
        this.inlineStatus.showSaveStatus('Failed to save strategy', false);
      }
      return false;
    }
  }

  private updatePersistedCanvasMetadata(metadata: CanvasSerializationMetadata): void {
    if (!this.currentStrategy) {
      return;
    }

    const existingCanvas = this.currentStrategy.canvas_data || this.currentStrategy.flow_data || { nodes: [], connections: [] };
    const updatedCanvas = {
      ...existingCanvas,
      metadata: {
        ...(existingCanvas as any)?.metadata,
        ...metadata
      }
    };

    this.currentStrategy = {
      ...this.currentStrategy,
      canvas_data: updatedCanvas,
      flow_data: updatedCanvas
    } as Strategy;
  }

  ngOnDestroy(): void {
    // Cleanup subscriptions
    this.saveRequests$.complete();
    this.destroy$.next();
    this.destroy$.complete();

    // Unregister keyboard shortcuts
    this.keyboardShortcuts.unregisterHandler('save');
    this.keyboardShortcuts.unregisterHandler('validate');
    this.keyboardShortcuts.unregisterHandler('add-component');
    this.keyboardShortcuts.unregisterHandler('help');
  }

  private showComponentPalette(): void {
    // Trigger component palette via flow canvas
    if (this.flowCanvas) {
      this.flowCanvas.showComponentPalette();
    }
  }

  // Canvas data access methods
  getCanvasNodes(): FlowNode[] {
    const data = this.flowCanvas?.getCanvasData();
    return data?.nodes || [];
  }

  getCanvasConnections(): FlowConnection[] {
    const data = this.flowCanvas?.getCanvasData();
    return data?.connections || [];
  }

  getCurrentCanvasData(): { nodes: FlowNode[]; connections: FlowConnection[]; metadata?: Record<string, any> } | null {
    return this.flowCanvas?.getCanvasData() || null;
  }

  // Event handlers
  onNodeSelected(node: FlowNode | null): void {
    this.selectedNode = node;
  }

  onNodeDoubleClicked(node: FlowNode): void {
    // Handle double click - maybe open properties
    console.log('Node double clicked:', node);
  }

  onNodeUpdated(updatedNode: FlowNode): void {
    if (this.flowCanvas) {
      // Get current canvas data and update the specific node
      const currentData = this.flowCanvas.getCanvasData();
      if (currentData) {
        const nodeIndex = currentData.nodes.findIndex(n => n.id === updatedNode.id);
        if (nodeIndex >= 0) {
          currentData.nodes[nodeIndex] = { ...currentData.nodes[nodeIndex], ...updatedNode };
          this.flowCanvas.setCanvasData(currentData);
        }
      }
    }
    this.hasUnsavedChanges = true;
    this.saveRequests$.next();
  }

  onCanvasChanged(data: { nodes: FlowNode[]; connections: FlowConnection[]; metadata?: Record<string, any> }): void {
    this.canvasNodeCount = data.nodes.length;
    this.canvasConnectionCount = data.connections.length;
    this.hasUnsavedChanges = true;
    this.validationResult = null;
    this.strategyOperations.resetValidation();
    this.updateValidationStatus(null);

    // Trigger auto-save
    this.autoSave.notifyChange(data);

    // Fallback manual save trigger
    this.saveRequests$.next();
  }

  // Panel management - now centralized
  toggleOutlinePanel(): void {
    this.chrome.toggleOutline();
  }

  toggleVersionsPanel(): void {
    this.chrome.toggleVersions();
  }

  toggleSettingsPanel(): void {
    this.fullscreenManager.togglePanel('settings');
  }



  toggleCanvasSettingsPanel(): void {
    this.fullscreenManager.togglePanel('canvas-settings');
  }

  toggleDataPreviewPanel(): void {
    this.fullscreenManager.togglePanel('data-preview');
  }

  toggleValidationPanel(): void {
    this.fullscreenManager.togglePanel('validation');
  }

  closeCanvasSettingsPanel(): void {
    this.fullscreenManager.hidePanel('canvas-settings');
  }

  hideAllPanels(): void {
    this.chrome.closeAllChrome();
    this.fullscreenManager.hideAllPanels();
  }

  debugCanvas(): void {
    console.debug('Chrome state', this.chrome);
  }



  // Outline panel events
  onOutlineNodeSelected(nodeId: string): void {
    const node = this.getCanvasNodes().find(n => n.id === nodeId);
    if (node) {
      this.onNodeSelected(node);
    }
  }

  onGroupCreated(group: NodeGroup): void {
    console.log('Group created:', group);
  }

  onGroupUpdated(group: NodeGroup): void {
    console.log('Group updated:', group);
  }

  onGroupDeleted(groupId: string): void {
    console.log('Group deleted:', groupId);
  }

  onNodeGrouped(event: { nodeId: string; groupId: string }): void {
    console.log('Node grouped:', event);
  }

  onNodeUngrouped(nodeId: string): void {
    console.log('Node ungrouped:', nodeId);
  }

  onNodeVisibilityToggled(nodeId: string): void {
    console.log('Node visibility toggled:', nodeId);
  }

  onNodeLockToggled(nodeId: string): void {
    console.log('Node lock toggled:', nodeId);
  }

  // Versions panel events
  onVersionReverted(version: StrategyVersionDetail): void {
    if (!version) {
      return;
    }

    this.loadCanvasFromFlowData(version.canvas_data as FlowData);
  }

  onManualVersionReverted(version: ManualCanvasVersion): void {
    if (!version) {
      return;
    }

    this.loadCanvasFromFlowData(version.canvas);
  }

  onManualVersionRenamed(event: ManualVersionRenameEvent): void {
    if (!this.currentStrategy) {
      return;
    }

    const trimmedName = event.name.trim();
    if (!trimmedName) {
      return;
    }

    const existing = this.manualVersions.find(version => version.id === event.versionId);
    if (existing && existing.name === trimmedName) {
      return;
    }

    this.store.dispatch(StrategiesActions.renameManualCanvasVersion({
      strategyId: this.currentStrategy.id,
      versionId: event.versionId,
      name: trimmedName,
      promoted: event.promoted ?? true
    }));
  }

  private loadCanvasFromFlowData(flow: FlowData): void {
    if (!flow) {
      return;
    }

    if (this.flowCanvas) {
      this.loadCanvasIntoWrapper(flow);
      return;
    }

    this.deferredCanvasData = flow;
  }

  private loadCanvasIntoWrapper(flow: FlowData): void {
    if (!this.flowCanvas) {
      return;
    }

    const nodes = (flow.nodes as FlowNode[]) || [];
    const connections = (flow.connections as FlowConnection[]) || [];

    this.flowCanvas.setCanvasData({
      nodes,
      connections
    });
    this.canvasNodeCount = nodes.length;
    this.canvasConnectionCount = connections.length;
    this.hasHydratedCanvas = true;
    this.hasUnsavedChanges = false;
    this.updateValidationStatus(this.validationResult ?? null);
  }

  onSnapshotCreated(snapshot: any): void {
    console.log('Snapshot created:', snapshot);
  }

  // Settings events
  onStrategySettingsChanged(settings: StrategySettings): void {
    this.currentStrategySettings = settings;
    console.log('Strategy settings changed:', settings);
  }

  onCanvasSettingsChanged(settings: CanvasSettings): void {
    this.currentCanvasSettings = settings;
    console.log('Canvas settings changed:', settings);
  }



  // Action methods
  async saveStrategy(): Promise<void> {
    if (!this.currentStrategy) {
      this.inlineStatus.showError('Save failed', 'No strategy loaded to save.');
      return;
    }

    if (!this.hasUnsavedChanges) {
      this.inlineStatus.showSuccess('Strategy is up to date', 'No changes to save.');
      return;
    }

    const success = await this.saveCanvasChanges('manual');
    if (!success) {
      console.warn('Manual save failed to persist strategy');
    }
  }

  createCampaign(): void {
    if (!this.currentStrategy) return;

    // Navigate to campaign creation with this strategy
    this.router.navigate(['/campaigns/create'], {
      queryParams: { strategyId: this.currentStrategy.id }
    });
  }

  publishStrategy(): void {
    if (!this.currentStrategy) return;

    this.store.dispatch(StrategiesActions.updateStrategy({
      strategyId: this.currentStrategy.id,
      strategy: { status: 'active' }
    }));
  }

  validateStrategy(): void {
    const canvas = this.getCurrentCanvasData();
    const nodes = canvas?.nodes ?? [];
    const connections = canvas?.connections ?? [];
    const metadata = canvas?.metadata;
    const strategyId = this.currentStrategy?.id ?? null;

    this.validationStatus = 'Validating…';
    this.validationStatusClass = 'text-blue-600';

    this.strategyOperations.validateStrategy(strategyId, nodes, connections, metadata)
      .pipe(take(1))
      .subscribe({
        next: result => {
          this.applyValidationResult(result);
          this.showInlineValidationStatus(result);
        },
        error: error => {
          this.validationStatus = 'Validation failed';
          this.validationStatusClass = 'text-red-600';
          const detail = error?.message || 'Unable to validate strategy.';
          this.inlineStatus.showError('Strategy validation failed', detail);
        }
      });
  }

  private applyValidationResult(result: ValidationResult): void {
    this.validationResult = result;
    this.updateValidationStatus(result);
  }

  private describeValidationResult(result: ValidationResult): { statusText: string; statusClass: string } {
    const scoreText = `Score ${Math.round(result.score)}/100`;

    if (!result.isValid && result.errors.length > 0) {
      const errorText = `${result.errors.length} error${result.errors.length === 1 ? '' : 's'}`;
      return {
        statusText: `${scoreText} • ${errorText}`,
        statusClass: 'text-red-600'
      };
    }

    if (result.warnings.length > 0) {
      const warningText = `${result.warnings.length} warning${result.warnings.length === 1 ? '' : 's'}`;
      const statusClass = result.isValid ? 'text-amber-600' : 'text-red-600';
      return {
        statusText: `${scoreText} • ${warningText}`,
        statusClass
      };
    }

    if (result.isValid) {
      return {
        statusText: scoreText,
        statusClass: 'text-green-600'
      };
    }

    return {
      statusText: scoreText,
      statusClass: 'text-amber-600'
    };
  }

  private showInlineValidationStatus(result: ValidationResult): void {
    const summaryParts: string[] = [`Score ${Math.round(result.score)}/100`];

    if (result.warnings.length > 0) {
      summaryParts.push(`${result.warnings.length} warning${result.warnings.length === 1 ? '' : 's'}`);
    }

    const fallbackNotice = result.infos.find(info =>
      info.toLowerCase().includes('remote validation') || info.toLowerCase().includes('server-side validation')
    );

    if (fallbackNotice && !summaryParts.includes(fallbackNotice)) {
      summaryParts.push(fallbackNotice);
    }

    if (!result.isValid) {
      const issues = [...result.errors, ...result.warnings].slice(0, 3);
      const detailLines = [...summaryParts];

      if (issues.length) {
        if (detailLines.length > 0) {
          detailLines.push('');
        }
        detailLines.push(...issues);
      }

      const detail = detailLines.join('\n') || undefined;
      this.inlineStatus.showValidationError(
        `Validation found ${result.errors.length} error${result.errors.length === 1 ? '' : 's'}`,
        detail
      );
      return;
    }

    const detail = summaryParts.join(' • ') || undefined;
    this.inlineStatus.showSuccess('Strategy validation passed', detail);
  }

  private updateValidationStatus(result: ValidationResult | null = this.validationResult): void {
    if (result) {
      const description = this.describeValidationResult(result);
      this.validationStatus = description.statusText;
      this.validationStatusClass = description.statusClass;
      return;
    }

    const nodes = this.getCanvasNodes();

    if (nodes.length === 0) {
      this.validationStatus = 'Empty';
      this.validationStatusClass = 'text-gray-500';
    } else {
      this.validationStatus = 'Needs validation';
      this.validationStatusClass = 'text-amber-600';
    }
  }

  isStrategyValid(): boolean {
    if (this.validationResult) {
      return this.validationResult.isValid;
    }

    const nodes = this.getCanvasNodes();
    return nodes.length > 0;
  }

  isStrategyPublished(): boolean {
    return this.currentStrategy?.status === 'active';
  }

  openKeyboardShortcuts(): void {
    console.log('Open keyboard shortcuts');
  }

  closeKeyboardShortcuts(): void {
    console.log('Close keyboard shortcuts');
  }

  onShortcutAction(action: any): void {
    console.log('Shortcut action:', action);
  }

  onTourStep(step: any): void {
    console.log('Tour step:', step);
  }

  // Actions mini bar
  onValidateAction(): void {
    this.validateStrategy();
  }

  onSaveAction(): void {
    this.saveStrategy();
  }

  onPublishAction(): void {
    this.publishStrategy();
  }

  onBacktestAction(): void {
    console.log('Backtest action triggered');
  }

  async toggleFullscreen(): Promise<void> {
    // Use fullscreen manager for maximum canvas space
    await this.fullscreenManager.enterMaximumCanvasMode();
  }

  onAutoValidateChange(enabled: boolean): void {
    console.log('Auto-validate changed:', enabled);
    // Update the toolbar state
    this.layoutState.footerStats = {
      ...this.layoutState.footerStats,
      autoValidate: enabled
    };
    // You can add additional logic here to actually enable/disable auto-validation
  }

  onAutoSaveChange(enabled: boolean): void {
    console.log('Auto-save changed:', enabled);
    // Update the toolbar state
    this.layoutState.footerStats = {
      ...this.layoutState.footerStats,
      autoSave: enabled
    };
    // You can add additional logic here to actually enable/disable auto-save
  }
}
