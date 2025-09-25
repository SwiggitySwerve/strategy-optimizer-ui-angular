import { Injectable } from '@angular/core';
import { combineLatest } from 'rxjs';
import { distinctUntilChanged, map, shareReplay, tap } from 'rxjs/operators';

import { FlowNode } from '../../store/app.state';
import { CanvasNode, CanvasSelection, mapCanvasNodeToFlowNode } from '../models/canvas.types';
import { FlowCanvasFacade } from './flow-canvas.facade';

function nodesEqual(a: CanvasNode | null, b: CanvasNode | null): boolean {
  if (a === b) {
    return true;
  }
  if (!a || !b) {
    return false;
  }
  return (
    a.id === b.id &&
    a.label === b.label &&
    a.type === b.type &&
    a.data === b.data &&
    a.position.x === b.position.x &&
    a.position.y === b.position.y
  );
}

@Injectable({ providedIn: 'root' })
export class FlowCanvasPropertyService {
  private selectionSnapshot: CanvasSelection = { nodeIds: [], edgeIds: [], activePort: null };

  readonly selection$ = this.facade.selectionChanges$.pipe(
    tap((selection) => (this.selectionSnapshot = selection)),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  readonly selectionCount$ = this.selection$.pipe(map((selection) => selection.nodeIds.length));

  readonly selectedNodes$ = combineLatest([this.selection$, this.facade.nodes$]).pipe(
    map(([selection, nodes]) => {
      const nodeMap = new Map(nodes.map((node) => [node.id, node] as const));
      return selection.nodeIds
        .map((id) => nodeMap.get(id))
        .filter((node): node is CanvasNode => Boolean(node));
    }),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  readonly activeNode$ = this.selectedNodes$.pipe(
    map((nodes) => nodes[nodes.length - 1] ?? null),
    distinctUntilChanged(nodesEqual)
  );

  constructor(private readonly facade: FlowCanvasFacade) {}

  getSelectionSnapshot(): CanvasSelection {
    return this.selectionSnapshot;
  }

  getActiveNodeSnapshot(): CanvasNode | null {
    const activeId = this.selectionSnapshot.nodeIds[this.selectionSnapshot.nodeIds.length - 1];
    if (!activeId) {
      return null;
    }

    const snapshot = this.facade.getSnapshot();
    return snapshot.nodes.find((node) => node.id === activeId) ?? null;
  }

  updateNode(
    nodeId: string,
    updater: (node: CanvasNode) => CanvasNode,
    options?: { label?: string }
  ): void {
    this.facade.updateNodes([nodeId], updater, { label: options?.label ?? 'Update node properties' });
  }

  updateSelectedNode(
    updater: (node: CanvasNode) => CanvasNode,
    options?: { label?: string }
  ): void {
    const active = this.getActiveNodeSnapshot();
    if (!active) {
      return;
    }
    this.updateNode(active.id, updater, options);
  }

  renameSelectedNode(nextLabel: string): CanvasNode | null {
    const active = this.getActiveNodeSnapshot();
    if (!active) {
      return null;
    }

    const trimmed = nextLabel.trim();
    if (!trimmed || trimmed === active.label) {
      return active;
    }

    let updated: CanvasNode | null = null;
    this.updateNode(
      active.id,
      (node) => {
        const label = trimmed;
        updated = {
          ...node,
          label,
          data: {
            ...node.data,
            label
          }
        };
        return updated!;
      },
      { label: 'Rename node' }
    );

    return updated;
  }

  promptRenameSelectedNode(): FlowNode | null {
    const active = this.getActiveNodeSnapshot();
    if (!active) {
      return null;
    }

    const next = window.prompt('Rename node', active.label ?? '');
    if (typeof next !== 'string') {
      return null;
    }

    const updated = this.renameSelectedNode(next);
    return updated ? mapCanvasNodeToFlowNode(updated) : null;
  }
}
