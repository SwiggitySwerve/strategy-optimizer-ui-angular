import { Injectable, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import { BehaviorSubject, Subject, combineLatest } from 'rxjs';
import { debounceTime, distinctUntilChanged, map, takeUntil } from 'rxjs/operators';

import { AppState } from '../../store/app.state';
import * as StrategiesSelectors from '../../store/selectors/strategies.selectors';
import * as StrategiesActions from '../../store/actions/strategies.actions';
import {
  CanvasChange,
  CanvasEdge,
  CanvasNode,
  CanvasSelection,
  CanvasSnapshot,
  CanvasViewport,
  PortDirection,
  PortSelection,
  mapCanvasSnapshotToFlowData,
  mapFlowDataToCanvasSnapshot
} from '../models/canvas.types';
import { FlowCanvasHistoryService } from './flow-canvas-history.service';
import { ViewportControlService } from './viewport-control.service';

interface NodeSelectionChange {
  nodeId: string;
  multi?: boolean;
  additive?: boolean;
}

interface NodePositionChange {
  nodeId: string;
  position: { x: number; y: number };
  preview?: boolean;
}

@Injectable({ providedIn: 'root' })
export class FlowCanvasFacade implements OnDestroy {
  private snapshot$ = new BehaviorSubject<CanvasSnapshot>({ nodes: [], edges: [], metadata: {} });
  private selection$ = new BehaviorSubject<CanvasSelection>({ nodeIds: [], edgeIds: [], activePort: null });
  private canvasChanged$ = new Subject<CanvasChange>();
  private persistTrigger$ = new Subject<CanvasSnapshot>();
  private destroy$ = new Subject<void>();

  private strategyId?: string;
  private hydrating = false;
  private idSeed = 0;

  readonly nodes$ = this.snapshot$.pipe(map((snapshot) => snapshot.nodes));
  readonly edges$ = this.snapshot$.pipe(map((snapshot) => snapshot.edges));
  readonly metadata$ = this.snapshot$.pipe(map((snapshot) => snapshot.metadata ?? {}));
  readonly selectionChanges$ = this.selection$.asObservable();
  readonly viewport$ = this.viewport.state$;
  readonly canvasChanges$ = this.canvasChanged$.asObservable();

  readonly viewModel$ = combineLatest([this.snapshot$, this.selection$, this.viewport.state$]).pipe(
    map(([snapshot, selection, viewport]) => ({ snapshot, selection, viewport })),
    distinctUntilChanged((a, b) =>
      shallowEqualSnapshots(a.snapshot, b.snapshot) &&
      shallowEqualSelection(a.selection, b.selection) &&
      shallowEqualViewport(a.viewport, b.viewport)
    )
  );

  constructor(
    private readonly store: Store<AppState>,
    private readonly history: FlowCanvasHistoryService,
    private readonly viewport: ViewportControlService
  ) {
    this.store.select(StrategiesSelectors.selectSelectedStrategy)
      .pipe(takeUntil(this.destroy$))
      .subscribe((strategy) => {
        this.strategyId = strategy?.id;
      });

    this.store.select(StrategiesSelectors.selectSelectedStrategyFlow)
      .pipe(takeUntil(this.destroy$))
      .pipe(map((flow) => mapFlowDataToCanvasSnapshot(flow)))
      .pipe(distinctUntilChanged((prev, next) => shallowEqualSnapshots(prev, next)))
      .subscribe((snapshot) => {
        this.hydrating = true;
        this.snapshot$.next(snapshot);
        this.history.reset(snapshot);
        this.selection$.next({ nodeIds: [], edgeIds: [], activePort: null });
        const viewport = extractViewportFromMetadata(snapshot.metadata);
        if (viewport) {
          this.viewport.reset(viewport);
        } else {
          this.viewport.reset();
        }
        this.hydrating = false;
      });

    this.persistTrigger$
      .pipe(takeUntil(this.destroy$))
      .pipe(debounceTime(200))
      .subscribe((snapshot) => this.persistSnapshot(snapshot));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getSnapshot(): CanvasSnapshot {
    return this.snapshot$.value;
  }

  getSelection(): CanvasSelection {
    return this.selection$.value;
  }

  selectNode(change: NodeSelectionChange): void {
    const selection = new Set(this.selection$.value.nodeIds);

    if (change.multi || change.additive) {
      if (selection.has(change.nodeId) && change.additive) {
        selection.delete(change.nodeId);
      } else {
        selection.add(change.nodeId);
      }
    } else {
      selection.clear();
      selection.add(change.nodeId);
    }

    this.selection$.next({
      nodeIds: Array.from(selection),
      edgeIds: [],
      activePort: null
    });
  }

  clearSelection(): void {
    this.selection$.next({ nodeIds: [], edgeIds: [], activePort: null });
  }

  updateNodePosition(change: NodePositionChange): void {
    if (change.preview) {
      const next = cloneSnapshotWithNodePosition(this.snapshot$.value, change.nodeId, change.position);
      this.snapshot$.next(next);
      return;
    }

    this.applySnapshot(
      (snapshot) => cloneSnapshotWithNodePosition(snapshot, change.nodeId, change.position),
      { label: 'Move node' }
    );
  }

  beginConnection(port: PortSelection): void {
    this.selection$.next({
      ...this.selection$.value,
      activePort: port
    });
  }

  completeConnection(target: PortSelection): void {
    const active = this.selection$.value.activePort;
    if (!active) {
      return;
    }

    if (active.nodeId === target.nodeId || active.direction === target.direction) {
      this.selection$.next({ ...this.selection$.value, activePort: null });
      return;
    }

    const source = active.direction === 'output' ? active : target;
    const destination = active.direction === 'output' ? target : active;

    this.applySnapshot(
      (snapshot) => {
        const nextEdge: CanvasEdge = {
          id: this.generateEdgeId(source.nodeId, destination.nodeId, source.portId, destination.portId),
          source: source.nodeId,
          target: destination.nodeId,
          sourcePort: source.portId,
          targetPort: destination.portId
        };

        const filtered = snapshot.edges.filter((edge) => edge.id !== nextEdge.id);
        return { ...snapshot, edges: [...filtered, nextEdge] };
      },
      { label: 'Create connection' }
    );

    this.selection$.next({
      ...this.selection$.value,
      activePort: null
    });
  }

  cancelConnection(): void {
    this.selection$.next({
      ...this.selection$.value,
      activePort: null
    });
  }

  connectPorts(source: PortSelection, target: PortSelection): CanvasEdge | null {
    const from = source.direction === 'output' ? source : target;
    const to = source.direction === 'output' ? target : source;

    if (from.direction === to.direction || from.nodeId === to.nodeId) {
      return null;
    }

    let created: CanvasEdge | null = null;

    this.applySnapshot(
      (snapshot) => {
        const edge: CanvasEdge = {
          id: this.generateEdgeId(from.nodeId, to.nodeId, from.portId, to.portId),
          source: from.nodeId,
          target: to.nodeId,
          sourcePort: from.portId,
          targetPort: to.portId
        };

        const existing = snapshot.edges.find((current) => current.id === edge.id);
        if (existing && edgesEqual(existing, edge)) {
          created = existing;
          return snapshot;
        }

        created = edge;
        const filtered = snapshot.edges.filter((current) => current.id !== edge.id);
        return { ...snapshot, edges: [...filtered, edge] };
      },
      { label: 'Create connection' }
    );

    this.selection$.next({
      ...this.selection$.value,
      activePort: null
    });

    return created;
  }

  removeEdge(edgeId: string): void {
    if (!edgeId) {
      return;
    }

    let removed = false;

    this.applySnapshot(
      (snapshot) => {
        if (!snapshot.edges.some((edge) => edge.id === edgeId)) {
          return snapshot;
        }

        removed = true;
        return {
          ...snapshot,
          edges: snapshot.edges.filter((edge) => edge.id !== edgeId)
        };
      },
      { label: 'Remove connection' }
    );

    if (removed) {
      const selection = this.selection$.value;
      if (selection.edgeIds.includes(edgeId)) {
        this.selection$.next({
          ...selection,
          edgeIds: selection.edgeIds.filter((id) => id !== edgeId)
        });
      }
    }
  }

  setSelection(selection: Partial<CanvasSelection>): void {
    const current = this.selection$.value;
    const next: CanvasSelection = {
      nodeIds: selection.nodeIds ?? [],
      edgeIds: selection.edgeIds ?? [],
      activePort: selection.activePort ?? null
    };

    if (
      arrayEqual(current.nodeIds, next.nodeIds) &&
      arrayEqual(current.edgeIds, next.edgeIds) &&
      portsEqual(current.activePort, next.activePort)
    ) {
      return;
    }

    this.selection$.next(next);
  }

  deleteSelection(): void {
    const selection = this.selection$.value;
    if (!selection.nodeIds.length && !selection.edgeIds.length) {
      return;
    }

    this.applySnapshot(
      (snapshot) => {
        const nodeIds = new Set(selection.nodeIds);
        const edgeIds = new Set(selection.edgeIds);
        const nodes = snapshot.nodes.filter((node) => !nodeIds.has(node.id));
        const edges = snapshot.edges.filter((edge) => {
          if (edgeIds.has(edge.id)) {
            return false;
          }
          return !nodeIds.has(edge.source) && !nodeIds.has(edge.target);
        });
        return { ...snapshot, nodes, edges };
      },
      { label: 'Delete selection' }
    );

    this.selection$.next({ nodeIds: [], edgeIds: [], activePort: null });
  }

  duplicateSelection(): void {
    const selection = this.selection$.value;
    if (!selection.nodeIds.length) {
      return;
    }

    const newIds: string[] = [];
    this.applySnapshot(
      (snapshot) => duplicateNodes(snapshot, selection.nodeIds, () => this.generateNodeId(), newIds),
      { label: 'Duplicate nodes' }
    );

    if (newIds.length) {
      this.selection$.next({ nodeIds: newIds, edgeIds: [], activePort: null });
    }
  }

  renameNode(nodeId: string, label: string): void {
    const trimmed = label.trim();
    if (!trimmed) {
      return;
    }

    this.applySnapshot(
      (snapshot) => ({
        ...snapshot,
        nodes: snapshot.nodes.map((node) => (node.id === nodeId ? { ...node, label: trimmed } : node))
      }),
      { label: 'Rename node' }
    );
  }

  addNode(partial: Partial<CanvasNode> & { type: string; label?: string }): CanvasNode {
    const node: CanvasNode = {
      id: partial.id ?? this.generateNodeId(),
      type: partial.type,
      label: partial.label ?? `New ${partial.type}`,
      position: partial.position ?? computeDefaultPosition(this.viewport.getSnapshot()),
      data: partial.data ?? {},
      inputs: partial.inputs ?? [],
      outputs: partial.outputs ?? [createDefaultPort('output')],
      width: partial.width,
      height: partial.height
    };

    this.applySnapshot(
      (snapshot) => ({ ...snapshot, nodes: [...snapshot.nodes, node] }),
      { label: 'Add node' }
    );

    this.selection$.next({ nodeIds: [node.id], edgeIds: [], activePort: null });
    return node;
  }

  setSnapshot(snapshot: CanvasSnapshot): void {
    this.applySnapshot(() => snapshot, { pushHistory: false, persist: false, emitChange: false });
    this.history.reset(snapshot);
  }

  getCanvasChange(): CanvasChange {
    return this.snapshot$.value;
  }

  undo(): void {
    const snapshot = this.history.undo();
    if (!snapshot) {
      return;
    }

    this.snapshot$.next(snapshot);
    this.canvasChanged$.next(snapshot);
    this.selection$.next({ nodeIds: [], edgeIds: [], activePort: null });
    if (!this.hydrating) {
      this.persistTrigger$.next(snapshot);
    }
  }

  redo(): void {
    const snapshot = this.history.redo();
    if (!snapshot) {
      return;
    }

    this.snapshot$.next(snapshot);
    this.canvasChanged$.next(snapshot);
    this.selection$.next({ nodeIds: [], edgeIds: [], activePort: null });
    if (!this.hydrating) {
      this.persistTrigger$.next(snapshot);
    }
  }

  zoomIn(): void {
    this.viewport.zoomIn();
  }

  zoomOut(): void {
    this.viewport.zoomOut();
  }

  panBy(deltaX: number, deltaY: number): void {
    this.viewport.panBy(deltaX, deltaY);
  }

  updateNodes(
    nodeIds: string[],
    mutator: (node: CanvasNode) => CanvasNode,
    options?: { label?: string; persist?: boolean }
  ): void {
    if (!nodeIds.length) {
      return;
    }

    const idSet = new Set(nodeIds);

    this.applySnapshot(
      (snapshot) => {
        let changed = false;
        const nodes = snapshot.nodes.map((node) => {
          if (!idSet.has(node.id)) {
            return node;
          }
          const next = mutator(node);
          if (next !== node) {
            changed = true;
          }
          return next;
        });

        if (!changed) {
          return snapshot;
        }

        return { ...snapshot, nodes };
      },
      {
        label: options?.label ?? 'Update nodes',
        persist: options?.persist ?? true
      }
    );
  }

  updateMetadata(
    update: Record<string, any> | ((metadata: Record<string, any>) => Record<string, any>),
    options?: { label?: string; persist?: boolean }
  ): void {
    this.applySnapshot(
      (snapshot) => {
        const current = snapshot.metadata ?? {};
        const next =
          typeof update === 'function'
            ? update(current)
            : mergeMetadata(current, update);

        if (shallowEqualObjects(current, next)) {
          return snapshot;
        }

        return { ...snapshot, metadata: next };
      },
      {
        label: options?.label ?? 'Update metadata',
        pushHistory: false,
        persist: options?.persist ?? true
      }
    );
  }

  // Internal -----------------------------------------------------------------

  private applySnapshot(
    mutator: (snapshot: CanvasSnapshot) => CanvasSnapshot,
    options?: { label?: string; pushHistory?: boolean; persist?: boolean; emitChange?: boolean }
  ): void {
    const { label, pushHistory = true, persist = true, emitChange = true } = options ?? {};
    const current = this.snapshot$.value;
    const next = mutator(current);

    if (next === current) {
      return;
    }

    this.snapshot$.next(next);

    if (pushHistory) {
      this.history.push(next, label);
    }

    if (emitChange) {
      this.canvasChanged$.next(next);
    }

    if (persist && !this.hydrating) {
      this.persistTrigger$.next(next);
    }
  }

  private persistSnapshot(snapshot: CanvasSnapshot): void {
    if (!this.strategyId) {
      return;
    }

    this.store.dispatch(
      StrategiesActions.updateStrategyCanvas({
        strategyId: this.strategyId,
        canvas: mapCanvasSnapshotToFlowData(snapshot),
        source: 'manual'
      })
    );
  }

  private generateNodeId(): string {
    this.idSeed += 1;
    return `node-${Date.now()}-${this.idSeed}`;
  }

  private generateEdgeId(source: string, target: string, sourcePort?: string, targetPort?: string): string {
    return [source, sourcePort ?? 'out', target, targetPort ?? 'in'].join('::');
  }
}

function cloneSnapshotWithNodePosition(snapshot: CanvasSnapshot, nodeId: string, position: { x: number; y: number }): CanvasSnapshot {
  return {
    ...snapshot,
    nodes: snapshot.nodes.map((node) => (node.id === nodeId ? { ...node, position } : node))
  };
}

function duplicateNodes(
  snapshot: CanvasSnapshot,
  nodeIds: string[],
  generateId: () => string,
  collector?: string[]
): CanvasSnapshot {
  const selectedIds = new Set(nodeIds);
  const offset = 48;

  const clonedNodes: CanvasNode[] = [];
  const idMap = new Map<string, string>();

  for (const node of snapshot.nodes) {
    if (!selectedIds.has(node.id)) {
      continue;
    }

    const newId = generateId();
    idMap.set(node.id, newId);
    collector?.push(newId);
    clonedNodes.push({
      ...node,
      id: newId,
      position: {
        x: node.position.x + offset,
        y: node.position.y + offset
      }
    });
  }

  const clonedEdges: CanvasEdge[] = snapshot.edges
    .filter((edge) => selectedIds.has(edge.source) && selectedIds.has(edge.target))
    .map((edge) => ({
      ...edge,
      id: `${generateId()}-edge`,
      source: idMap.get(edge.source) ?? edge.source,
      target: idMap.get(edge.target) ?? edge.target
    }));

  return {
    ...snapshot,
    nodes: [...snapshot.nodes, ...clonedNodes],
    edges: [...snapshot.edges, ...clonedEdges]
  };
}

function computeDefaultPosition(viewport: CanvasViewport): { x: number; y: number } {
  const inverseZoom = viewport.zoom === 0 ? 1 : 1 / viewport.zoom;
  return {
    x: -viewport.offsetX * inverseZoom + 120,
    y: -viewport.offsetY * inverseZoom + 120
  };
}

function createDefaultPort(direction: PortDirection) {
  return {
    id: `${direction}-0`,
    label: direction === 'input' ? 'Input' : 'Output',
    direction,
    capacity: 1,
    required: direction === 'input' ? true : undefined,
    connected: false
  };
}

function edgesEqual(a: CanvasEdge, b: CanvasEdge): boolean {
  return (
    a.id === b.id &&
    a.source === b.source &&
    a.target === b.target &&
    a.sourcePort === b.sourcePort &&
    a.targetPort === b.targetPort
  );
}

function portsEqual(a: PortSelection | null | undefined, b: PortSelection | null | undefined): boolean {
  if (!a && !b) {
    return true;
  }
  if (!a || !b) {
    return false;
  }
  return a.nodeId === b.nodeId && a.portId === b.portId && a.direction === b.direction;
}

function shallowEqualSnapshots(a: CanvasSnapshot, b: CanvasSnapshot): boolean {
  if (a.nodes.length !== b.nodes.length || a.edges.length !== b.edges.length) {
    return false;
  }

  for (let i = 0; i < a.nodes.length; i += 1) {
    const nodeA = a.nodes[i];
    const nodeB = b.nodes[i];
    if (!nodeA || !nodeB) {
      return false;
    }
    if (
      nodeA.id !== nodeB.id ||
      nodeA.position.x !== nodeB.position.x ||
      nodeA.position.y !== nodeB.position.y ||
      nodeA.label !== nodeB.label ||
      nodeA.type !== nodeB.type
    ) {
      return false;
    }
  }

  for (let i = 0; i < a.edges.length; i += 1) {
    const edgeA = a.edges[i];
    const edgeB = b.edges[i];
    if (!edgeA || !edgeB) {
      return false;
    }
    if (
      edgeA.id !== edgeB.id ||
      edgeA.source !== edgeB.source ||
      edgeA.target !== edgeB.target ||
      edgeA.sourcePort !== edgeB.sourcePort ||
      edgeA.targetPort !== edgeB.targetPort
    ) {
      return false;
    }
  }

  return true;
}

function shallowEqualSelection(a: CanvasSelection, b: CanvasSelection): boolean {
  return (
    arrayEqual(a.nodeIds, b.nodeIds) &&
    arrayEqual(a.edgeIds, b.edgeIds) &&
    ((a.activePort && b.activePort &&
      a.activePort.nodeId === b.activePort.nodeId &&
      a.activePort.portId === b.activePort.portId &&
      a.activePort.direction === b.activePort.direction) || (!a.activePort && !b.activePort))
  );
}

function shallowEqualViewport(a: CanvasViewport, b: CanvasViewport): boolean {
  return a.zoom === b.zoom && a.offsetX === b.offsetX && a.offsetY === b.offsetY;
}

function arrayEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) {
    return false;
  }
  return a.every((value, index) => value === b[index]);
}

function extractViewportFromMetadata(
  metadata?: Record<string, any>
): Partial<CanvasViewport> | undefined {
  if (!metadata) {
    return undefined;
  }

  const layout = isPlainObject(metadata['layout']) ? (metadata['layout'] as Record<string, any>) : {};
  const viewportCandidate = isPlainObject(layout['viewport'])
    ? (layout['viewport'] as Record<string, any>)
    : isPlainObject(metadata['viewport'])
      ? (metadata['viewport'] as Record<string, any>)
      : {};

  const zoom = typeof layout['zoom'] === 'number' ? layout['zoom'] : typeof layout['zoomLevel'] === 'number' ? layout['zoomLevel'] : metadata['zoom'];
  const offsetX =
    typeof layout['offsetX'] === 'number'
      ? layout['offsetX']
      : typeof viewportCandidate['x'] === 'number'
        ? viewportCandidate['x']
        : viewportCandidate['offsetX'];
  const offsetY =
    typeof layout['offsetY'] === 'number'
      ? layout['offsetY']
      : typeof viewportCandidate['y'] === 'number'
        ? viewportCandidate['y']
        : viewportCandidate['offsetY'];

  const result: Partial<CanvasViewport> = {};
  if (typeof zoom === 'number' && !Number.isNaN(zoom)) {
    result.zoom = zoom;
  }
  if (typeof offsetX === 'number' && !Number.isNaN(offsetX)) {
    result.offsetX = offsetX;
  }
  if (typeof offsetY === 'number' && !Number.isNaN(offsetY)) {
    result.offsetY = offsetY;
  }

  return Object.keys(result).length ? result : undefined;
}

function mergeMetadata(current: Record<string, any>, patch: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = { ...current };

  for (const [key, value] of Object.entries(patch)) {
    if (isPlainObject(value) && isPlainObject(result[key])) {
      result[key] = mergeMetadata(result[key] as Record<string, any>, value as Record<string, any>);
      continue;
    }

    if (Array.isArray(value)) {
      result[key] = value.map((entry) => (isPlainObject(entry) ? mergeMetadata({}, entry as Record<string, any>) : entry));
      continue;
    }

    result[key] = value;
  }

  return result;
}

function shallowEqualObjects(a: Record<string, any>, b: Record<string, any>): boolean {
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);

  if (keysA.length !== keysB.length) {
    return false;
  }

  for (const key of keysA) {
    if (!Object.prototype.hasOwnProperty.call(b, key)) {
      return false;
    }

    const valueA = a[key];
    const valueB = b[key];

    if (isPlainObject(valueA) && isPlainObject(valueB)) {
      if (!shallowEqualObjects(valueA as Record<string, any>, valueB as Record<string, any>)) {
        return false;
      }
      continue;
    }

    if (Array.isArray(valueA) && Array.isArray(valueB)) {
      if (!arrayShallowEqual(valueA, valueB)) {
        return false;
      }
      continue;
    }

    if (valueA !== valueB) {
      return false;
    }
  }

  return true;
}

function arrayShallowEqual(a: any[], b: any[]): boolean {
  if (a.length !== b.length) {
    return false;
  }

  for (let index = 0; index < a.length; index += 1) {
    const valueA = a[index];
    const valueB = b[index];

    if (isPlainObject(valueA) && isPlainObject(valueB)) {
      if (!shallowEqualObjects(valueA as Record<string, any>, valueB as Record<string, any>)) {
        return false;
      }
      continue;
    }

    if (Array.isArray(valueA) && Array.isArray(valueB)) {
      if (!arrayShallowEqual(valueA, valueB)) {
        return false;
      }
      continue;
    }

    if (valueA !== valueB) {
      return false;
    }
  }

  return true;
}

function isPlainObject(value: unknown): value is Record<string, any> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
