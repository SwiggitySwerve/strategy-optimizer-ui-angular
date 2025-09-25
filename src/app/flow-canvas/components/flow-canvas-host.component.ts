import { CommonModule, DOCUMENT } from '@angular/common';
import { AfterViewInit, Component, ElementRef, EventEmitter, Inject, Input, OnDestroy, Output, ViewChild } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';

import { FlowNode, FlowData } from '../../store/app.state';
import { FlowCanvasFacade } from '../services/flow-canvas.facade';
import { FlowCanvasHotkeysService } from '../services/flow-canvas-hotkeys.service';
import { FlowCanvasLayoutService, FlowCanvasLayoutState } from '../services/layout.service';
import { ViewportControlService } from '../services/viewport-control.service';
import { FlowCanvasReteModule } from '../rete/flow-canvas-rete.module';
import {
  CanvasSelection,
  CanvasSnapshot,
  CanvasViewport,
  mapCanvasNodeToFlowNode,
  mapCanvasSnapshotToFlowData,
  mapFlowDataToCanvasSnapshot
} from '../models/canvas.types';

export interface NodeInspectorRect {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface FlowNodeSelectionEvent {
  node: FlowNode;
  position: NodeInspectorRect;
  bounds: NodeInspectorRect | null;
}

const DEFAULT_NODE_WIDTH = 260;
const DEFAULT_NODE_HEIGHT = 160;

const BASE_CANVAS_BACKGROUND =
  'radial-gradient(circle at 25% 25%, rgba(148, 163, 184, 0.15), transparent),' +
  ' radial-gradient(circle at 75% 75%, rgba(59, 130, 246, 0.12), transparent),' +
  ' linear-gradient(135deg, rgba(226, 232, 240, 0.35), rgba(241, 245, 249, 0.2))';

@Component({
  selector: 'app-flow-canvas-host',
  standalone: true,
  imports: [CommonModule, FlowCanvasReteModule],
  template: `
    <div class="flow-canvas-host" #host>
      <ng-container *ngIf="viewModel$ | async as vm">
        <app-rete-canvas
          [snapshot]="vm.snapshot"
          [selection]="vm.selection"
          [viewport]="vm.viewport"
          [readOnly]="readOnly"
          (nodeOpen)="onNodeOpen($event)"
        ></app-rete-canvas>
      </ng-container>
    </div>
  `,
  styles: [
    `
      .flow-canvas-host {
        position: relative;
        width: 100%;
        height: 100%;
        display: block;
      }
    `
  ]
})

export class FlowCanvasHostComponent implements AfterViewInit, OnDestroy {
  @Input() readOnly = false;

  @Output() nodeSelected = new EventEmitter<FlowNodeSelectionEvent | null>();
  @Output() nodeDoubleClicked = new EventEmitter<FlowNode>();
  @Output() canvasChanged = new EventEmitter<FlowData>();

  @ViewChild('host', { static: true }) hostElement!: ElementRef<HTMLElement>;

  readonly viewModel$ = this.facade.viewModel$;

  private destroy$ = new Subject<void>();
  private latestSelection: CanvasSelection = { nodeIds: [], edgeIds: [], activePort: null };
  private latestSnapshot: CanvasSnapshot = { nodes: [], edges: [], metadata: {} };
  private latestViewport: CanvasViewport = { zoom: 1, offsetX: 0, offsetY: 0 };
  private lastEmittedSelectionId: string | null = null;

  constructor(
    private readonly facade: FlowCanvasFacade,
    private readonly hotkeys: FlowCanvasHotkeysService,
    private readonly viewport: ViewportControlService,
    private readonly layout: FlowCanvasLayoutService,
    @Inject(DOCUMENT) private readonly documentRef: Document
  ) {
    this.facade.viewModel$
      .pipe(takeUntil(this.destroy$))
      .subscribe(({ snapshot, selection, viewport }) => {
        this.latestSnapshot = snapshot;
        this.latestSelection = selection;
        this.latestViewport = viewport;
        this.emitSelectionEvent();
      });

    this.facade.canvasChanges$
      .pipe(takeUntil(this.destroy$))
      .subscribe((snapshot) => {
        this.canvasChanged.emit(mapCanvasSnapshotToFlowData(snapshot));
      });
  }

  ngAfterViewInit(): void {
    this.hotkeys.bind(this.documentRef, {
      undo: () => this.facade.undo(),
      redo: () => this.facade.redo(),
      deleteSelection: () => this.facade.deleteSelection(),
      duplicateSelection: () => this.facade.duplicateSelection(),
      zoomIn: () => this.facade.zoomIn(),
      zoomOut: () => this.facade.zoomOut(),
      cancelConnection: () => this.facade.cancelConnection()
    });

    this.layout.state$
      .pipe(takeUntil(this.destroy$))
      .subscribe((state) => this.applyGridStyles(state));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.hotkeys.release();
  }

  // Public API ----------------------------------------------------------------

  zoomIn(): void {
    this.facade.zoomIn();
  }

  zoomOut(): void {
    this.facade.zoomOut();
  }

  autoAlignAndFit(): void {
    const host = this.hostElement.nativeElement;
    if (!this.latestSnapshot.nodes.length) {
      return;
    }

    const rect = host.getBoundingClientRect();
    const bounds = computeNodeBounds(this.latestSnapshot.nodes);
    const padding = 120;
    const width = bounds.maxX - bounds.minX + padding;
    const height = bounds.maxY - bounds.minY + padding;
    const centerX = bounds.minX + (bounds.maxX - bounds.minX) / 2;
    const centerY = bounds.minY + (bounds.maxY - bounds.minY) / 2;

    const scaleX = rect.width / width;
    const scaleY = rect.height / height;
    const zoom = Math.min(scaleX, scaleY, 2.5);

    const offsetX = rect.width / 2 - centerX * zoom;
    const offsetY = rect.height / 2 - centerY * zoom;

    this.viewport.setViewport({ zoom, offsetX, offsetY });
  }

  getCanvasData(): FlowData {
    return mapCanvasSnapshotToFlowData(this.facade.getSnapshot());
  }

  setCanvasData(data: FlowData): void {
    this.facade.setSnapshot(mapFlowDataToCanvasSnapshot(data));
  }

  addNode(type: string): FlowNode {
    const node = this.facade.addNode({ type });
    return mapCanvasNodeToFlowNode(node);
  }

  addNodeFromTemplate(template: any): FlowNode {
    const node = this.facade.addNode({
      type: template?.type ?? 'custom',
      label: template?.label,
      data: template?.data ?? {},
      inputs: mapTemplatePorts(template?.inputs, 'input'),
      outputs: mapTemplatePorts(template?.outputs, 'output')
    });
    return mapCanvasNodeToFlowNode(node);
  }

  focusNodeById(nodeId: string): void {
    const node = this.latestSnapshot.nodes.find((n) => n.id === nodeId);
    if (!node) {
      return;
    }

    const rect = this.hostElement.nativeElement.getBoundingClientRect();
    const viewport = this.viewport.getSnapshot();
    const width = node.width ?? 260;
    const height = node.height ?? 160;
    const centerX = node.position.x + width / 2;
    const centerY = node.position.y + height / 2;

    const offsetX = rect.width / 2 - centerX * viewport.zoom;
    const offsetY = rect.height / 2 - centerY * viewport.zoom;

    this.viewport.setViewport({ offsetX, offsetY });
  }

  // Internal event handlers ----------------------------------------------------

  onNodeOpen(nodeId: string): void {
    const node = this.latestSnapshot.nodes.find((n) => n.id === nodeId);
    if (node) {
      this.nodeDoubleClicked.emit(mapCanvasNodeToFlowNode(node));
    }
  }

  clearSelection(): void {
    this.facade.clearSelection();
  }

  getSelectionBounds(): NodeInspectorRect | null {
    if (!this.latestSelection.nodeIds.length) {
      return null;
    }

    const nodes = this.latestSelection.nodeIds
      .map((id) => this.latestSnapshot.nodes.find((node) => node.id === id))
      .filter((node): node is CanvasSnapshot['nodes'][number] => Boolean(node));

    if (!nodes.length) {
      return null;
    }

    const bounds = computeSelectionBounds(nodes);
    if (!bounds) {
      return null;
    }

    const { zoom, offsetX, offsetY } = this.latestViewport;
    const left = offsetX + bounds.minX * zoom;
    const top = offsetY + bounds.minY * zoom;
    const width = (bounds.maxX - bounds.minX) * zoom;
    const height = (bounds.maxY - bounds.minY) * zoom;

    return {
      top,
      left,
      width,
      height,
      right: left + width,
      bottom: top + height
    };
  }

  private emitSelectionEvent(): void {
    const event = this.buildSelectionEvent();

    if (!event) {
      if (this.lastEmittedSelectionId !== null) {
        this.lastEmittedSelectionId = null;
        this.nodeSelected.emit(null);
      }
      return;
    }

    this.lastEmittedSelectionId = event.node.id;
    this.nodeSelected.emit(event);
  }

  private buildSelectionEvent(): FlowNodeSelectionEvent | null {
    const activeId = this.latestSelection.nodeIds[this.latestSelection.nodeIds.length - 1];
    if (!activeId) {
      return null;
    }

    const canvasNode = this.latestSnapshot.nodes.find((node) => node.id === activeId);
    if (!canvasNode) {
      return null;
    }

    const flowNode = mapCanvasNodeToFlowNode(canvasNode);
    const bounds = this.getSelectionBounds();
    const position = bounds ?? mapCanvasNodeToViewportRect(canvasNode, this.latestViewport);

    return {
      node: flowNode,
      position,
      bounds
    };
  }

  private applyGridStyles(state: FlowCanvasLayoutState): void {
    const host = this.hostElement?.nativeElement;
    if (!host) {
      return;
    }

    const view = host.querySelector('.canvas-view') as HTMLElement | null;
    if (!view) {
      return;
    }

    if (state.showGrid) {
      const opacity = clampOpacity(state.gridOpacity);
      const color = `rgba(148, 163, 184, ${opacity})`;
      view.style.backgroundImage = `
        linear-gradient(${color} 1px, transparent 1px),
        linear-gradient(90deg, ${color} 1px, transparent 1px),
        ${BASE_CANVAS_BACKGROUND}
      `;
      view.style.backgroundSize = `${state.gridSize}px ${state.gridSize}px, ${state.gridSize}px ${state.gridSize}px, cover`;
      view.style.backgroundPosition = '0 0, 0 0, center';
    } else {
      view.style.backgroundImage = BASE_CANVAS_BACKGROUND;
      view.style.removeProperty('backgroundSize');
      view.style.removeProperty('backgroundPosition');
    }
  }
}

function mapTemplatePorts(raw: any, direction: 'input' | 'output') {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw.map((port: any, index: number) => {
    const id = port?.id ?? `${direction}-${index}`;
    const label = port?.label ?? port?.name ?? `${direction === 'input' ? 'In' : 'Out'} ${index + 1}`;
    const dataType = typeof port?.dataType === 'string' ? port.dataType : port?.datatype;
    const required = typeof port?.required === 'boolean' ? port.required : undefined;
    const connected = typeof port?.connected === 'boolean' ? port.connected : undefined;
    let capacity = coerceNumber(port?.capacity ?? port?.maxConnections);
    if (port?.multiple === true) {
      capacity = capacity ?? -1;
    }
    const metadata = port?.metadata && typeof port.metadata === 'object' && !Array.isArray(port.metadata)
      ? { ...port.metadata }
      : undefined;

    return {
      id,
      label,
      direction,
      dataType,
      required,
      connected,
      capacity,
      metadata
    };
  });
}

function coerceNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = Number(value);
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }
  return undefined;
}

function clampOpacity(value: number): number {
  if (!Number.isFinite(value)) {
    return 0.12;
  }
  return Math.min(Math.max(value, 0), 1);
}

function computeNodeBounds(nodes: CanvasSnapshot['nodes']) {
  const minX = Math.min(...nodes.map((n) => n.position.x));
  const minY = Math.min(...nodes.map((n) => n.position.y));
  const maxX = Math.max(...nodes.map((n) => n.position.x + (n.width ?? DEFAULT_NODE_WIDTH)));
  const maxY = Math.max(...nodes.map((n) => n.position.y + (n.height ?? DEFAULT_NODE_HEIGHT)));
  return { minX, minY, maxX, maxY };
}

function computeSelectionBounds(nodes: CanvasSnapshot['nodes']):
  | { minX: number; minY: number; maxX: number; maxY: number }
  | null {
  if (!nodes.length) {
    return null;
  }

  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const node of nodes) {
    minX = Math.min(minX, node.position.x);
    minY = Math.min(minY, node.position.y);
    maxX = Math.max(maxX, node.position.x + (node.width ?? DEFAULT_NODE_WIDTH));
    maxY = Math.max(maxY, node.position.y + (node.height ?? DEFAULT_NODE_HEIGHT));
  }

  if (!isFinite(minX) || !isFinite(minY) || !isFinite(maxX) || !isFinite(maxY)) {
    return null;
  }

  return { minX, minY, maxX, maxY };
}

function mapCanvasNodeToViewportRect(
  node: CanvasSnapshot['nodes'][number],
  viewport: CanvasViewport
): NodeInspectorRect {
  const width = (node.width ?? DEFAULT_NODE_WIDTH) * viewport.zoom;
  const height = (node.height ?? DEFAULT_NODE_HEIGHT) * viewport.zoom;
  const left = viewport.offsetX + node.position.x * viewport.zoom;
  const top = viewport.offsetY + node.position.y * viewport.zoom;

  return {
    top,
    left,
    width,
    height,
    right: left + width,
    bottom: top + height
  };
}
