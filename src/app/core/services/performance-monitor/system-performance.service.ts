import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { SystemMetrics } from './performance-monitor.types';

@Injectable({ providedIn: 'root' })
export class SystemPerformanceService {
  private systemMetrics$ = new BehaviorSubject<SystemMetrics | null>(null);
  private performanceHistory: SystemMetrics[] = [];

  readonly systemMetrics = this.systemMetrics$.asObservable();

  /**
   * Update system metrics
   */
  updateSystemMetrics(): void {
    // Simulate system metrics (in production, this would come from system monitoring)
    const metrics: SystemMetrics = {
      cpu: {
        usage: Math.random() * 100,
        cores: navigator.hardwareConcurrency || 8,
        temperature: 45 + Math.random() * 20,
        load: [Math.random(), Math.random(), Math.random()]
      },
      memory: {
        total: 16 * 1024 * 1024 * 1024, // 16GB
        used: (8 + Math.random() * 4) * 1024 * 1024 * 1024,
        available: (4 + Math.random() * 4) * 1024 * 1024 * 1024,
        usage: 50 + Math.random() * 30,
        swap: {
          total: 8 * 1024 * 1024 * 1024, // 8GB
          used: Math.random() * 2 * 1024 * 1024 * 1024,
          available: (6 + Math.random() * 2) * 1024 * 1024 * 1024
        }
      },
      disk: {
        total: 1000 * 1024 * 1024 * 1024, // 1TB
        used: (400 + Math.random() * 200) * 1024 * 1024 * 1024,
        available: (400 + Math.random() * 200) * 1024 * 1024 * 1024,
        usage: 40 + Math.random() * 30,
        iops: 1000 + Math.random() * 5000,
        latency: 1 + Math.random() * 10
      },
      network: {
        bytesIn: Math.random() * 1000000,
        bytesOut: Math.random() * 1000000,
        packetsIn: Math.random() * 10000,
        packetsOut: Math.random() * 10000,
        errors: Math.random() * 100,
        dropped: Math.random() * 50
      },
      timestamp: new Date().toISOString()
    };

    this.systemMetrics$.next(metrics);
    this.performanceHistory.push(metrics);

    // Keep only last 1000 metrics
    if (this.performanceHistory.length > 1000) {
      this.performanceHistory.shift();
    }
  }

  /**
   * Get current system metrics
   */
  getCurrentMetrics(): SystemMetrics | null {
    return this.systemMetrics$.value;
  }

  /**
   * Get system metrics history
   */
  getMetricsHistory(): SystemMetrics[] {
    return [...this.performanceHistory];
  }

  /**
   * Get metrics for a specific time range
   */
  getMetricsForTimeRange(startTime: Date, endTime: Date): SystemMetrics[] {
    return this.performanceHistory.filter(m => {
      const timestamp = new Date(m.timestamp);
      return timestamp >= startTime && timestamp <= endTime;
    });
  }

  /**
   * Calculate average CPU usage
   */
  getAverageCpuUsage(): number {
    if (this.performanceHistory.length === 0) return 0;
    return this.performanceHistory.reduce((sum, m) => sum + m.cpu.usage, 0) / this.performanceHistory.length;
  }

  /**
   * Calculate average memory usage
   */
  getAverageMemoryUsage(): number {
    if (this.performanceHistory.length === 0) return 0;
    return this.performanceHistory.reduce((sum, m) => sum + m.memory.usage, 0) / this.performanceHistory.length;
  }

  /**
   * Calculate average disk usage
   */
  getAverageDiskUsage(): number {
    if (this.performanceHistory.length === 0) return 0;
    return this.performanceHistory.reduce((sum, m) => sum + m.disk.usage, 0) / this.performanceHistory.length;
  }

  /**
   * Get system health status
   */
  getSystemHealth(): 'excellent' | 'good' | 'fair' | 'poor' | 'critical' {
    const avgCpuUsage = this.getAverageCpuUsage();
    const avgMemoryUsage = this.getAverageMemoryUsage();
    const avgDiskUsage = this.getAverageDiskUsage();

    let score = 100;

    if (avgCpuUsage > 90) score -= 30;
    else if (avgCpuUsage > 80) score -= 20;
    else if (avgCpuUsage > 70) score -= 10;

    if (avgMemoryUsage > 90) score -= 30;
    else if (avgMemoryUsage > 80) score -= 20;
    else if (avgMemoryUsage > 70) score -= 10;

    if (avgDiskUsage > 90) score -= 20;
    else if (avgDiskUsage > 80) score -= 15;
    else if (avgDiskUsage > 70) score -= 5;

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
  }
}
