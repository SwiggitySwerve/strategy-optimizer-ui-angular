import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SystemDashboardHeaderComponent } from '../panels/system-dashboard-header.component';
import { SystemHealthOverviewComponent } from '../widgets/system-health-overview.component';
import { PerformanceMetricsComponent } from '../widgets/performance-metrics.component';
import { TradingMetricsComponent } from '../widgets/trading-metrics.component';
import { AlertsPanelComponent } from '../panels/alerts-panel.component';
import { ReportsTableComponent } from '../widgets/reports-table.component';
import { ResourceChartsComponent } from '../widgets/resource-charts.component';
import { SystemMetrics, ApplicationMetrics, TradingMetrics, PerformanceAlert, PerformanceReport } from '../../../../core/services/performance-monitor-wrapper.service';

export interface SystemDashboardState {
  systemMetrics: SystemMetrics | null;
  applicationMetrics: ApplicationMetrics | null;
  tradingMetrics: TradingMetrics | null;
  performanceAlerts: PerformanceAlert[];
  performanceReports: PerformanceReport[];
  isLoading: boolean;
}

@Component({
  selector: 'app-system-dashboard-layout',
  standalone: true,
  imports: [
    CommonModule,
    SystemDashboardHeaderComponent,
    SystemHealthOverviewComponent,
    PerformanceMetricsComponent,
    TradingMetricsComponent,
    AlertsPanelComponent,
    ReportsTableComponent,
    ResourceChartsComponent
  ],
  template: `
    <div class="system-dashboard">
      <!-- Header -->
      <app-system-dashboard-header
        [systemMetrics]="dashboardState.systemMetrics"
        (generateReport)="onGenerateReport.emit()">
      </app-system-dashboard-header>

      <!-- System Health Overview -->
      <app-system-health-overview
        [systemMetrics]="dashboardState.systemMetrics">
      </app-system-health-overview>

      <!-- Performance Metrics -->
      <app-performance-metrics
        [applicationMetrics]="dashboardState.applicationMetrics">
      </app-performance-metrics>

      <!-- Trading Metrics -->
      <app-trading-metrics
        [tradingMetrics]="dashboardState.tradingMetrics">
      </app-trading-metrics>

      <!-- Resource Charts -->
      <app-resource-charts
        [systemMetrics]="dashboardState.systemMetrics">
      </app-resource-charts>

      <!-- Alerts Panel -->
      <app-alerts-panel
        [alerts]="dashboardState.performanceAlerts"
        (dismissAlert)="onDismissAlert.emit($event)">
      </app-alerts-panel>

      <!-- Reports Table -->
      <app-reports-table
        [reports]="dashboardState.performanceReports"
        (viewReport)="onViewReport.emit($event)"
        (exportReport)="onExportReport.emit($event)">
      </app-reports-table>
    </div>
  `,
  styles: [`
    .system-dashboard {
      padding: var(--space-6);
      max-width: 1400px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: var(--space-6);
    }

    /* Responsive adjustments */
    @media (max-width: 1024px) {
      .system-dashboard {
        padding: var(--space-4);
      }
    }

    @media (max-width: 768px) {
      .system-dashboard {
        padding: var(--space-3);
        gap: var(--space-4);
      }
    }

    @media (max-width: 480px) {
      .system-dashboard {
        padding: var(--space-2);
        gap: var(--space-3);
      }
    }
  `]
})
export class SystemDashboardLayoutComponent {
  @Input() dashboardState!: SystemDashboardState;

  @Output() onGenerateReport = new EventEmitter<void>();
  @Output() onDismissAlert = new EventEmitter<PerformanceAlert>();
  @Output() onViewReport = new EventEmitter<PerformanceReport>();
  @Output() onExportReport = new EventEmitter<PerformanceReport>();
}
