import { Component, Input, Output, EventEmitter, ViewChild, ElementRef, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragStart, CdkDragEnd, DragDropModule } from '@angular/cdk/drag-drop';
import { FlowNode, FlowConnection, CanvasContentConfig, FlowNodeIO } from './flow-types';

@Component({
  selector: 'app-canvas-content',
  standalone: true,
  imports: [CommonModule, DragDropModule],
  template: `
    <div class="canvas-wrapper" #canvasWrapper>
      <svg
        #canvasSvg
        class="flow-canvas-svg"
        [class.connecting]="config.isConnecting"
        [attr.width]="config.canvasSize?.width"
        [attr.height]="config.canvasSize?.height"
      >
        <!-- Grid Background (inlined to ensure proper SVG namespace) -->
        <defs *ngIf="config.showGrid">
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255, 255, 255, 0.2)" stroke-width="1" opacity="0.35"/>
          </pattern>
        </defs>
        <rect [attr.width]="config.canvasSize?.width" [attr.height]="config.canvasSize?.height" [attr.fill]="config.showGrid ? 'url(#grid)' : 'var(--canvas-bg)'" />

        <!-- Connections Layer (inlined) -->
        <g class="connections-layer">
          <path
            *ngFor="let connection of connections; trackBy: trackByConnectionId"
            [attr.d]="getConnectionPath(connection)"
            class="connection-path"
            [class.selected]="isConnectionSelected(connection)"
            (click)="onConnectionClick(connection)"
          />
        </g>

        <!-- Nodes Layer (inlined) -->
        <g class="nodes-layer" cdkDropListGroup>
          <g
            *ngFor="let node of nodes"
            class="node-group"
            [class.has-error]="hasNodeError(node)"
            [class.has-warning]="hasNodeWarning(node)"
            [attr.title]="getNodeTooltip(node)"
            [attr.transform]="'translate(' + node.position.x + ',' + node.position.y + ')'"
            cdkDrag
            [cdkDragData]="node"
            [cdkDragDisabled]="node.locked === true"
            [style.display]="node.hidden ? 'none' : null"
            (cdkDragStarted)="onNodeDragStart($event, node)"
            (cdkDragEnded)="onNodeDragEnd($event, node)"
            (click)="onNodeClick(node, $event)"
            [class.selected]="node.selected"
          >
            <!-- Node Shadow -->
            <rect
              x="2"
              y="2"
              [attr.width]="getNodeWidth(node)"
              [attr.height]="getNodeHeight(node)"
              fill="var(--shadow-color)"
              opacity="0.2"
              rx="6"
              ry="6"
            />

            <!-- Node Background -->
            <rect
              class="node-background"
              x="0"
              y="0"
              [attr.width]="getNodeWidth(node)"
              [attr.height]="getNodeHeight(node)"
              [attr.fill]="getNodeColor(node)"
              stroke="var(--node-border-color)"
              stroke-width="1"
              rx="4"
              ry="4"
            />

            <!-- Node Header -->
            <rect
              x="0"
              y="0"
              [attr.width]="getNodeWidth(node)"
              height="24"
              fill="var(--node-header-bg)"
              rx="4"
              ry="4"
            />

            <!-- Node Header Text -->
            <text
              x="8"
              y="16"
              font-family="var(--font-family)"
              font-size="12"
              font-weight="600"
              fill="var(--node-header-text)"
              pointer-events="none"
            >
              {{ node.label || getNodeTypeLabel(node) }}
            </text>

            <!-- Node Validation Indicator -->
            <g
              *ngIf="hasNodeError(node) || hasNodeWarning(node)"
              class="node-validation-indicator"
              [attr.transform]="'translate(' + (getNodeWidth(node) - 16) + ',12)'"
            >
              <circle
                r="8"
                [attr.fill]="hasNodeError(node) ? 'var(--theme-danger, #ef4444)' : 'var(--warning-500, #f59e0b)'"
              ></circle>
              <text x="0" y="0">!</text>
              <title>{{ getNodeTooltip(node) }}</title>
            </g>

            <!-- Input Handles -->
            <g *ngFor="let input of node.inputs; let i = index">
              <circle
                [attr.cx]="-4"
                [attr.cy]="32 + i * 20"
                r="4"
                fill="var(--handle-input-bg)"
                stroke="var(--handle-input-border)"
                stroke-width="2"
                class="connection-handle input-handle"
                [class.has-error]="hasHandleError(input)"
                [class.has-warning]="hasHandleWarning(input)"
                [attr.title]="getHandleTooltip(input)"
                [attr.data-node-id]="node.id"
                [attr.data-io-id]="input.id"
                [attr.data-io-type]="'input'"
                (click)="onHandleClick(node, input, 'input', $event)"
                (mouseenter)="onHandleMouseEnter(node, input, 'input', $event)"
                (mouseleave)="onHandleMouseLeave($event)"
              />
              <text
                [attr.x]="-12"
                [attr.y]="36 + i * 20"
                font-family="var(--font-family)"
                font-size="10"
                fill="var(--text-secondary)"
                text-anchor="end"
                pointer-events="none"
              >
                {{ input.label }}
              </text>
            </g>

            <!-- Output Handles -->
            <g *ngFor="let output of node.outputs; let i = index">
              <circle
                [attr.cx]="getNodeWidth(node) + 4"
                [attr.cy]="32 + i * 20"
                r="4"
                fill="var(--handle-output-bg)"
                stroke="var(--handle-output-border)"
                stroke-width="2"
                class="connection-handle output-handle"
                [class.has-error]="hasHandleError(output)"
                [class.has-warning]="hasHandleWarning(output)"
                [attr.title]="getHandleTooltip(output)"
                [attr.data-node-id]="node.id"
                [attr.data-io-id]="output.id"
                [attr.data-io-type]="'output'"
                (click)="onHandleClick(node, output, 'output', $event)"
                (mouseenter)="onHandleMouseEnter(node, output, 'output', $event)"
                (mouseleave)="onHandleMouseLeave($event)"
              />
              <text
                [attr.x]="getNodeWidth(node) + 12"
                [attr.y]="36 + i * 20"
                font-family="var(--font-family)"
                font-size="10"
                fill="var(--text-secondary)"
                text-anchor="start"
                pointer-events="none"
              >
                {{ output.label }}
              </text>
            </g>

            <!-- Node Content Area -->
            <foreignObject
              x="4"
              y="28"
              [attr.width]="getNodeWidth(node) - 8"
              [attr.height]="getNodeHeight(node) - 32"
            >
              <div class="node-content">
                <div class="node-description" *ngIf="node.description">
                  {{ node.description }}
                </div>
                <div class="node-data" *ngIf="node.data && getDataKeys(node).length > 0">
                  <div *ngFor="let key of getDataKeys(node)" class="data-item">
                    <span class="data-key">{{ key }}:</span>
                    <span class="data-value">{{ getDataValue(node, key) }}</span>
                  </div>
                </div>
              </div>
            </foreignObject>

            <!-- Selection Indicator -->
            <rect
              *ngIf="node.selected"
              x="-2"
              y="-2"
              [attr.width]="getNodeWidth(node) + 4"
              [attr.height]="getNodeHeight(node) + 4"
              fill="none"
              stroke="var(--node-selection-color)"
              stroke-width="2"
              rx="6"
              ry="6"
              pointer-events="none"
            />

            <!-- Lock Indicator -->
            <circle
              *ngIf="node.locked"
              [attr.cx]="getNodeWidth(node) - 12"
              cy="12"
              r="6"
              fill="var(--warning-color)"
              opacity="0.8"
            />
            <text
              *ngIf="node.locked"
              [attr.x]="getNodeWidth(node) - 12"
              y="16"
              font-family="var(--font-family)"
              font-size="10"
              fill="white"
              text-anchor="middle"
              pointer-events="none"
            >
              🔒
            </text>
          </g>
        </g>
      </svg>
    </div>
  `,
  styles: [`
    :host {
      --connection-stroke: var(--canvas-connection, #64748b);
      --connection-stroke-selected: var(--canvas-connection-selected, #3b82f6);
      --handle-fill: var(--canvas-handle-fill, #475569);
      --handle-stroke: var(--canvas-handle-stroke, #64748b);
      --handle-hover-fill: var(--canvas-handle-hover-fill, #64748b);
      --handle-required-fill: #ef4444;
      --handle-required-stroke: #dc2626;
      --handle-connected-fill: #10b981;
      --handle-connected-stroke: #059669;
      --node-label-color: var(--canvas-node-label, #f1f5f9);
      --node-description-color: var(--canvas-node-description, #cbd5e1);
      --node-io-label-color: var(--theme-text-secondary, #94a3b8);
      --node-data-bg: var(--canvas-node-data-bg, #334155);
      --node-indicator-bg: var(--canvas-node-indicator-bg, #1e40af);
      --node-condition-bg: var(--canvas-node-condition-bg, #7c2d12);
      --node-action-bg: var(--canvas-node-action-bg, #166534);
      --node-utility-bg: var(--canvas-node-utility-bg, #7c2d12);
      --node-subgraph-bg: var(--canvas-node-subgraph-bg, #581c87);
      --node-data-icon: var(--canvas-node-data-icon, #60a5fa);
      --node-indicator-icon: var(--canvas-node-indicator-icon, #3b82f6);
      --node-condition-icon: var(--canvas-node-condition-icon, #f59e0b);
      --node-action-icon: var(--canvas-node-action-icon, #10b981);
      --node-utility-icon: var(--canvas-node-utility-icon, #f59e0b);
      --node-subgraph-icon: var(--canvas-node-subgraph-icon, #a855f7);
    }

    .canvas-wrapper {
      width: 100%;
      height: 100%;
      overflow: auto; /* allow programmatic panning */
      background: var(--canvas-bg, #1e293b);
      display: flex;
      flex: 1;
      min-height: 0;
      min-width: 0;
      /* hide scrollbars visually */
      scrollbar-width: none; /* Firefox */
      -ms-overflow-style: none; /* IE 10+ */
    }
    .canvas-wrapper::-webkit-scrollbar { display: none; }

    .flow-canvas-svg {
      width: 100%;
      height: 100%;
      min-width: 100%;
      min-height: 100%;
      cursor: grab;
      background: var(--canvas-bg, #1e293b);
      flex: 1;
      display: block;
    }

    .flow-canvas-svg.connecting {
      cursor: crosshair;
    }

    .connections-layer {
      pointer-events: none;
    }

    .connection-path {
      fill: none;
      stroke: var(--canvas-connection, #64748b);
      stroke-width: 3;
      cursor: pointer;
      transition: stroke-width 0.2s, stroke 0.2s;
      pointer-events: stroke;
    }

    .connection-path:hover {
      stroke-width: 4;
    }

    .connection-path.selected {
      stroke: var(--canvas-connection-selected, #3b82f6);
      stroke-width: 4;
    }

    .connection-path.animated {
      stroke-dasharray: 5,5;
      animation: dash 1s linear infinite;
    }

    @keyframes dash {
      to { stroke-dashoffset: -10; }
    }

    .node-group { cursor: move; }
    .node-shadow { filter: blur(2px); }
    .node-background { transition: stroke 0.2s, fill 0.2s; }

    .node-group:hover .node-background { stroke: var(--theme-border-focus); stroke-width: 3; }
    .node-group.selected .node-background { stroke: var(--theme-border-focus); stroke-width: 3; fill: var(--theme-bg-secondary); }

    .node-header { pointer-events: none; user-select: none; }
    .node-title { pointer-events: none; user-select: none; }
    .node-content { pointer-events: none; user-select: none; }

    .input-row, .output-row { pointer-events: all; }
    .input-label, .output-label { pointer-events: none; user-select: none; }
    .input-type-badge, .output-type-badge { pointer-events: none; user-select: none; }
    .input-type-text, .output-type-text { pointer-events: none; user-select: none; }

    .connection-handle { cursor: crosshair; transition: r 0.2s, fill 0.2s, stroke 0.2s; pointer-events: all; }
    .connection-handle:hover { r: 8; fill: var(--canvas-handle-hover-fill); }
    .connection-handle-active { fill: var(--canvas-handle-fill) !important; r: 8 !important; }
    .connection-handle-invalid { stroke: var(--theme-danger, #ef4444) !important; fill: rgba(239, 68, 68, 0.2) !important; }
    .connection-handle.has-error { stroke: var(--handle-required-stroke); fill: var(--handle-required-fill); }
    .connection-handle.has-warning { stroke: var(--warning-500, #f59e0b); fill: var(--warning-200, #fde68a); }
    .node-group.has-error .node-background { stroke: var(--handle-required-stroke); stroke-width: 2; }
    .node-group.has-warning .node-background { stroke: var(--warning-500, #f59e0b); stroke-width: 2; }

    .node-validation-indicator { pointer-events: none; }
    .node-validation-indicator circle { stroke: #ffffff; stroke-width: 1.5; }
    .node-validation-indicator text { fill: #ffffff; font-size: 10px; font-weight: 700; text-anchor: middle; dominant-baseline: central; }

    .handle-highlight { stroke: #f59e0b !important; stroke-width: 3 !important; filter: drop-shadow(0 0 6px rgba(245, 158, 11, 0.8)); }

    .column-separator { stroke-dasharray: 2,2; }
    .input-column, .output-column { pointer-events: none; }
    .input-row:hover, .output-row:hover { opacity: 0.8; }

    /* Connection animations during drag */
    .connection-path.dragging { stroke-dasharray: 5,5; animation: connectionPulse 0.5s ease-in-out infinite; }
    @keyframes connectionPulse { 0%, 100% { stroke-opacity: 0.8; } 50% { stroke-opacity: 0.4; } }
  `]
})
export class CanvasContentComponent implements OnDestroy {
  @ViewChild('canvasSvg', { static: true }) canvasSvg!: ElementRef<SVGElement>;
  @ViewChild('canvasWrapper', { static: true }) canvasWrapper!: ElementRef;

  private highlightTimeout?: number;

  @Input() nodes: FlowNode[] = [];
  @Input() connections: FlowConnection[] = [];
  @Input() config: CanvasContentConfig = {
    showGrid: true,
    showMinimap: true,
    canvasSize: { width: 3000, height: 3000 },
    isConnecting: false
  };
  @Input() selectedConnection: FlowConnection | null = null;

  @Output() nodeSelected = new EventEmitter<FlowNode>();
  @Output() nodeDoubleClicked = new EventEmitter<FlowNode>();
  @Output() nodeDragStarted = new EventEmitter<{ event: CdkDragStart, node: FlowNode }>();
  @Output() nodeDragEnded = new EventEmitter<{ event: CdkDragEnd, node: FlowNode }>();
  @Output() connectionSelected = new EventEmitter<FlowConnection>();
  @Output() connectionHandleClicked = new EventEmitter<{ node: FlowNode; io: FlowNodeIO; type: 'input' | 'output' }>();
  @Output() connectionHintShown = new EventEmitter<{ node: FlowNode; io: FlowNodeIO; type: 'input' | 'output'; event: MouseEvent }>();
  @Output() connectionHintHidden = new EventEmitter<void>();
  @Output() connectionsRefreshNeeded = new EventEmitter<void>();

  onNodeClick(node: FlowNode, event: MouseEvent): void {
    if (event.detail === 2) { // Double click
      this.nodeDoubleClicked.emit(node);
    } else {
      this.nodeSelected.emit(node);
    }
  }

  // Show quick keyboard help when pressing '?' key
  constructor() {
    document.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        alert('Shortcuts:\n\nCtrl+S: Save\nDelete: Delete selection\nCtrl+A: Select all');
      }
    });
  }

  onNodeDragStart(event: CdkDragStart, node: FlowNode): void {
    this.nodeDragStarted.emit({ event, node });
  }

  onNodeDragEnd(event: CdkDragEnd, node: FlowNode): void {
    this.nodeDragEnded.emit({ event, node });
  }

  onHandleClick(node: FlowNode, io: FlowNodeIO, type: 'input' | 'output', event: MouseEvent): void {
    event.stopPropagation();
    this.connectionHandleClicked.emit({ node, io, type });
  }

  onHandleMouseEnter(node: FlowNode, io: FlowNodeIO, type: 'input' | 'output', event: MouseEvent): void {
    this.connectionHintShown.emit({ node, io, type, event });
  }

  onHandleMouseLeave(event: MouseEvent): void {
    this.connectionHintHidden.emit();
  }

  isConnectionSelected(connection: FlowConnection): boolean {
    return this.selectedConnection?.id === connection.id;
  }

  onConnectionClick(connection: FlowConnection): void {
    this.connectionSelected.emit(connection);
  }

  trackByConnectionId(index: number, connection: FlowConnection): string { return connection.id; }

  getConnectionPath(connection: FlowConnection): string {
    const sourceNode = this.nodes.find(n => n.id === connection.source);
    const targetNode = this.nodes.find(n => n.id === connection.target);
    if (!sourceNode || !targetNode) return '';

    const sourcePos = this.getHandlePosition(sourceNode, connection.sourceHandle, 'output');
    const targetPos = this.getHandlePosition(targetNode, connection.targetHandle, 'input');
    if (!sourcePos || !targetPos) return '';

    const dx = targetPos.x - sourcePos.x;
    const dy = targetPos.y - sourcePos.y;
    const cp1x = sourcePos.x + Math.abs(dx) * 0.5;
    const cp1y = sourcePos.y;
    const cp2x = targetPos.x - Math.abs(dx) * 0.5;
    const cp2y = targetPos.y;
    return `M ${sourcePos.x} ${sourcePos.y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${targetPos.x} ${targetPos.y}`;
  }

  private getHandlePosition(node: FlowNode, handleId?: string, type: 'input' | 'output' = 'output'): { x: number; y: number } | null {
    const handles = type === 'input' ? node.inputs : node.outputs;
    if (!handles || handles.length === 0) {
      const nodeWidth = this.getNodeWidth(node);
      const x = node.position.x + (type === 'output' ? nodeWidth : 0);
      const y = node.position.y + 40;
      return { x, y };
    }
    const handleIndex = handleId ? handles.findIndex(h => h.id === handleId) : 0;
    const actualIndex = Math.max(0, Math.min(handleIndex, handles.length - 1));
    const nodeWidth = this.getNodeWidth(node);
    const x = node.position.x + (type === 'output' ? nodeWidth : 0);
    const y = node.position.y + 32 + actualIndex * 20;
    return { x, y };
  }

  // Node rendering helpers (ported from NodeRenderer)
  getNodeWidth(node: FlowNode): number { return Math.max(120, Math.min(200, (node.label || '').length * 8 + 40)); }
  getNodeHeight(node: FlowNode): number {
    const baseHeight = 60;
    const inputHeight = (node.inputs?.length || 0) * 20;
    const outputHeight = (node.outputs?.length || 0) * 20;
    const contentHeight = node.data && Object.keys(node.data).length > 0 ? 40 : 0;
    return baseHeight + Math.max(inputHeight, outputHeight) + contentHeight;
  }
  getNodeColor(node: FlowNode): string {
    if ((node as any).customColor) return (node as any).customColor as string;
    switch (node.type) {
      case 'data': return 'var(--node-data-bg)';
      case 'indicator': return 'var(--node-indicator-bg)';
      case 'condition': return 'var(--node-condition-bg)';
      case 'action': return 'var(--node-action-bg)';
      case 'utility': return 'var(--node-utility-bg)';
      case 'subgraph': return 'var(--node-subgraph-bg)';
      default: return 'var(--node-default-bg)';
    }
  }
  getNodeTypeLabel(node: FlowNode): string {
    switch (node.type) {
      case 'data': return 'Data';
      case 'indicator': return 'Indicator';
      case 'condition': return 'Condition';
      case 'action': return 'Action';
      case 'utility': return 'Utility';
      case 'subgraph': return 'Subgraph';
      default: return node.type as string;
    }
  }
  getDataKeys(node: FlowNode): string[] { return node.data ? Object.keys(node.data).slice(0, 3) : []; }
  getDataValue(node: FlowNode, key: string): string {
    const value = node.data?.[key as keyof typeof node.data];
    if (value === null || value === undefined) return '';
    if (typeof value === 'object') return '[Object]';
    return String(value).substring(0, 20);
  }

  focusHandle(nodeId: string, ioId: string, type: 'input' | 'output'): void {
    // Find the handle element and focus it
    const handleSelector = `.connection-handle[data-node-id="${nodeId}"][data-io-id="${ioId}"][data-io-type="${type}"]`;
    const handleElement = this.canvasWrapper.nativeElement.querySelector(handleSelector) as SVGCircleElement;

    if (handleElement) {
      // Add visual focus indicator
      handleElement.classList.add('handle-highlight');

      // Remove the highlight after a short delay
      if (this.highlightTimeout) {
        clearTimeout(this.highlightTimeout);
      }
      this.highlightTimeout = window.setTimeout(() => {
        handleElement.classList.remove('handle-highlight');
        this.highlightTimeout = undefined;
      }, 2000);
    }
  }

  ngOnDestroy(): void {
    if (this.highlightTimeout) {
      clearTimeout(this.highlightTimeout);
      this.highlightTimeout = undefined;
    }
  }

  hasNodeError(node: FlowNode): boolean {
    // TODO: Implement node error checking logic
    return false;
  }

  hasNodeWarning(node: FlowNode): boolean {
    // TODO: Implement node warning checking logic
    return false;
  }

  getNodeTooltip(node: FlowNode): string {
    // TODO: Implement node tooltip logic
    return node.label || node.type || 'Node';
  }

  hasHandleError(handle: FlowNodeIO): boolean {
    // TODO: Implement handle error checking logic
    return false;
  }

  hasHandleWarning(handle: FlowNodeIO): boolean {
    // TODO: Implement handle warning checking logic
    return false;
  }

  getHandleTooltip(handle: FlowNodeIO): string {
    // TODO: Implement handle tooltip logic
    return handle.label || (handle as any).name || 'Handle';
  }
}
