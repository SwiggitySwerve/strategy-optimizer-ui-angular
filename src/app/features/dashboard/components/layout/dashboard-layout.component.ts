import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardHeaderComponent } from '../panels/dashboard-header.component';
import { MetricsGridComponent } from '../panels/metrics-grid.component';
import { ActiveStrategiesComponent } from '../widgets/active-strategies.component';
import { RecentCampaignsComponent } from '../widgets/recent-campaigns.component';
import { PerformanceChartComponent } from '../metrics/performance-chart.component';
import { SystemStatusComponent } from '../widgets/system-status.component';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [
    CommonModule,
    DashboardHeaderComponent,
    MetricsGridComponent,
    ActiveStrategiesComponent,
    RecentCampaignsComponent,
    PerformanceChartComponent,
    SystemStatusComponent
  ],
  template: `
    <div class="dashboard-container">
      <!-- Dashboard Header -->
      <app-dashboard-header
        [headerData]="headerData"
        (refresh)="refresh.emit()"
        (settings)="settings.emit()"
        (toggleTheme)="toggleTheme.emit()">
      </app-dashboard-header>

      <!-- Metrics Grid -->
      <app-metrics-grid
        [metricsCards]="metricsCards">
      </app-metrics-grid>

      <!-- Dashboard Grid -->
      <div class="dashboard-grid">
        <!-- Active Strategies -->
        <app-active-strategies
          [strategies]="strategies"
          (executeStrategy)="executeStrategy.emit($event)"
          (editStrategy)="editStrategy.emit($event)">
        </app-active-strategies>

        <!-- Recent Campaigns -->
        <app-recent-campaigns
          [campaigns]="campaigns">
        </app-recent-campaigns>

        <!-- Performance Chart -->
        <app-performance-chart
          [timeRangeOptions]="timeRangeOptions"
          [selectedTimeRange]="selectedTimeRange"
          [performanceData]="performanceData"
          (timeRangeChange)="timeRangeChange.emit($event)"
          (exportChart)="exportChart.emit()">
        </app-performance-chart>

        <!-- System Status -->
        <app-system-status
          [systemMetrics]="systemMetrics">
        </app-system-status>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 24px;
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
      min-height: 100vh;
      width: 100%;
      box-sizing: border-box;
      overflow-x: hidden;
      overflow-y: auto;
    }

    .dashboard-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-bottom: 24px;
    }

    /* Responsive adjustments */
    @media (max-width: 1024px) {
      .dashboard-container {
        padding: 20px;
        min-height: calc(100vh - 60px); /* Account for navigation height */
      }

      .dashboard-grid {
        grid-template-columns: 1fr;
        gap: 20px;
      }
    }

    @media (max-width: 768px) {
      .dashboard-container {
        padding: 16px;
        min-height: calc(100vh - 60px);
      }

      .dashboard-grid {
        gap: 16px;
      }
    }

    @media (max-width: 480px) {
      .dashboard-container {
        padding: 12px;
        min-height: calc(100vh - 60px);
      }

      .dashboard-grid {
        gap: 12px;
      }
    }

    /* Ensure proper scrolling on mobile */
    @media (max-width: 768px) {
      .dashboard-container {
        padding-bottom: 80px; /* Extra space for mobile scrolling */
      }
    }

    /* Dark mode support */
    @media (prefers-color-scheme: dark) {
      .dashboard-container {
        background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
      }
    }

    :host-context([data-theme="dark"]) .dashboard-container {
      background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
    }
  `]
})
export class DashboardLayoutComponent {
  // Input properties that will be passed through
  @Input() headerData: any;
  @Input() metricsCards: any[] = [];
  @Input() strategies: any[] = [];
  @Input() campaigns: any[] = [];
  @Input() timeRangeOptions: any[] = [];
  @Input() selectedTimeRange: string = '';
  @Input() performanceData: any[] = [];
  @Input() systemMetrics: any;

  // Output events that will be passed through
  @Output() refresh = new EventEmitter<void>();
  @Output() settings = new EventEmitter<void>();
  @Output() toggleTheme = new EventEmitter<void>();
  @Output() executeStrategy = new EventEmitter<string>();
  @Output() editStrategy = new EventEmitter<string>();
  @Output() timeRangeChange = new EventEmitter<string>();
  @Output() exportChart = new EventEmitter<void>();
}
