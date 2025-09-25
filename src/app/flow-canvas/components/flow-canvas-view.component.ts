import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CanvasEdge, CanvasNode, CanvasSelection, CanvasViewport, PortSelection } from '../models/canvas.types';
import { TableNodeComponent } from './table-node.component';

interface RenderedEdge {
  id: string;
  path: string;
}

interface PanState {
  pointerId: number;
  startX: number;
  startY: number;
  element: HTMLElement | null;
}

@Component({
  selector: 'app-flow-canvas-view',
  standalone: true,
  imports: [CommonModule, TableNodeComponent],
  template: `
    <div class="canvas-view" (wheel)="onWheel($event)" (pointerdown)="onBackgroundPointerDown($event)">
      <div class="canvas-stage" [style.transform]="stageTransform" (pointermove)="onBackgroundPointerMove($event)" (pointerup)="onBackgroundPointerUp($event)" (pointercancel)="onBackgroundPointerCancel($event)">
        <svg class="connection-layer" xmlns="http://www.w3.org/2000/svg">
          <g *ngFor="let edge of renderedEdges">
            <path class="connection" [attr.d]="edge.path"></path>
          </g>
        </svg>

        <ng-container *ngFor="let node of nodes">
          <app-canvas-table-node
            [node]="node"
            [selected]="isNodeSelected(node.id)"
            [zoom]="viewport.zoom"
            [previewEntries]="buildPreview(node)"
            (move)="nodeMove.emit($event)"
            (select)="nodeSelect.emit($event)"
            (open)="nodeOpen.emit($event)"
            (portActivated)="portActivate.emit($event)"
          ></app-canvas-table-node>
        </ng-container>
      </div>
    </div>
  `,
  styles: [
    `
      .canvas-view {
        position: relative;
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: radial-gradient(circle at 25% 25%, rgba(148, 163, 184, 0.15), transparent),
          radial-gradient(circle at 75% 75%, rgba(59, 130, 246, 0.12), transparent),
          linear-gradient(135deg, rgba(226, 232, 240, 0.35), rgba(241, 245, 249, 0.2));
        border-radius: 18px;
        border: 1px solid rgba(148, 163, 184, 0.18);
      }

      .canvas-stage {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        transform-origin: top left;
      }

      .connection-layer {
        position: absolute;
        width: 100%;
        height: 100%;
        overflow: visible;
        pointer-events: none;
      }

      .connection {
        fill: none;
        stroke: rgba(37, 99, 235, 0.65);
        stroke-width: 2.4;
        stroke-linecap: round;
        filter: drop-shadow(0 2px 4px rgba(37, 99, 235, 0.25));
      }
    `
  ]
})
export class FlowCanvasViewComponent implements OnChanges {
  @Input() nodes: CanvasNode[] = [];
  @Input() edges: CanvasEdge[] = [];
  @Input() selection: CanvasSelection = { nodeIds: [], edgeIds: [], activePort: null };
  @Input() viewport: CanvasViewport = { zoom: 1, offsetX: 0, offsetY: 0 };
  @Input() activeConnection: PortSelection | null = null;

  @Output() nodeMove = new EventEmitter<{ nodeId: string; position: { x: number; y: number }; preview?: boolean }>();
  @Output() nodeSelect = new EventEmitter<{ nodeId: string; multi: boolean; additive: boolean }>();
  @Output() nodeOpen = new EventEmitter<string>();
  @Output() portActivate = new EventEmitter<{ nodeId: string; portId?: string; direction: 'input' | 'output'; clientX: number; clientY: number }>();
  @Output() canvasWheel = new EventEmitter<{ deltaY: number; clientX: number; clientY: number }>();
  @Output() canvasPan = new EventEmitter<{ deltaX: number; deltaY: number }>();
  @Output() backgroundClick = new EventEmitter<void>();

  renderedEdges: RenderedEdge[] = [];
  private panState?: PanState;

  get stageTransform(): string {
    return `translate(${this.viewport.offsetX}px, ${this.viewport.offsetY}px) scale(${this.viewport.zoom})`;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['nodes'] || changes['edges']) {
      this.renderedEdges = this.computeEdges();
    }
  }

  isNodeSelected(nodeId: string): boolean {
    return this.selection.nodeIds.includes(nodeId);
  }

  onWheel(event: WheelEvent): void {
    event.preventDefault();
    this.canvasWheel.emit({ deltaY: event.deltaY, clientX: event.clientX, clientY: event.clientY });
  }

  onBackgroundPointerDown(event: PointerEvent): void {
    const target = event.target as HTMLElement;
    if (!target.classList.contains('canvas-view') && !target.classList.contains('canvas-stage')) {
      return;
    }

    if (event.button !== 0) {
      return;
    }

    const element = target.classList.contains('canvas-stage')
      ? target
      : (target.querySelector('.canvas-stage') as HTMLElement | null);
    element?.setPointerCapture(event.pointerId);

    this.panState = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      element
    };
    this.backgroundClick.emit();
  }

  onBackgroundPointerMove(event: PointerEvent): void {
    if (!this.panState || event.pointerId !== this.panState.pointerId) {
      return;
    }

    const deltaX = (event.clientX - this.panState.startX);
    const deltaY = (event.clientY - this.panState.startY);
    this.canvasPan.emit({ deltaX, deltaY });

    this.panState.startX = event.clientX;
    this.panState.startY = event.clientY;
  }

  onBackgroundPointerUp(event: PointerEvent): void {
    if (!this.panState || event.pointerId !== this.panState.pointerId) {
      return;
    }

    this.releasePan(event);
  }

  onBackgroundPointerCancel(event: PointerEvent): void {
    if (!this.panState || event.pointerId !== this.panState.pointerId) {
      return;
    }

    this.releasePan(event);
  }

  buildPreview(node: CanvasNode): Array<{ key: string; value: string }> {
    const entries = Object.entries(node.data ?? {}).filter(([key]) => key !== 'inputs' && key !== 'outputs');
    return entries.slice(0, 3).map(([key, value]) => ({ key, value: stringifyPreviewValue(value) }));
  }

  private releasePan(event: PointerEvent): void {
    this.panState?.element?.releasePointerCapture(event.pointerId);
    this.panState = undefined;
  }

  private computeEdges(): RenderedEdge[] {
    const nodeMap = new Map(this.nodes.map((node) => [node.id, node] as const));

    return this.edges
      .map((edge) => {
        const sourceNode = nodeMap.get(edge.source);
        const targetNode = nodeMap.get(edge.target);
        if (!sourceNode || !targetNode) {
          return null;
        }

        const source = resolvePortPosition(sourceNode, edge.sourcePort, 'output');
        const target = resolvePortPosition(targetNode, edge.targetPort, 'input');
        if (!source || !target) {
          return null;
        }

        return {
          id: edge.id,
          path: createConnectionPath(source, target)
        };
      })
      .filter((edge): edge is RenderedEdge => !!edge);
  }
}

const NODE_WIDTH = 260;
const HEADER_HEIGHT = 54;
const PORT_GAP = 44;

function resolvePortPosition(node: CanvasNode, portId: string | undefined, direction: 'input' | 'output'): { x: number; y: number } | null {
  const ports = direction === 'input' ? node.inputs : node.outputs;
  if (!ports.length) {
    return null;
  }

  let index = ports.findIndex((port) => port.id === portId);
  if (index === -1) {
    index = 0;
  }

  const width = node.width ?? NODE_WIDTH;
  const x = direction === 'input' ? node.position.x : node.position.x + width;
  const y = node.position.y + HEADER_HEIGHT + PORT_GAP * (index + 0.5);

  return { x, y };
}

function createConnectionPath(source: { x: number; y: number }, target: { x: number; y: number }): string {
  const dx = target.x - source.x;
  const control = Math.max(Math.abs(dx) * 0.45, 60);
  const c1x = source.x + control;
  const c2x = target.x - control;
  return `M ${source.x} ${source.y} C ${c1x} ${source.y}, ${c2x} ${target.y}, ${target.x} ${target.y}`;
}

function stringifyPreviewValue(value: unknown): string {
  if (value == null) {
    return '';
  }
  if (typeof value === 'object') {
    return JSON.stringify(value);
  }
  return String(value);
}
