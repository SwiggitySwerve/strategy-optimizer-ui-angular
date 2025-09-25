import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { FlowNode } from '../canvas/flow-types';
import { BaseNodeComponent } from './base-node.component';

@Component({
  selector: 'app-subgraph-node',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    ButtonModule,
    BaseNodeComponent
  ],
  template: `
    <app-base-node
      [node]="node"
      (nodeEdited)="onNodeEdited($event)"
      (nodeDeleted)="onNodeDeleted($event)"
      class="subgraph-node"
    >
      <div class="subgraph-node-content">
        <div class="form-group">
          <label for="subgraphName" class="form-label">Subgraph Name</label>
          <input
            id="subgraphName"
            pInputText
            type="text"
            class="w-full"
            placeholder="Enter subgraph name"
            [(ngModel)]="node.data.name"
            (ngModelChange)="onDataChange()"
          />
        </div>

        <div class="subgraph-stats" *ngIf="node.data.nodes">
          <div class="stats-grid">
            <div class="stat-item">
              <span class="stat-label">Nodes:</span>
              <span class="stat-value">{{ node.data.nodes.length }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Connections:</span>
              <span class="stat-value">{{ node.data.connections?.length || 0 }}</span>
            </div>
          </div>
        </div>

        <div class="subgraph-actions">
          <p-button
            label="Edit Subgraph"
            icon="pi pi-external-link"
            styleClass="p-button-text p-button-sm"
            (onClick)="editSubgraph()"
          ></p-button>

          <p-button
            label="Clear"
            icon="pi pi-trash"
            styleClass="p-button-text p-button-sm p-button-danger"
            (onClick)="clearSubgraph()"
          ></p-button>
        </div>

        <div class="subgraph-preview" *ngIf="node.data.name">
          <small class="text-muted">
            Subgraph: {{ node.data.name }}
            <span *ngIf="node.data.nodes && node.data.nodes.length > 0">
              ({{ node.data.nodes.length }} nodes)
            </span>
          </small>
        </div>

        <div class="subgraph-placeholder" *ngIf="!node.data.name">
          <div class="placeholder-content">
            <i class="pi pi-sitemap text-2xl text-muted"></i>
            <p class="text-sm text-muted">Create a nested strategy</p>
            <small class="text-xs text-muted">Define reusable logic blocks</small>
          </div>
        </div>
      </div>
    </app-base-node>
  `,
  styles: [`
    .subgraph-node-content {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .form-label {
      font-size: 12px;
      font-weight: 500;
      color: #374151;
    }

    .subgraph-stats {
      padding: 12px;
      background-color: #e0e7ff;
      border-radius: 6px;
      border: 1px solid #c7d2fe;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    .stat-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .stat-label {
      font-size: 11px;
      color: #6b7280;
      font-weight: 500;
    }

    .stat-value {
      font-size: 14px;
      color: #374151;
      font-weight: 600;
    }

    .subgraph-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .subgraph-preview {
      margin-top: 8px;
      padding: 8px;
      background-color: #e0e7ff;
      border-radius: 4px;
      border-left: 3px solid #8b5cf6;
    }

    .text-muted {
      color: #6b7280;
    }

    .subgraph-placeholder {
      padding: 20px;
      text-align: center;
      background-color: #f9fafb;
      border: 2px dashed #e5e7eb;
      border-radius: 6px;
    }

    .placeholder-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }

    .text-muted {
      color: #9ca3af;
    }

    .text-xs {
      font-size: 10px;
    }

    .text-sm {
      font-size: 12px;
    }
  `]
})
export class SubgraphNodeComponent {
  @Input() node!: FlowNode;
  @Output() dataChanged = new EventEmitter<FlowNode>();
  @Output() nodeEdited = new EventEmitter<FlowNode>();
  @Output() nodeDeleted = new EventEmitter<FlowNode>();
  @Output() subgraphEdit = new EventEmitter<FlowNode>();

  onDataChange(): void {
    // Initialize subgraph data structure if it doesn't exist
    if (!this.node.data.nodes) {
      this.node.data.nodes = [];
    }
    if (!this.node.data.connections) {
      this.node.data.connections = [];
    }

    this.dataChanged.emit(this.node);
  }

  onNodeEdited(node: any): void {
    this.nodeEdited.emit(node as FlowNode);
  }

  onNodeDeleted(node: any): void {
    this.nodeDeleted.emit(node as FlowNode);
  }

  editSubgraph(): void {
    this.subgraphEdit.emit(this.node);
  }

  clearSubgraph(): void {
    if (confirm('Are you sure you want to clear all subgraph data? This action cannot be undone.')) {
      this.node.data = {
        name: this.node.data.name, // Keep the name
        nodes: [],
        connections: []
      };
      this.onDataChange();
    }
  }
}
