import { Injectable, inject, OnDestroy } from '@angular/core';
import { Observable, BehaviorSubject, combineLatest, map } from 'rxjs';
import { PerformanceMonitorOrchestratorService } from './performance-monitor/performance-monitor-orchestrator.service';
import { SystemMetrics, ApplicationMetrics, TradingMetrics, PerformanceAlert, PerformanceReport, PerformanceThresholds } from './performance-monitor/performance-monitor.types';

// Re-export types for backward compatibility
export type { SystemMetrics, ApplicationMetrics, TradingMetrics, PerformanceAlert, PerformanceReport, PerformanceThresholds } from './performance-monitor/performance-monitor.types';

@Injectable({ providedIn: 'root' })
export class PerformanceMonitorService implements OnDestroy {
  private orchestratorService = inject(PerformanceMonitorOrchestratorService);
  
  // Backward compatibility properties
  private systemMetrics$ = new BehaviorSubject<SystemMetrics | null>(null);
  private applicationMetrics$ = new BehaviorSubject<ApplicationMetrics | null>(null);
  private tradingMetrics$ = new BehaviorSubject<TradingMetrics | null>(null);
  private performanceAlerts$ = new BehaviorSubject<PerformanceAlert[]>([]);
  private performanceReports$ = new BehaviorSubject<PerformanceReport[]>([]);

  // Public observables
  readonly systemMetrics = this.orchestratorService.systemMetrics;
  readonly applicationMetrics = this.orchestratorService.applicationMetrics;
  readonly tradingMetrics = this.orchestratorService.tradingMetrics;
  readonly performanceAlerts = this.orchestratorService.performanceAlerts;
  readonly performanceReports = this.performanceReports$.asObservable();

  constructor() {
    // Subscribe to orchestrator service updates to maintain backward compatibility
    this.orchestratorService.systemMetrics.subscribe(metrics => {
      this.systemMetrics$.next(metrics);
    });

    this.orchestratorService.applicationMetrics.subscribe(metrics => {
      this.applicationMetrics$.next(metrics);
    });

    this.orchestratorService.tradingMetrics.subscribe(metrics => {
      this.tradingMetrics$.next(metrics);
    });

    this.orchestratorService.performanceAlerts.subscribe(alerts => {
      this.performanceAlerts$.next(alerts);
    });

    // Initialize performance reports
    const initialReports = this.orchestratorService.getAllPerformanceReports();
    this.performanceReports$.next(initialReports);
  }

  /**
   * Start performance monitoring
   */
  startPerformanceMonitoring(): void {
    // This is now handled automatically by the orchestrator service
    console.log('Performance monitoring is now handled automatically by the orchestrator service');
  }

  /**
   * Stop performance monitoring
   */
  stopPerformanceMonitoring(): void {
    this.orchestratorService.stopPerformanceMonitoring();
  }

  /**
   * Update performance thresholds
   */
  updateThresholds(newThresholds: Partial<PerformanceThresholds>): void {
    this.orchestratorService.updateThresholds(newThresholds);
  }

  /**
   * Get current thresholds
   */
  getCurrentThresholds(): PerformanceThresholds {
    return this.orchestratorService.getCurrentThresholds();
  }

  /**
   * Track request time
   */
  trackRequestTime(responseTime: number): void {
    this.orchestratorService.trackRequestTime(responseTime);
  }

  /**
   * Track error
   */
  trackError(errorType: string): void {
    this.orchestratorService.trackError(errorType);
  }

  /**
   * Generate performance report
   */
  generatePerformanceReport(startTime: Date, endTime: Date): PerformanceReport {
    return this.orchestratorService.generatePerformanceReport(startTime, endTime);
  }

  /**
   * Acknowledge performance alert
   */
  acknowledgeAlert(alertId: string): void {
    this.orchestratorService.acknowledgeAlert(alertId);
  }

  /**
   * Clear performance alert
   */
  clearAlert(alertId: string): void {
    this.orchestratorService.clearAlert(alertId);
  }

  /**
   * Get performance summary
   */
  getPerformanceSummary(): Observable<{
    system: SystemMetrics | null;
    application: ApplicationMetrics | null;
    trading: TradingMetrics | null;
    alerts: PerformanceAlert[];
    health: string;
  }> {
    return this.orchestratorService.getPerformanceSummary();
  }

  /**
   * Get all performance reports
   */
  getAllPerformanceReports(): PerformanceReport[] {
    return this.orchestratorService.getAllPerformanceReports();
  }

  /**
   * Get reports for a specific time range
   */
  getReportsForTimeRange(startTime: Date, endTime: Date): PerformanceReport[] {
    return this.orchestratorService.getReportsForTimeRange(startTime, endTime);
  }

  /**
   * Get latest performance report
   */
  getLatestPerformanceReport(): PerformanceReport | null {
    return this.orchestratorService.getLatestPerformanceReport();
  }

  /**
   * Clear all alerts
   */
  clearAllAlerts(): void {
    this.orchestratorService.clearAllAlerts();
  }

  /**
   * Clear all metrics history
   */
  clearAllMetricsHistory(): void {
    this.orchestratorService.clearAllMetricsHistory();
  }

  /**
   * Clear all reports
   */
  clearAllReports(): void {
    this.orchestratorService.clearAllReports();
  }

  /**
   * Get system metrics as observable
   */
  getSystemMetrics(): Observable<SystemMetrics | null> {
    return this.systemMetrics;
  }

  /**
   * Get application metrics as observable
   */
  getApplicationMetrics(): Observable<ApplicationMetrics | null> {
    return this.applicationMetrics;
  }

  /**
   * Get trading metrics as observable
   */
  getTradingMetrics(): Observable<TradingMetrics | null> {
    return this.tradingMetrics;
  }

  /**
   * Get performance alerts as observable
   */
  getPerformanceAlerts(): Observable<PerformanceAlert[]> {
    return this.performanceAlerts;
  }

  /**
   * Get performance reports as observable
   */
  getPerformanceReports(): Observable<PerformanceReport[]> {
    return this.performanceReports;
  }

  /**
   * Get system metrics updates
   */
  getSystemMetricsUpdates(): Observable<SystemMetrics | null> {
    return this.systemMetrics;
  }

  /**
   * Get application metrics updates
   */
  getApplicationMetricsUpdates(): Observable<ApplicationMetrics | null> {
    return this.applicationMetrics;
  }

  /**
   * Get performance alerts updates
   */
  getPerformanceAlertsUpdates(): Observable<PerformanceAlert[]> {
    return this.performanceAlerts;
  }

  /**
   * Cleanup on service destruction
   */
  ngOnDestroy(): void {
    this.orchestratorService.ngOnDestroy();
  }
}
