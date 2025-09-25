import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { BehaviorSubject, Observable } from 'rxjs';
import { AppState } from '../../../store/app.state';
import * as UiActions from '../../../store/actions/ui.actions';
import { PerformanceAlert, PerformanceThresholds, SystemMetrics, ApplicationMetrics, TradingMetrics } from './performance-monitor.types';

@Injectable({ providedIn: 'root' })
export class PerformanceAlertService {
  private store = inject(Store<AppState>);
  private performanceAlerts$ = new BehaviorSubject<PerformanceAlert[]>([]);
  private thresholds: PerformanceThresholds = this.getDefaultThresholds();

  readonly performanceAlerts = this.performanceAlerts$.asObservable();

  /**
   * Check performance thresholds and generate alerts
   */
  checkPerformanceThresholds(
    systemMetrics: SystemMetrics | null,
    applicationMetrics: ApplicationMetrics | null,
    tradingMetrics: TradingMetrics | null
  ): void {
    if (!systemMetrics || !applicationMetrics || !tradingMetrics) return;

    // Check CPU usage
    if (systemMetrics.cpu.usage > this.thresholds.cpu.critical) {
      this.createPerformanceAlert('critical', 'system', 
        `CPU usage critical: ${systemMetrics.cpu.usage.toFixed(1)}%`, 10, { cpu: systemMetrics.cpu });
    } else if (systemMetrics.cpu.usage > this.thresholds.cpu.warning) {
      this.createPerformanceAlert('warning', 'system',
        `CPU usage high: ${systemMetrics.cpu.usage.toFixed(1)}%`, 7, { cpu: systemMetrics.cpu });
    }

    // Check memory usage
    if (systemMetrics.memory.usage > this.thresholds.memory.critical) {
      this.createPerformanceAlert('critical', 'system',
        `Memory usage critical: ${systemMetrics.memory.usage.toFixed(1)}%`, 10, { memory: systemMetrics.memory });
    } else if (systemMetrics.memory.usage > this.thresholds.memory.warning) {
      this.createPerformanceAlert('warning', 'system',
        `Memory usage high: ${systemMetrics.memory.usage.toFixed(1)}%`, 7, { memory: systemMetrics.memory });
    }

    // Check response time
    if (applicationMetrics.responseTime.average > this.thresholds.responseTime.critical) {
      this.createPerformanceAlert('critical', 'application',
        `Response time critical: ${applicationMetrics.responseTime.average.toFixed(1)}ms`, 9, { responseTime: applicationMetrics.responseTime });
    } else if (applicationMetrics.responseTime.average > this.thresholds.responseTime.warning) {
      this.createPerformanceAlert('warning', 'application',
        `Response time high: ${applicationMetrics.responseTime.average.toFixed(1)}ms`, 6, { responseTime: applicationMetrics.responseTime });
    }

    // Check error rate
    if (applicationMetrics.errors.rate > this.thresholds.errorRate.critical) {
      this.createPerformanceAlert('critical', 'application',
        `Error rate critical: ${(applicationMetrics.errors.rate * 100).toFixed(2)}%`, 9, { errors: applicationMetrics.errors });
    } else if (applicationMetrics.errors.rate > this.thresholds.errorRate.warning) {
      this.createPerformanceAlert('warning', 'application',
        `Error rate high: ${(applicationMetrics.errors.rate * 100).toFixed(2)}%`, 6, { errors: applicationMetrics.errors });
    }
  }

  /**
   * Generate performance alerts for unusual patterns
   */
  generatePerformanceAlerts(
    systemMetrics: SystemMetrics | null,
    applicationMetrics: ApplicationMetrics | null,
    tradingMetrics: TradingMetrics | null
  ): void {
    if (!systemMetrics || !applicationMetrics || !tradingMetrics) return;

    // Check for unusual patterns
    if (systemMetrics.disk.usage > 90) {
      this.createPerformanceAlert('warning', 'system',
        `Disk usage very high: ${systemMetrics.disk.usage.toFixed(1)}%`, 8, { disk: systemMetrics.disk });
    }

    if (applicationMetrics.performance.fps < 30) {
      this.createPerformanceAlert('warning', 'application',
        `Low frame rate: ${applicationMetrics.performance.fps.toFixed(1)} FPS`, 7, { performance: applicationMetrics.performance });
    }

    if (tradingMetrics.executions.latency > 100) {
      this.createPerformanceAlert('warning', 'trading',
        `High execution latency: ${tradingMetrics.executions.latency.toFixed(1)}ms`, 8, { executions: tradingMetrics.executions });
    }
  }

  /**
   * Create performance alert
   */
  private createPerformanceAlert(
    type: 'warning' | 'critical' | 'info',
    category: string,
    message: string,
    severity: number,
    metrics: any
  ): void {
    const alert: PerformanceAlert = {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      category: category as any,
      message,
      severity,
      timestamp: new Date().toISOString(),
      acknowledged: false,
      metrics,
      suggestedActions: this.getSuggestedActions(category, severity)
    };

    const currentAlerts = this.performanceAlerts$.value;
    this.performanceAlerts$.next([alert, ...currentAlerts]);

    // Show notification for critical alerts
    if (severity >= 8) {
      this.store.dispatch(UiActions.showNotification({
        notification: {
          type: 'error',
          title: 'Performance Alert',
          message: alert.message,
          autoClose: false,
          actions: [{
            label: 'View Details',
            action: () => this.viewPerformanceAlert(alert.id),
            style: 'primary'
          }]
        }
      }));
    }
  }

  /**
   * Get suggested actions for performance issues
   */
  private getSuggestedActions(category: string, severity: number): string[] {
    const actions: string[] = [];

    if (severity >= 8) {
      actions.push('Immediate investigation required', 'Contact system administrator', 'Consider scaling resources');
    } else if (severity >= 6) {
      actions.push('Monitor closely', 'Review resource allocation', 'Check for bottlenecks');
    } else {
      actions.push('Continue monitoring', 'Document for trend analysis');
    }

    // Category-specific suggestions
    switch (category) {
      case 'system':
        actions.push('Check system resources', 'Review system logs');
        break;
      case 'application':
        actions.push('Review application logs', 'Check for memory leaks', 'Optimize code paths');
        break;
      case 'trading':
        actions.push('Review trading algorithms', 'Check market data feeds', 'Optimize execution logic');
        break;
      case 'network':
        actions.push('Check network connectivity', 'Review bandwidth usage', 'Monitor latency');
        break;
    }

    return actions;
  }

  /**
   * Update performance thresholds
   */
  updateThresholds(newThresholds: Partial<PerformanceThresholds>): void {
    this.thresholds = { ...this.thresholds, ...newThresholds };
  }

  /**
   * Get current thresholds
   */
  getCurrentThresholds(): PerformanceThresholds {
    return { ...this.thresholds };
  }

  /**
   * Acknowledge performance alert
   */
  acknowledgeAlert(alertId: string): void {
    const currentAlerts = this.performanceAlerts$.value;
    const updatedAlerts = currentAlerts.map(a => 
      a.id === alertId ? { ...a, acknowledged: true } : a
    );
    this.performanceAlerts$.next(updatedAlerts);
  }

  /**
   * Clear performance alert
   */
  clearAlert(alertId: string): void {
    const currentAlerts = this.performanceAlerts$.value;
    const filteredAlerts = currentAlerts.filter(a => a.id !== alertId);
    this.performanceAlerts$.next(filteredAlerts);
  }

  /**
   * Get current alerts
   */
  getCurrentAlerts(): PerformanceAlert[] {
    return this.performanceAlerts$.value;
  }

  /**
   * Get alerts by severity
   */
  getAlertsBySeverity(minSeverity: number): PerformanceAlert[] {
    return this.performanceAlerts$.value.filter(a => a.severity >= minSeverity);
  }

  /**
   * Get alerts by category
   */
  getAlertsByCategory(category: string): PerformanceAlert[] {
    return this.performanceAlerts$.value.filter(a => a.category === category);
  }

  /**
   * Clear all alerts
   */
  clearAllAlerts(): void {
    this.performanceAlerts$.next([]);
  }

  /**
   * View performance alert details
   */
  private viewPerformanceAlert(alertId: string): void {
    console.log('Viewing performance alert:', alertId);
    // Implementation would show alert details modal
  }

  /**
   * Get default performance thresholds
   */
  private getDefaultThresholds(): PerformanceThresholds {
    return {
      cpu: {
        warning: 80,
        critical: 95
      },
      memory: {
        warning: 85,
        critical: 95
      },
      disk: {
        warning: 85,
        critical: 95
      },
      responseTime: {
        warning: 200,
        critical: 500
      },
      errorRate: {
        warning: 0.05, // 5%
        critical: 0.10  // 10%
      }
    };
  }
}
