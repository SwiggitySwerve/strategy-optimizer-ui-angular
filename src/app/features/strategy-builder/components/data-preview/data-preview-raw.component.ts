import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PreviewData, NodeDataOutput } from './data-preview-panel.component';

@Component({
  selector: 'app-data-preview-raw',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="raw-view">
      <div class="raw-header">
        <h4>Raw Data View</h4>
        <div class="view-controls">
          <button
            type="button"
            class="btn-toggle"
            (click)="showFormatted = !showFormatted">
            {{ showFormatted ? '🔧 Raw JSON' : '📄 Formatted' }}
          </button>
        </div>
      </div>

      <div class="raw-content" *ngIf="previewData && previewData.length > 0; else noData">
        <div *ngIf="showFormatted; else rawJsonView" class="formatted-view">
          <div *ngFor="let data of previewData; trackBy: trackByDataId" class="data-entry">
            <div class="data-header">
              <h5>{{ data.nodeLabel }}</h5>
              <span class="timestamp">{{ formatTimestamp(data.timestamp) }}</span>
            </div>

            <div class="outputs-list">
              <div *ngFor="let output of data.outputs; trackBy: trackByOutputId" class="output-entry">
                <div class="output-header">
                  <span class="output-label">{{ output.label }}</span>
                  <span class="output-type" [class]="getTypeClass(output.dataType)">
                    {{ output.dataType }}
                  </span>
                </div>

                <div class="output-value">
                  <pre>{{ formatOutputValue(output) }}</pre>
                  <div class="output-meta" *ngIf="output.metadata">
                    <div *ngIf="output.metadata.description" class="meta-item">
                      <strong>Description:</strong> {{ output.metadata.description }}
                    </div>
                    <div *ngIf="output.metadata.units" class="meta-item">
                      <strong>Units:</strong> {{ output.metadata.units }}
                    </div>
                    <div *ngIf="output.metadata.range" class="meta-item">
                      <strong>Range:</strong> {{ output.metadata.range.min }} - {{ output.metadata.range.max }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <ng-template #rawJsonView>
          <div class="raw-json-view">
            <pre class="json-content">{{ rawJsonData }}</pre>
          </div>
        </ng-template>
      </div>

      <ng-template #noData>
        <div class="no-data">
          <div class="empty-icon">🔧</div>
          <h4>No Raw Data</h4>
          <p>Run the strategy to generate raw data output</p>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .raw-view {
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      padding: var(--space-4);
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .raw-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: var(--space-3);
      border-bottom: 1px solid var(--theme-border-primary);
    }

    .raw-header h4 {
      margin: 0;
      font-size: var(--font-size-md);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .view-controls {
      display: flex;
      gap: var(--space-2);
    }

    .btn-toggle {
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      background: var(--theme-bg-secondary);
      color: var(--theme-text-primary);
      font-size: var(--font-size-sm);
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .btn-toggle:hover {
      background: var(--theme-bg-tertiary);
      border-color: var(--theme-accent);
    }

    .raw-content {
      max-height: 600px;
      overflow-y: auto;
    }

    .formatted-view {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .data-entry {
      background: var(--theme-bg-secondary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      padding: var(--space-3);
    }

    .data-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: var(--space-3);
      padding-bottom: var(--space-2);
      border-bottom: 1px solid var(--theme-border-primary);
    }

    .data-header h5 {
      margin: 0;
      font-size: var(--font-size-base);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .timestamp {
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
      font-family: monospace;
    }

    .outputs-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .output-entry {
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-sm);
      padding: var(--space-3);
    }

    .output-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: var(--space-2);
    }

    .output-label {
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .output-type {
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-sm);
      font-size: var(--font-size-xs);
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .output-type.string {
      background: rgba(34, 197, 94, 0.1);
      color: #22c55e;
    }

    .output-type.number {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
    }

    .output-type.boolean {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    .output-type.object {
      background: rgba(139, 69, 19, 0.1);
      color: #a855f7;
    }

    .output-type.array {
      background: rgba(236, 72, 153, 0.1);
      color: #ec4899;
    }

    .output-value {
      font-family: monospace;
      font-size: var(--font-size-sm);
      color: var(--theme-text-primary);
      background: var(--theme-bg-tertiary);
      padding: var(--space-2);
      border-radius: var(--radius-sm);
      overflow-x: auto;
      margin-bottom: var(--space-2);
    }

    .output-value pre {
      margin: 0;
      white-space: pre-wrap;
      word-break: break-all;
      line-height: 1.4;
    }

    .output-meta {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
    }

    .meta-item {
      display: flex;
      gap: var(--space-2);
    }

    .meta-item strong {
      color: var(--theme-text-primary);
      font-weight: 600;
    }

    .raw-json-view {
      background: var(--theme-bg-secondary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      padding: var(--space-3);
      max-height: 500px;
      overflow-y: auto;
    }

    .json-content {
      margin: 0;
      font-family: monospace;
      font-size: var(--font-size-xs);
      color: var(--theme-text-primary);
      line-height: 1.5;
      white-space: pre-wrap;
      word-break: break-all;
    }

    .no-data {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: var(--space-12);
      text-align: center;
      color: var(--theme-text-secondary);
    }

    .empty-icon {
      font-size: 4rem;
      margin-bottom: var(--space-4);
      opacity: 0.5;
    }

    .no-data h4 {
      margin: 0 0 var(--space-2) 0;
      font-size: var(--font-size-lg);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .no-data p {
      margin: 0;
      font-size: var(--font-size-sm);
      max-width: 300px;
      line-height: 1.5;
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .raw-view {
        padding: var(--space-3);
      }

      .raw-header {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-3);
      }

      .view-controls {
        width: 100%;
        justify-content: flex-end;
      }

      .btn-toggle {
        padding: var(--space-1-5) var(--space-2);
        font-size: var(--font-size-xs);
      }

      .data-entry {
        padding: var(--space-2);
      }

      .output-entry {
        padding: var(--space-2);
      }

      .output-value {
        padding: var(--space-1-5);
        font-size: var(--font-size-xs);
      }
    }

    @media (max-width: 480px) {
      .raw-view {
        padding: var(--space-2);
      }

      .raw-header h4 {
        font-size: var(--font-size-base);
      }

      .json-content {
        font-size: var(--font-size-xs);
      }

      .no-data {
        padding: var(--space-8);
      }
    }
  `]
})
export class DataPreviewRawComponent {
  @Input() previewData: PreviewData[] = [];
  @Input() currentOutputs: NodeDataOutput[] = [];

  showFormatted = true;

  trackByDataId(index: number, data: PreviewData): string {
    return data.nodeId + data.timestamp;
  }

  trackByOutputId(index: number, output: NodeDataOutput): string {
    return output.id;
  }

  getTypeClass(dataType: string): string {
    return `output-type ${dataType.toLowerCase()}`;
  }

  formatTimestamp(timestamp: number): string {
    return new Date(timestamp).toLocaleString();
  }

  formatOutputValue(output: NodeDataOutput): string {
    return JSON.stringify(output.value, null, 2);
  }

  get rawJsonData(): string {
    return JSON.stringify(this.previewData, null, 2);
  }
}
