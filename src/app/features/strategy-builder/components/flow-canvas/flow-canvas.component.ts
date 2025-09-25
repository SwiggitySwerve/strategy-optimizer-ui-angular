import { Component, OnInit, OnDestroy, inject, Output, EventEmitter, Input, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { BehaviorSubject, EMPTY, Subject } from 'rxjs';
import { catchError, debounceTime, switchMap, takeUntil } from 'rxjs/operators';

import { AppState } from '../../../../store/app.state';
import * as StrategiesSelectors from '../../../../store/selectors/strategies.selectors';


import { CanvasContentComponent } from './canvas/canvas-content.component';
import { FlowNode, FlowConnection, CanvasContentConfig, FlowNodeIO } from './canvas/flow-types';
import { NODE_TEMPLATES, NodeTemplate, getDefaultNodeData, buildDefaultFlow } from './templates/node-templates';
import { CanvasSerializer } from './utils/canvas-serializer';
import { NodeFactoryService } from './services/node-factory.service';
import { CanvasInteractionService } from './services/canvas-interaction.service';
import { CanvasPreferencesService } from './services/canvas-preferences.service';
import { CanvasValidationService } from './services/validation.service';
import { CanvasValidationResult, StrategyValidationDiagnostic } from '../../../../shared/models/strategy';

@Component({
  selector: 'app-flow-canvas',
  standalone: true,
  imports: [
    CommonModule,
    CanvasContentComponent
  ],
  template: `
    <div class="flow-canvas-container" #container>
      <!-- Canvas Content -->
      <app-canvas-content
        [nodes]="nodes"
        [connections]="connections"
        [config]="canvasConfig"
        [selectedConnection]="selectedConnection"
        (nodeSelected)="selectNode($event)"
        (nodeDoubleClicked)="onNodeDoubleClicked($event)"
        (nodeDragStarted)="onNodeDragStart($event)"
        (nodeDragEnded)="onNodeDragEnd($event)"
        (connectionSelected)="selectConnection($event)"
        (connectionHandleClicked)="onConnectionHandleClicked($event)"
        (connectionHintShown)="showConnectionHint($event)"
        (connectionHintHidden)="hideConnectionHint()"
        (connectionsRefreshNeeded)="onConnectionsRefreshNeeded()">
      </app-canvas-content>

      <!-- Mini Map -->
      <div class="minimap" *ngIf="showMinimap">
        <div class="minimap-viewport"></div>
      </div>
    </div>
  `,
  styleUrls: ['./flow-canvas.component.css']
})
export class FlowCanvasComponent implements OnInit, OnDestroy {
  @ViewChild(CanvasContentComponent) private contentComponent!: CanvasContentComponent;
  @ViewChild('container', { static: true }) private containerRef!: ElementRef<HTMLElement>;
  // Input/Output properties
  @Input() readOnly = false;
  @Output() nodeSelected = new EventEmitter<FlowNode>();
  @Output() canvasChanged = new EventEmitter<{ nodes: FlowNode[]; connections: FlowConnection[]; metadata?: Record<string, any> }>();
  @Output() nodeDoubleClicked = new EventEmitter<FlowNode>();
  @Output() saveDraft = new EventEmitter<void>();
  @Output() createCampaign = new EventEmitter<void>();
  @Output() publishStrategy = new EventEmitter<void>();
  @Output() openSettings = new EventEmitter<void>();
  @Output() openDataPreview = new EventEmitter<void>();
  @Output() openValidation = new EventEmitter<void>();

  private destroy$ = new Subject<void>();
  private canvasInteractionService = inject(CanvasInteractionService);
  private store = inject(Store<AppState>);
  private prefs = inject(CanvasPreferencesService);
  private validationService = inject(CanvasValidationService);
  private nodeFactory = inject(NodeFactoryService);
  private strategyId: string | null = null;
  private validationRequests$ = new Subject<void>();
  private canvasMetadata: any = {};

  // Canvas state
  zoomLevel = 1;
  panX = 0;
  panY = 0;
  minZoom = 0.1;
  maxZoom = 3;
  canvasSize = { width: 3000, height: 3000 };
  showMinimap = false;
  showSidebar = true;
  isConnecting = false;
  connectionStart: { node: FlowNode; handle: FlowNodeIO; type: 'input' | 'output' } | null = null;

  // View options
  isGridVisible = true;
  isSnapEnabled = true;
  isAutoAlign = true;

  // Flow data
  nodes: FlowNode[] = [];
  connections: FlowConnection[] = [];
  selectedNode: FlowNode | null = null;
  selectedConnection: FlowConnection | null = null;

  // Current strategy targeting settings
  currentAsset = 'BTC/USD';
  currentTimeframe = '1h';

  // Connection refresh trigger for drag operations
  private refreshTrigger = 0;

  // Resize observer for responsive canvas
  private resizeObserver?: ResizeObserver;

  // Configuration objects (toolbar moved to wrapper)

  canvasConfig: CanvasContentConfig = {
    showGrid: true,
    showMinimap: false,
    canvasSize: { width: 0, height: 0 }, // Will be set dynamically
    isConnecting: false,
    refreshTrigger: 0
  };

  // Palette migrated to sidebar; no in-canvas palette config

  // Node templates with rich metadata
  nodeTemplates: NodeTemplate[] = [];
  private pendingHydrationNodes: any[] | null = null;
  private awaitingCatalogHydration = false;

  // UI state
  private canvasState$ = new BehaviorSubject<{ nodes: FlowNode[], connections: FlowConnection[] }>({ nodes: [], connections: [] });
  private keyboardCleanup?: () => void;

  ngOnInit(): void {
    this.nodeFactory.templates$
      .pipe(takeUntil(this.destroy$))
      .subscribe(templates => {
        this.nodeTemplates = templates;
        if (this.awaitingCatalogHydration && this.pendingHydrationNodes) {
          this.rehydrateNodesFromCatalog();
        }
      });

    // Load preferences
    const pref = this.prefs.getPreferences();
    this.isGridVisible = pref.isGridVisible;
    this.isSnapEnabled = pref.isSnapEnabled;
    this.zoomLevel = pref.zoomLevel;


    // Load existing strategy data
    this.validationService.result$
      .pipe(takeUntil(this.destroy$))
      .subscribe(result => this.applyValidationDiagnostics(result));

    this.validationRequests$
      .pipe(
        takeUntil(this.destroy$),
        debounceTime(250),
        switchMap(() =>
          this.validationService.validate(this.strategyId, this.nodes, this.connections, this.canvasMetadata).pipe(
            catchError(error => {
              console.error('Canvas validation request failed', error);
              return EMPTY;
            })
          )
        )
      )
      .subscribe();

    this.store.select(StrategiesSelectors.selectSelectedStrategy)
      .pipe(takeUntil(this.destroy$))
      .subscribe(strategy => {
        const newStrategyId = (strategy as any)?.id ?? null;
        if (newStrategyId !== this.strategyId) {
          this.validationService.clear();
        }
        this.strategyId = newStrategyId;

        const canvasData = (strategy as any)?.canvas_data || (strategy as any)?.flow_data;
        if (canvasData) {
          this.loadCanvasData(canvasData);
        } else {
          this.initializeEmptyCanvas();
        }
      });

    // Set up keyboard shortcuts
    this.setupKeyboardShortcuts();

    // Setup responsive canvas sizing
    this.setupResponsiveCanvas();

    // Force initial canvas size calculation
    setTimeout(() => {
      this.forceCanvasResize();
    }, 100);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.validationRequests$.complete();
    if (this.keyboardCleanup) {
      this.keyboardCleanup();
    }
    // Cleanup resize observer
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }

  // Canvas interactions
  zoomIn(): void {
    this.zoomLevel = Math.min(this.zoomLevel * 1.2, this.maxZoom);
    this.updateCanvasConfig();
    this.prefs.setPreferences({ zoomLevel: this.zoomLevel });
  }

  zoomOut(): void {
    this.zoomLevel = Math.max(this.zoomLevel * 0.8, this.minZoom);
    this.updateCanvasConfig();
    this.prefs.setPreferences({ zoomLevel: this.zoomLevel });
  }

  resetView(): void {
    this.zoomLevel = 1;
    this.panX = 0;
    this.panY = 0;
    this.updateCanvasConfig();
    this.prefs.setPreferences({ zoomLevel: this.zoomLevel });
  }

  fitToScreen(): void {
    // Calculate bounds of all nodes
    if (this.nodes.length === 0) {
      this.resetView();
      return;
    }

    const bounds = this.calculateNodesBounds();
    const canvasRect = this.contentComponent?.canvasWrapper?.nativeElement?.getBoundingClientRect();

    if (!canvasRect) return;

    // Calculate zoom to fit all nodes
    const padding = 40;
    const scaleX = (canvasRect.width - padding * 2) / bounds.width;
    const scaleY = (canvasRect.height - padding * 2) / bounds.height;
    const newZoom = Math.min(scaleX, scaleY, this.maxZoom);

    // Center the nodes
    const centerX = bounds.x + bounds.width / 2;
    const centerY = bounds.y + bounds.height / 2;

    this.zoomLevel = Math.max(newZoom, this.minZoom);
    this.panX = canvasRect.width / 2 - centerX * this.zoomLevel;
    this.panY = canvasRect.height / 2 - centerY * this.zoomLevel;

    this.updateCanvasConfig();
    this.prefs.setPreferences({ zoomLevel: this.zoomLevel });
  }

  private calculateNodesBounds(): { x: number; y: number; width: number; height: number } {
    if (this.nodes.length === 0) {
      return { x: 0, y: 0, width: 100, height: 100 };
    }

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    this.nodes.forEach(node => {
      const nodeWidth = 180; // Default node width
      const nodeHeight = 100; // Default node height

      minX = Math.min(minX, node.position.x);
      minY = Math.min(minY, node.position.y);
      maxX = Math.max(maxX, node.position.x + nodeWidth);
      maxY = Math.max(maxY, node.position.y + nodeHeight);
    });

    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY
    };
  }



  getNodeTemplates(): NodeTemplate[] {
    return this.nodeTemplates;
  }



  duplicateSelectedNode(): void {
    if (this.selectedNode) {
      const newNode: FlowNode = {
        ...this.selectedNode,
        id: `node-${Date.now()}`,
        position: {
          x: this.selectedNode.position.x + 50,
          y: this.selectedNode.position.y + 50
        }
      };
      this.nodes = [...this.nodes, newNode];
      this.canvasChanged.emit({ nodes: this.nodes, connections: this.connections });
    }
  }



  addNodeFromTemplate(template: NodeTemplate): void {
    const newNode = this.nodeFactory.createNodeFromTemplate(
      template,
      { x: 100, y: 100 },
      { id: this.canvasInteractionService.generateId() }
    );

    this.nodes = [...this.nodes, newNode];
    this.canvasChanged.emit({ nodes: this.nodes, connections: this.connections });
  }

  // Event handlers for output events
  onSaveDraft(): void {
    this.saveDraft.emit();
  }

  onCreateCampaign(): void {
    this.createCampaign.emit();
  }

  onPublishStrategy(): void {
    this.publishStrategy.emit();
  }



  private updateCanvasConfig(): void {
    this.canvasConfig = {
      ...this.canvasConfig,
      isConnecting: this.isConnecting,
      refreshTrigger: this.refreshTrigger
    };
  }

  // Node management
  addNode(type: string): void {
    if (this.readOnly) return;

    const position = this.canvasInteractionService.getNextNodePosition(this.nodes);
    const node = this.nodeFactory.createNodeFromType(type as FlowNode['type'], position, {
      id: this.canvasInteractionService.generateId()
    });

    this.nodes = [...this.nodes, node];
    this.selectNode(node);
    this.saveCanvas();
  }



  selectNode(node: FlowNode): void {
    this.selectedNode = node;
    this.nodes.forEach(n => n.selected = n.id === node.id);
    this.nodeSelected.emit(node);
  }

  onNodeDoubleClicked(node: FlowNode): void {
    this.nodeDoubleClicked.emit(node);
  }

  onNodeDragStart(event: any): void {
    const { node } = event;
    this.selectNode(node);
  }

  onNodeDragEnd(event: any): void {
    const { event: dragEvent, node } = event;
    this.canvasInteractionService.handleNodeDragEnd(dragEvent, node);
    this.saveCanvas();
    // Reset refresh trigger after drag ends
    this.refreshTrigger = 0;
    this.updateCanvasConfig();
  }

  onConnectionsRefreshNeeded(): void {
    // Increment refresh trigger to force connection path updates
    this.refreshTrigger++;
    this.updateCanvasConfig();
  }

  // Connection management
  onConnectionHandleClicked(event: { node: FlowNode; io: FlowNodeIO; type: 'input' | 'output' }): void {
    if (this.readOnly) return;

    if (event.type === 'output') {
      this.startConnection(event.node, event.io);
    } else if (this.connectionStart) {
      this.completeConnection(event.node, event.io);
    }
  }

  startConnection(node: FlowNode, handle: FlowNodeIO): void {
    this.isConnecting = true;
    this.connectionStart = { node, handle, type: handle.type };
    this.updateCanvasConfig();
  }

  completeConnection(targetNode: FlowNode, targetHandle: FlowNodeIO): void {
    if (!this.isConnecting || !this.connectionStart) {
      return;
    }

    const sourceNode = this.nodes.find(n => n.id === this.connectionStart!.node.id);
    if (!sourceNode || sourceNode.id === targetNode.id) {
      this.resetConnectionState();
      return;
    }

    const validation = this.canvasInteractionService.validateConnection(
      sourceNode,
      targetNode,
      this.connectionStart.handle as unknown as string,
      targetHandle as unknown as string,
      this.connections
    );

    if (typeof validation === 'boolean' ? !validation : !(validation as any).valid) {
      this.resetConnectionState();
      return;
    }

    const connection = this.canvasInteractionService.createConnection(
      sourceNode,
      targetNode,
      this.connectionStart.handle as unknown as string,
      targetHandle as unknown as string
    );

    this.connections.push(connection);
    this.saveCanvas();
    this.resetConnectionState();
  }

  deleteConnection(connection: FlowConnection): void {
    if (this.readOnly) return;
    this.connections = this.connections.filter(c => c.id !== connection.id);
    this.saveCanvas();
  }

  selectConnection(connection: FlowConnection): void {
    this.selectedConnection = connection;
  }

  private resetConnectionState(): void {
    this.isConnecting = false;
    this.connectionStart = null;
    this.updateCanvasConfig();
  }

  // Node deletion
  deleteSelectedNode(): void {
    if (this.readOnly || !this.selectedNode) return;

    // Remove connections to/from this node
    this.connections = this.connections.filter(
      c => c.source !== this.selectedNode!.id && c.target !== this.selectedNode!.id
    );

    // Remove the node
    this.nodes = this.nodes.filter(n => n.id !== this.selectedNode!.id);
    this.selectedNode = null;
    this.saveCanvas();
  }

  // Keyboard shortcuts
  private setupKeyboardShortcuts(): void {
    this.keyboardCleanup = this.canvasInteractionService.setupKeyboardShortcuts(
      () => this.deleteSelectedNode(),
      () => this.resetConnectionState(),
      () => this.selectAllNodes(),
      () => this.saveCanvas()
    );
  }

  private selectAllNodes(): void {
    this.nodes.forEach(n => n.selected = true);
  }

  // Connection hints
  showConnectionHint(event: { node: FlowNode; io: FlowNodeIO; type: 'input' | 'output'; event: MouseEvent }): void {
    const target = event.event.target as HTMLElement | null;
    if (!target) {
      return;
    }

    target.classList.remove('connection-handle-active', 'connection-handle-invalid');
    target.removeAttribute('title');

    if (event.type === 'output' && !this.isConnecting) {
      target.classList.add('connection-handle-active');
      return;
    }

    if (event.type === 'input' && this.isConnecting && this.connectionStart) {
      const sourceNode = this.nodes.find(n => n.id === this.connectionStart!.node.id);
      if (!sourceNode) {
        return;
      }

      const preview = this.canvasInteractionService.validateConnection(
        sourceNode,
        event.node,
        this.connectionStart.handle as unknown as string,
        event.io as unknown as string,
        this.connections
      );

      if (preview) {
        target.classList.add('connection-handle-active');
      } else {
        target.classList.add('connection-handle-invalid');
        target.setAttribute('title', 'Invalid connection');
      }
    }
  }

  hideConnectionHint(): void {
    document.querySelectorAll('.connection-handle-active, .connection-handle-invalid').forEach(el => {
      el.classList.remove('connection-handle-active', 'connection-handle-invalid');
      el.removeAttribute('title');
    });
  }

  // Data management
  private initializeEmptyCanvas(): void {
    const { nodes, connections } = this.nodeFactory.buildDefaultFlow(
      () => this.canvasInteractionService.generateId(),
      this.currentAsset,
      this.currentTimeframe
    );
    this.nodes = nodes;
    this.connections = connections;
    this.requestValidation();

    // Auto-fit to screen after a short delay to ensure DOM is ready
    setTimeout(() => {
      this.fitToScreen();
    }, 100);
  }

  private loadCanvasData(flowData: any): void {
    if (flowData?.nodes) {
      const catalogIds = this.extractCatalogIds(flowData.nodes);
      if (catalogIds.length > 0) {
        this.nodeFactory.ensureCatalogForNodeIds(catalogIds);
      }
      const missingDescriptors = catalogIds.filter(id => this.shouldAwaitCatalogForIdentifier(id));
      this.awaitingCatalogHydration = missingDescriptors.length > 0;
      this.pendingHydrationNodes = this.awaitingCatalogHydration && Array.isArray(flowData.nodes)
        ? flowData.nodes
        : null;

      this.nodes = this.nodeFactory.hydrateNodes(flowData.nodes).map(node => ({
        ...node,
        selected: false
      }));
    } else {
      this.nodes = [];
      this.pendingHydrationNodes = null;
      this.awaitingCatalogHydration = false;
    }
    if (flowData?.connections) {
      this.connections = flowData.connections;
    }
    // Apply persisted zoom if available
    if (this.canvasMetadata?.zoom) {
      this.zoomLevel = this.canvasMetadata.zoom;
    }

    // Fallback: if there are no nodes (empty or missing), initialize a sensible default flow
    if (!this.nodes || this.nodes.length === 0) {
      const { nodes, connections } = this.nodeFactory.buildDefaultFlow(
        () => this.canvasInteractionService.generateId(),
        this.currentAsset,
        this.currentTimeframe
      );
      this.nodes = nodes;
      this.connections = connections;
      this.pendingHydrationNodes = null;
      this.awaitingCatalogHydration = false;
    }

    // Auto-layout fallback: if nodes have no positions, arrange them
    const anyMissingPositions = this.nodes.some(n => typeof n.position?.x !== 'number' || typeof n.position?.y !== 'number');
    if (anyMissingPositions) {
      let x = 50; let y = 60; const dx = 240; const dy = 160; let col = 0;
      this.nodes = this.nodes.map((n, idx) => {
        const pos = { x, y };
        col++;
        if (col >= 3) { col = 0; x = 50; y += dy; } else { x += dx; }
        return { ...n, position: pos };
      });
    }

    this.requestValidation();

    // Auto-fit to screen after loading data
    setTimeout(() => {
      if (this.nodes.length > 0) {
        // Focus the first node for immediate keyboard actions
        this.selectNode(this.nodes[0]);
        this.fitToScreen();
      }
    }, 100);
  }

  private applyValidationDiagnostics(result: CanvasValidationResult | null): void {
    if (!result) {
      this.nodes.forEach(node => {
        node.validationIssues = undefined;
        node.inputs?.forEach(io => {
          io.diagnostics = undefined;
        });
        node.outputs?.forEach(io => {
          io.diagnostics = undefined;
        });
      });
      return;
    }

    const groupedNodeIssues = new Map<string, StrategyValidationDiagnostic[]>();
    const groupedHandleIssues = new Map<string, Map<string, StrategyValidationDiagnostic[]>>();

    [...result.errors, ...result.warnings].forEach(diag => {
      if (!diag.nodeId) {
        return;
      }
      if (diag.handleId) {
        const handleMap = groupedHandleIssues.get(diag.nodeId) ?? new Map<string, StrategyValidationDiagnostic[]>();
        const entries = handleMap.get(diag.handleId) ?? [];
        entries.push(diag);
        handleMap.set(diag.handleId, entries);
        groupedHandleIssues.set(diag.nodeId, handleMap);
      } else {
        const issues = groupedNodeIssues.get(diag.nodeId) ?? [];
        issues.push(diag);
        groupedNodeIssues.set(diag.nodeId, issues);
      }
    });

    this.nodes.forEach(node => {
      const handleMap = groupedHandleIssues.get(node.id);
      node.validationIssues = groupedNodeIssues.get(node.id) ?? [];

      node.inputs?.forEach(io => {
        const diagnostics = handleMap?.get(io.id) ?? [];
        io.diagnostics = diagnostics;
      });

      node.outputs?.forEach(io => {
        const diagnostics = handleMap?.get(io.id) ?? [];
        io.diagnostics = diagnostics;
      });
    });
  }

  hasNodeError(node: FlowNode): boolean {
    return (node.validationIssues ?? []).some(diag => diag.type === 'error');
  }

  hasNodeWarning(node: FlowNode): boolean {
    return (node.validationIssues ?? []).some(diag => diag.type === 'warning');
  }

  getNodeTooltip(node: FlowNode): string | null {
    const messages = (node.validationIssues ?? []).map(issue => issue.message);
    return messages.length ? messages.join('\n') : null;
  }

  hasHandleError(io: FlowNodeIO | undefined): boolean {
    return (io?.diagnostics ?? []).some(diag => diag.type === 'error');
  }

  hasHandleWarning(io: FlowNodeIO | undefined): boolean {
    return (io?.diagnostics ?? []).some(diag => diag.type === 'warning');
  }

  getHandleTooltip(io: FlowNodeIO | undefined): string | null {
    const messages = (io?.diagnostics ?? []).map(issue => issue.message);
    return messages.length ? messages.join('\n') : null;
  }

  private requestValidation(): void {
    if (this.validationRequests$.closed) {
      return;
    }
    this.validationRequests$.next();
  }

  private extractCatalogIds(nodes: any[] | undefined): string[] {
    if (!Array.isArray(nodes)) {
      return [];
    }

    const ids = new Set<string>();
    nodes.forEach(node => {
      const candidates = [
        node?.definitionId,
        node?.definition_id,
        node?.catalogId,
        node?.catalog_id,
        node?.templateId,
        node?.template_id,
        node?.nodeType,
        node?.type
      ];

      candidates.forEach(candidate => {
        if (typeof candidate === 'string' && candidate.trim()) {
          ids.add(candidate.trim());
        }
      });
    });

    return Array.from(ids);
  }

  private rehydrateNodesFromCatalog(): void {
    if (!this.pendingHydrationNodes) {
      this.awaitingCatalogHydration = false;
      return;
    }

    const hydrated = this.nodeFactory.hydrateNodes(this.pendingHydrationNodes).map(node => {
      const existing = this.nodes.find(current => current.id === node.id);
      if (!existing) {
        return node;
      }

      return {
        ...node,
        position: existing.position ?? node.position,
        data: { ...node.data, ...(existing.data || {}) },
        selected: existing.selected ?? node.selected,
        locked: existing.locked ?? node.locked,
        hidden: existing.hidden ?? node.hidden,
        customColor: existing.customColor ?? node.customColor,
        notes: existing.notes ?? node.notes
      };
    });

    this.nodes = hydrated;
    this.awaitingCatalogHydration = false;
    this.pendingHydrationNodes = null;
  }

  private shouldAwaitCatalogForIdentifier(identifier: string): boolean {
    if (!identifier) {
      return false;
    }

    const templateById = this.nodeFactory.getTemplateById(identifier);
    const templateByType = this.nodeFactory.getTemplateByType(identifier as FlowNode['type']);

    return !templateById && !templateByType;
  }

  saveCanvas(): void {
    const metadata = {
      ...(this.canvasMetadata || {}),
      zoom: this.zoomLevel,
      lastModified: new Date().toISOString(),
      viewport: this.canvasMetadata?.viewport || { x: 0, y: 0 }
    };

    const payload = CanvasSerializer.normalize({
      nodes: this.nodes,
      connections: this.connections,
      metadata
    });

    this.canvasMetadata = payload.metadata || {};

    // Emit change event for parent components
    this.canvasChanged.emit(payload);

    // Dispatch action to backend via API for persistence if strategy id available
    const state = (this.store as any).source?.value as { strategies?: { selectedStrategy?: { id?: string } } };
    const strategyId = state?.strategies?.selectedStrategy?.id;
    // Notify parent to persist (single path for toolbar and Ctrl+S)
    this.saveDraft.emit();
    this.requestValidation();
  }

  // Public API methods
  getCanvasData(): any {
    const payload = CanvasSerializer.normalize({
      nodes: this.nodes,
      connections: this.connections,
      metadata: this.canvasMetadata
    });

    this.canvasMetadata = payload.metadata || {};
    return payload;
  }

  setCanvasData(data: { nodes: FlowNode[], connections: FlowConnection[] }): void {
    this.nodes = data.nodes || [];
    this.connections = data.connections || [];
    this.requestValidation();
    this.pendingHydrationNodes = null;
    this.awaitingCatalogHydration = false;
  }

  clearCanvas(): void {
    this.nodes = [];
    this.connections = [];
    this.selectedNode = null;
    this.selectedConnection = null;
    this.pendingHydrationNodes = null;
    this.awaitingCatalogHydration = false;
    this.saveCanvas();
  }

  // View options
  toggleGrid(): void {
    this.isGridVisible = !this.isGridVisible;
    this.canvasConfig.showGrid = this.isGridVisible;
    this.prefs.setPreferences({ isGridVisible: this.isGridVisible });
  }

  toggleSnap(): void {
    this.isSnapEnabled = !this.isSnapEnabled;
    this.prefs.setPreferences({ isSnapEnabled: this.isSnapEnabled });
  }

  toggleAutoAlign(): void {
    this.isAutoAlign = !this.isAutoAlign;
  }

  // Export functionality
  exportCanvas(): void {
    // This will be handled by the service when canvas content component is available
  }

  duplicateSelection(): void {
    if (this.readOnly || !this.selectedNode) return;

    const newNodes: FlowNode[] = [];
    const newConnections: FlowConnection[] = [];

    const selectedNode = this.selectedNode;
    const selectedConnections = this.connections.filter(c =>
      c.source === selectedNode.id || c.target === selectedNode.id
    );

    // Duplicate the selected node
    const duplicatedNode: FlowNode = {
      ...selectedNode,
      id: this.canvasInteractionService.generateId(),
      position: { x: selectedNode.position.x + 200, y: selectedNode.position.y + 200 }, // Offset for clarity
      data: JSON.parse(JSON.stringify(selectedNode.data)), // Deep copy data
      connections: [] // Clear connections for the new node
    };
    newNodes.push(duplicatedNode);

    // Duplicate connections to the new node
    selectedConnections.forEach(connection => {
      const newConnection: FlowConnection = {
        ...connection,
        id: this.canvasInteractionService.generateId(),
        source: duplicatedNode.id,
        target: connection.target === selectedNode.id ? duplicatedNode.id : connection.target,
        sourceHandle: 'output', // Assuming connections are from selected node to others
        targetHandle: 'input'
      };
      newConnections.push(newConnection);
    });

    // Do not auto-connect to every node; keep only duplicated related connections

    this.nodes = [...this.nodes, ...newNodes];
    this.connections = [...this.connections, ...newConnections];
    this.saveCanvas();
  }

  autoAlignAndFit(): void {
    if (!this.nodes || this.nodes.length === 0) {
      this.fitToScreen();
      return;
    }

    // Build adjacency for simple layered layout (sources -> sinks)
    const nodeById = new Map(this.nodes.map(n => [n.id, n] as const));
    const inDegree = new Map<string, number>();
    this.nodes.forEach(n => inDegree.set(n.id, 0));
    this.connections.forEach(c => inDegree.set(c.target, (inDegree.get(c.target) || 0) + 1));

    const layers: string[][] = [];
    const visited = new Set<string>();

    // Kahn-like layering: start with sources (inDegree 0)
    let frontier = this.nodes.filter(n => (inDegree.get(n.id) || 0) === 0).map(n => n.id);
    if (frontier.length === 0) frontier = [this.nodes[0].id];

    while (frontier.length > 0) {
      layers.push(frontier);
      const next: string[] = [];
      frontier.forEach(id => {
        visited.add(id);
        this.connections
          .filter(c => c.source === id)
          .forEach(c => {
            if (!visited.has(c.target) && !next.includes(c.target)) next.push(c.target);
          });
      });
      frontier = next.filter(id => !visited.has(id));
    }

    // Any remaining unvisited nodes -> last layer
    this.nodes.forEach(n => { if (!visited.has(n.id)) layers.push([n.id]); });

    // Place nodes in grid
    const startX = 80; const startY = 100; const dx = 260; const dy = 160;
    layers.forEach((layer, li) => {
      layer.forEach((id, idx) => {
        const n = nodeById.get(id);
        if (n) n.position = { x: startX + li * dx, y: startY + idx * dy } as any;
      });
    });

    // Persist positions and refit view
    this.nodes = [...this.nodes];
    this.canvasChanged.emit({ nodes: this.nodes, connections: this.connections });

    setTimeout(() => this.fitToScreen(), 50);
  }

  // Setup responsive canvas behavior
  private setupResponsiveCanvas(): void {
    // Use timeout to ensure DOM is ready
    setTimeout(() => {
      const canvasContainer = this.containerRef?.nativeElement;
      if (canvasContainer && (window as any).ResizeObserver) {
        this.resizeObserver = new ResizeObserver((entries) => {
          // Debounce resize events
          clearTimeout(this.resizeTimeout);
          this.resizeTimeout = setTimeout(() => {
            this.handleCanvasResize(entries[0].contentRect);
          }, 250);
        });
        this.resizeObserver.observe(canvasContainer);
      }
    }, 100);
  }

  private resizeTimeout?: any;

  private handleCanvasResize(rect: DOMRectReadOnly): void {
    // Set canvas size to match container exactly for proper flex behavior
    const newWidth = rect.width;
    const newHeight = rect.height;

    if (newWidth !== this.canvasConfig.canvasSize?.width ||
        newHeight !== this.canvasConfig.canvasSize?.height) {

      this.canvasConfig = {
        ...this.canvasConfig,
        canvasSize: { width: newWidth, height: newHeight }
      };

      // Auto-fit after canvas resize
      setTimeout(() => {
        if (this.nodes.length > 0) {
          this.fitToScreen();
        }
      }, 100);
    }
  }

  // Ensure a node is visible in the current viewport
  ensureNodeVisible(node: FlowNode): void {
    if (!this.contentComponent) return;

    const wrapper = this.contentComponent.canvasWrapper;
    const nodeWidth = 180;
    const nodeHeight = 100;

    // Calculate node bounds in viewport coordinates
    const nodeLeft = node.position.x;
    const nodeTop = node.position.y;
    const nodeRight = nodeLeft + nodeWidth;
    const nodeBottom = nodeTop + nodeHeight;

    // Get current viewport bounds
    const scrollLeft = wrapper.nativeElement.scrollLeft;
    const scrollTop = wrapper.nativeElement.scrollTop;
    const viewportWidth = wrapper.nativeElement.clientWidth;
    const viewportHeight = wrapper.nativeElement.clientHeight;

    const viewportLeft = scrollLeft;
    const viewportTop = scrollTop;
    const viewportRight = scrollLeft + viewportWidth;
    const viewportBottom = scrollTop + viewportHeight;

    // Check if node is partially or fully outside viewport
    const isOutsideViewport =
      nodeRight < viewportLeft ||
      nodeLeft > viewportRight ||
      nodeBottom < viewportTop ||
      nodeTop > viewportBottom;

    if (isOutsideViewport) {
      // Calculate scroll position to center the node
      const centerX = nodeLeft + nodeWidth / 2;
      const centerY = nodeTop + nodeHeight / 2;

      const newScrollLeft = Math.max(0, centerX - viewportWidth / 2);
      const newScrollTop = Math.max(0, centerY - viewportHeight / 2);

      wrapper.nativeElement.scrollTo({
        left: newScrollLeft,
        top: newScrollTop,
        behavior: 'smooth'
      });
    }
  }

  getCanvasSvg(): ElementRef<SVGElement> {
    return this.contentComponent.canvasSvg;
  }

  // Public API to focus a node by id from parent components
  focusNodeById(nodeId: string): void {
    const node = this.nodes.find(n => n.id === nodeId);
    if (!node) return;
    this.selectNode(node);
    setTimeout(() => this.ensureNodeVisible(node), 0);
  }

  focusHandle(nodeId: string, ioId: string, type: 'input' | 'output'): void {
    this.contentComponent.focusHandle(nodeId, ioId, type);
  }

  // Force canvas resize to current container size
  private forceCanvasResize(): void {
    const canvasContainer = this.containerRef?.nativeElement;
    if (canvasContainer) {
      const rect = canvasContainer.getBoundingClientRect();
      this.handleCanvasResize(rect);
    }
  }
}
