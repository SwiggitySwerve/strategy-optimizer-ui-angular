import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { FlowNode } from '../canvas/flow-types';
import { BaseNodeComponent } from './base-node.component';

@Component({
  selector: 'app-indicator-node',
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
      class="indicator-node"
    >
      <div class="indicator-node-content">
        <div class="form-group">
          <label for="indicator-select" class="form-label">Indicator</label>
          <select
            id="indicator-select"
            class="w-full"
            [(ngModel)]="node.data.name"
            (ngModelChange)="onIndicatorChange()"
          >
            <option [ngValue]="undefined" disabled>Select indicator</option>
            <option *ngFor="let opt of indicatorOptions" [ngValue]="opt.value">{{ opt.label }}</option>
          </select>
        </div>

        <div class="parameters-section" *ngIf="node.data.name">
          <h5 class="parameters-title">Parameters</h5>

          <!-- RSI Parameters -->
          <div *ngIf="node.data.name === 'rsi'" class="parameter-group">
            <div class="form-group">
              <label for="rsiPeriod" class="form-label">Period</label>
              <input
                id="rsiPeriod"
                pInputText
                type="number"
                class="w-full"
                placeholder="14"
                [(ngModel)]="node.data.parameters.period"
                (ngModelChange)="onDataChange()"
              />
            </div>
          </div>

          <!-- Moving Average Parameters -->
          <div *ngIf="node.data.name === 'ma'" class="parameter-group">
            <div class="form-group">
              <label for="maPeriod" class="form-label">Period</label>
              <input
                id="maPeriod"
                pInputText
                type="number"
                class="w-full"
                placeholder="20"
                [(ngModel)]="node.data.parameters.period"
                (ngModelChange)="onDataChange()"
              />
            </div>
            <div class="form-group">
              <label for="maType" class="form-label">Type</label>
              <select
                id="maType"
                class="w-full"
                [(ngModel)]="node.data.parameters.type"
                (ngModelChange)="onDataChange()"
              >
                <option [ngValue]="undefined" disabled>Select type</option>
                <option *ngFor="let opt of maTypeOptions" [ngValue]="opt.value">{{ opt.label }}</option>
              </select>
            </div>
          </div>

          <!-- Bollinger Bands Parameters -->
          <div *ngIf="node.data.name === 'bollinger'" class="parameter-group">
            <div class="form-group">
              <label for="bbPeriod" class="form-label">Period</label>
              <input
                id="bbPeriod"
                pInputText
                type="number"
                class="w-full"
                placeholder="20"
                [(ngModel)]="node.data.parameters.period"
                (ngModelChange)="onDataChange()"
              />
            </div>
            <div class="form-group">
              <label for="bbStdDev" class="form-label">Standard Deviations</label>
              <input
                id="bbStdDev"
                pInputText
                type="number"
                class="w-full"
                placeholder="2"
                [(ngModel)]="node.data.parameters.stdDev"
                (ngModelChange)="onDataChange()"
              />
            </div>
          </div>

          <!-- MACD Parameters -->
          <div *ngIf="node.data.name === 'macd'" class="parameter-group">
            <div class="form-group">
              <label for="macdFastPeriod" class="form-label">Fast Period</label>
              <input
                id="macdFastPeriod"
                pInputText
                type="number"
                class="w-full"
                placeholder="12"
                [(ngModel)]="node.data.parameters.fastPeriod"
                (ngModelChange)="onDataChange()"
              />
            </div>
            <div class="form-group">
              <label for="macdSlowPeriod" class="form-label">Slow Period</label>
              <input
                id="macdSlowPeriod"
                pInputText
                type="number"
                class="w-full"
                placeholder="26"
                [(ngModel)]="node.data.parameters.slowPeriod"
                (ngModelChange)="onDataChange()"
              />
            </div>
            <div class="form-group">
              <label for="macdSignalPeriod" class="form-label">Signal Period</label>
              <input
                id="macdSignalPeriod"
                pInputText
                type="number"
                class="w-full"
                placeholder="9"
                [(ngModel)]="node.data.parameters.signalPeriod"
                (ngModelChange)="onDataChange()"
              />
            </div>
          </div>
        </div>

        <div class="indicator-preview" *ngIf="node.data.name">
          <small class="text-muted">
            {{ getIndicatorDisplayName(node.data.name) }}
            <span *ngIf="getParameterSummary()"> ({{ getParameterSummary() }})</span>
          </small>
        </div>
      </div>
    </app-base-node>
  `,
  styles: [`
    .indicator-node-content {
      display: flex;
      flex-direction: column;
      gap: 12px;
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

    .parameters-section {
      border-top: 1px solid #e5e7eb;
      padding-top: 12px;
    }

    .parameters-title {
      font-size: 12px;
      font-weight: 600;
      color: #6b7280;
      margin: 0 0 8px 0;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .parameter-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .indicator-preview {
      margin-top: 8px;
      padding: 8px;
      background-color: #fef3c7;
      border-radius: 4px;
      border-left: 3px solid #f59e0b;
    }

    .text-muted {
      color: #6b7280;
    }
  `]
})
export class IndicatorNodeComponent {
  @Input() node!: FlowNode;
  @Output() dataChanged = new EventEmitter<FlowNode>();
  @Output() nodeEdited = new EventEmitter<FlowNode>();
  @Output() nodeDeleted = new EventEmitter<FlowNode>();

  indicatorOptions = [
    { label: 'RSI (Relative Strength Index)', value: 'rsi' },
    { label: 'Moving Average', value: 'ma' },
    { label: 'Bollinger Bands', value: 'bollinger' },
    { label: 'MACD', value: 'macd' },
    { label: 'Stochastic Oscillator', value: 'stochastic' },
    { label: 'Volume', value: 'volume' },
    { label: 'Custom Indicator', value: 'custom' }
  ];

  maTypeOptions = [
    { label: 'Simple Moving Average', value: 'sma' },
    { label: 'Exponential Moving Average', value: 'ema' },
    { label: 'Weighted Moving Average', value: 'wma' }
  ];

  onIndicatorChange(): void {
    // Initialize default parameters for the selected indicator
    if (!this.node.data.parameters) {
      this.node.data.parameters = {};
    }

    switch (this.node.data.name) {
      case 'rsi':
        this.node.data.parameters = { period: 14 };
        break;
      case 'ma':
        this.node.data.parameters = { period: 20, type: 'sma' };
        break;
      case 'bollinger':
        this.node.data.parameters = { period: 20, stdDev: 2 };
        break;
      case 'macd':
        this.node.data.parameters = { fastPeriod: 12, slowPeriod: 26, signalPeriod: 9 };
        break;
      default:
        this.node.data.parameters = {};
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

  getIndicatorDisplayName(indicator: string): string {
    const option = this.indicatorOptions.find(opt => opt.value === indicator);
    return option ? option.label.split(' ')[0] : indicator;
  }

  getParameterSummary(): string {
    if (!this.node.data.parameters) return '';

    switch (this.node.data.name) {
      case 'rsi':
        return `Period: ${this.node.data.parameters.period}`;
      case 'ma':
        return `${this.node.data.parameters.type?.toUpperCase()}: ${this.node.data.parameters.period}`;
      case 'bollinger':
        return `Period: ${this.node.data.parameters.period}, StdDev: ${this.node.data.parameters.stdDev}`;
      case 'macd':
        return `${this.node.data.parameters.fastPeriod}/${this.node.data.parameters.slowPeriod}/${this.node.data.parameters.signalPeriod}`;
      default:
        return '';
    }
  }
}
