import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FlowNode, FlowConnection } from '../canvas/flow-types';

@Component({
  selector: 'app-canvas-minimap',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="minimap" *ngIf="visible">
      <div class="minimap-viewport" [style.transform]="getViewportTransform()">
        <!-- Minimap content would go here -->
        <div class="minimap-nodes">
          <div 
            *ngFor="let node of nodes" 
            class="minimap-node"
            [style.left.px]="node.position.x * scale"
            [style.top.px]="node.position.y * scale"
            [style.width.px]="180 * scale"
            [style.height.px]="100 * scale">
          </div>
        </div>
        <div class="minimap-connections">
          <svg class="minimap-svg">
            <path 
              *ngFor="let connection of connections"
              [attr.d]="getConnectionPath(connection)"
              class="minimap-connection">
            </path>
          </svg>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .minimap {
      position: absolute;
      bottom: var(--space-2-5);
      right: var(--space-2-5);
      width: 150px;
      height: 100px;
      background: var(--theme-bg-elevated);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      overflow: hidden;
      z-index: 1000;
    }

    .minimap-viewport {
      width: 100%;
      height: 100%;
      position: relative;
      transform-origin: 0 0;
    }

    .minimap-nodes {
      position: absolute;
      width: 100%;
      height: 100%;
    }

    .minimap-node {
      position: absolute;
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: 4px;
      opacity: 0.7;
    }

    .minimap-connections {
      position: absolute;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }

    .minimap-svg {
      width: 100%;
      height: 100%;
    }

    .minimap-connection {
      stroke: var(--theme-text-secondary);
      stroke-width: 1;
      fill: none;
      opacity: 0.5;
    }
  `]
})
export class CanvasMinimapComponent {
  @Input() visible = false;
  @Input() nodes: FlowNode[] = [];
  @Input() connections: FlowConnection[] = [];
  @Input() viewport: { zoom: number; panX: number; panY: number } = { zoom: 1, panX: 0, panY: 0 };
  @Input() canvasSize: { width: number; height: number } = { width: 3000, height: 3000 };

  @Output() viewportChange = new EventEmitter<{ panX: number; panY: number }>();

  get scale(): number {
    // Calculate scale to fit canvas in minimap
    const minimapWidth = 150;
    const minimapHeight = 100;
    const scaleX = minimapWidth / this.canvasSize.width;
    const scaleY = minimapHeight / this.canvasSize.height;
    return Math.min(scaleX, scaleY);
  }

  getViewportTransform(): string {
    const scale = this.scale;
    const translateX = -this.viewport.panX * scale;
    const translateY = -this.viewport.panY * scale;
    return `scale(${scale}) translate(${translateX}px, ${translateY}px)`;
  }

  getConnectionPath(connection: FlowConnection): string {
    const sourceNode = this.nodes.find(n => n.id === connection.source);
    const targetNode = this.nodes.find(n => n.id === connection.target);
    
    if (!sourceNode || !targetNode) {
      return '';
    }

    const sourceX = sourceNode.position.x + 180; // Right edge of source node
    const sourceY = sourceNode.position.y + 50;  // Middle of source node
    const targetX = targetNode.position.x;       // Left edge of target node
    const targetY = targetNode.position.y + 50;  // Middle of target node

    // Simple straight line for minimap
    return `M ${sourceX} ${sourceY} L ${targetX} ${targetY}`;
  }

  onMinimapClick(event: MouseEvent): void {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const x = (event.clientX - rect.left) / this.scale;
    const y = (event.clientY - rect.top) / this.scale;
    
    this.viewportChange.emit({
      panX: x - 75, // Center the viewport
      panY: y - 50
    });
  }
}
