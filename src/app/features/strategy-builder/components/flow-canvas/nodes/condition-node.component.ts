import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { FlowNode } from '../canvas/flow-types';
import { BaseNodeComponent } from './base-node.component';

@Component({
  selector: 'app-condition-node',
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
      class="condition-node"
    >
      <div class="condition-node-content">
        <div class="condition-builder">
          <div class="condition-row">
            <div class="condition-input">
              <label for="leftValue" class="form-label">Left Value</label>
              <input
                id="leftValue"
                pInputText
                type="text"
                class="w-full"
                placeholder="e.g., RSI, price"
                [(ngModel)]="node.data.leftValue"
                (ngModelChange)="onDataChange()"
              />
            </div>

            <div class="condition-operator">
              <label for="operator" class="form-label">Operator</label>
              <select
                id="operator"
                class="w-full"
                [(ngModel)]="node.data.operator"
                (ngModelChange)="onDataChange()"
              >
                <option [ngValue]="undefined" disabled>Select operator</option>
                <option *ngFor="let opt of operatorOptions" [ngValue]="opt.value">{{ opt.label }}</option>
              </select>
            </div>

            <div class="condition-input">
              <label for="rightValue" class="form-label">Right Value</label>
              <input
                id="rightValue"
                pInputText
                type="text"
                class="w-full"
                placeholder="e.g., 70, 30"
                [(ngModel)]="node.data.rightValue"
                (ngModelChange)="onDataChange()"
              />
            </div>
          </div>

          <div class="condition-preview" *ngIf="node.data.leftValue && node.data.operator && node.data.rightValue">
            <small class="text-muted">
              If {{ node.data.leftValue }} {{ getOperatorSymbol(node.data.operator) }} {{ node.data.rightValue }}
            </small>
          </div>
        </div>

        <div class="condition-options">
          <div class="form-group">
            <label for="conditionType" class="form-label">Condition Type</label>
            <select
              id="conditionType"
              class="w-full"
              [(ngModel)]="node.data.conditionType"
              (ngModelChange)="onDataChange()"
            >
              <option [ngValue]="undefined" disabled>Select type</option>
              <option *ngFor="let opt of conditionTypeOptions" [ngValue]="opt.value">{{ opt.label }}</option>
            </select>
          </div>

          <div class="form-group" *ngIf="node.data.conditionType === 'crossover'">
            <label for="crossDirection" class="form-label">Cross Direction</label>
            <select
              id="crossDirection"
              class="w-full"
              [(ngModel)]="node.data.crossDirection"
              (ngModelChange)="onDataChange()"
            >
              <option [ngValue]="undefined" disabled>Select direction</option>
              <option *ngFor="let opt of crossDirectionOptions" [ngValue]="opt.value">{{ opt.label }}</option>
            </select>
          </div>
        </div>
      </div>
    </app-base-node>
  `,
  styles: [`
    .condition-node-content {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .condition-builder {
      padding: 12px;
      background-color: #fce7f3;
      border-radius: 6px;
      border: 1px solid #f3e8ff;
    }

    .condition-row {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      gap: 8px;
      align-items: end;
    }

    .condition-input {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .condition-operator {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 100px;
    }

    .form-label {
      font-size: 11px;
      font-weight: 500;
      color: #374151;
    }

    .condition-preview {
      margin-top: 8px;
      padding: 6px;
      background-color: white;
      border-radius: 4px;
      border-left: 3px solid #ec4899;
    }

    .text-muted {
      color: #6b7280;
      font-style: italic;
    }

    .condition-options {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
  `]
})
export class ConditionNodeComponent {
  @Input() node!: FlowNode;
  @Output() dataChanged = new EventEmitter<FlowNode>();
  @Output() nodeEdited = new EventEmitter<FlowNode>();
  @Output() nodeDeleted = new EventEmitter<FlowNode>();

  operatorOptions = [
    { label: 'Greater Than', value: '>' },
    { label: 'Less Than', value: '<' },
    { label: 'Equal To', value: '==' },
    { label: 'Not Equal To', value: '!=' },
    { label: 'Greater or Equal', value: '>=' },
    { label: 'Less or Equal', value: '<=' },
    { label: 'Crosses Above', value: 'crosses_above' },
    { label: 'Crosses Below', value: 'crosses_below' }
  ];

  conditionTypeOptions = [
    { label: 'Threshold', value: 'threshold' },
    { label: 'Crossover', value: 'crossover' },
    { label: 'Range', value: 'range' },
    { label: 'Pattern', value: 'pattern' }
  ];

  crossDirectionOptions = [
    { label: 'Above to Below', value: 'above_to_below' },
    { label: 'Below to Above', value: 'below_to_above' },
    { label: 'Any Direction', value: 'any' }
  ];

  onDataChange(): void {
    this.dataChanged.emit(this.node);
  }

  onNodeEdited(node: any): void {
    this.nodeEdited.emit(node as FlowNode);
  }

  onNodeDeleted(node: any): void {
    this.nodeDeleted.emit(node as FlowNode);
  }

  getOperatorSymbol(operator: string): string {
    switch (operator) {
      case 'crosses_above': return 'crosses above';
      case 'crosses_below': return 'crosses below';
      default: return operator;
    }
  }
}
