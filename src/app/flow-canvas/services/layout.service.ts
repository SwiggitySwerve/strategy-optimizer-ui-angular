import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { distinctUntilChanged, takeUntil } from 'rxjs/operators';

import { FlowCanvasFacade } from './flow-canvas.facade';
import { ViewportControlService } from './viewport-control.service';
import { CanvasNode } from '../models/canvas.types';

export interface FlowCanvasLayoutState {
  gridSize: number;
  snapToGrid: boolean;
  snapToNodes: boolean;
  showGrid: boolean;
  gridOpacity: number;
  zoomLevel: number;
  offsetX: number;
  offsetY: number;
}

export interface CanvasNodeGroup {
  id: string;
  label: string;
  nodeIds: string[];
  bounds: { x: number; y: number; width: number; height: number };
  createdAt: string;
}

const DEFAULT_LAYOUT_STATE: FlowCanvasLayoutState = {
  gridSize: 24,
  snapToGrid: true,
  snapToNodes: false,
  showGrid: true,
  gridOpacity: 0.12,
  zoomLevel: 1,
  offsetX: 0,
  offsetY: 0
};

const DEFAULT_NODE_WIDTH = 260;
const DEFAULT_NODE_HEIGHT = 160;

@Injectable({ providedIn: 'root' })
export class FlowCanvasLayoutService implements OnDestroy {
  private readonly destroy$ = new Subject<void>();

  private readonly layoutState$ = new BehaviorSubject<FlowCanvasLayoutState>(DEFAULT_LAYOUT_STATE);
  readonly state$ = this.layoutState$.asObservable();

  private readonly groups$ = new BehaviorSubject<CanvasNodeGroup[]>([]);
  readonly groupsState$ = this.groups$.asObservable();

  private lastViewport?: { zoom: number; offsetX: number; offsetY: number };

  constructor(
    private readonly facade: FlowCanvasFacade,
    private readonly viewport: ViewportControlService
  ) {
    this.facade.metadata$
      .pipe(takeUntil(this.destroy$))
      .subscribe((metadata) => {
        const layout = extractLayoutState(metadata);

        if (!layoutStateEquals(this.layoutState$.value, layout)) {
          this.layoutState$.next(layout);
        }

        this.lastViewport = {
          zoom: layout.zoomLevel,
          offsetX: layout.offsetX,
          offsetY: layout.offsetY
        };

        const groups = Array.isArray((metadata as any)?.groups)
          ? ((metadata as any).groups as CanvasNodeGroup[]).filter(isValidGroup).map(cloneGroup)
          : [];
        this.groups$.next(groups);
      });

    this.viewport.state$
      .pipe(
        takeUntil(this.destroy$),
        distinctUntilChanged(
          (a, b) => a.zoom === b.zoom && a.offsetX === b.offsetX && a.offsetY === b.offsetY
        )
      )
      .subscribe((viewportState) => {
        this.lastViewport = {
          zoom: viewportState.zoom,
          offsetX: viewportState.offsetX,
          offsetY: viewportState.offsetY
        };

        const current = this.layoutState$.value;
        if (current.zoomLevel !== viewportState.zoom) {
          this.layoutState$.next({ ...current, zoomLevel: viewportState.zoom });
        }

        this.persistLayoutState({
          zoomLevel: viewportState.zoom,
          offsetX: viewportState.offsetX,
          offsetY: viewportState.offsetY
        });
      });
  }

  get stateSnapshot(): FlowCanvasLayoutState {
    return this.layoutState$.value;
  }

  snapPosition(position: { x: number; y: number }): { x: number; y: number } {
    const state = this.layoutState$.value;
    if (!state.snapToGrid || state.gridSize <= 0) {
      return position;
    }

    const size = state.gridSize;
    return {
      x: Math.round(position.x / size) * size,
      y: Math.round(position.y / size) * size
    };
  }

  toggleSnapToGrid(enabled?: boolean): void {
    const state = this.layoutState$.value;
    const nextValue = typeof enabled === 'boolean' ? enabled : !state.snapToGrid;
    if (state.snapToGrid === nextValue) {
      return;
    }

    this.persistLayoutState({ snapToGrid: nextValue }, { label: nextValue ? 'Enable grid snap' : 'Disable grid snap' });
  }

  setGridVisibility(visible: boolean): void {
    if (this.layoutState$.value.showGrid === visible) {
      return;
    }

    this.persistLayoutState({ showGrid: visible }, { label: visible ? 'Show grid' : 'Hide grid' });
  }

  setGridSize(size: number): void {
    if (!Number.isFinite(size) || size <= 0) {
      return;
    }

    if (this.layoutState$.value.gridSize === size) {
      return;
    }

    this.persistLayoutState({ gridSize: Math.max(4, Math.round(size)) }, { label: 'Change grid size' });
  }

  setGridOpacity(opacity: number): void {
    const safeOpacity = Math.min(Math.max(opacity, 0), 1);
    if (this.layoutState$.value.gridOpacity === safeOpacity) {
      return;
    }

    this.persistLayoutState({ gridOpacity: safeOpacity }, { label: 'Adjust grid opacity' });
  }

  alignSelection(alignment: 'left' | 'centerX' | 'right' | 'top' | 'middle' | 'bottom'): void {
    const nodes = this.getSelectedNodes();
    if (nodes.length < 2) {
      return;
    }

    const updates = new Map<string, { x: number; y: number }>();

    switch (alignment) {
      case 'left': {
        const minX = Math.min(...nodes.map((node) => node.position.x));
        nodes.forEach((node) => updates.set(node.id, { x: this.snapPosition({ x: minX, y: 0 }).x, y: node.position.y }));
        break;
      }
      case 'centerX': {
        const centers = nodes.map((node) => node.position.x + getNodeWidth(node) / 2);
        const target = centers.reduce((sum, value) => sum + value, 0) / centers.length;
        nodes.forEach((node) => {
          const x = target - getNodeWidth(node) / 2;
          updates.set(node.id, { x: this.snapPosition({ x, y: 0 }).x, y: node.position.y });
        });
        break;
      }
      case 'right': {
        const maxX = Math.max(...nodes.map((node) => node.position.x + getNodeWidth(node)));
        nodes.forEach((node) => {
          const x = maxX - getNodeWidth(node);
          updates.set(node.id, { x: this.snapPosition({ x, y: 0 }).x, y: node.position.y });
        });
        break;
      }
      case 'top': {
        const minY = Math.min(...nodes.map((node) => node.position.y));
        nodes.forEach((node) => updates.set(node.id, { x: node.position.x, y: this.snapPosition({ x: 0, y: minY }).y }));
        break;
      }
      case 'middle': {
        const centers = nodes.map((node) => node.position.y + getNodeHeight(node) / 2);
        const target = centers.reduce((sum, value) => sum + value, 0) / centers.length;
        nodes.forEach((node) => {
          const y = target - getNodeHeight(node) / 2;
          updates.set(node.id, { x: node.position.x, y: this.snapPosition({ x: 0, y }).y });
        });
        break;
      }
      case 'bottom': {
        const maxY = Math.max(...nodes.map((node) => node.position.y + getNodeHeight(node)));
        nodes.forEach((node) => {
          const y = maxY - getNodeHeight(node);
          updates.set(node.id, { x: node.position.x, y: this.snapPosition({ x: 0, y }).y });
        });
        break;
      }
    }

    this.applyNodePositionUpdates(updates, 'Align selection');
  }

  distributeSelection(axis: 'horizontal' | 'vertical'): void {
    const nodes = this.getSelectedNodes();
    if (nodes.length < 3) {
      return;
    }

    const sorted = [...nodes].sort((a, b) =>
      axis === 'horizontal' ? a.position.x - b.position.x : a.position.y - b.position.y
    );

    const first = sorted[0];
    const last = sorted[sorted.length - 1];

    const firstStart = axis === 'horizontal' ? first.position.x : first.position.y;
    const firstSize = axis === 'horizontal' ? getNodeWidth(first) : getNodeHeight(first);
    const lastSize = axis === 'horizontal' ? getNodeWidth(last) : getNodeHeight(last);
    const lastEnd =
      (axis === 'horizontal' ? last.position.x : last.position.y) + (axis === 'horizontal' ? getNodeWidth(last) : getNodeHeight(last));

    const totalSpan = lastEnd - firstStart;
    if (totalSpan <= 0) {
      return;
    }

    const interiorSize = sorted
      .slice(1, sorted.length - 1)
      .reduce(
        (acc, node) => acc + (axis === 'horizontal' ? getNodeWidth(node) : getNodeHeight(node)),
        0
      );

    const availableSpace = totalSpan - firstSize - lastSize - interiorSize;
    const gap = availableSpace / (sorted.length - 1);
    const updates = new Map<string, { x: number; y: number }>();

    let cursor = firstStart + firstSize + gap;
    for (let index = 1; index < sorted.length - 1; index += 1) {
      const targetNode = sorted[index];

      if (axis === 'horizontal') {
        const x = this.snapPosition({ x: cursor, y: 0 }).x;
        updates.set(targetNode.id, { x, y: targetNode.position.y });
        cursor = x + getNodeWidth(targetNode) + gap;
      } else {
        const y = this.snapPosition({ x: 0, y: cursor }).y;
        updates.set(targetNode.id, { x: targetNode.position.x, y });
        cursor = y + getNodeHeight(targetNode) + gap;
      }
    }

    this.applyNodePositionUpdates(updates, axis === 'horizontal' ? 'Distribute horizontally' : 'Distribute vertically');
  }

  snapSelectionToGrid(): void {
    const nodes = this.getSelectedNodes();
    if (!nodes.length) {
      return;
    }

    const updates = new Map<string, { x: number; y: number }>();
    nodes.forEach((node) => updates.set(node.id, this.snapPosition(node.position)));
    this.applyNodePositionUpdates(updates, 'Snap selection to grid');
  }

  groupSelection(label?: string): void {
    const nodes = this.getSelectedNodes();
    if (nodes.length < 2) {
      return;
    }

    const bounds = computeBounds(nodes);
    const groups = this.groups$.value;
    const groupLabel = label?.trim() || `Group ${groups.length + 1}`;

    const group: CanvasNodeGroup = {
      id: `group-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label: groupLabel,
      nodeIds: nodes.map((node) => node.id),
      bounds,
      createdAt: new Date().toISOString()
    };

    this.groups$.next([...groups, group]);
    this.facade.updateMetadata((metadata) => {
      const existing = Array.isArray((metadata as any)?.groups)
        ? ((metadata as any).groups as CanvasNodeGroup[]).map(cloneGroup)
        : [];
      existing.push(group);
      return { ...metadata, groups: existing };
    }, { label: 'Create node group' });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.layoutState$.complete();
    this.groups$.complete();
  }

  private getSelectedNodes(): CanvasNode[] {
    const selection = this.facade.getSelection();
    if (!selection.nodeIds.length) {
      return [];
    }

    const snapshot = this.facade.getSnapshot();
    const nodeMap = new Map(snapshot.nodes.map((node) => [node.id, node] as const));
    return selection.nodeIds
      .map((id) => nodeMap.get(id))
      .filter((node): node is CanvasNode => Boolean(node));
  }

  private applyNodePositionUpdates(updates: Map<string, { x: number; y: number }>, label: string): void {
    if (!updates.size) {
      return;
    }

    const nodeIds = Array.from(updates.keys());
    this.facade.updateNodes(nodeIds, (node) => {
      const nextPosition = updates.get(node.id);
      if (!nextPosition) {
        return node;
      }

      if (node.position.x === nextPosition.x && node.position.y === nextPosition.y) {
        return node;
      }

      return {
        ...node,
        position: nextPosition
      };
    }, { label });
  }

  private persistLayoutState(partial: Partial<FlowCanvasLayoutState>, options?: { label?: string }): void {
    const current = this.layoutState$.value;
    const next: FlowCanvasLayoutState = {
      ...current,
      ...partial
    };

    if (!layoutStateEquals(current, next)) {
      this.layoutState$.next(next);
    }

    const layoutMetadata: Record<string, any> = {
      gridSize: next.gridSize,
      snapToGrid: next.snapToGrid,
      snapToNodes: next.snapToNodes,
      showGrid: next.showGrid,
      gridOpacity: next.gridOpacity,
      zoom: next.zoomLevel,
      offsetX: next.offsetX,
      offsetY: next.offsetY
    };

    if (this.lastViewport) {
      layoutMetadata['zoom'] = this.lastViewport.zoom;
      layoutMetadata['offsetX'] = this.lastViewport.offsetX;
      layoutMetadata['offsetY'] = this.lastViewport.offsetY;
    }

    this.facade.updateMetadata(
      (metadata) => ({
        ...metadata,
        layout: {
          ...(metadata?.['layout'] ?? {}),
          ...layoutMetadata
        }
      }),
      { label: options?.label ?? 'Update layout settings', persist: true }
    );
  }
}

function getNodeWidth(node: CanvasNode): number {
  return node.width ?? (node.data as any)?.width ?? DEFAULT_NODE_WIDTH;
}

function getNodeHeight(node: CanvasNode): number {
  return node.height ?? (node.data as any)?.height ?? DEFAULT_NODE_HEIGHT;
}

function computeBounds(nodes: CanvasNode[]): { x: number; y: number; width: number; height: number } {
  const minX = Math.min(...nodes.map((node) => node.position.x));
  const minY = Math.min(...nodes.map((node) => node.position.y));
  const maxX = Math.max(...nodes.map((node) => node.position.x + getNodeWidth(node)));
  const maxY = Math.max(...nodes.map((node) => node.position.y + getNodeHeight(node)));

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY
  };
}

function layoutStateEquals(a: FlowCanvasLayoutState, b: FlowCanvasLayoutState): boolean {
  return (
    a.gridSize === b.gridSize &&
    a.snapToGrid === b.snapToGrid &&
    a.snapToNodes === b.snapToNodes &&
    a.showGrid === b.showGrid &&
    a.gridOpacity === b.gridOpacity &&
    a.zoomLevel === b.zoomLevel &&
    a.offsetX === b.offsetX &&
    a.offsetY === b.offsetY
  );
}

function extractLayoutState(metadata?: Record<string, any>): FlowCanvasLayoutState {
  const layout = metadata?.['layout'] as Record<string, any> | undefined;

  return {
    gridSize: typeof layout?.['gridSize'] === 'number' ? layout['gridSize'] : DEFAULT_LAYOUT_STATE.gridSize,
    snapToGrid:
      typeof layout?.['snapToGrid'] === 'boolean' ? layout['snapToGrid'] : DEFAULT_LAYOUT_STATE.snapToGrid,
    snapToNodes:
      typeof layout?.['snapToNodes'] === 'boolean' ? layout['snapToNodes'] : DEFAULT_LAYOUT_STATE.snapToNodes,
    showGrid: typeof layout?.['showGrid'] === 'boolean' ? layout['showGrid'] : DEFAULT_LAYOUT_STATE.showGrid,
    gridOpacity:
      typeof layout?.['gridOpacity'] === 'number' ? layout['gridOpacity'] : DEFAULT_LAYOUT_STATE.gridOpacity,
    zoomLevel:
      typeof layout?.['zoom'] === 'number'
        ? layout['zoom']
        : typeof layout?.['zoomLevel'] === 'number'
          ? layout['zoomLevel']
          : DEFAULT_LAYOUT_STATE.zoomLevel,
    offsetX: typeof layout?.['offsetX'] === 'number' ? layout['offsetX'] : DEFAULT_LAYOUT_STATE.offsetX,
    offsetY: typeof layout?.['offsetY'] === 'number' ? layout['offsetY'] : DEFAULT_LAYOUT_STATE.offsetY
  };
}

function isValidGroup(group: CanvasNodeGroup | undefined): group is CanvasNodeGroup {
  return Boolean(group && Array.isArray(group.nodeIds) && typeof group.id === 'string' && typeof group.label === 'string');
}

function cloneGroup(group: CanvasNodeGroup): CanvasNodeGroup {
  return {
    id: group.id,
    label: group.label,
    nodeIds: [...group.nodeIds],
    bounds: { ...group.bounds },
    createdAt: group.createdAt
  };
}

