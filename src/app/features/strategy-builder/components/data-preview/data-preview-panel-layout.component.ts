import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DraggablePanelDirective } from '../flow-canvas/directives/draggable-panel.directive';
import { DataPreviewPanelHeaderComponent } from './data-preview-panel-header.component';
import { DataPreviewNodeInfoComponent } from './data-preview-node-info.component';
import { DataPreviewControlsComponent } from './data-preview-controls.component';
import { DataPreviewTableComponent } from './data-preview-table.component';
import { DataPreviewChartComponent } from './data-preview-chart.component';
import { DataPreviewTimelineComponent } from './data-preview-timeline.component';
import { DataPreviewRawComponent } from './data-preview-raw.component';
import { FlowNode, FlowConnection } from '../flow-canvas/canvas/flow-types';
import { PreviewData, NodeDataOutput, DataViewMode } from './data-preview-panel.component';

export interface DataPreviewPanelState {
  selectedNode: FlowNode | null;
  previewData: PreviewData[];
  currentOutputs: NodeDataOutput[];
  timelineData: PreviewData[];
  timelineMax: number;
  playTimeline: boolean;
  inspectingValue: NodeDataOutput | null;
  viewMode: DataViewMode;
  autoRefresh: boolean;
  history: string;
  timelineControl: number;
  isLoading: boolean;
}

@Component({
  selector: 'app-data-preview-panel-layout',
  standalone: true,
  imports: [
    CommonModule,
    DraggablePanelDirective,
    DataPreviewPanelHeaderComponent,
    DataPreviewNodeInfoComponent,
    DataPreviewControlsComponent,
    DataPreviewTableComponent,
    DataPreviewChartComponent,
    DataPreviewTimelineComponent,
    DataPreviewRawComponent
  ],
  template: `
    <div class="data-preview-panel" appDraggablePanel dragRootSelector=".builder-canvas-area" dragHandleSelector=".panel-header" storageKey="dataPreviewPos">
      <!-- Header Section -->
      <app-data-preview-panel-header
        [viewMode]="dashboardState.viewMode"
        (viewModeChange)="viewModeChange.emit($event)">
      </app-data-preview-panel-header>

      <div class="panel-content">
        <!-- No Selection State -->
        <div *ngIf="!dashboardState.selectedNode && !dashboardState.previewData.length" class="no-selection">
          <div class="no-selection-icon">📊</div>
          <h4>No Node Selected</h4>
          <p>Select a node on the canvas to preview its data outputs</p>
        </div>

        <!-- Node Selection State -->
        <div *ngIf="dashboardState.selectedNode && !dashboardState.previewData.length" class="node-selected">
          <app-data-preview-node-info
            [selectedNode]="dashboardState.selectedNode"
            [isLoading]="dashboardState.isLoading">
          </app-data-preview-node-info>
        </div>

        <!-- Data Preview Content -->
        <div *ngIf="dashboardState.previewData.length > 0" class="data-content">
          <!-- Data Controls -->
          <app-data-preview-controls
            [autoRefresh]="dashboardState.autoRefresh"
            [history]="dashboardState.history"
            (autoRefreshChange)="autoRefreshChange.emit($event)"
            (historyChange)="historyChange.emit($event)"
            (refreshData)="refreshData.emit()">
          </app-data-preview-controls>

          <!-- Table View -->
          <app-data-preview-table
            *ngIf="dashboardState.viewMode === 'table'"
            [currentOutputs]="dashboardState.currentOutputs"
            (copyValue)="copyValue.emit($event)"
            (inspectValue)="inspectValue.emit($event)">
          </app-data-preview-table>

          <!-- Chart View -->
          <app-data-preview-chart
            *ngIf="dashboardState.viewMode === 'chart'"
            [previewData]="dashboardState.previewData"
            [currentOutputs]="dashboardState.currentOutputs">
          </app-data-preview-chart>

          <!-- Timeline View -->
          <app-data-preview-timeline
            *ngIf="dashboardState.viewMode === 'timeline'"
            [timelineData]="dashboardState.timelineData"
            [timelineMax]="dashboardState.timelineMax"
            [playTimeline]="dashboardState.playTimeline"
            [timelineControl]="dashboardState.timelineControl"
            (timelineControlChange)="timelineControlChange.emit($event)"
            (playPause)="playPause.emit()">
          </app-data-preview-timeline>

          <!-- Raw View -->
          <app-data-preview-raw
            *ngIf="dashboardState.viewMode === 'raw'"
            [previewData]="dashboardState.previewData"
            [currentOutputs]="dashboardState.currentOutputs">
          </app-data-preview-raw>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .data-preview-panel {
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      display: flex;
      flex-direction: column;
      max-height: 80vh;
      overflow: hidden;
      box-shadow: var(--shadow-lg);
      min-width: 600px;
    }

    .panel-content {
      flex: 1;
      overflow-y: auto;
      padding: var(--space-4);
    }

    .no-selection {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: var(--space-12);
      text-align: center;
      color: var(--theme-text-secondary);
    }

    .no-selection-icon {
      font-size: 4rem;
      margin-bottom: var(--space-4);
      opacity: 0.5;
    }

    .no-selection h4 {
      margin: 0 0 var(--space-2) 0;
      font-size: var(--font-size-lg);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .no-selection p {
      margin: 0;
      font-size: var(--font-size-sm);
      max-width: 300px;
      line-height: 1.5;
    }

    .node-selected {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: var(--space-8);
      text-align: center;
    }

    .data-content {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .data-preview-panel {
        min-width: auto;
        max-height: 70vh;
      }

      .panel-content {
        padding: var(--space-3);
      }

      .no-selection,
      .node-selected {
        padding: var(--space-6);
      }
    }
  `]
})
export class DataPreviewPanelLayoutComponent {
  @Input() dashboardState!: DataPreviewPanelState;
  @Input() connections: FlowConnection[] = [];

  @Output() viewModeChange = new EventEmitter<DataViewMode>();
  @Output() autoRefreshChange = new EventEmitter<boolean>();
  @Output() historyChange = new EventEmitter<string>();
  @Output() refreshData = new EventEmitter<void>();
  @Output() copyValue = new EventEmitter<any>();
  @Output() inspectValue = new EventEmitter<NodeDataOutput>();
  @Output() timelineControlChange = new EventEmitter<number>();
  @Output() playPause = new EventEmitter<void>();
}
