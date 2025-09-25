import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgxChartsModule, Color, ScaleType } from '@swimlane/ngx-charts';
import { PreviewData } from './data-preview-panel.component';

@Component({
  selector: 'app-data-preview-timeline',
  standalone: true,
  imports: [CommonModule, FormsModule, NgxChartsModule],
  template: `
    <div class="timeline-view">
      <div class="timeline-controls">
        <button
          type="button"
          class="btn-play-pause"
          (click)="togglePlayPause()">
          {{ playTimeline ? '⏸️' : '▶️' }} {{ playTimeline ? 'Pause' : 'Play' }}
        </button>

        <div class="timeline-slider">
          <label for="timeline-position">Position:</label>
          <input
            id="timeline-position"
            type="range"
            min="0"
            [max]="timelineMax"
            [(ngModel)]="timelineControl"
            (input)="timelineControlChange.emit(+$event.target.value)"
            step="1">
          <span class="timeline-value">{{ timelineControl }} / {{ timelineMax }}</span>
        </div>
      </div>

      <div class="timeline-chart" *ngIf="timelineData && timelineData.length > 0">
        <ngx-charts-area-chart
          [view]="[800, 400]"
          [scheme]="colorScheme"
          [results]="timelineChartData"
          [gradient]="true"
          [xAxis]="true"
          [yAxis]="true"
          [legend]="true"
          [showXAxisLabel]="true"
          [showYAxisLabel]="true"
          [xAxisLabel]="'Time'"
          [yAxisLabel]="'Value'"
          [autoScale]="true">
        </ngx-charts-area-chart>
      </div>

      <div class="current-data-point" *ngIf="currentDataPoint">
        <h4>Current Data Point</h4>
        <div class="data-point-info">
          <div class="data-point-time">
            <strong>Time:</strong> {{ formatTimestamp(currentDataPoint.timestamp) }}
          </div>
          <div class="data-point-values">
            <div *ngFor="let output of currentDataPoint.outputs" class="value-item">
              <span class="value-label">{{ output.label }}:</span>
              <span class="value-data">{{ formatValue(output.value) }}</span>
                              <span class="value-units" *ngIf="output.metadata?.units">
                  {{ output.metadata?.units }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="no-data" *ngIf="!timelineData || timelineData.length === 0">
        <div class="empty-icon">⏱️</div>
        <h4>No Timeline Data</h4>
        <p>Run the strategy multiple times to build a timeline of data points</p>
      </div>
    </div>
  `,
  styles: [`
    .timeline-view {
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      padding: var(--space-4);
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .timeline-controls {
      display: flex;
      align-items: center;
      gap: var(--space-4);
      padding: var(--space-3);
      background: var(--theme-bg-secondary);
      border-radius: var(--radius-md);
    }

    .btn-play-pause {
      padding: var(--space-2) var(--space-4);
      border: none;
      border-radius: var(--radius-md);
      background: var(--theme-accent);
      color: var(--theme-accent-text);
      font-size: var(--font-size-sm);
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: var(--space-2);
      transition: all 0.2s ease;
    }

    .btn-play-pause:hover {
      background: var(--theme-accent-hover);
      transform: translateY(-1px);
    }

    .timeline-slider {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      flex: 1;
    }

    .timeline-slider label {
      font-size: var(--font-size-sm);
      font-weight: 500;
      color: var(--theme-text-primary);
      white-space: nowrap;
    }

    .timeline-slider input[type="range"] {
      flex: 1;
      height: 6px;
      border-radius: var(--radius-sm);
      background: var(--theme-border-primary);
      outline: none;
      cursor: pointer;
    }

    .timeline-slider input[type="range"]::-webkit-slider-thumb {
      appearance: none;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: var(--theme-accent);
      cursor: pointer;
    }

    .timeline-value {
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
      font-family: monospace;
      min-width: 80px;
      text-align: right;
    }

    .timeline-chart {
      background: var(--theme-bg-secondary);
      border-radius: var(--radius-md);
      padding: var(--space-4);
      display: flex;
      justify-content: center;
    }

    :host ::ng-deep ngx-charts-area-chart {
      .chart-container {
        background: transparent !important;
      }

      .gridline-path {
        stroke: var(--theme-border-secondary);
      }

      .axis-label,
      .axis-tick text {
        fill: var(--theme-text-secondary);
        font-size: var(--font-size-sm);
      }

      .legend-title,
      .legend-label {
        fill: var(--theme-text-primary);
        font-size: var(--font-size-sm);
      }
    }

    .current-data-point {
      background: var(--theme-bg-secondary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      padding: var(--space-4);
    }

    .current-data-point h4 {
      margin: 0 0 var(--space-3) 0;
      font-size: var(--font-size-md);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .data-point-info {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .data-point-time {
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
    }

    .data-point-values {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .value-item {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      font-size: var(--font-size-sm);
    }

    .value-label {
      font-weight: 500;
      color: var(--theme-text-primary);
      min-width: 100px;
    }

    .value-data {
      font-family: monospace;
      color: var(--theme-text-secondary);
      flex: 1;
    }

    .value-units {
      font-size: var(--font-size-xs);
      color: var(--theme-text-tertiary);
      font-style: italic;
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
    @media (max-width: 1024px) {
      .timeline-controls {
        flex-direction: column;
        align-items: stretch;
        gap: var(--space-3);
      }

      .timeline-slider {
        flex-direction: column;
        align-items: stretch;
        gap: var(--space-2);
      }

      .timeline-chart {
        padding: var(--space-3);
      }

      :host ::ng-deep ngx-charts-area-chart {
        width: 100% !important;
        height: 350px !important;
      }
    }

    @media (max-width: 768px) {
      .timeline-view {
        padding: var(--space-3);
      }

      .timeline-controls {
        padding: var(--space-2);
      }

      :host ::ng-deep ngx-charts-area-chart {
        width: 100% !important;
        height: 300px !important;
      }

      .current-data-point {
        padding: var(--space-3);
      }

      .value-item {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-1);
      }
    }

    @media (max-width: 480px) {
      .timeline-view {
        padding: var(--space-2);
      }

      .btn-play-pause {
        padding: var(--space-1-5) var(--space-3);
        font-size: var(--font-size-xs);
      }

      :host ::ng-deep ngx-charts-area-chart {
        width: 100% !important;
        height: 250px !important;
      }

      .no-data {
        padding: var(--space-8);
      }
    }
  `]
})
export class DataPreviewTimelineComponent {
  @Input() timelineData: PreviewData[] = [];
  @Input() timelineMax = 100;
  @Input() playTimeline = false;
  @Input() timelineControl = 0;

  @Output() timelineControlChange = new EventEmitter<number>();
  @Output() playPause = new EventEmitter<void>();

  // Chart color scheme
  colorScheme: Color = {
    name: 'timelineScheme',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6']
  };

  // Computed properties
  get timelineChartData(): any[] {
    if (!this.timelineData || this.timelineData.length === 0) {
      return [];
    }

    // Create timeline chart data
    return [{
      name: 'Data Points',
      series: this.timelineData.map((data, index) => ({
        name: new Date(data.timestamp).toLocaleTimeString(),
        value: data.outputs.length,
        extra: data
      }))
    }];
  }

  get currentDataPoint(): PreviewData | null {
    if (!this.timelineData || this.timelineData.length === 0) {
      return null;
    }

    const index = Math.min(this.timelineControl, this.timelineData.length - 1);
    return this.timelineData[index] || null;
  }

  togglePlayPause(): void {
    this.playPause.emit();
  }

  formatTimestamp(timestamp: number): string {
    return new Date(timestamp).toLocaleString();
  }

  formatValue(value: any): string {
    if (value === null || value === undefined) {
      return 'null';
    }

    if (typeof value === 'string') {
      return value.length > 50 ? value.substring(0, 50) + '...' : value;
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
}
