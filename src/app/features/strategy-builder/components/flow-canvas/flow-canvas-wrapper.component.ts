import { Component, Input, Output, EventEmitter, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FlowCanvasHostComponent, FlowNodeSelectionEvent, NodeInspectorRect } from '../../../../flow-canvas/components/flow-canvas-host.component';
import { FlowNode, FlowConnection, FlowNodeIO } from './canvas/flow-types';
import { NodeTemplate } from './templates/node-templates';
import { CanvasToolbarState } from '../canvas-toolbar/canvas-toolbar.component';
import { CanvasCommandDockComponent } from '../canvas-command-dock.component';
import { SelectionActionsPopoverComponent } from '../selection-actions-popover.component';
import { InlineStatusIndicatorComponent, InlineStatus } from '../inline-indicators/inline-status-indicator.component';
import { InlineStatusService } from '../inline-indicators/inline-status.service';
import { FloatingComponentPaletteComponent } from '../floating-palette/floating-component-palette.component';
import { NodeInspectorOverlayComponent } from '../property-panel/node-inspector-overlay.component';
import { NodeInspectorChromeService, NodeInspectorPlacement } from '../property-panel/node-inspector-chrome.service';
import { FlowData as StoreFlowData, FlowNode as StoreFlowNode, FlowConnection as StoreFlowConnection } from '../../../../store/app.state';

@Component({
  selector: 'app-flow-canvas-wrapper',
  standalone: true,
  imports: [
    CommonModule,
    FlowCanvasHostComponent,
    CanvasCommandDockComponent,
    InlineStatusIndicatorComponent,
    FloatingComponentPaletteComponent,
    NodeInspectorOverlayComponent,
    SelectionActionsPopoverComponent
  ],
  template: `
    <div class="canvas-wrapper">
      <!-- Inline Status Indicator -->
      <app-inline-status-indicator
        [status]="inlineStatusService.currentStatus$ | async"
        (action)="onStatusAction($event)"
        (dismiss)="onStatusDismiss()"
        (indicatorClick)="onStatusClick($event)"
      ></app-inline-status-indicator>

      <!-- Flow Canvas -->
      <div class="canvas-content">
        <app-flow-canvas-host
          #inner
          [readOnly]="readOnly"
          (nodeSelected)="onNodeSelection($event)"
          (nodeDoubleClicked)="onNodeDoubleClicked($event)"
          (canvasChanged)="onCanvasDataChanged($event)"
          data-cy="flow-canvas"
        ></app-flow-canvas-host>

        <app-selection-actions-popover [host]="inner"></app-selection-actions-popover>

        <app-canvas-command-dock
          [state]="toolbarState"
          (validateStrategy)="validateStrategy.emit()"
          (saveDraft)="saveDraft.emit()"
          (publishStrategy)="publishStrategy.emit()"
          (createCampaign)="createCampaign.emit()"
          (openDataPreview)="openDataPreview.emit()"
          (openCanvasSettings)="openSettings.emit()"
          (openComponentPalette)="showComponentPalette()"
          (toggleFullscreen)="toggleFullscreen.emit()"
          (hideAllPanels)="hideAllPanels.emit()"
          (debugCanvas)="debugCanvas.emit()"
          (zoomIn)="inner?.zoomIn()"
          (zoomOut)="inner?.zoomOut()"
          (autoAlign)="inner?.autoAlignAndFit()"
        ></app-canvas-command-dock>

        <app-node-inspector-overlay
          *ngIf="selectedNode"
          [selectedNode]="selectedNode"
          [allNodes]="latestNodes"
          [anchorRect]="selectedNodeRect"
          [placement]="inspectorPlacement"
          (nodeUpdated)="onNodeUpdated($event)"
          (close)="handleInspectorClose()"
          (placementChange)="onInspectorPlacementChange($event)"
        ></app-node-inspector-overlay>
      </div>
    </div>

    <!-- Floating Component Palette -->
    <app-floating-component-palette
      [nodeTemplates]="nodeTemplates"
      [isVisible]="showPalette"
      (hideEvent)="hidePalette()"
      (templateSelected)="onTemplateSelected($event)"
      (templateAdded)="onTemplateAdded($event)"
    ></app-floating-component-palette>
  `,
  styles: [`
    .canvas-wrapper {
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      min-height: 0;
    }

    .canvas-content {
      flex: 1;
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      min-height: 0;
    }

    .canvas-content app-flow-canvas-host {
      flex: 1;
      min-height: 0;
      display: block;
    }
  `]
})
export class FlowCanvasWrapperComponent {
  @Input() readOnly = false;
  @Input() nodeTemplates: NodeTemplate[] = [];
  @Input() toolbarState: CanvasToolbarState = {
    nodeCount: 0,
    connectionCount: 0,
    validationStatus: 'Empty',
    validationStatusClass: 'text-gray-500',
    hasUnsavedChanges: false,
    isPublished: false,
    isValid: false
  };

  // Floating palette state
  showPalette = false;

  selectedNode: FlowNode | null = null;
  selectedNodeRect: NodeInspectorRect | null = null;
  inspectorPlacement: NodeInspectorPlacement = 'floating';

  latestNodes: FlowNode[] = [];
  private latestConnections: FlowConnection[] = [];
  private latestRawNodes: Array<StoreFlowNode | FlowNode> = [];
  private latestRawConnections: Array<StoreFlowConnection | FlowConnection> = [];

  @Output() nodeSelected = new EventEmitter<FlowNode | null>();
  @Output() nodeDoubleClicked = new EventEmitter<FlowNode>();
  @Output() canvasChanged = new EventEmitter<{ nodes: FlowNode[]; connections: FlowConnection[]; metadata?: Record<string, any> }>();
  @Output() nodeUpdated = new EventEmitter<FlowNode>();
  @Output() propertyPanelClosed = new EventEmitter<void>();
  @Output() saveDraft = new EventEmitter<void>();
  @Output() createCampaign = new EventEmitter<void>();
  @Output() publishStrategy = new EventEmitter<void>();
  @Output() openSettings = new EventEmitter<void>();
  @Output() openDataPreview = new EventEmitter<void>();
  @Output() openValidation = new EventEmitter<void>();
  @Output() validateStrategy = new EventEmitter<void>();
  @Output() toggleFullscreen = new EventEmitter<void>();
  @Output() templateSelected = new EventEmitter<NodeTemplate>();
  @Output() templateAdded = new EventEmitter<NodeTemplate>();
  @Output() hideAllPanels = new EventEmitter<void>();
  @Output() debugCanvas = new EventEmitter<void>();

  @ViewChild('inner') private inner?: FlowCanvasHostComponent;

  public inlineStatusService = inject(InlineStatusService);
  private inspectorChrome = inject(NodeInspectorChromeService);

  constructor() {
    this.inspectorPlacement = this.inspectorChrome.getPlacement();
  }

  addNodeFromTemplate(template: NodeTemplate): void {
    this.inner?.addNodeFromTemplate(template);
  }
  addNode(type: string): void {
    this.inner?.addNode(type);
  }

  loadCanvasData(data: any): void {
    this.inner?.setCanvasData(data);
  }

  getCanvasData(): { nodes: FlowNode[]; connections: FlowConnection[] } | undefined {
    if (this.latestNodes.length || this.latestConnections.length) {
      return { nodes: this.latestNodes, connections: this.latestConnections };
    }

    const data = this.inner?.getCanvasData();
    if (!data) {
      return undefined;
    }

    const converted = this.convertFlowData(data);
    this.latestNodes = converted.nodes;
    this.latestConnections = converted.connections;
    return { nodes: [...this.latestNodes], connections: [...this.latestConnections] };
  }

  focusNodeById(nodeId: string): void {
    this.inner?.focusNodeById(nodeId);
  }

  clearSelection(): void {
    this.inner?.clearSelection();
    this.updateSelectedNodeRect();
  }

  setCanvasData(data: { nodes: FlowNode[]; connections: FlowConnection[] }): void {
    this.inner?.setCanvasData(data);
  }

  // Inline status handlers
  onStatusAction(status: InlineStatus): void {
    switch (status.type) {
      case 'validation':
        this.validateStrategy.emit();
        break;
      case 'save':
        this.saveDraft.emit();
        break;
      case 'error':
        if (status.actionLabel === 'Retry') {
          // Retry the last failed action based on context
          this.saveDraft.emit();
        }
        break;
    }
    this.inlineStatusService.dismissStatus();
  }

  onStatusDismiss(): void {
    this.inlineStatusService.dismissStatus();
  }

  onStatusClick(status: InlineStatus): void {
    // Expand details or perform default action
    console.log('Status clicked:', status);
  }

  // Floating palette methods
  showComponentPalette(): void {
    this.showPalette = true;
  }

  hidePalette(): void {
    this.showPalette = false;
  }

  onTemplateSelected(template: NodeTemplate): void {
    this.templateSelected.emit(template);
  }

  onTemplateAdded(template: NodeTemplate): void {
    this.templateAdded.emit(template);
    this.addNodeFromTemplate(template);
  }

  onNodeSelection(event: FlowNodeSelectionEvent | null): void {
    if (!event) {
      if (this.selectedNode) {
        this.selectedNode = null;
        this.nodeSelected.emit(null);
        this.propertyPanelClosed.emit();
      }
      this.updateSelectedNodeRect();
      return;
    }

    const normalized = this.normalizeFlowNode(event.node);
    this.selectedNode = normalized;
    this.updateSelectedNodeRect(event.bounds ?? null);

    const existingIndex = this.latestNodes.findIndex(node => node.id === normalized.id);
    if (existingIndex >= 0) {
      this.latestNodes[existingIndex] = { ...this.latestNodes[existingIndex], ...normalized };
    } else {
      this.latestNodes = [...this.latestNodes, normalized];
    }

    this.nodeSelected.emit(normalized);
  }

  onNodeDoubleClicked(node: StoreFlowNode | FlowNode): void {
    const normalized = this.normalizeFlowNode(node);
    this.nodeDoubleClicked.emit(normalized);
  }

  onCanvasDataChanged(data: StoreFlowData): void {
    const converted = this.convertFlowData(data);
    this.latestNodes = converted.nodes;
    this.latestConnections = converted.connections;
    this.canvasChanged.emit(converted);

    if (this.selectedNode) {
      const refreshed = this.latestNodes.find(node => node.id === this.selectedNode!.id);
      if (refreshed) {
        this.selectedNode = { ...refreshed };
      }
    }

    this.updateSelectedNodeRect();
  }

  onNodeUpdated(updated: FlowNode): void {
    this.nodeUpdated.emit(updated);
    if (this.selectedNode && this.selectedNode.id === updated.id) {
      this.selectedNode = { ...this.selectedNode, ...updated };
    }
    this.latestNodes = this.latestNodes.map(node => (node.id === updated.id ? { ...node, ...updated } : node));
  }

  handleInspectorClose(): void {
    if (!this.selectedNode) {
      return;
    }
    this.clearSelection();
  }

  onInspectorPlacementChange(placement: NodeInspectorPlacement): void {
    this.inspectorPlacement = placement;
    this.inspectorChrome.setPlacement(placement);
  }

  private convertFlowData(data: StoreFlowData | FlowDataShape): { nodes: FlowNode[]; connections: FlowConnection[]; metadata?: Record<string, any> } {
    this.latestRawNodes = data.nodes ?? [];
    this.latestRawConnections = data.connections ?? [];
    const nodes = (data.nodes ?? []).map(node => this.normalizeFlowNode(node));
    const connections = (data.connections ?? []).map(connection => this.normalizeConnection(connection));
    return { nodes, connections, metadata: data.metadata };
  }

  private normalizeFlowNode(node: StoreFlowNode | FlowNode): FlowNode {
    const rawNode = this.findRawNode(node.id) ?? (node as StoreFlowNode);
    const outgoing = this.resolveConnections(node.id);

    const inputs = this.mapPorts(
      (rawNode as any).inputs ?? rawNode.data?.['inputs'] ?? (node as any).inputs,
      'input'
    );
    const outputs = this.mapPorts(
      (rawNode as any).outputs ?? rawNode.data?.['outputs'] ?? (node as any).outputs,
      'output'
    );

    return {
      id: node.id,
      type: ((rawNode as any).type as FlowNode['type']) ?? (node as FlowNode).type ?? 'utility',
      position: rawNode.position ?? (node as FlowNode).position ?? { x: 0, y: 0 },
      data: rawNode.data ?? (node as FlowNode).data ?? {},
      connections: outgoing,
      selected: (rawNode as any).selected ?? (node as FlowNode).selected ?? false,
      label: rawNode.label ?? (node as FlowNode).label ?? (rawNode.data as any)?.label ?? '',
      description:
        (rawNode as any).description ?? rawNode.data?.['description'] ?? (node as FlowNode).description ?? '',
      inputs,
      outputs,
      locked: (rawNode as any).locked ?? (node as any).locked,
      hidden: (rawNode as any).hidden ?? (node as any).hidden,
      customColor: (rawNode as any).customColor ?? (node as any).customColor,
      notes: (rawNode as any).notes ?? (node as any).notes
    };
  }

  private normalizeConnection(connection: StoreFlowConnection | FlowConnection): FlowConnection {
    return {
      id: connection.id ?? `${connection.source}-${connection.target}`,
      source: connection.source,
      target: connection.target,
      sourceHandle: connection.sourceHandle,
      targetHandle: connection.targetHandle,
      animated: (connection as any).animated
    };
  }

  private mapPorts(raw: unknown, type: 'input' | 'output'): FlowNodeIO[] {
    if (!Array.isArray(raw)) {
      return [];
    }

    return raw.map((port: any, index: number) => ({
      id: port?.id ?? `${type}-${index}`,
      label: port?.label ?? port?.name ?? `${type === 'input' ? 'In' : 'Out'} ${index + 1}`,
      type: (port?.type as 'input' | 'output') ?? type,
      dataType: port?.dataType ?? port?.datatype,
      required: port?.required,
      connected: port?.connected
    }));
  }

  private findRawNode(nodeId: string): StoreFlowNode | undefined {
    return this.latestRawNodes.find(node => node.id === nodeId);
  }

  private resolveConnections(nodeId: string): string[] {
    return this.latestRawConnections
      .filter(connection => (connection.source ?? (connection as any).sourceId) === nodeId)
      .map(connection => connection.target ?? (connection as any).targetId);
  }

  private updateSelectedNodeRect(boundsOverride?: NodeInspectorRect | null): void {
    const host = this.inner?.hostElement?.nativeElement;
    const bounds = this.inner?.getSelectionBounds() ?? boundsOverride ?? null;

    if (!host || !bounds) {
      this.selectedNodeRect = null;
      return;
    }

    const hostRect = host.getBoundingClientRect();
    const left = hostRect.left + bounds.left;
    const top = hostRect.top + bounds.top;
    const width = bounds.width;
    const height = bounds.height;

    this.selectedNodeRect = {
      top,
      left,
      width,
      height,
      right: left + width,
      bottom: top + height
    };
  }
}

type FlowDataShape = {
  nodes?: Array<StoreFlowNode | FlowNode>;
  connections?: Array<StoreFlowConnection | FlowConnection>;
  metadata?: Record<string, any>;
};
