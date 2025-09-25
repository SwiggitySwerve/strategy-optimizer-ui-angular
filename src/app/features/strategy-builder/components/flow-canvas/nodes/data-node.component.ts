import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { FlowNode } from '../canvas/flow-types';
import { BaseNodeComponent } from './base-node.component';

@Component({
  selector: 'app-data-node',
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
      class="data-node"
    >
      <div class="data-node-content">
        <div class="form-group">
          <label for="symbol-input" class="form-label">Symbol</label>
          <input
            pInputText
            id="symbol-input"
            type="text"
            class="w-full"
            placeholder="e.g., BTC, AAPL"
            [(ngModel)]="node.data.symbol"
            (ngModelChange)="onDataChange()"
          />
        </div>

        <div class="form-group">
          <label for="timeframe-select" class="form-label">Timeframe</label>
          <select
            id="timeframe-select"
            class="w-full"
            [(ngModel)]="node.data.timeframe"
            (ngModelChange)="onDataChange()"
          >
            <option [ngValue]="undefined" disabled>Select timeframe</option>
            <option *ngFor="let opt of timeframeOptions" [ngValue]="opt.value">{{ opt.label }}</option>
          </select>
        </div>

        <div class="form-group">
          <label for="source-select" class="form-label">Data Source</label>
          <select
            id="source-select"
            class="w-full"
            [(ngModel)]="node.data.source"
            (ngModelChange)="onDataChange()"
          >
            <option [ngValue]="undefined" disabled>Select source</option>
            <option *ngFor="let opt of sourceOptions" [ngValue]="opt.value">{{ opt.label }}</option>
          </select>
        </div>

        <div class="data-preview" *ngIf="node.data.symbol">
          <small class="text-muted">
            {{ node.data.symbol }}/{{ node.data.timeframe }} from {{ getSourceLabel(node.data.source) }}
          </small>
        </div>
      </div>

      <!-- Input Connections -->
      <div input class="connection-point input-point">
        <div class="connection-handle" 
             (click)="onInputClick()"
             (keydown.enter)="onInputClick()"
             (keydown.space)="onInputClick()"
             tabindex="0"
             role="button"
             aria-label="Connect data source">
          <div class="handle-icon">📥</div>
          <span class="handle-label">Data Source</span>
        </div>
      </div>

      <!-- Output Connections -->
      <div output class="connection-point output-point">
        <div class="connection-handle" 
             (click)="onOutputClick()"
             (keydown.enter)="onOutputClick()"
             (keydown.space)="onOutputClick()"
             tabindex="0"
             role="button"
             aria-label="Connect price data output">
          <div class="handle-icon">📤</div>
          <span class="handle-label">Price Data</span>
        </div>
      </div>
    </app-base-node>
  `,
  styles: [`
    .data-node-content {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .form-label {
      font-size: 13px;
      font-weight: 600;
      color: #374151;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .data-preview {
      margin-top: 12px;
      padding: 12px;
      background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
      border-radius: 8px;
      border-left: 4px solid #3b82f6;
      box-shadow: 0 2px 4px rgba(59, 130, 246, 0.1);
    }

    .text-muted {
      color: #1e40af;
      font-weight: 500;
    }

    .connection-point {
      margin: 8px 0;
    }

    .connection-handle {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      background: #f8fafc;
      border: 2px solid #e2e8f0;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s ease;
      min-height: 40px;
    }

    .connection-handle:hover {
      background: #f1f5f9;
      border-color: #cbd5e1;
      transform: translateX(2px);
    }

    .handle-icon {
      font-size: 16px;
      width: 24px;
      text-align: center;
    }

    .handle-label {
      font-size: 12px;
      font-weight: 600;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .input-point .connection-handle {
      border-left: 4px solid #10b981;
    }

    .input-point .connection-handle:hover {
      border-left-color: #059669;
      background: #ecfdf5;
    }

    .output-point .connection-handle {
      border-left: 4px solid #3b82f6;
    }

    .output-point .connection-handle:hover {
      border-left-color: #2563eb;
      background: #eff6ff;
    }

    /* Dark mode support */
    :host-context([data-theme="dark"]) .form-label {
      color: #e5e7eb;
    }

    :host-context([data-theme="dark"]) .data-preview {
      background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%);
      border-left-color: #60a5fa;
    }

    :host-context([data-theme="dark"]) .text-muted {
      color: #93c5fd;
    }

    :host-context([data-theme="dark"]) .connection-handle {
      background: #374151;
      border-color: #4b5563;
    }

    :host-context([data-theme="dark"]) .connection-handle:hover {
      background: #4b5563;
      border-color: #6b7280;
    }

    :host-context([data-theme="dark"]) .handle-label {
      color: #d1d5db;
    }

    :host-context([data-theme="dark"]) .input-point .connection-handle:hover {
      background: #064e3b;
    }

    :host-context([data-theme="dark"]) .output-point .connection-handle:hover {
      background: #1e3a8a;
    }
  `]
})
export class DataNodeComponent {
  @Input() node!: FlowNode;
  @Output() dataChanged = new EventEmitter<FlowNode>();
  @Output() nodeEdited = new EventEmitter<FlowNode>();
  @Output() nodeDeleted = new EventEmitter<FlowNode>();

  timeframeOptions = [
    { label: '1 Minute', value: '1m' },
    { label: '5 Minutes', value: '5m' },
    { label: '15 Minutes', value: '15m' },
    { label: '30 Minutes', value: '30m' },
    { label: '1 Hour', value: '1h' },
    { label: '4 Hours', value: '4h' },
    { label: '1 Day', value: '1d' },
    { label: '1 Week', value: '1w' },
    { label: '1 Month', value: '1M' }
  ];

  sourceOptions = [
    { label: 'Market Data', value: 'market' },
    { label: 'Historical Data', value: 'historical' },
    { label: 'Real-time Feed', value: 'realtime' },
    { label: 'Custom API', value: 'api' }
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

  onInputClick(): void {
    // Handle input connection logic
    console.log('Input connection clicked');
  }

  onOutputClick(): void {
    // Handle output connection logic
    console.log('Output connection clicked');
  }

  getSourceLabel(source: string): string {
    const option = this.sourceOptions.find(opt => opt.value === source);
    return option ? option.label : source;
  }
}
