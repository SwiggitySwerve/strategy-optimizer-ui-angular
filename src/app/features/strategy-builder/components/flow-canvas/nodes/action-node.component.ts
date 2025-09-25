import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { FlowNode } from '../canvas/flow-types';
import { BaseNodeComponent } from './base-node.component';

@Component({
  selector: 'app-action-node',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    BaseNodeComponent
  ],
  template: `
    <app-base-node
      [node]="node"
      (nodeEdited)="onNodeEdited($event)"
      (nodeDeleted)="onNodeDeleted($event)"
      class="action-node"
    >
      <div class="action-node-content">
        <div class="action-type-section">
          <div class="form-group">
            <label for="actionType" class="form-label">Action Type</label>
            <select
              id="actionType"
              class="w-full"
              [(ngModel)]="node.data.type"
              (ngModelChange)="onActionTypeChange()"
            >
              <option [ngValue]="undefined" disabled>Select action</option>
              <option *ngFor="let opt of actionTypeOptions" [ngValue]="opt.value">{{ opt.label }}</option>
            </select>
          </div>
        </div>

        <div class="action-parameters" *ngIf="node.data.type">
          <!-- Buy/Sell Actions -->
          <div *ngIf="['buy', 'sell'].includes(node.data.type)" class="parameter-group">
            <div class="form-group">
              <label for="quantity" class="form-label">Quantity</label>
              <input
                id="quantity"
                type="number"
                class="w-full"
                placeholder="1"
                [(ngModel)]="node.data.quantity"
                (ngModelChange)="onDataChange()"
              />
            </div>

            <div class="form-group">
              <label for="priceType" class="form-label">Price Type</label>
              <select
                id="priceType"
                class="w-full"
                [(ngModel)]="node.data.price"
                (ngModelChange)="onDataChange()"
              >
                <option [ngValue]="undefined" disabled>Select price type</option>
                <option *ngFor="let opt of priceTypeOptions" [ngValue]="opt.value">{{ opt.label }}</option>
              </select>
            </div>

            <div *ngIf="node.data.price === 'limit'" class="form-group">
              <label for="limitPrice" class="form-label">Limit Price</label>
              <input
                id="limitPrice"
                type="number"
                class="w-full"
                placeholder="Enter price"
                [(ngModel)]="node.data.limitPrice"
                (ngModelChange)="onDataChange()"
              />
            </div>
          </div>

          <!-- Alert Action -->
          <div *ngIf="node.data.type === 'alert'" class="parameter-group">
            <div class="form-group">
              <label for="alertMessage" class="form-label">Alert Message</label>
              <input
                id="alertMessage"
                type="text"
                class="w-full"
                placeholder="Alert message"
                [(ngModel)]="node.data.message"
                (ngModelChange)="onDataChange()"
              />
            </div>

            <div class="form-group">
              <label for="alertType" class="form-label">Alert Type</label>
              <select
                id="alertType"
                class="w-full"
                [(ngModel)]="node.data.alertType"
                (ngModelChange)="onDataChange()"
              >
                <option [ngValue]="undefined" disabled>Select alert type</option>
                <option *ngFor="let opt of alertTypeOptions" [ngValue]="opt.value">{{ opt.label }}</option>
              </select>
            </div>
          </div>

          <!-- Log Action -->
          <div *ngIf="node.data.type === 'log'" class="parameter-group">
            <div class="form-group">
              <label for="logMessage" class="form-label">Log Message</label>
              <textarea
                id="logMessage"
                rows="2"
                class="w-full"
                placeholder="Log message"
                [(ngModel)]="node.data.logMessage"
                (ngModelChange)="onDataChange()"
              ></textarea>
            </div>

            <div class="form-group">
              <label for="logLevel" class="form-label">Log Level</label>
              <select
                id="logLevel"
                class="w-full"
                [(ngModel)]="node.data.logLevel"
                (ngModelChange)="onDataChange()"
              >
                <option [ngValue]="undefined" disabled>Select log level</option>
                <option *ngFor="let opt of logLevelOptions" [ngValue]="opt.value">{{ opt.label }}</option>
              </select>
            </div>
          </div>
        </div>

        <div class="action-preview" *ngIf="node.data.type">
          <small class="text-muted">
            {{ getActionPreview() }}
          </small>
        </div>
      </div>
    </app-base-node>
  `,
  styles: [`
    .action-node-content {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .action-type-section {
      padding: 12px;
      background-color: #d1fae5;
      border-radius: 6px;
      border: 1px solid #a7f3d0;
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

    .parameter-group {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 12px;
      background-color: white;
      border-radius: 6px;
      border: 1px solid #e5e7eb;
    }

    .action-preview {
      margin-top: 8px;
      padding: 8px;
      background-color: #d1fae5;
      border-radius: 4px;
      border-left: 3px solid #10b981;
    }

    .text-muted {
      color: #6b7280;
    }
  `]
})
export class ActionNodeComponent {
  @Input() node!: FlowNode;
  @Output() dataChanged = new EventEmitter<FlowNode>();
  @Output() nodeEdited = new EventEmitter<FlowNode>();
  @Output() nodeDeleted = new EventEmitter<FlowNode>();

  actionTypeOptions = [
    { label: 'Buy Order', value: 'buy' },
    { label: 'Sell Order', value: 'sell' },
    { label: 'Send Alert', value: 'alert' },
    { label: 'Log Message', value: 'log' },
    { label: 'Custom Action', value: 'custom' }
  ];

  priceTypeOptions = [
    { label: 'Market Price', value: 'market' },
    { label: 'Limit Price', value: 'limit' },
    { label: 'Stop Loss', value: 'stop' },
    { label: 'Take Profit', value: 'take_profit' }
  ];

  alertTypeOptions = [
    { label: 'Info', value: 'info' },
    { label: 'Warning', value: 'warning' },
    { label: 'Error', value: 'error' },
    { label: 'Success', value: 'success' }
  ];

  logLevelOptions = [
    { label: 'Debug', value: 'debug' },
    { label: 'Info', value: 'info' },
    { label: 'Warning', value: 'warning' },
    { label: 'Error', value: 'error' }
  ];

  onActionTypeChange(): void {
    // Initialize default parameters for the selected action type
    if (!this.node.data) {
      this.node.data = {};
    }

    switch (this.node.data.type) {
      case 'buy':
      case 'sell':
        this.node.data = {
          ...this.node.data,
          quantity: 1,
          price: 'market'
        };
        break;
      case 'alert':
        this.node.data = {
          ...this.node.data,
          message: '',
          alertType: 'info'
        };
        break;
      case 'log':
        this.node.data = {
          ...this.node.data,
          logMessage: '',
          logLevel: 'info'
        };
        break;
      default:
        this.node.data = { ...this.node.data };
    }

    this.onDataChange();
  }

  onDataChange(): void {
    this.dataChanged.emit(this.node);
  }

  onNodeEdited(node: any): void {
    this.nodeEdited.emit(node as FlowNode);
  }

  onNodeDeleted(node: any): void {
    this.nodeDeleted.emit(node as FlowNode);
  }

  getActionPreview(): string {
    if (!this.node.data.type) return '';

    switch (this.node.data.type) {
      case 'buy':
        return `Buy ${this.node.data.quantity || 1} unit(s) at ${this.node.data.price === 'market' ? 'market price' : this.node.data.price}`;
      case 'sell':
        return `Sell ${this.node.data.quantity || 1} unit(s) at ${this.node.data.price === 'market' ? 'market price' : this.node.data.price}`;
      case 'alert':
        return `Send ${this.node.data.alertType || 'info'} alert: "${this.node.data.message || ''}"`;
      case 'log':
        return `Log [${this.node.data.logLevel || 'info'}]: "${this.node.data.logMessage || ''}"`;
      default:
        return this.node.data.type;
    }
  }
}
