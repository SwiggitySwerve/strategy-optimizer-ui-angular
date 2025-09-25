import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { DataPreviewPanelLayoutComponent, DataPreviewPanelState } from './data-preview-panel-layout.component';
import { FlowNode, FlowConnection } from '../flow-canvas/canvas/flow-types';

export interface NodeDataOutput {
  id: string;
  label: string;
  dataType: string;
  timestamp: number;
  value: any;
  metadata?: {
    units?: string;
    description?: string;
    range?: { min: number; max: number };
    lastUpdated?: number;
  };
}

export interface PreviewData {
  nodeId: string;
  nodeLabel: string;
  nodeType: string;
  outputs: NodeDataOutput[];
  timestamp: number;
  isActive: boolean;
}

export type DataViewMode = 'table' | 'chart' | 'raw' | 'timeline';

@Component({
  selector: 'app-data-preview-panel',
  standalone: true,
  imports: [CommonModule, DataPreviewPanelLayoutComponent],
  template: `
    <app-data-preview-panel-layout
      [dashboardState]="dashboardState"
      [connections]="connections"
      (viewModeChange)="onViewModeChange($event)"
      (autoRefreshChange)="onAutoRefreshChange($event)"
      (historyChange)="onHistoryChange($event)"
      (refreshData)="refreshData()"
      (copyValue)="onCopyValue($event)"
      (inspectValue)="onInspectValue($event)"
      (timelineControlChange)="onTimelineControlChange($event)"
      (playPause)="onPlayPause()">
    </app-data-preview-panel-layout>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class DataPreviewPanelComponent implements OnInit, OnDestroy, OnChanges {
  @Input() selectedNode: FlowNode | null = null;
  @Input() connections: FlowConnection[] = [];
  @Output() panelClosed = new EventEmitter<void>();

  // Component state
  previewData: PreviewData[] = [];
  currentOutputs: NodeDataOutput[] = [];
  timelineData: PreviewData[] = [];
  timelineMax = 100;
  playTimeline = false;
  timelineControl = 0;
  inspectingValue: NodeDataOutput | null = null;
  viewMode: DataViewMode = 'table';
  autoRefresh = true;
  history = '50';

  private refreshInterval?: number;
  private fb = inject(FormBuilder);

  // Layout state for the layout component
  get dashboardState(): DataPreviewPanelState {
    return {
      selectedNode: this.selectedNode,
      previewData: this.previewData,
      currentOutputs: this.currentOutputs,
      timelineData: this.timelineData,
      timelineMax: this.timelineMax,
      playTimeline: this.playTimeline,
      inspectingValue: this.inspectingValue,
      viewMode: this.viewMode,
      autoRefresh: this.autoRefresh,
      history: this.history,
      timelineControl: this.timelineControl,
      isLoading: false
    };
  }

  ngOnInit(): void {
    // Initialize component
    this.initializeComponent();
  }

  ngOnDestroy(): void {
    this.cleanup();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedNode'] || changes['connections']) {
      this.updatePreviewData();
    }
  }

  private initializeComponent(): void {
    // Initialize with sample data for demonstration
    this.initializeSampleData();
  }

  private cleanup(): void {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  }

  private initializeSampleData(): void {
    // Sample data for demonstration
    if (this.selectedNode) {
      this.currentOutputs = [
        {
          id: 'output-1',
          label: 'Signal Strength',
          dataType: 'number',
          timestamp: Date.now(),
          value: 0.85,
          metadata: {
            units: '%',
            description: 'Current signal strength',
            range: { min: 0, max: 1 }
          }
        },
        {
          id: 'output-2',
          label: 'Is Active',
          dataType: 'boolean',
          timestamp: Date.now(),
          value: true,
          metadata: {
            description: 'Whether the signal is active'
          }
        },
        {
          id: 'output-3',
          label: 'Metadata',
          dataType: 'object',
          timestamp: Date.now(),
          value: { confidence: 0.92, source: 'algorithm' },
          metadata: {
            description: 'Additional signal metadata'
          }
        }
      ];

      this.previewData = [{
        nodeId: this.selectedNode.id,
        nodeLabel: this.selectedNode.label || this.selectedNode.type,
        nodeType: this.selectedNode.type,
        outputs: this.currentOutputs,
        timestamp: Date.now(),
        isActive: true
      }];
    }
  }

  private updatePreviewData(): void {
    if (this.selectedNode) {
      this.initializeSampleData();
    } else {
      this.previewData = [];
      this.currentOutputs = [];
    }
  }

  refreshData(): void {
    console.log('Refreshing data...');
    this.updatePreviewData();
  }

  private startAutoRefresh(): void {
    this.refreshInterval = window.setInterval(() => {
      this.refreshData();
    }, 2000);
  }

  private stopAutoRefresh(): void {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = undefined;
    }
  }

  // Event handlers
  onViewModeChange(mode: DataViewMode): void {
    this.viewMode = mode;
  }

  onAutoRefreshChange(enabled: boolean): void {
    this.autoRefresh = enabled;
    if (enabled) {
      this.startAutoRefresh();
    } else {
      this.stopAutoRefresh();
    }
  }

  onHistoryChange(history: string): void {
    this.history = history;
    this.updatePreviewData();
  }

  onCopyValue(value: any): void {
    navigator.clipboard.writeText(JSON.stringify(value));
    console.log('Value copied to clipboard:', value);
  }

  onInspectValue(output: NodeDataOutput): void {
    this.inspectingValue = output;
    console.log('Inspecting value:', output);
  }

  onTimelineControlChange(value: number): void {
    this.timelineControl = value;
  }

  onPlayPause(): void {
    this.playTimeline = !this.playTimeline;
    if (this.playTimeline) {
      this.startTimelinePlayback();
    } else {
      this.stopTimelinePlayback();
    }
  }

  private startTimelinePlayback(): void {
    // Implementation for timeline playback
    console.log('Starting timeline playback');
  }

  private stopTimelinePlayback(): void {
    // Implementation for stopping timeline playback
    console.log('Stopping timeline playback');
  }
}
