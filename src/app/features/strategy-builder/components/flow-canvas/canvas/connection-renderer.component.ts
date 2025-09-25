import { Component, Input, Output, EventEmitter, CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FlowNode, FlowConnection, FlowNodeIO } from './flow-types';

@Component({
  selector: 'app-connection-renderer',
  standalone: true,
  imports: [CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
  template: `
    <g class="connections-layer">
      <path
        *ngFor="let connection of connections; trackBy: trackByConnectionId"
        [attr.d]="getConnectionPath(connection)"
        class="connection-path"
        [class.selected]="isConnectionSelected(connection)"
        [class.animated]="connection.animated"
        (click)="onConnectionClick(connection)"
      />
    </g>
  `,
  styles: [`
    .connections-layer {
      pointer-events: none;
    }

    .connection-path {
      fill: none;
      stroke: var(--connection-stroke);
      stroke-width: 2;
      pointer-events: stroke;
      transition: all 0.2s ease;
    }

    .connection-path:hover {
      stroke-width: 3;
      stroke: var(--connection-hover-stroke);
    }

    .connection-path.selected {
      stroke: var(--connection-selected-stroke);
      stroke-width: 3;
    }

    .connection-path.animated {
      stroke-dasharray: 5, 5;
      animation: flow 2s linear infinite;
    }

    @keyframes flow {
      to {
        stroke-dashoffset: -10;
      }
    }
  `]
})
export class ConnectionRendererComponent {
  @Input() connections: FlowConnection[] = [];
  @Input() nodes: FlowNode[] = [];
  @Input() selectedConnectionId?: string;

  @Output() connectionSelected = new EventEmitter<FlowConnection>();

  trackByConnectionId(index: number, connection: FlowConnection): string {
    return connection.id;
  }

  getConnectionPath(connection: FlowConnection): string {
    const sourceNode = this.nodes.find(n => n.id === connection.source);
    const targetNode = this.nodes.find(n => n.id === connection.target);

    if (!sourceNode || !targetNode) {
      return '';
    }

    const sourceHandle = connection.sourceHandle;
    const targetHandle = connection.targetHandle;

    // Calculate handle positions
    const sourcePos = this.getHandlePosition(sourceNode, sourceHandle, 'output');
    const targetPos = this.getHandlePosition(targetNode, targetHandle, 'input');

    if (!sourcePos || !targetPos) {
      return '';
    }

    // Create curved path between handles
    const dx = targetPos.x - sourcePos.x;
    const dy = targetPos.y - sourcePos.y;

    // Control points for bezier curve
    const cp1x = sourcePos.x + Math.abs(dx) * 0.5;
    const cp1y = sourcePos.y;
    const cp2x = targetPos.x - Math.abs(dx) * 0.5;
    const cp2y = targetPos.y;

    return `M ${sourcePos.x} ${sourcePos.y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${targetPos.x} ${targetPos.y}`;
  }

  private getHandlePosition(node: FlowNode, handleId?: string, type: 'input' | 'output' = 'output'): { x: number; y: number } | null {
    const handles = type === 'input' ? node.inputs : node.outputs;
    if (!handles || handles.length === 0) {
      // Default position for nodes without explicit handles
      const nodeWidth = this.getNodeWidth(node);
      const x = node.position.x + (type === 'output' ? nodeWidth : 0);
      const y = node.position.y + 40; // Center vertically
      return { x, y };
    }

    const handleIndex = handleId ? handles.findIndex(h => h.id === handleId) : 0;
    const actualIndex = Math.max(0, Math.min(handleIndex, handles.length - 1));
    const handle = handles[actualIndex];

    const nodeWidth = this.getNodeWidth(node);
    const x = node.position.x + (type === 'output' ? nodeWidth : 0);
    const y = node.position.y + 32 + actualIndex * 20;

    return { x, y };
  }

  private getNodeWidth(node: FlowNode): number {
    return Math.max(120, Math.min(200, (node.label || '').length * 8 + 40));
  }

  isConnectionSelected(connection: FlowConnection): boolean {
    return this.selectedConnectionId === connection.id;
  }

  onConnectionClick(connection: FlowConnection): void {
    this.connectionSelected.emit(connection);
  }
}
