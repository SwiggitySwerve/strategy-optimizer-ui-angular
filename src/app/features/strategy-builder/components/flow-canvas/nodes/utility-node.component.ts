import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { FlowNode } from '../canvas/flow-types';
import { BaseNodeComponent } from './base-node.component';

@Component({
  selector: 'app-utility-node',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    BaseNodeComponent
  ],
  template: `
    <app-base-node
      [node]="node"
      (nodeEdited)="onNodeEdited($event)"
      (nodeDeleted)="onNodeDeleted($event)"
      class="utility-node"
    >
      <div class="utility-node-content">
        <div class="form-group">
          <label for="operation" class="form-label">Operation</label>
          <select
            id="operation"
            class="w-full"
            [(ngModel)]="node.data.operation"
            (ngModelChange)="onOperationChange()"
          >
            <option [ngValue]="undefined" disabled>Select operation</option>
            <option *ngFor="let opt of operationOptions" [ngValue]="opt.value">{{ opt.label }}</option>
          </select>
        </div>

        <div class="operation-parameters" *ngIf="node.data.operation">
          <!-- Mathematical Operations -->
          <div *ngIf="['add', 'subtract', 'multiply', 'divide'].includes(node.data.operation)" class="parameter-group">
            <div class="form-group">
              <label for="mathInput1" class="form-label">Input 1</label>
              <input
                id="mathInput1"
                type="text"
                class="w-full"
                placeholder="e.g., price, 100"
                [(ngModel)]="node.data.inputs[0]"
                (ngModelChange)="onDataChange()"
              />
            </div>
            <div class="form-group">
              <label for="mathInput2" class="form-label">Input 2</label>
              <input
                id="mathInput2"
                type="text"
                class="w-full"
                placeholder="e.g., 10, 0.05"
                [(ngModel)]="node.data.inputs[1]"
                (ngModelChange)="onDataChange()"
              />
            </div>
          </div>

          <!-- Rounding Operation -->
          <div *ngIf="node.data.operation === 'round'" class="parameter-group">
            <div class="form-group">
              <label for="roundValue" class="form-label">Value to Round</label>
              <input
                id="roundValue"
                type="text"
                class="w-full"
                placeholder="e.g., price"
                [(ngModel)]="node.data.inputs[0]"
                (ngModelChange)="onDataChange()"
              />
            </div>
            <div class="form-group">
              <label for="decimalPlaces" class="form-label">Decimal Places</label>
              <input
                id="decimalPlaces"
                type="number"
                class="w-full"
                placeholder="2"
                [(ngModel)]="node.data.decimalPlaces"
                (ngModelChange)="onDataChange()"
              />
            </div>
          </div>

          <!-- Delay Operation -->
          <div *ngIf="node.data.operation === 'delay'" class="parameter-group">
            <div class="form-group">
              <label for="delayMs" class="form-label">Delay (milliseconds)</label>
              <input
                id="delayMs"
                type="number"
                class="w-full"
                placeholder="1000"
                [(ngModel)]="node.data.delay"
                (ngModelChange)="onDataChange()"
              />
            </div>
          </div>

          <!-- Format Operation -->
          <div *ngIf="node.data.operation === 'format'" class="parameter-group">
            <div class="form-group">
              <label for="formatValue" class="form-label">Value to Format</label>
              <input
                id="formatValue"
                type="text"
                class="w-full"
                placeholder="e.g., price"
                [(ngModel)]="node.data.inputs[0]"
                (ngModelChange)="onDataChange()"
              />
            </div>
            <div class="form-group">
              <label for="formatPattern" class="form-label">Format Pattern</label>
              <input
                id="formatPattern"
                type="text"
                class="w-full"
                placeholder="e.g., $.2f"
                [(ngModel)]="node.data.formatPattern"
                (ngModelChange)="onDataChange()"
              />
            </div>
          </div>
        </div>

        <div class="utility-preview" *ngIf="node.data.operation">
          <small class="text-muted">
            {{ getOperationPreview() }}
          </small>
        </div>
      </div>
    </app-base-node>
  `,
  styles: [`
    .utility-node-content {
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

    .operation-parameters {
      border-top: 1px solid #e5e7eb;
      padding-top: 12px;
    }

    .parameter-group {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 12px;
      background-color: #f9fafb;
      border-radius: 6px;
      border: 1px solid #e5e7eb;
    }

    .utility-preview {
      margin-top: 8px;
      padding: 8px;
      background-color: #f3f4f6;
      border-radius: 4px;
      border-left: 3px solid #6b7280;
    }

    .text-muted {
      color: #6b7280;
    }
  `]
})
export class UtilityNodeComponent {
  @Input() node!: FlowNode;
  @Output() dataChanged = new EventEmitter<FlowNode>();
  @Output() nodeEdited = new EventEmitter<FlowNode>();
  @Output() nodeDeleted = new EventEmitter<FlowNode>();

  operationOptions = [
    { label: 'Add', value: 'add' },
    { label: 'Subtract', value: 'subtract' },
    { label: 'Multiply', value: 'multiply' },
    { label: 'Divide', value: 'divide' },
    { label: 'Round', value: 'round' },
    { label: 'Absolute Value', value: 'abs' },
    { label: 'Square Root', value: 'sqrt' },
    { label: 'Power', value: 'power' },
    { label: 'Delay', value: 'delay' },
    { label: 'Format', value: 'format' },
    { label: 'Merge Data', value: 'merge' },
    { label: 'Split Data', value: 'split' }
  ];

  onOperationChange(): void {
    // Initialize default parameters for the selected operation
    if (!this.node.data.inputs) {
      this.node.data.inputs = [];
    }

    switch (this.node.data.operation) {
      case 'add':
      case 'subtract':
      case 'multiply':
      case 'divide':
        this.node.data.inputs = ['', ''];
        break;
      case 'round':
        this.node.data.inputs = [''];
        this.node.data.decimalPlaces = 2;
        break;
      case 'delay':
        this.node.data.delay = 1000;
        break;
      case 'format':
        this.node.data.inputs = [''];
        this.node.data.formatPattern = '$.2f';
        break;
      default:
        this.node.data.inputs = [];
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

  getOperationPreview(): string {
    if (!this.node.data.operation) return '';

    const operation = this.node.data.operation;
    const inputs = this.node.data.inputs || [];

    switch (operation) {
      case 'add':
        return `Add: ${inputs[0] || 'input1'} + ${inputs[1] || 'input2'}`;
      case 'subtract':
        return `Subtract: ${inputs[0] || 'input1'} - ${inputs[1] || 'input2'}`;
      case 'multiply':
        return `Multiply: ${inputs[0] || 'input1'} × ${inputs[1] || 'input2'}`;
      case 'divide':
        return `Divide: ${inputs[0] || 'input1'} ÷ ${inputs[1] || 'input2'}`;
      case 'round':
        return `Round ${inputs[0] || 'value'} to ${this.node.data.decimalPlaces || 2} decimal places`;
      case 'delay':
        return `Delay execution by ${this.node.data.delay || 1000}ms`;
      case 'format':
        return `Format ${inputs[0] || 'value'} as "${this.node.data.formatPattern || 'pattern'}"`;
      default:
        return operation.charAt(0).toUpperCase() + operation.slice(1);
    }
  }
}
