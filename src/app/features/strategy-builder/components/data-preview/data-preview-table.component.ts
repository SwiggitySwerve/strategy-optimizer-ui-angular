import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NodeDataOutput } from './data-preview-panel.component';

@Component({
  selector: 'app-data-preview-table',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="data-table-view">
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Output</th>
              <th>Type</th>
              <th>Value</th>
              <th>Time</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let output of currentOutputs; trackBy: trackByOutputId" class="data-row">
              <td class="output-label">
                <div class="output-info">
                  <span class="output-name">{{ output.label }}</span>
                  <span class="output-units" *ngIf="output.metadata?.units">
                    ({{ output.metadata?.units }})
                  </span>
                </div>
              </td>
              <td class="data-type">
                <span class="type-badge" [class]="getDataTypeClass(output.dataType)">
                  {{ output.dataType }}
                </span>
              </td>
              <td class="data-value">
                <div class="value-display">
                  <span class="value-text">{{ formatValue(output.value) }}</span>
                  <div class="value-meta" *ngIf="output.metadata?.description">
                    {{ output.metadata?.description }}
                  </div>
                </div>
              </td>
              <td class="timestamp">
                {{ formatTimestamp(output.timestamp) }}
              </td>
              <td class="actions">
                <button
                  type="button"
                  class="btn-icon"
                  (click)="copyValue.emit(output.value)"
                  title="Copy value">
                  📋
                </button>
                <button
                  type="button"
                  class="btn-icon"
                  (click)="inspectValue.emit(output)"
                  title="Inspect">
                  🔍
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <div *ngIf="!currentOutputs || currentOutputs.length === 0" class="empty-table">
          <div class="empty-icon">📋</div>
          <p>No data available</p>
          <small>Run the strategy to generate output data</small>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .data-table-view {
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      overflow: hidden;
    }

    .table-container {
      overflow-x: auto;
      max-height: 500px;
      overflow-y: auto;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: var(--font-size-sm);
    }

    .data-table thead {
      background: var(--theme-bg-secondary);
      position: sticky;
      top: 0;
      z-index: 10;
    }

    .data-table th {
      padding: var(--space-3);
      text-align: left;
      font-weight: 600;
      color: var(--theme-text-primary);
      border-bottom: 2px solid var(--theme-border-primary);
      white-space: nowrap;
    }

    .data-table td {
      padding: var(--space-3);
      border-bottom: 1px solid var(--theme-border-secondary);
      vertical-align: top;
    }

    .data-row:hover {
      background: var(--theme-bg-tertiary);
    }

    .output-label {
      min-width: 150px;
    }

    .output-info {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }

    .output-name {
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .output-units {
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
      font-style: italic;
    }

    .data-type {
      min-width: 100px;
    }

    .type-badge {
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-sm);
      font-size: var(--font-size-xs);
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      display: inline-block;
    }

    .type-badge.string {
      background: rgba(34, 197, 94, 0.1);
      color: #22c55e;
    }

    .type-badge.number {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
    }

    .type-badge.boolean {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    .type-badge.object {
      background: rgba(139, 69, 19, 0.1);
      color: #a855f7;
    }

    .type-badge.array {
      background: rgba(236, 72, 153, 0.1);
      color: #ec4899;
    }

    .data-value {
      min-width: 200px;
      max-width: 300px;
    }

    .value-display {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }

    .value-text {
      font-family: monospace;
      font-size: var(--font-size-sm);
      color: var(--theme-text-primary);
      word-break: break-all;
      line-height: 1.4;
    }

    .value-meta {
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
      font-style: italic;
    }

    .timestamp {
      min-width: 120px;
      white-space: nowrap;
      color: var(--theme-text-secondary);
      font-size: var(--font-size-xs);
    }

    .actions {
      min-width: 100px;
      text-align: center;
    }

    .btn-icon {
      width: 32px;
      height: 32px;
      border: none;
      background: transparent;
      color: var(--theme-text-secondary);
      border-radius: var(--radius-md);
      cursor: pointer;
      font-size: var(--font-size-base);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
      margin: 0 var(--space-1);
    }

    .btn-icon:hover {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-primary);
      transform: scale(1.1);
    }

    .empty-table {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: var(--space-12);
      text-align: center;
      color: var(--theme-text-secondary);
    }

    .empty-icon {
      font-size: 3rem;
      margin-bottom: var(--space-3);
      opacity: 0.5;
    }

    .empty-table p {
      margin: 0 0 var(--space-1) 0;
      font-size: var(--font-size-base);
      font-weight: 500;
      color: var(--theme-text-primary);
    }

    .empty-table small {
      margin: 0;
      font-size: var(--font-size-sm);
      opacity: 0.7;
    }

    /* Responsive adjustments */
    @media (max-width: 1024px) {
      .data-table th,
      .data-table td {
        padding: var(--space-2);
        font-size: var(--font-size-xs);
      }

      .data-value {
        min-width: 150px;
        max-width: 200px;
      }

      .output-label {
        min-width: 120px;
      }
    }

    @media (max-width: 768px) {
      .table-container {
        max-height: 400px;
      }

      .data-table th:not(:first-child):not(:last-child),
      .data-table td:not(:first-child):not(:last-child) {
        display: none;
      }

      .data-value {
        min-width: auto;
        max-width: none;
      }
    }

    @media (max-width: 480px) {
      .data-table th,
      .data-table td {
        padding: var(--space-1-5);
      }

      .btn-icon {
        width: 28px;
        height: 28px;
        font-size: var(--font-size-sm);
        margin: 0 var(--space-0-5);
      }

      .empty-table {
        padding: var(--space-8);
      }
    }
  `]
})
export class DataPreviewTableComponent {
  @Input() currentOutputs: NodeDataOutput[] = [];
  @Output() copyValue = new EventEmitter<any>();
  @Output() inspectValue = new EventEmitter<NodeDataOutput>();

  trackByOutputId(index: number, output: NodeDataOutput): string {
    return output.id;
  }

  getDataTypeClass(dataType: string): string {
    return `type-badge ${dataType.toLowerCase()}`;
  }

  formatValue(value: any): string {
    if (value === null || value === undefined) {
      return 'null';
    }

    if (typeof value === 'string') {
      return value.length > 100 ? value.substring(0, 100) + '...' : value;
    }

    if (typeof value === 'number') {
      return value.toLocaleString();
    }

    if (typeof value === 'boolean') {
      return value ? 'true' : 'false';
    }

    if (Array.isArray(value)) {
      return `[${value.length} items]`;
    }

    if (typeof value === 'object') {
      return '{object}';
    }

    return String(value);
  }

  formatTimestamp(timestamp: number): string {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) { // Less than 1 minute
      return 'Just now';
    } else if (diff < 3600000) { // Less than 1 hour
      return `${Math.floor(diff / 60000)}m ago`;
    } else if (diff < 86400000) { // Less than 1 day
      return `${Math.floor(diff / 3600000)}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  }
}
