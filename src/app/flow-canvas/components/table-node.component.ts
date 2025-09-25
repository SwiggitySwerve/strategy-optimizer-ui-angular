import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CanvasNode, CanvasNodePosition, CanvasPort, PortDirection } from '../models/canvas.types';

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  origin: CanvasNodePosition;
  element: HTMLElement;
}

@Component({
  selector: 'app-canvas-table-node',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="canvas-node"
      [class.selected]="selected"
      [style.transform]="transform"
      [attr.data-node-id]="node.id"
      [attr.data-node-type]="node.type"
      tabindex="0"
      (pointerdown)="onPointerDown($event)"
      (pointermove)="onPointerMove($event)"
      (pointerup)="onPointerUp($event)"
      (pointercancel)="onPointerCancel($event)"
      (dblclick)="onDoubleClick($event)"
      (keydown)="onKeyDown($event)"
    >
      <header class="node-header">
        <span class="node-type">{{ node.type }}</span>
        <span class="node-label">{{ node.label }}</span>
      </header>
      <div class="node-body">
        <div class="port-column inputs">
          <div class="port-row" *ngFor="let port of node.inputs; let index = index">
            <button
              type="button"
              class="port-handle"
              (pointerdown)="onPortPointerDown($event, port, 'input', index)"
              [attr.aria-label]="port.label"
              [attr.title]="port.label"
            ></button>
            <span class="port-label" [attr.title]="port.label">{{ port.label }}</span>
          </div>
        </div>
        <div class="node-content">
          <div class="node-preview" *ngIf="previewEntries.length; else emptyState">
            <div class="preview-row" *ngFor="let item of previewEntries">
              <span class="preview-key">{{ item.key }}</span>
              <span class="preview-value">{{ item.value }}</span>
            </div>
          </div>
          <ng-template #emptyState>
            <div class="node-empty">No data</div>
          </ng-template>
        </div>
        <div class="port-column outputs">
          <div class="port-row" *ngFor="let port of node.outputs; let index = index">
            <span class="port-label" [attr.title]="port.label">{{ port.label }}</span>
            <button
              type="button"
              class="port-handle"
              (pointerdown)="onPortPointerDown($event, port, 'output', index)"
              [attr.aria-label]="port.label"
              [attr.title]="port.label"
            ></button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .canvas-node {
        position: absolute;
        width: var(--canvas-node-width, 260px);
        background: var(--theme-bg-elevated, #ffffff);
        color: var(--theme-text-primary, #0f172a);
        border-radius: 12px;
        border: 1px solid rgba(148, 163, 184, 0.35);
        box-shadow: 0 10px 30px rgba(15, 23, 42, 0.1);
        cursor: grab;
        user-select: none;
        outline: none;
        transition: box-shadow 120ms ease, border-color 120ms ease;
      }

      .canvas-node:focus-visible {
        border-color: var(--primary-400, #2563eb);
        box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.2);
      }

      .canvas-node.selected {
        border-color: var(--primary-400, #2563eb);
        box-shadow: 0 18px 38px rgba(37, 99, 235, 0.25);
      }

      .node-header {
        padding: 12px 16px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        border-bottom: 1px solid rgba(148, 163, 184, 0.25);
        background: linear-gradient(135deg, rgba(37, 99, 235, 0.1), rgba(59, 130, 246, 0.05));
        border-radius: 12px 12px 0 0;
      }

      .node-type {
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: rgba(37, 99, 235, 0.7);
      }

      .node-label {
        font-size: 15px;
        font-weight: 600;
        color: inherit;
      }

      .node-body {
        display: grid;
        grid-template-columns: minmax(96px, auto) 1fr minmax(96px, auto);
        min-height: 120px;
      }

      .port-column {
        display: flex;
        flex-direction: column;
        gap: 12px;
        justify-content: center;
        padding: 12px 10px;
        background: rgba(148, 163, 184, 0.06);
      }

      .port-column.inputs {
        align-items: flex-start;
        background: linear-gradient(
          to right,
          rgba(37, 99, 235, 0.08),
          rgba(148, 163, 184, 0.04)
        );
        border-right: 1px solid rgba(37, 99, 235, 0.12);
      }

      .port-column.outputs {
        align-items: flex-end;
        background: linear-gradient(
          to left,
          rgba(16, 185, 129, 0.08),
          rgba(148, 163, 184, 0.04)
        );
        border-left: 1px solid rgba(16, 185, 129, 0.12);
      }

      .port-row {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        width: 100%;
      }

      .port-column.inputs .port-row {
        justify-content: flex-start;
      }

      .port-column.outputs .port-row {
        justify-content: flex-end;
      }

      .port-handle {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 16px;
        height: 16px;
        padding: 0;
        box-sizing: border-box;
        border-radius: 999px;
        border: 2px solid rgba(148, 163, 184, 0.4);
        background: rgba(255, 255, 255, 0.95);
        box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.9);
        cursor: crosshair;
        transition: border-color 120ms ease, box-shadow 120ms ease,
          transform 120ms ease;
      }

      .port-column.inputs .port-handle {
        border-color: rgba(37, 99, 235, 0.4);
        box-shadow: inset 0 0 0 2px rgba(37, 99, 235, 0.2);
      }

      .port-column.outputs .port-handle {
        border-color: rgba(16, 185, 129, 0.4);
        box-shadow: inset 0 0 0 2px rgba(16, 185, 129, 0.18);
      }

      .port-handle:hover,
      .port-handle:focus-visible {
        border-color: var(--primary-400, #2563eb);
        box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.25);
        transform: scale(1.05);
        outline: none;
      }

      .port-column.outputs .port-handle:hover,
      .port-column.outputs .port-handle:focus-visible {
        border-color: rgba(5, 150, 105, 0.8);
        box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.25);
      }

      .port-label {
        flex: 1;
        min-width: 0;
        font-size: 12px;
        font-weight: 500;
        color: rgba(15, 23, 42, 0.76);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .port-column.inputs .port-label {
        color: rgba(37, 99, 235, 0.78);
      }

      .port-column.outputs .port-label {
        text-align: right;
        color: rgba(5, 95, 75, 0.78);
      }

      .node-content {
        padding: 16px;
        background: rgba(248, 250, 252, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .node-preview {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .preview-row {
        display: flex;
        justify-content: space-between;
        font-size: 12px;
        color: rgba(15, 23, 42, 0.75);
        border-bottom: 1px dashed rgba(148, 163, 184, 0.3);
        padding-bottom: 4px;
      }

      .preview-row:last-child {
        border-bottom: none;
        padding-bottom: 0;
      }

      .preview-key {
        font-weight: 500;
        letter-spacing: 0.02em;
      }

      .preview-value {
        font-family: 'JetBrains Mono', 'Fira Code', monospace;
        color: rgba(51, 65, 85, 0.9);
      }

      .node-empty {
        font-size: 12px;
        color: rgba(100, 116, 139, 0.8);
      }
    `
  ]
})
export class TableNodeComponent {
  @Input({ required: true }) node!: CanvasNode;
  @Input() selected = false;
  @Input() zoom = 1;
  @Input() previewEntries: Array<{ key: string; value: string }> = [];

  @Output() move = new EventEmitter<{ nodeId: string; position: CanvasNodePosition; preview?: boolean }>();
  @Output() select = new EventEmitter<{ nodeId: string; multi: boolean; additive: boolean }>();
  @Output() open = new EventEmitter<string>();
  @Output() portActivated = new EventEmitter<{ nodeId: string; portId?: string; direction: PortDirection; clientX: number; clientY: number }>();

  private dragState?: DragState;

  get transform(): string {
    return `translate(${this.node.position.x}px, ${this.node.position.y}px)`;
  }

  onPointerDown(event: PointerEvent): void {
    if (event.button !== 0) {
      return;
    }

    const target = event.target as HTMLElement;
    if (target.closest('.port-handle') || target.closest('.port-label')) {
      return;
    }

    const element = event.currentTarget as HTMLElement;
    this.dragState = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      origin: { ...this.node.position },
      element
    };

    element.setPointerCapture(event.pointerId);
    element.classList.add('dragging');

    this.select.emit({
      nodeId: this.node.id,
      multi: event.metaKey || event.ctrlKey,
      additive: event.shiftKey
    });
  }

  onPointerMove(event: PointerEvent): void {
    if (!this.dragState || event.pointerId !== this.dragState.pointerId) {
      return;
    }

    const deltaX = (event.clientX - this.dragState.startX) / this.zoom;
    const deltaY = (event.clientY - this.dragState.startY) / this.zoom;

    const position = {
      x: this.dragState.origin.x + deltaX,
      y: this.dragState.origin.y + deltaY
    };

    this.move.emit({ nodeId: this.node.id, position, preview: true });
  }

  onPointerUp(event: PointerEvent): void {
    if (!this.dragState || event.pointerId !== this.dragState.pointerId) {
      return;
    }

    const element = this.dragState.element;
    element.classList.remove('dragging');
    element.releasePointerCapture(event.pointerId);

    const deltaX = (event.clientX - this.dragState.startX) / this.zoom;
    const deltaY = (event.clientY - this.dragState.startY) / this.zoom;
    const position = {
      x: this.dragState.origin.x + deltaX,
      y: this.dragState.origin.y + deltaY
    };

    this.move.emit({ nodeId: this.node.id, position });
    this.dragState = undefined;
  }

  onPointerCancel(event: PointerEvent): void {
    if (!this.dragState || event.pointerId !== this.dragState.pointerId) {
      return;
    }

    const element = this.dragState.element;
    element.classList.remove('dragging');
    element.releasePointerCapture(event.pointerId);
    this.dragState = undefined;
  }

  onPortPointerDown(event: PointerEvent, port: CanvasPort, direction: PortDirection, _index: number): void {
    event.preventDefault();
    event.stopPropagation();

    this.portActivated.emit({
      nodeId: this.node.id,
      portId: port.id,
      direction,
      clientX: event.clientX,
      clientY: event.clientY
    });
  }

  onDoubleClick(event: MouseEvent): void {
    event.stopPropagation();
    this.open.emit(this.node.id);
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.open.emit(this.node.id);
    }
  }
}
