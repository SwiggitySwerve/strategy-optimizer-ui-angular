import { Injectable } from '@angular/core';
import { Observable, combineLatest, map } from 'rxjs';
import { SystemMetrics, ApplicationMetrics, TradingMetrics, PerformanceReport } from './performance-monitor.types';

@Injectable({ providedIn: 'root' })
export class MetricsAggregatorService {
  private performanceReports: PerformanceReport[] = [];

  /**
   * Generate performance report
   */
  generatePerformanceReport(
    startTime: Date,
    endTime: Date,
    systemMetrics: SystemMetrics[],
    applicationMetrics: ApplicationMetrics[],
    tradingMetrics: TradingMetrics[],
    alerts: any[]
  ): PerformanceReport {
    const duration = endTime.getTime() - startTime.getTime();
    
    // Calculate overall health score
    const systemHealth = this.calculateSystemHealth(systemMetrics, applicationMetrics);
    const overallScore = this.calculateOverallScore(systemMetrics, applicationMetrics, tradingMetrics);
    
    // Analyze bottlenecks and optimizations
    const bottlenecks = this.identifyBottlenecks(systemMetrics, applicationMetrics, tradingMetrics);
    const optimizations = this.suggestOptimizations(systemMetrics, applicationMetrics, tradingMetrics);
    const trends = this.analyzeTrends(systemMetrics, applicationMetrics, tradingMetrics);

    const report: PerformanceReport = {
      id: `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      duration,
      summary: {
        systemHealth,
        overallScore,
        criticalIssues: alerts.filter(a => a.severity >= 8).length,
        warnings: alerts.filter(a => a.severity >= 6 && a.severity < 8).length,
        recommendations: [...bottlenecks, ...optimizations]
      },
      metrics: {
        system: systemMetrics,
        application: applicationMetrics,
        trading: tradingMetrics
      },
      alerts,
      analysis: {
        bottlenecks,
        optimizations,
        trends
      },
      generatedAt: new Date().toISOString()
    };

    // Add to reports
    this.performanceReports.unshift(report);

    // Keep only last 100 reports
    if (this.performanceReports.length > 100) {
      this.performanceReports.pop();
    }

    return report;
  }

  /**
   * Calculate system health
   */
  private calculateSystemHealth(systemMetrics: SystemMetrics[], applicationMetrics: ApplicationMetrics[]): 'excellent' | 'good' | 'fair' | 'poor' | 'critical' {
    if (systemMetrics.length === 0 || applicationMetrics.length === 0) return 'good';

    const avgCpuUsage = systemMetrics.reduce((sum, m) => sum + m.cpu.usage, 0) / systemMetrics.length;
    const avgMemoryUsage = systemMetrics.reduce((sum, m) => sum + m.memory.usage, 0) / systemMetrics.length;
    const avgResponseTime = applicationMetrics.reduce((sum, m) => sum + m.responseTime.average, 0) / applicationMetrics.length;
    const avgErrorRate = applicationMetrics.reduce((sum, m) => sum + m.errors.rate, 0) / applicationMetrics.length;

    let score = 100;

    if (avgCpuUsage > 90) score -= 30;
    else if (avgCpuUsage > 80) score -= 20;
    else if (avgCpuUsage > 70) score -= 10;

    if (avgMemoryUsage > 90) score -= 30;
    else if (avgMemoryUsage > 80) score -= 20;
    else if (avgMemoryUsage > 70) score -= 10;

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
   * Calculate overall performance score
   */
  private calculateOverallScore(systemMetrics: SystemMetrics[], applicationMetrics: ApplicationMetrics[], tradingMetrics: TradingMetrics[]): number {
    const systemHealth = this.calculateSystemHealth(systemMetrics, applicationMetrics);
    const healthScores = { excellent: 95, good: 80, fair: 65, poor: 45, critical: 25 };
    
    let score = healthScores[systemHealth];

    // Adjust based on trading performance
    if (tradingMetrics.length > 0) {
      const avgLatency = tradingMetrics.reduce((sum, m) => sum + m.executions.latency, 0) / tradingMetrics.length;
      if (avgLatency < 10) score += 5;
      else if (avgLatency > 50) score -= 10;
    }

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Identify performance bottlenecks
   */
  private identifyBottlenecks(systemMetrics: SystemMetrics[], applicationMetrics: ApplicationMetrics[], tradingMetrics: TradingMetrics[]): string[] {
    const bottlenecks: string[] = [];

    if (systemMetrics.length > 0) {
      const avgCpuUsage = systemMetrics.reduce((sum, m) => sum + m.cpu.usage, 0) / systemMetrics.length;
      if (avgCpuUsage > 80) {
        bottlenecks.push('High CPU usage indicates potential processing bottlenecks');
      }

      const avgMemoryUsage = systemMetrics.reduce((sum, m) => sum + m.memory.usage, 0) / systemMetrics.length;
      if (avgMemoryUsage > 85) {
        bottlenecks.push('High memory usage may cause performance degradation');
      }
    }

    if (applicationMetrics.length > 0) {
      const avgResponseTime = applicationMetrics.reduce((sum, m) => sum + m.responseTime.average, 0) / applicationMetrics.length;
      if (avgResponseTime > 200) {
        bottlenecks.push('Slow response times indicate application performance issues');
      }

      const avgErrorRate = applicationMetrics.reduce((sum, m) => sum + m.errors.rate, 0) / applicationMetrics.length;
      if (avgErrorRate > 0.05) {
        bottlenecks.push('High error rates suggest system instability');
      }
    }

    return bottlenecks;
  }

  /**
   * Suggest performance optimizations
   */
  private suggestOptimizations(systemMetrics: SystemMetrics[], applicationMetrics: ApplicationMetrics[], tradingMetrics: TradingMetrics[]): string[] {
    const optimizations: string[] = [];

    if (systemMetrics.length > 0) {
      const avgCpuUsage = systemMetrics.reduce((sum, m) => sum + m.cpu.usage, 0) / systemMetrics.length;
      if (avgCpuUsage > 70) {
        optimizations.push('Consider scaling CPU resources or optimizing CPU-intensive operations');
      }

      const avgMemoryUsage = systemMetrics.reduce((sum, m) => sum + m.memory.usage, 0) / systemMetrics.length;
      if (avgMemoryUsage > 80) {
        optimizations.push('Optimize memory usage and consider increasing available memory');
      }
    }

    if (applicationMetrics.length > 0) {
      const avgResponseTime = applicationMetrics.reduce((sum, m) => sum + m.responseTime.average, 0) / applicationMetrics.length;
      if (avgResponseTime > 150) {
        optimizations.push('Optimize application code paths and database queries');
      }
    }

    return optimizations;
  }

  /**
   * Analyze performance trends
   */
  private analyzeTrends(systemMetrics: SystemMetrics[], applicationMetrics: ApplicationMetrics[], tradingMetrics: TradingMetrics[]): string[] {
    const trends: string[] = [];

    if (systemMetrics.length > 10) {
      const recentCpu = systemMetrics.slice(-10).reduce((sum, m) => sum + m.cpu.usage, 0) / 10;
      const earlierCpu = systemMetrics.slice(0, 10).reduce((sum, m) => sum + m.cpu.usage, 0) / 10;
      
      if (recentCpu > earlierCpu + 10) {
        trends.push('CPU usage showing upward trend - monitor for resource constraints');
      } else if (recentCpu < earlierCpu - 10) {
        trends.push('CPU usage improving - optimizations may be effective');
      }
    }

    if (applicationMetrics.length > 10) {
      const recentResponseTime = applicationMetrics.slice(-10).reduce((sum, m) => sum + m.responseTime.average, 0) / 10;
      const earlierResponseTime = applicationMetrics.slice(0, 10).reduce((sum, m) => sum + m.responseTime.average, 0) / 10;
      
      if (recentResponseTime > earlierResponseTime + 50) {
        trends.push('Response times degrading - investigate recent changes');
      }
    }

    return trends;
  }

  /**
   * Get all performance reports
   */
  getAllReports(): PerformanceReport[] {
    return [...this.performanceReports];
  }

  /**
   * Get reports for a specific time range
   */
  getReportsForTimeRange(startTime: Date, endTime: Date): PerformanceReport[] {
    return this.performanceReports.filter(r => {
      const reportTime = new Date(r.startTime);
      return reportTime >= startTime && reportTime <= endTime;
    });
  }

  /**
   * Get latest report
   */
  getLatestReport(): PerformanceReport | null {
    return this.performanceReports.length > 0 ? this.performanceReports[0] : null;
  }

  /**
   * Clear all reports
   */
  clearReports(): void {
    this.performanceReports = [];
  }
}
