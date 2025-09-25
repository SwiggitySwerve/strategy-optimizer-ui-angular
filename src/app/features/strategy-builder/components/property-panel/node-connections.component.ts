import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FlowNode } from '../flow-canvas/canvas/flow-types';

interface ConnectionInfo {
  targetNodeId: string;
  targetNodeLabel: string;
  targetNodeType: string;
}

@Component({
  selector: 'app-node-connections',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="form-section">
      <h4>Connections</h4>
      <div class="connections-list">
        <div class="connection-item" *ngFor="let conn of getConnections()">
          <div class="connection-info">
            <div class="connection-arrow">→</div>
            <div class="connection-details">
              <span class="connection-label">{{ conn.targetNodeLabel }}</span>
              <span class="connection-type">{{ conn.targetNodeType }}</span>
            </div>
          </div>
          <button
            type="button"
            class="btn btn-sm btn-link connection-focus-btn"
            (click)="focusNode.emit(conn.targetNodeId)"
            title="Focus on connected node"
          >
            <i class="pi pi-eye"></i>
          </button>
        </div>
        <div *ngIf="getConnections().length === 0" class="no-connections">
          No outgoing connections.
        </div>
      </div>
    </div>

    <!-- IO Mapping Section -->
    <div class="form-section" *ngIf="node?.inputs?.length || node?.outputs?.length">
      <h4>IO Mapping</h4>

      <!-- Input Ports -->
      <div *ngIf="node?.inputs?.length" class="io-section">
        <h5>Input Ports</h5>
        <div class="io-list">
          <div class="io-item" *ngFor="let input of node.inputs">
            <div class="io-info">
              <div class="io-handle input-handle" [class.connected]="input.connected"></div>
              <div class="io-details">
                <span class="io-label">{{ input.label }}</span>
                <span class="io-type" *ngIf="input.dataType">{{ input.dataType }}</span>
                <span class="io-required" *ngIf="input.required">*</span>
              </div>
            </div>
            <button
              type="button"
              class="btn btn-sm btn-link io-focus-btn"
              (click)="focusHandle.emit({ nodeId: node.id, ioId: input.id, type: 'input' })"
              title="Focus on input handle"
            >
              <i class="pi pi-bullseye"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Output Ports -->
      <div *ngIf="node?.outputs?.length" class="io-section">
        <h5>Output Ports</h5>
        <div class="io-list">
          <div class="io-item" *ngFor="let output of node.outputs">
            <div class="io-info">
              <div class="io-handle output-handle" [class.connected]="output.connected"></div>
              <div class="io-details">
                <span class="io-label">{{ output.label }}</span>
                <span class="io-type" *ngIf="output.dataType">{{ output.dataType }}</span>
                <span class="io-required" *ngIf="output.required">*</span>
              </div>
            </div>
            <button
              type="button"
              class="btn btn-sm btn-link io-focus-btn"
              (click)="focusHandle.emit({ nodeId: node.id, ioId: output.id, type: 'output' })"
              title="Focus on output handle"
            >
              <i class="pi pi-bullseye"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .form-section {
      margin-bottom: var(--space-4);
    }

    .form-section h4 {
      margin: 0 0 var(--space-3) 0;
      font-size: var(--font-size-base);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .form-section h5 {
      margin: var(--space-3) 0 var(--space-2) 0;
      font-size: var(--font-size-sm);
      font-weight: 600;
      color: var(--theme-text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .connections-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .connection-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-2);
      background: var(--theme-bg-tertiary);
      border-radius: var(--radius-sm);
      border: 1px solid var(--theme-border-secondary);
    }

    .connection-info {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      flex: 1;
    }

    .connection-arrow {
      font-size: var(--font-size-lg);
      color: var(--theme-text-secondary);
      font-weight: bold;
    }

    .connection-details {
      display: flex;
      flex-direction: column;
      gap: var(--space-0-5);
    }

    .connection-label {
      font-size: var(--font-size-sm);
      font-weight: 500;
      color: var(--theme-text-primary);
    }

    .connection-type {
      font-size: var(--font-size-xs);
      color: var(--theme-text-tertiary);
      background: var(--theme-bg-accent);
      padding: var(--space-0-5) var(--space-1-5);
      border-radius: var(--radius-sm);
      display: inline-block;
    }

    .no-connections {
      padding: var(--space-4);
      text-align: center;
      color: var(--theme-text-tertiary);
      font-style: italic;
      background: var(--theme-bg-tertiary);
      border-radius: var(--radius-sm);
      border: 1px dashed var(--theme-border-secondary);
    }

    .io-section {
      margin-top: var(--space-3);
    }

    .io-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-1-5);
    }

    .io-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-1-5) var(--space-2);
      background: var(--theme-bg-tertiary);
      border-radius: var(--radius-sm);
      border: 1px solid var(--theme-border-secondary);
    }

    .io-info {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      flex: 1;
    }

    .io-handle {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 2px solid var(--theme-border-primary);
      flex-shrink: 0;
    }

    .input-handle {
      background: var(--handle-input-bg);
      border-color: var(--handle-input-border);
    }

    .output-handle {
      background: var(--handle-output-bg);
      border-color: var(--handle-output-border);
    }

    .io-handle.connected {
      border-color: var(--handle-connected-stroke);
      background: var(--handle-connected-fill);
    }

    .io-details {
      display: flex;
      flex-direction: column;
      gap: var(--space-0-5);
    }

    .io-label {
      font-size: var(--font-size-sm);
      font-weight: 500;
      color: var(--theme-text-primary);
    }

    .io-type {
      font-size: var(--font-size-xs);
      color: var(--theme-text-tertiary);
      background: var(--theme-bg-accent);
      padding: var(--space-0-5) var(--space-1);
      border-radius: var(--radius-xs);
      display: inline-block;
      font-family: 'Courier New', monospace;
    }

    .io-required {
      color: var(--color-error);
      font-weight: bold;
      margin-left: var(--space-0-5);
    }

    .btn {
      padding: var(--space-1) var(--space-1-5);
      border: 1px solid transparent;
      border-radius: var(--radius-sm);
      background: transparent;
      color: var(--theme-text-secondary);
      cursor: pointer;
      font-size: var(--font-size-xs);
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-1);
    }

    .btn:hover {
      color: var(--theme-text-primary);
      background: var(--theme-bg-primary);
      border-color: var(--theme-border-primary);
    }

    .btn-link {
      border: none;
      background: none;
      padding: var(--space-0-5);
    }

    .btn-link:hover {
      background: rgba(0, 0, 0, 0.1);
    }

    .connection-focus-btn,
    .io-focus-btn {
      opacity: 0.7;
    }

    .connection-focus-btn:hover,
    .io-focus-btn:hover {
      opacity: 1;
    }

    .connection-focus-btn i,
    .io-focus-btn i {
      font-size: 12px;
    }
  `]
})
export class NodeConnectionsComponent {
  @Input() node!: FlowNode;
  @Input() allNodes: FlowNode[] = [];

  @Output() focusNode = new EventEmitter<string>();
  @Output() focusHandle = new EventEmitter<{ nodeId: string; ioId: string; type: 'input' | 'output' }>();

  getConnections(): ConnectionInfo[] {
    if (!this.node?.connections?.length) {
      return [];
    }

    return this.node.connections
      .map(connectionId => {
        const connectedNode = this.allNodes.find(n => n.id === connectionId);
        if (!connectedNode) return null;

        return {
          targetNodeId: connectedNode.id,
          targetNodeLabel: connectedNode.label || this.getNodeTypeLabel(connectedNode.type),
          targetNodeType: this.getNodeTypeLabel(connectedNode.type)
        };
      })
      .filter((conn): conn is ConnectionInfo => conn !== null);
  }

  private getNodeTypeLabel(type: string): string {
    switch (type) {
      case 'data': return 'Data';
      case 'indicator': return 'Indicator';
      case 'condition': return 'Condition';
      case 'action': return 'Action';
      case 'utility': return 'Utility';
      case 'subgraph': return 'Subgraph';
      default: return type;
    }
  }
}
