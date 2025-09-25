import { Component, Input, Output, EventEmitter, CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, CdkDragEnd, CdkDragStart, DragDropModule } from '@angular/cdk/drag-drop';
import { FlowNode, FlowNodeIO } from './flow-types';

@Component({
  selector: 'app-node-renderer',
  standalone: true,
  imports: [CommonModule, DragDropModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
  template: `
    <g
      class="node-group"
      [attr.transform]="'translate(' + node.position.x + ',' + node.position.y + ')'"
      cdkDrag
      [cdkDragData]="node"
      [cdkDragDisabled]="node.locked === true"
      [style.display]="node.hidden ? 'none' : null"
      (cdkDragStarted)="onDragStart($event)"
      (cdkDragEnded)="onDragEnd($event)"
      (click)="onClick($event)"
      [class.selected]="node.selected"
    >
      <!-- Node Shadow -->
      <rect
        x="2"
        y="2"
        [attr.width]="getNodeWidth()"
        [attr.height]="getNodeHeight()"
        fill="var(--shadow-color)"
        opacity="0.2"
        rx="6"
        ry="6"
      />

      <!-- Node Background -->
      <rect
        x="0"
        y="0"
        [attr.width]="getNodeWidth()"
        [attr.height]="getNodeHeight()"
        [attr.fill]="getNodeColor()"
        stroke="var(--node-border-color)"
        stroke-width="1"
        rx="4"
        ry="4"
      />

      <!-- Node Header -->
      <rect
        x="0"
        y="0"
        [attr.width]="getNodeWidth()"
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
        {{ node.label || getNodeTypeLabel() }}
      </text>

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
          [attr.data-node-id]="node.id"
          [attr.data-io-id]="input.id"
          [attr.data-io-type]="'input'"
          (click)="onHandleClick($event, input, 'input')"
          (mouseenter)="onHandleMouseEnter($event, input, 'input')"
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
          [attr.cx]="getNodeWidth() + 4"
          [attr.cy]="32 + i * 20"
          r="4"
          fill="var(--handle-output-bg)"
          stroke="var(--handle-output-border)"
          stroke-width="2"
          class="connection-handle output-handle"
          [attr.data-node-id]="node.id"
          [attr.data-io-id]="output.id"
          [attr.data-io-type]="'output'"
          (click)="onHandleClick($event, output, 'output')"
          (mouseenter)="onHandleMouseEnter($event, output, 'output')"
          (mouseleave)="onHandleMouseLeave($event)"
        />
        <text
          [attr.x]="getNodeWidth() + 12"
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
        [attr.width]="getNodeWidth() - 8"
        [attr.height]="getNodeHeight() - 32"
      >
        <div class="node-content">
          <div class="node-description" *ngIf="node.description">
            {{ node.description }}
          </div>
          <div class="node-data" *ngIf="node.data && getDataKeys().length > 0">
            <div *ngFor="let key of getDataKeys()" class="data-item">
              <span class="data-key">{{ key }}:</span>
              <span class="data-value">{{ getDataValue(key) }}</span>
            </div>
          </div>
        </div>
      </foreignObject>

      <!-- Selection Indicator -->
      <rect
        *ngIf="node.selected"
        x="-2"
        y="-2"
        [attr.width]="getNodeWidth() + 4"
        [attr.height]="getNodeHeight() + 4"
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
        [attr.cx]="getNodeWidth() - 12"
        cy="12"
        r="6"
        fill="var(--warning-color)"
        opacity="0.8"
      />
      <text
        *ngIf="node.locked"
        [attr.x]="getNodeWidth() - 12"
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
  `,
  styles: [`
    .node-group {
      cursor: pointer;
    }

    .node-group:hover {
      filter: brightness(1.05);
    }

    .node-group.selected {
      filter: brightness(1.1);
    }

    .connection-handle {
      cursor: crosshair;
      transition: all 0.2s ease;
    }

    .connection-handle:hover {
      r: 6;
      stroke-width: 3;
    }

    .node-content {
      font-family: var(--font-family);
      font-size: 11px;
      color: var(--text-primary);
      padding: 4px;
      height: 100%;
      overflow: hidden;
    }

    .node-description {
      margin-bottom: 4px;
      color: var(--text-secondary);
      font-style: italic;
    }

    .data-item {
      margin-bottom: 2px;
      display: flex;
      justify-content: space-between;
    }

    .data-key {
      font-weight: 500;
      color: var(--text-secondary);
    }

    .data-value {
      color: var(--text-primary);
      font-family: 'Courier New', monospace;
      font-size: 10px;
    }
  `]
})
export class NodeRendererComponent {
  @Input() node!: FlowNode;

  @Output() nodeClick = new EventEmitter<{ node: FlowNode; event: MouseEvent }>();
  @Output() nodeDragStart = new EventEmitter<{ event: CdkDragStart; node: FlowNode }>();
  @Output() nodeDragEnd = new EventEmitter<{ event: CdkDragEnd; node: FlowNode }>();
  @Output() handleClick = new EventEmitter<{ event: MouseEvent; io: FlowNodeIO; type: 'input' | 'output' }>();
  @Output() handleMouseEnter = new EventEmitter<{ event: MouseEvent; io: FlowNodeIO; type: 'input' | 'output' }>();
  @Output() handleMouseLeave = new EventEmitter<MouseEvent>();

  onClick(event: MouseEvent): void {
    event.stopPropagation();
    this.nodeClick.emit({ node: this.node, event });
  }

  onDragStart(event: CdkDragStart): void {
    this.nodeDragStart.emit({ event, node: this.node });
  }

  onDragEnd(event: CdkDragEnd): void {
    this.nodeDragEnd.emit({ event, node: this.node });
  }

  onHandleClick(event: MouseEvent, io: FlowNodeIO, type: 'input' | 'output'): void {
    event.stopPropagation();
    this.handleClick.emit({ event, io, type });
  }

  onHandleMouseEnter(event: MouseEvent, io: FlowNodeIO, type: 'input' | 'output'): void {
    this.handleMouseEnter.emit({ event, io, type });
  }

  onHandleMouseLeave(event: MouseEvent): void {
    this.handleMouseLeave.emit(event);
  }

  getNodeWidth(): number {
    return Math.max(120, Math.min(200, (this.node.label || '').length * 8 + 40));
  }

  getNodeHeight(): number {
    const baseHeight = 60;
    const inputHeight = (this.node.inputs?.length || 0) * 20;
    const outputHeight = (this.node.outputs?.length || 0) * 20;
    const contentHeight = this.node.data && Object.keys(this.node.data).length > 0 ? 40 : 0;
    return baseHeight + Math.max(inputHeight, outputHeight) + contentHeight;
  }

  getNodeColor(): string {
    if (this.node.customColor) {
      return this.node.customColor;
    }

    switch (this.node.type) {
      case 'data': return 'var(--node-data-bg)';
      case 'indicator': return 'var(--node-indicator-bg)';
      case 'condition': return 'var(--node-condition-bg)';
      case 'action': return 'var(--node-action-bg)';
      case 'utility': return 'var(--node-utility-bg)';
      case 'subgraph': return 'var(--node-subgraph-bg)';
      default: return 'var(--node-default-bg)';
    }
  }

  getNodeTypeLabel(): string {
    switch (this.node.type) {
      case 'data': return 'Data';
      case 'indicator': return 'Indicator';
      case 'condition': return 'Condition';
      case 'action': return 'Action';
      case 'utility': return 'Utility';
      case 'subgraph': return 'Subgraph';
      default: return this.node.type;
    }
  }

  getDataKeys(): string[] {
    return this.node.data ? Object.keys(this.node.data).slice(0, 3) : [];
  }

  getDataValue(key: string): string {
    const value = this.node.data?.[key];
    if (value === null || value === undefined) return '';
    if (typeof value === 'object') return '[Object]';
    return String(value).substring(0, 20);
  }
}
