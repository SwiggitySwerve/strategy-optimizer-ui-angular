import { Injectable, inject, OnDestroy } from '@angular/core';
import { Observable, combineLatest, map, interval, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { WebSocketService } from '../websocket.service';
import { SystemPerformanceService } from './system-performance.service';
import { ApplicationPerformanceService } from './application-performance.service';
import { TradingPerformanceService } from './trading-performance.service';
import { PerformanceAlertService } from './performance-alert.service';
import { MetricsAggregatorService } from './metrics-aggregator.service';
import { SystemMetrics, ApplicationMetrics, TradingMetrics, PerformanceReport } from './performance-monitor.types';

@Injectable({ providedIn: 'root' })
export class PerformanceMonitorOrchestratorService implements OnDestroy {
  private websocketService = inject(WebSocketService);
  private systemPerformanceService = inject(SystemPerformanceService);
  private applicationPerformanceService = inject(ApplicationPerformanceService);
  private tradingPerformanceService = inject(TradingPerformanceService);
  private performanceAlertService = inject(PerformanceAlertService);
  private metricsAggregatorService = inject(MetricsAggregatorService);

  private destroy$ = new Subject<void>();
  private isMonitoring = false;
  private monitoringInterval: any = null;

  // Public observables
  readonly systemMetrics = this.systemPerformanceService.systemMetrics;
  readonly applicationMetrics = this.applicationPerformanceService.applicationMetrics;
  readonly tradingMetrics = this.tradingPerformanceService.tradingMetrics;
  readonly performanceAlerts = this.performanceAlertService.performanceAlerts;

  constructor() {
    this.initializeService();
  }

  /**
   * Initialize the service
   */
  private initializeService(): void {
    this.startPerformanceMonitoring();
    this.setupWebSocketSubscriptions();
    this.initializeMetrics();
  }

  /**
   * Start performance monitoring
   */
  startPerformanceMonitoring(): void {
    if (this.isMonitoring) return;

    this.isMonitoring = true;
    this.monitoringInterval = interval(2000).pipe(
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.updateAllMetrics();
      this.checkPerformanceThresholds();
      this.generatePerformanceAlerts();
    });
  }

  /**
   * Stop performance monitoring
   */
  stopPerformanceMonitoring(): void {
    this.isMonitoring = false;
    if (this.monitoringInterval) {
      this.monitoringInterval.unsubscribe();
      this.monitoringInterval = null;
    }
  }

  /**
   * Initialize metrics with sample data
   */
  private initializeMetrics(): void {
    this.systemPerformanceService.updateSystemMetrics();
    this.applicationPerformanceService.updateApplicationMetrics();
    this.tradingPerformanceService.updateTradingMetrics();
  }

  /**
   * Update all metrics
   */
  private updateAllMetrics(): void {
    this.systemPerformanceService.updateSystemMetrics();
    this.applicationPerformanceService.updateApplicationMetrics();
    this.tradingPerformanceService.updateTradingMetrics();
  }

  /**
   * Check performance thresholds
   */
  private checkPerformanceThresholds(): void {
    const systemMetrics = this.systemPerformanceService.getCurrentMetrics();
    const applicationMetrics = this.applicationPerformanceService.getCurrentMetrics();
    const tradingMetrics = this.tradingPerformanceService.getCurrentMetrics();

    this.performanceAlertService.checkPerformanceThresholds(
      systemMetrics,
      applicationMetrics,
      tradingMetrics
    );
  }

  /**
   * Generate performance alerts for unusual patterns
   */
  private generatePerformanceAlerts(): void {
    const systemMetrics = this.systemPerformanceService.getCurrentMetrics();
    const applicationMetrics = this.applicationPerformanceService.getCurrentMetrics();
    const tradingMetrics = this.tradingPerformanceService.getCurrentMetrics();

    this.performanceAlertService.generatePerformanceAlerts(
      systemMetrics,
      applicationMetrics,
      tradingMetrics
    );
  }

  /**
   * Setup WebSocket subscriptions
   */
  private setupWebSocketSubscriptions(): void {
    // Subscribe to real-time performance updates
    this.websocketService.optimizationProgress.subscribe(update => {
      // Update trading metrics based on optimization progress
      console.log('Optimization progress update:', update);
    });
  }

  /**
   * Get performance summary
   */
  getPerformanceSummary(): Observable<{
    system: SystemMetrics | null;
    application: ApplicationMetrics | null;
    trading: TradingMetrics | null;
    alerts: any[];
    health: string;
  }> {
    return combineLatest([
      this.systemMetrics,
      this.applicationMetrics,
      this.tradingMetrics,
      this.performanceAlerts
    ]).pipe(
      map(([system, application, trading, alerts]) => ({
        system,
        application,
        trading,
        alerts,
        health: this.systemPerformanceService.getSystemHealth()
      }))
    );
  }

  /**
   * Generate performance report
   */
  generatePerformanceReport(startTime: Date, endTime: Date): PerformanceReport {
    const systemMetrics = this.systemPerformanceService.getMetricsForTimeRange(startTime, endTime);
    const applicationMetrics = this.applicationPerformanceService.getMetricsForTimeRange(startTime, endTime);
    const tradingMetrics = this.tradingPerformanceService.getMetricsForTimeRange(startTime, endTime);
    const alerts = this.performanceAlertService.getCurrentAlerts();

    return this.metricsAggregatorService.generatePerformanceReport(
      startTime,
      endTime,
      systemMetrics,
      applicationMetrics,
      tradingMetrics,
      alerts
    );
  }

  /**
   * Get all performance reports
   */
  getAllPerformanceReports(): PerformanceReport[] {
    return this.metricsAggregatorService.getAllReports();
  }

  /**
   * Get reports for a specific time range
   */
  getReportsForTimeRange(startTime: Date, endTime: Date): PerformanceReport[] {
    return this.metricsAggregatorService.getReportsForTimeRange(startTime, endTime);
  }

  /**
   * Get latest performance report
   */
  getLatestPerformanceReport(): PerformanceReport | null {
    return this.metricsAggregatorService.getLatestReport();
  }

  /**
   * Update performance thresholds
   */
  updateThresholds(newThresholds: any): void {
    this.performanceAlertService.updateThresholds(newThresholds);
  }

  /**
   * Get current thresholds
   */
  getCurrentThresholds(): any {
    return this.performanceAlertService.getCurrentThresholds();
  }

  /**
   * Track request time
   */
  trackRequestTime(responseTime: number): void {
    this.applicationPerformanceService.trackRequestTime(responseTime);
  }

  /**
   * Track error
   */
  trackError(errorType: string): void {
    this.applicationPerformanceService.trackError(errorType);
  }

  /**
   * Acknowledge performance alert
   */
  acknowledgeAlert(alertId: string): void {
    this.performanceAlertService.acknowledgeAlert(alertId);
  }

  /**
   * Clear performance alert
   */
  clearAlert(alertId: string): void {
    this.performanceAlertService.clearAlert(alertId);
  }

  /**
   * Clear all alerts
   */
  clearAllAlerts(): void {
    this.performanceAlertService.clearAllAlerts();
  }

  /**
   * Clear all metrics history
   */
  clearAllMetricsHistory(): void {
    this.systemPerformanceService.clearHistory();
    this.applicationPerformanceService.clearHistory();
    this.tradingPerformanceService.clearHistory();
  }

  /**
   * Clear all reports
   */
  clearAllReports(): void {
    this.metricsAggregatorService.clearReports();
  }

  /**
   * Cleanup on service destruction
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.stopPerformanceMonitoring();
  }
}
