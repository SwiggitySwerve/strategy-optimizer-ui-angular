import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { ResultsDashboardHeaderComponent } from './results-dashboard-header.component';
import { PerformanceMetricsGridComponent } from './performance-metrics-grid.component';
import { PerformanceChartsComponent } from './performance-charts.component';
import { StrategyComparisonTableComponent } from './strategy-comparison-table.component';
import { ParameterAnalysisComponent } from './parameter-analysis.component';
import { DriftVisualizationComponent, DriftVisualizationViewModel } from './drift-visualization.component';

export interface ResultsDashboardState {
  performanceMetrics: any[];
  performanceChartData: any[];
  riskMetricsData: any[];
  drawdownChartData: any[];
  sharpeChartData: any[];
  strategyComparisons: any[];
  sortedStrategies: any[];
  parameterAnalysisData: any[];
  parameterInsights: any[];
  availableParameters: string[];
  driftState: DriftVisualizationViewModel;
  isLoading: boolean;
}

@Component({
  selector: 'app-results-dashboard-layout',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    ResultsDashboardHeaderComponent,
    PerformanceMetricsGridComponent,
    PerformanceChartsComponent,
    StrategyComparisonTableComponent,
    ParameterAnalysisComponent,
    DriftVisualizationComponent
  ],
  template: `
    <div class="results-dashboard">
      <!-- Header Section -->
      <app-results-dashboard-header
        [isLoading]="dashboardState.isLoading"
        (exportReport)="onExportReport.emit()"
        (refreshData)="onRefreshData.emit()">
      </app-results-dashboard-header>

      <!-- Key Metrics Cards -->
      <app-performance-metrics-grid
        [metrics]="dashboardState.performanceMetrics">
      </app-performance-metrics-grid>

      <!-- Main Dashboard Content -->
      <div class="dashboard-content" *ngIf="results">
        <!-- Performance Charts Section -->
        <app-performance-charts
          [performanceChartData]="dashboardState.performanceChartData"
          [riskMetricsData]="dashboardState.riskMetricsData"
          [drawdownChartData]="dashboardState.drawdownChartData"
          [sharpeChartData]="dashboardState.sharpeChartData">
        </app-performance-charts>

        <!-- Strategy Comparison Table -->
        <app-strategy-comparison-table
          [strategies]="dashboardState.sortedStrategies"
          (strategySelected)="onStrategySelected.emit($event)">
        </app-strategy-comparison-table>

        <!-- Parameter Analysis Section -->
        <app-parameter-analysis
          [parameterAnalysisData]="dashboardState.parameterAnalysisData"
          [parameterInsights]="dashboardState.parameterInsights"
          [availableParameters]="dashboardState.availableParameters"
          (parameterSelected)="onParameterSelected.emit($event)">
        </app-parameter-analysis>

        <app-drift-visualization
          [state]="dashboardState.driftState">
        </app-drift-visualization>
      </div>
    </div>
  `,
  styles: [`
    .results-dashboard {
      padding: var(--space-6);
      max-width: 1400px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: var(--space-6);
    }

    .dashboard-content {
      display: flex;
      flex-direction: column;
      gap: var(--space-6);
    }

    /* Responsive adjustments */
    @media (max-width: 1024px) {
      .results-dashboard {
        padding: var(--space-4);
      }
    }

    @media (max-width: 768px) {
      .results-dashboard {
        padding: var(--space-2);
        gap: var(--space-4);
      }

      .dashboard-content {
        gap: var(--space-4);
      }
    }
  `]
})
export class ResultsDashboardLayoutComponent {
  @Input() dashboardState!: ResultsDashboardState;
  @Input() results: any;

  @Output() onExportReport = new EventEmitter<void>();
  @Output() onRefreshData = new EventEmitter<void>();
  @Output() onStrategySelected = new EventEmitter<any>();
  @Output() onParameterSelected = new EventEmitter<any>();
}
