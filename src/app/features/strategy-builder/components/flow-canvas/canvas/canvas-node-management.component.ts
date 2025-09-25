import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FlowNode } from './flow-types';
import { NodeTemplate } from '../templates/node-templates';

@Component({
  selector: 'app-canvas-node-management',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="node-management">
      <div class="node-stats">
        <div class="stat-item">
          <span class="stat-label">Nodes:</span>
          <span class="stat-value">{{ nodes.length }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Selected:</span>
          <span class="stat-value">{{ selectedNodesCount }}</span>
        </div>
      </div>

      <div class="node-actions">
        <button
          type="button"
          class="action-btn"
          (click)="addNode.emit()"
          title="Add New Node">
          <i class="pi pi-plus"></i>
          <span>Add Node</span>
        </button>

        <button
          type="button"
          class="action-btn"
          (click)="duplicateNode.emit()"
          [disabled]="!selectedNode"
          title="Duplicate Selected Node">
          <i class="pi pi-copy"></i>
          <span>Duplicate</span>
        </button>

        <button
          type="button"
          class="action-btn danger"
          (click)="deleteNode.emit()"
          [disabled]="!selectedNode"
          title="Delete Selected Node">
          <i class="pi pi-trash"></i>
          <span>Delete</span>
        </button>

        <button
          type="button"
          class="action-btn"
          (click)="clearCanvas.emit()"
          [disabled]="nodes.length === 0"
          title="Clear All Nodes">
          <i class="pi pi-times"></i>
          <span>Clear</span>
        </button>
      </div>

      <!-- Quick Node Templates -->
      <div class="quick-templates" *ngIf="nodeTemplates.length > 0">
        <h5>Quick Add</h5>
        <div class="template-buttons">
          <button
            type="button"
            class="template-btn"
            *ngFor="let template of nodeTemplates.slice(0, 6)"
            (click)="addNodeFromTemplate.emit(template)"
            [title]="template.description || template.label">
            <i class="pi pi-circle" [style.color]="getNodeTypeColor(template.type)"></i>
            <span class="template-label">{{ template.label }}</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .node-management {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      padding: var(--space-3);
      background: var(--theme-bg-elevated);
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-md);
      min-width: 250px;
    }

    .node-stats {
      display: flex;
      gap: var(--space-4);
      padding-bottom: var(--space-2);
      border-bottom: 1px solid var(--theme-border-secondary);
    }

    .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-0-5);
    }

    .stat-label {
      font-size: var(--font-size-xs);
      color: var(--theme-text-tertiary);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .stat-value {
      font-size: var(--font-size-lg);
      font-weight: 700;
      color: var(--theme-text-primary);
    }

    .node-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }

    .action-btn {
      display: flex;
      align-items: center;
      gap: var(--space-1-5);
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--theme-border-secondary);
      background: var(--theme-bg-primary);
      border-radius: var(--radius-sm);
      cursor: pointer;
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
      transition: all 0.2s ease;
    }

    .action-btn:hover:not(:disabled) {
      border-color: var(--theme-border-primary);
      background: var(--theme-bg-secondary);
      color: var(--theme-text-primary);
    }

    .action-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .action-btn.danger:hover:not(:disabled) {
      border-color: var(--color-error);
      background: var(--color-error-light);
      color: var(--color-error);
    }

    .action-btn i {
      font-size: 12px;
    }

    .quick-templates {
      border-top: 1px solid var(--theme-border-secondary);
      padding-top: var(--space-3);
    }

    .quick-templates h5 {
      margin: 0 0 var(--space-2) 0;
      font-size: var(--font-size-sm);
      font-weight: 600;
      color: var(--theme-text-primary);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .template-buttons {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
      gap: var(--space-1-5);
    }

    .template-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-1);
      padding: var(--space-2);
      border: 1px solid var(--theme-border-secondary);
      background: var(--theme-bg-primary);
      border-radius: var(--radius-sm);
      cursor: pointer;
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
      transition: all 0.2s ease;
    }

    .template-btn:hover {
      border-color: var(--theme-border-primary);
      background: var(--theme-bg-secondary);
      color: var(--theme-text-primary);
    }

    .template-btn i {
      font-size: 14px;
      opacity: 0.8;
    }

    .template-label {
      text-align: center;
      line-height: 1.2;
      font-weight: 500;
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .node-management {
        min-width: 200px;
        padding: var(--space-2);
      }

      .node-stats {
        gap: var(--space-3);
      }

      .node-actions {
        gap: var(--space-1);
      }

      .action-btn {
        padding: var(--space-1-5) var(--space-2);
        font-size: var(--font-size-xs);
      }

      .action-btn span {
        display: none;
      }

      .template-buttons {
        grid-template-columns: repeat(3, 1fr);
        gap: var(--space-1);
      }

      .template-btn {
        padding: var(--space-1);
      }

      .template-label {
        font-size: 10px;
      }
    }
  `]
})
export class CanvasNodeManagementComponent {
  @Input() nodes: FlowNode[] = [];
  @Input() selectedNode: FlowNode | null = null;
  @Input() nodeTemplates: NodeTemplate[] = [];

  @Output() addNode = new EventEmitter<void>();
  @Output() duplicateNode = new EventEmitter<void>();
  @Output() deleteNode = new EventEmitter<void>();
  @Output() clearCanvas = new EventEmitter<void>();
  @Output() addNodeFromTemplate = new EventEmitter<NodeTemplate>();

  get selectedNodesCount(): number {
    return this.selectedNode ? 1 : 0;
  }

  getNodeTypeColor(type: string): string {
    switch (type) {
      case 'data': return '#10b981';
      case 'indicator': return '#3b82f6';
      case 'condition': return '#f59e0b';
      case 'action': return '#ef4444';
      case 'utility': return '#8b5cf6';
      default: return '#6b7280';
    }
  }
}
