import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { FlowNode } from '../canvas/flow-types';

@Component({
  selector: 'app-base-node',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule
  ],
  template: `
    <div class="node-container" [class.selected]="node.selected">
      <!-- Enhanced Header with better visual hierarchy -->
      <div class="node-header">
        <div class="node-icon">
          <i [class]="getIconClass()"></i>
        </div>
        <div class="node-title">
          <h4>{{ getNodeTitle() }}</h4>
          <span class="node-type">{{ node.type }}</span>
        </div>
        <div class="node-actions">
          <p-button
            icon="pi pi-pencil"
            styleClass="p-button-text p-button-sm"
            pTooltip="Edit Node"
            (onClick)="editNode()"
          ></p-button>
          <p-button
            icon="pi pi-trash"
            styleClass="p-button-text p-button-sm p-button-danger"
            pTooltip="Delete Node"
            (onClick)="deleteNode()"
          ></p-button>
        </div>
      </div>

      <!-- Node Content -->
      <div class="node-content">
        <ng-content></ng-content>
      </div>

      <!-- Enhanced Connections Section with clear visual separation -->
      <div class="node-connections">
        <!-- Input Connections Section -->
        <div class="connections-section input-section">
          <div class="section-header">
            <div class="section-indicator input-indicator"></div>
            <h5>Inputs</h5>
            <span class="connection-count" *ngIf="getInputCount() > 0">({{ getInputCount() }})</span>
          </div>
          <div class="connections-list">
            <ng-content select="[input]"></ng-content>
            <div class="no-connections" *ngIf="getInputCount() === 0">
              <span class="placeholder-text">No inputs required</span>
            </div>
          </div>
        </div>

        <!-- Output Connections Section -->
        <div class="connections-section output-section">
          <div class="section-header">
            <h5>Outputs</h5>
            <span class="connection-count" *ngIf="getOutputCount() > 0">({{ getOutputCount() }})</span>
            <div class="section-indicator output-indicator"></div>
          </div>
          <div class="connections-list">
            <ng-content select="[output]"></ng-content>
            <div class="no-connections" *ngIf="getOutputCount() === 0">
              <span class="placeholder-text">No outputs defined</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .node-container {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      min-width: 280px;
      max-width: 360px;
      transition: all 0.3s ease;
      border: 2px solid transparent;
      overflow: hidden;
    }

    .node-container:hover {
      box-shadow: 0 8px 24px rgba(0,0,0,0.15);
      transform: translateY(-2px);
    }

    .node-container.selected {
      border-color: #3b82f6;
      box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
    }

    .node-header {
      display: flex;
      align-items: center;
      padding: 16px;
      border-bottom: 2px solid #f3f4f6;
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
    }

    .node-icon {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 12px;
      background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
      color: white;
      font-size: 18px;
    }

    .node-title h4 {
      margin: 0 0 4px 0;
      font-size: 16px;
      font-weight: 700;
      color: #1f2937;
    }

    .node-type {
      font-size: 12px;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      font-weight: 500;
    }

    .node-actions {
      margin-left: auto;
      display: flex;
      gap: 4px;
    }

    .node-content {
      padding: 16px;
      background: white;
    }

    .node-connections {
      border-top: 2px solid #f3f4f6;
      background: #fafafa;
    }

    .connections-section {
      padding: 16px;
      border-bottom: 1px solid #e5e7eb;
    }

    .connections-section:last-child {
      border-bottom: none;
    }

    .section-header {
      display: flex;
      align-items: center;
      margin-bottom: 12px;
      gap: 8px;
    }

    .section-header h5 {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      color: #374151;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .connection-count {
      font-size: 11px;
      color: #6b7280;
      background: #e5e7eb;
      padding: 2px 6px;
      border-radius: 10px;
      font-weight: 500;
    }

    .section-indicator {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .input-indicator {
      background: #10b981;
      box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
    }

    .output-indicator {
      background: #3b82f6;
      box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
    }

    .connections-list {
      min-height: 24px;
    }

    .no-connections {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 12px;
      background: #f9fafb;
      border-radius: 6px;
      border: 1px dashed #d1d5db;
    }

    .placeholder-text {
      font-size: 12px;
      color: #9ca3af;
      font-style: italic;
    }

    /* Dark mode support */
    :host-context([data-theme="dark"]) .node-container {
      background: #1f2937;
      border-color: #374151;
    }

    :host-context([data-theme="dark"]) .node-header {
      background: linear-gradient(135deg, #374151 0%, #4b5563 100%);
      border-bottom-color: #4b5563;
    }

    :host-context([data-theme="dark"]) .node-title h4 {
      color: #f9fafb;
    }

    :host-context([data-theme="dark"]) .node-type {
      color: #9ca3af;
    }

    :host-context([data-theme="dark"]) .node-content {
      background: #1f2937;
    }

    :host-context([data-theme="dark"]) .node-connections {
      background: #111827;
      border-top-color: #4b5563;
    }

    :host-context([data-theme="dark"]) .connections-section {
      border-bottom-color: #374151;
    }

    :host-context([data-theme="dark"]) .section-header h5 {
      color: #f3f4f6;
    }

    :host-context([data-theme="dark"]) .connection-count {
      background: #4b5563;
      color: #d1d5db;
    }

    :host-context([data-theme="dark"]) .no-connections {
      background: #374151;
      border-color: #6b7280;
    }

    :host-context([data-theme="dark"]) .placeholder-text {
      color: #6b7280;
    }
  `]
})
export class BaseNodeComponent {
  @Input() node!: FlowNode;
  @Output() nodeEdited = new EventEmitter<FlowNode>();
  @Output() nodeDeleted = new EventEmitter<FlowNode>();

  getIconClass(): string {
    const iconMap: { [key: string]: string } = {
      'data': 'pi pi-database',
      'indicator': 'pi pi-chart-line',
      'condition': 'pi pi-question-circle',
      'action': 'pi pi-play',
      'utility': 'pi pi-cog',
      'subgraph': 'pi pi-sitemap'
    };
    return iconMap[this.node.type] || 'pi pi-circle';
  }

  getNodeTitle(): string {
    return this.node.label || this.node.type.charAt(0).toUpperCase() + this.node.type.slice(1);
  }

  getInputCount(): number {
    // This would need to be implemented based on your data structure
    return 0;
  }

  getOutputCount(): number {
    // This would need to be implemented based on your data structure
    return 0;
  }

  editNode(): void {
    this.nodeEdited.emit(this.node);
  }

  deleteNode(): void {
    this.nodeDeleted.emit(this.node);
  }
}
