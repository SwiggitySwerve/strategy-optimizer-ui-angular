import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { Subject, combineLatest } from 'rxjs';
import { takeUntil, map } from 'rxjs/operators';

import { AppState } from '../../../../store/app.state';
import * as UiActions from '../../../../store/actions/ui.actions';

import { SystemDashboardHeaderComponent, SystemStatus, HeaderConfig } from '../panels/system-dashboard-header.component';
import { SystemHealthWidgetComponent, SystemMetrics } from '../widgets/system-health-widget.component';
import { ResourceUsageWidgetComponent, ApplicationMetrics } from '../widgets/resource-usage-widget.component';
import { ServiceStatusWidgetComponent, ServiceStatus } from '../widgets/service-status-widget.component';
import { SystemMetricsService, TradingMetrics, PerformanceAlert, PerformanceReport } from '../../services/system-metrics.service';

@Component({
  selector: 'app-system-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    SystemDashboardHeaderComponent,
    SystemHealthWidgetComponent,
    ResourceUsageWidgetComponent,
    ServiceStatusWidgetComponent
  ],
  template: `
    <div class="system-dashboard">
      <!-- Header -->
      <app-system-dashboard-header
        [systemStatus]="systemStatus"
        [config]="headerConfig"
        (onGenerateReport)="onGenerateReport()"
        (onRefreshData)="onRefreshData()">
      </app-system-dashboard-header>

      <!-- System Health Overview -->
      <app-system-health-widget
        [systemMetrics]="systemMetrics"
        [config]="healthConfig">
      </app-system-health-widget>

      <!-- Performance Metrics -->
      <app-resource-usage-widget
        [applicationMetrics]="applicationMetrics"
        [config]="resourceConfig">
      </app-resource-usage-widget>

      <!-- Service Status -->
      <app-service-status-widget
        [services]="serviceStatuses"
        [config]="serviceConfig"
        (refreshStatus)="onRefreshServiceStatus()"
        (viewService)="onViewService($event)">
      </app-service-status-widget>

      <!-- Performance Alerts -->
      <div class="alerts-section" *ngIf="performanceAlerts.length > 0">
        <h3>Performance Alerts</h3>
        <div class="alerts-grid">
          <div 
            class="alert-card" 
            *ngFor="let alert of performanceAlerts"
            [class]="'alert-' + alert.type">
            <div class="alert-header">
              <div class="alert-type">
                <i class="pi" [class]="getAlertIcon(alert.type)"></i>
                <span>{{ alert.type | titlecase }}</span>
              </div>
              <div class="alert-actions">
                <button 
                  class="btn btn-sm btn-text"
                  (click)="acknowledgeAlert(alert.id)"
                  *ngIf="!alert.acknowledged">
                  Acknowledge
                </button>
                <button 
                  class="btn btn-sm btn-text"
                  (click)="clearAlert(alert.id)">
                  Clear
                </button>
              </div>
            </div>
            <div class="alert-message">{{ alert.message }}</div>
            <div class="alert-timestamp">{{ alert.timestamp | date:'short' }}</div>
          </div>
        </div>
      </div>

      <!-- Trading Performance Summary -->
      <div class="trading-summary" *ngIf="tradingMetrics">
        <h3>Trading System Performance</h3>
        <div class="trading-grid">
          <div class="trading-card">
            <h4>Order Management</h4>
            <div class="trading-metrics">
              <div class="metric-row">
                <span class="label">Total Orders</span>
                <span class="value">{{ tradingMetrics.orders.total | number:'1.0-0' }}</span>
              </div>
              <div class="metric-row">
                <span class="label">Pending</span>
                <span class="value">{{ tradingMetrics.orders.pending | number:'1.0-0' }}</span>
              </div>
              <div class="metric-row">
                <span class="label">Executed</span>
                <span class="value">{{ tradingMetrics.orders.executed | number:'1.0-0' }}</span>
              </div>
            </div>
          </div>

          <div class="trading-card">
            <h4>Execution Metrics</h4>
            <div class="trading-metrics">
              <div class="metric-row">
                <span class="label">Avg Latency</span>
                <span class="value">{{ tradingMetrics.execution.averageLatency | number:'1.0-0' }}ms</span>
              </div>
              <div class="metric-row">
                <span class="label">Success Rate</span>
                <span class="value">{{ tradingMetrics.execution.successRate | number:'1.1-1' }}%</span>
              </div>
              <div class="metric-row">
                <span class="label">Volume Processed</span>
                <span class="value">{{ (tradingMetrics.execution.volumeProcessed / 1000000) | number:'1.1-1' }}M</span>
              </div>
            </div>
          </div>

          <div class="trading-card">
            <h4>Risk Metrics</h4>
            <div class="trading-metrics">
              <div class="metric-row">
                <span class="label">Exposure</span>
                <span class="value">{{ tradingMetrics.risk.exposure | currency }}</span>
              </div>
              <div class="metric-row">
                <span class="label">Margin Used</span>
                <span class="value">{{ tradingMetrics.risk.marginUsed | currency }}</span>
              </div>
              <div class="metric-row">
                <span class="label">P&L</span>
                <span class="value" [class]="getPnlClass(tradingMetrics.risk.pnl)">
                  {{ tradingMetrics.risk.pnl | currency }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .system-dashboard {
      padding: 1rem;
    }

    .alerts-section {
      margin-bottom: 2rem;
    }

    .alerts-section h3 {
      margin: 0 0 1rem 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--neutral-800);
    }

    .alerts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1rem;
    }

    .alert-card {
      background: white;
      border: 1px solid var(--neutral-200);
      border-radius: 0.5rem;
      padding: 1rem;
      transition: all 0.2s ease;
    }

    .alert-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .alert-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }

    .alert-type {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 600;
      font-size: 0.875rem;
    }

    .alert-type i {
      font-size: 1rem;
    }

    .alert-actions {
      display: flex;
      gap: 0.5rem;
    }

    .alert-message {
      font-size: 0.875rem;
      color: var(--neutral-700);
      margin-bottom: 0.5rem;
      line-height: 1.4;
    }

    .alert-timestamp {
      font-size: 0.75rem;
      color: var(--neutral-500);
    }

    /* Alert type classes */
    .alert-card.alert-warning {
      border-color: var(--warning-200);
      background: var(--warning-50);
    }

    .alert-card.alert-warning .alert-type {
      color: var(--warning-700);
    }

    .alert-card.alert-error {
      border-color: var(--error-200);
      background: var(--error-50);
    }

    .alert-card.alert-error .alert-type {
      color: var(--error-700);
    }

    .alert-card.alert-critical {
      border-color: var(--error-300);
      background: var(--error-100);
    }

    .alert-card.alert-critical .alert-type {
      color: var(--error-800);
    }

    .trading-summary {
      margin-bottom: 2rem;
    }

    .trading-summary h3 {
      margin: 0 0 1rem 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--neutral-800);
    }

    .trading-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .trading-card {
      background: var(--neutral-50);
      border: 1px solid var(--neutral-200);
      border-radius: 0.75rem;
      padding: 1.5rem;
      transition: all 0.2s ease;
    }

    .trading-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      border-color: var(--primary-200);
    }

    .trading-card h4 {
      margin: 0 0 1rem 0;
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--neutral-800);
      border-bottom: 1px solid var(--neutral-200);
      padding-bottom: 0.5rem;
    }

    .trading-metrics {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .metric-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.875rem;
    }

    .label {
      color: var(--neutral-600);
      font-weight: 500;
    }

    .value {
      color: var(--neutral-800);
      font-weight: 600;
    }

    .value.positive {
      color: var(--success-600);
    }

    .value.negative {
      color: var(--error-600);
    }

    .btn {
      padding: 0.25rem 0.5rem;
      border: none;
      border-radius: 0.25rem;
      font-size: 0.75rem;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .btn-sm {
      padding: 0.25rem 0.5rem;
      font-size: 0.75rem;
    }

    .btn-text {
      background: transparent;
      color: var(--primary-600);
    }

    .btn-text:hover {
      background: var(--primary-50);
    }

    /* Dark mode */
    :host-context([data-theme="dark"]) .alert-card {
      background: var(--neutral-200);
      border-color: var(--neutral-400);
    }

    :host-context([data-theme="dark"]) .trading-card {
      background: var(--neutral-200);
      border-color: var(--neutral-400);
    }

    :host-context([data-theme="dark"]) .alert-message {
      color: var(--neutral-300);
    }

    :host-context([data-theme="dark"]) .value {
      color: var(--neutral-100);
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .alerts-grid,
      .trading-grid {
        grid-template-columns: 1fr;
        gap: 1rem;
      }

      .alert-card,
      .trading-card {
        padding: 1rem;
      }

      .alert-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }

      .alert-actions {
        align-self: flex-end;
      }
    }
  `]
})
export class SystemDashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private systemMetricsService = inject(SystemMetricsService);
  private store = inject(Store<AppState>);

  // Component state
  systemMetrics: SystemMetrics | null = null;
  applicationMetrics: ApplicationMetrics | null = null;
  tradingMetrics: TradingMetrics | null = null;
  performanceAlerts: PerformanceAlert[] = [];
  serviceStatuses: ServiceStatus[] = [];

  // Configuration objects
  headerConfig = {
    showSystemStatus: true,
    showGenerateReport: true,
    showRefreshButton: true
  };

  healthConfig = {
    showTemperature: true,
    showIOPS: true,
    showNetworkErrors: true,
    showMemoryDetails: true
  };

  resourceConfig = {
    showPercentiles: true,
    showMemoryDetails: true,
    showPerformanceMetrics: true
  };

  serviceConfig = {
    showUptime: true,
    showResponseTime: true,
    showVersion: true,
    showEndpoint: true,
    showActions: true
  };

  get systemStatus(): SystemStatus {
    const health = this.systemMetricsService.getSystemHealth();
    return {
      health,
      label: health.charAt(0).toUpperCase() + health.slice(1),
      color: this.getStatusColor(health)
    };
  }

  ngOnInit(): void {
    this.initializeSubscriptions();
    this.initializeServiceStatuses();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeSubscriptions(): void {
    // Subscribe to system metrics
    this.systemMetricsService.systemMetrics$
      .pipe(takeUntil(this.destroy$))
      .subscribe(metrics => {
        this.systemMetrics = metrics;
      });

    // Subscribe to application metrics
    this.systemMetricsService.applicationMetrics$
      .pipe(takeUntil(this.destroy$))
      .subscribe(metrics => {
        this.applicationMetrics = metrics;
      });

    // Subscribe to trading metrics
    this.systemMetricsService.tradingMetrics$
      .pipe(takeUntil(this.destroy$))
      .subscribe(metrics => {
        this.tradingMetrics = metrics;
      });

    // Subscribe to performance alerts
    this.systemMetricsService.alerts$
      .pipe(takeUntil(this.destroy$))
      .subscribe(alerts => {
        this.performanceAlerts = alerts;
      });
  }

  private initializeServiceStatuses(): void {
    // Initialize with sample service statuses
    this.serviceStatuses = [
      {
        id: '1',
        name: 'Trading Engine',
        status: 'online',
        uptime: Date.now() - new Date('2024-01-01').getTime(),
        responseTime: 45,
        lastCheck: new Date(),
        version: '2.1.0',
        endpoint: 'https://trading-engine.internal:8080'
      },
      {
        id: '2',
        name: 'Market Data Service',
        status: 'online',
        uptime: Date.now() - new Date('2024-01-01').getTime(),
        responseTime: 23,
        lastCheck: new Date(),
        version: '1.8.2',
        endpoint: 'https://market-data.internal:9090'
      },
      {
        id: '3',
        name: 'Risk Management',
        status: 'degraded',
        uptime: Date.now() - new Date('2024-01-01').getTime(),
        responseTime: 156,
        lastCheck: new Date(),
        version: '1.5.1',
        endpoint: 'https://risk-mgmt.internal:7070'
      }
    ];
  }

  onGenerateReport(): void {
    try {
      const report = this.systemMetricsService.generatePerformanceReport();
      
      this.store.dispatch(UiActions.showNotification({
        notification: {
          type: 'success',
          title: 'Report Generated',
          message: `Performance report generated successfully. Overall score: ${report.summary.overallScore}/100`,
          autoClose: true,
          duration: 5000
        }
      }));

      console.log('Performance report:', report);
    } catch (error) {
      this.store.dispatch(UiActions.showNotification({
        notification: {
          type: 'error',
          title: 'Report Generation Failed',
          message: 'Unable to generate performance report. Please try again.',
          autoClose: true,
          duration: 5000
        }
      }));
    }
  }

  onRefreshData(): void {
    this.systemMetricsService.refreshMetrics();
    
    this.store.dispatch(UiActions.showNotification({
      notification: {
        type: 'info',
        title: 'Data Refreshed',
        message: 'System metrics have been refreshed.',
        autoClose: true,
        duration: 3000
      }
    }));
  }

  onRefreshServiceStatus(): void {
    // Simulate refreshing service statuses
    this.serviceStatuses = this.serviceStatuses.map(service => ({
      ...service,
      lastCheck: new Date(),
      responseTime: Math.floor(Math.random() * 200) + 20
    }));
  }

  onViewService(service: ServiceStatus): void {
    console.log('Viewing service:', service);
    // Implementation would navigate to service details or open modal
  }

  acknowledgeAlert(alertId: string): void {
    this.systemMetricsService.acknowledgeAlert(alertId);
  }

  clearAlert(alertId: string): void {
    this.systemMetricsService.clearAlert(alertId);
  }

  getAlertIcon(type: string): string {
    switch (type) {
      case 'warning': return 'pi-exclamation-triangle';
      case 'error': return 'pi-times-circle';
      case 'critical': return 'pi-ban';
      default: return 'pi-info-circle';
    }
  }

  getStatusColor(health: string): string {
    switch (health) {
      case 'healthy': return 'var(--success-600)';
      case 'warning': return 'var(--warning-600)';
      case 'critical': return 'var(--error-600)';
      case 'offline': return 'var(--neutral-600)';
      default: return 'var(--neutral-600)';
    }
  }

  getPnlClass(pnl: number): string {
    return pnl >= 0 ? 'positive' : 'negative';
  }
}
