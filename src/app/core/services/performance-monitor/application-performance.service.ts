import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ApplicationMetrics } from './performance-monitor.types';

@Injectable({ providedIn: 'root' })
export class ApplicationPerformanceService {
  private applicationMetrics$ = new BehaviorSubject<ApplicationMetrics | null>(null);
  private performanceHistory: ApplicationMetrics[] = [];
  private requestTimes: number[] = [];
  private errorCounts: { [key: string]: number } = {};

  readonly applicationMetrics = this.applicationMetrics$.asObservable();

  /**
   * Update application metrics
   */
  updateApplicationMetrics(): void {
    // Simulate application metrics
    const responseTime = 50 + Math.random() * 200;
    this.requestTimes.push(responseTime);
    
    // Keep only last 1000 response times
    if (this.requestTimes.length > 1000) {
      this.requestTimes.shift();
    }

    const metrics: ApplicationMetrics = {
      responseTime: {
        average: this.calculateAverage(this.requestTimes),
        p95: this.calculatePercentile(this.requestTimes, 95),
        p99: this.calculatePercentile(this.requestTimes, 99),
        max: Math.max(...this.requestTimes)
      },
      throughput: {
        requestsPerSecond: 100 + Math.random() * 50,
        transactionsPerSecond: 50 + Math.random() * 25,
        dataProcessed: Math.random() * 1000000
      },
      errors: {
        total: Object.values(this.errorCounts).reduce((sum, count) => sum + count, 0),
        rate: Math.random() * 0.1, // 0-10% error rate
        byType: this.errorCounts
      },
      memory: {
        heapUsed: (100 + Math.random() * 50) * 1024 * 1024, // 100-150MB
        heapTotal: (200 + Math.random() * 100) * 1024 * 1024, // 200-300MB
        external: Math.random() * 50 * 1024 * 1024, // 0-50MB
        rss: (300 + Math.random() * 200) * 1024 * 1024 // 300-500MB
      },
      performance: {
        fps: 55 + Math.random() * 10, // 55-65 FPS
        renderTime: 10 + Math.random() * 20, // 10-30ms
        domUpdates: Math.random() * 100
      },
      timestamp: new Date().toISOString()
    };

    this.applicationMetrics$.next(metrics);
    this.performanceHistory.push(metrics);

    if (this.performanceHistory.length > 1000) {
      this.performanceHistory.shift();
    }
  }

  /**
   * Track request time
   */
  trackRequestTime(responseTime: number): void {
    this.requestTimes.push(responseTime);
    
    if (this.requestTimes.length > 1000) {
      this.requestTimes.shift();
    }
  }

  /**
   * Track error
   */
  trackError(errorType: string): void {
    this.errorCounts[errorType] = (this.errorCounts[errorType] || 0) + 1;
  }

  /**
   * Get current application metrics
   */
  getCurrentMetrics(): ApplicationMetrics | null {
    return this.applicationMetrics$.value;
  }

  /**
   * Get application metrics history
   */
  getMetricsHistory(): ApplicationMetrics[] {
    return [...this.performanceHistory];
  }

  /**
   * Get metrics for a specific time range
   */
  getMetricsForTimeRange(startTime: Date, endTime: Date): ApplicationMetrics[] {
    return this.performanceHistory.filter(m => {
      const timestamp = new Date(m.timestamp);
      return timestamp >= startTime && timestamp <= endTime;
    });
  }

  /**
   * Calculate average response time
   */
  getAverageResponseTime(): number {
    if (this.performanceHistory.length === 0) return 0;
    return this.performanceHistory.reduce((sum, m) => sum + m.responseTime.average, 0) / this.performanceHistory.length;
  }

  /**
   * Calculate average error rate
   */
  getAverageErrorRate(): number {
    if (this.performanceHistory.length === 0) return 0;
    return this.performanceHistory.reduce((sum, m) => sum + m.errors.rate, 0) / this.performanceHistory.length;
  }

  /**
   * Get application health status
   */
  getApplicationHealth(): 'excellent' | 'good' | 'fair' | 'poor' | 'critical' {
    const avgResponseTime = this.getAverageResponseTime();
    const avgErrorRate = this.getAverageErrorRate();

    let score = 100;

    if (avgResponseTime > 500) score -= 25;
    else if (avgResponseTime > 200) score -= 15;
    else if (avgResponseTime > 100) score -= 5;

    if (avgErrorRate > 0.10) score -= 25;
    else if (avgErrorRate > 0.05) score -= 15;
    else if (avgErrorRate > 0.01) score -= 5;

    if (score >= 90) return 'excellent';
    if (score >= 75) return 'good';
    if (score >= 60) return 'fair';
    if (score >= 40) return 'poor';
    return 'critical';
  }

  /**
   * Clear metrics history
   */
  clearHistory(): void {
    this.performanceHistory = [];
    this.requestTimes = [];
    this.errorCounts = {};
  }

  /**
   * Calculate average of numbers
   */
  private calculateAverage(numbers: number[]): number {
    if (numbers.length === 0) return 0;
    return numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
  }

  /**
   * Calculate percentile of numbers
   */
  private calculatePercentile(numbers: number[], percentile: number): number {
    if (numbers.length === 0) return 0;
    
    const sorted = [...numbers].sort((a, b) => a - b);
    const index = Math.ceil((percentile / 100) * sorted.length) - 1;
    return sorted[index] || 0;
  }
}
