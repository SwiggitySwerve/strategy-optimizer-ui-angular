import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { TradingMetrics } from './performance-monitor.types';

@Injectable({ providedIn: 'root' })
export class TradingPerformanceService {
  private tradingMetrics$ = new BehaviorSubject<TradingMetrics | null>(null);
  private performanceHistory: TradingMetrics[] = [];

  readonly tradingMetrics = this.tradingMetrics$.asObservable();

  /**
   * Update trading metrics
   */
  updateTradingMetrics(): void {
    // Simulate trading metrics
    const metrics: TradingMetrics = {
      orders: {
        total: 1000 + Math.floor(Math.random() * 500),
        pending: Math.floor(Math.random() * 50),
        filled: 800 + Math.floor(Math.random() * 200),
        cancelled: Math.floor(Math.random() * 100),
        rejected: Math.floor(Math.random() * 20),
        rate: 10 + Math.random() * 20 // orders per second
      },
      executions: {
        total: 800 + Math.floor(Math.random() * 200),
        volume: 1000000 + Math.random() * 500000,
        value: 50000000 + Math.random() * 25000000,
        averageSize: 1000 + Math.random() * 500,
        latency: 5 + Math.random() * 15 // milliseconds
      },
      strategies: {
        active: 5 + Math.floor(Math.random() * 5),
        paused: Math.floor(Math.random() * 3),
        stopped: Math.floor(Math.random() * 2),
        performance: {
          totalReturn: (Math.random() - 0.5) * 20, // -10% to +10%
          sharpeRatio: 0.5 + Math.random() * 1.5,
          maxDrawdown: Math.random() * 15,
          winRate: 40 + Math.random() * 30
        }
      },
      strategyExecution: {
        activeStrategies: 5 + Math.floor(Math.random() * 10),
        signalsGenerated: 1000 + Math.floor(Math.random() * 2000),
        averageExecutionLatency: 50 + Math.random() * 100, // milliseconds
        failedExecutions: Math.floor(Math.random() * 50)
      },
      risk: {
        var95: 50000 + Math.random() * 100000,
        currentExposure: 2000000 + Math.random() * 1000000,
        marginUtilization: 30 + Math.random() * 40,
        concentration: 20 + Math.random() * 30
      },
      timestamp: new Date().toISOString()
    };

    this.tradingMetrics$.next(metrics);
    this.performanceHistory.push(metrics);

    if (this.performanceHistory.length > 1000) {
      this.performanceHistory.shift();
    }
  }

  /**
   * Get current trading metrics
   */
  getCurrentMetrics(): TradingMetrics | null {
    return this.tradingMetrics$.value;
  }

  /**
   * Get trading metrics history
   */
  getMetricsHistory(): TradingMetrics[] {
    return [...this.performanceHistory];
  }

  /**
   * Get metrics for a specific time range
   */
  getMetricsForTimeRange(startTime: Date, endTime: Date): TradingMetrics[] {
    return this.performanceHistory.filter(m => {
      const timestamp = new Date(m.timestamp);
      return timestamp >= startTime && timestamp <= endTime;
    });
  }

  /**
   * Calculate average execution latency
   */
  getAverageExecutionLatency(): number {
    if (this.performanceHistory.length === 0) return 0;
    return this.performanceHistory.reduce((sum, m) => sum + m.executions.latency, 0) / this.performanceHistory.length;
  }

  /**
   * Calculate average order fill rate
   */
  getAverageOrderFillRate(): number {
    if (this.performanceHistory.length === 0) return 0;
    return this.performanceHistory.reduce((sum, m) => {
      const fillRate = m.orders.total > 0 ? (m.orders.filled / m.orders.total) * 100 : 0;
      return sum + fillRate;
    }, 0) / this.performanceHistory.length;
  }

  /**
   * Calculate average strategy performance
   */
  getAverageStrategyPerformance(): { totalReturn: number; sharpeRatio: number; maxDrawdown: number; winRate: number } {
    if (this.performanceHistory.length === 0) {
      return { totalReturn: 0, sharpeRatio: 0, maxDrawdown: 0, winRate: 0 };
    }

    const totalReturn = this.performanceHistory.reduce((sum, m) => sum + m.strategies.performance.totalReturn, 0) / this.performanceHistory.length;
    const sharpeRatio = this.performanceHistory.reduce((sum, m) => sum + m.strategies.performance.sharpeRatio, 0) / this.performanceHistory.length;
    const maxDrawdown = this.performanceHistory.reduce((sum, m) => sum + m.strategies.performance.maxDrawdown, 0) / this.performanceHistory.length;
    const winRate = this.performanceHistory.reduce((sum, m) => sum + m.strategies.performance.winRate, 0) / this.performanceHistory.length;

    return { totalReturn, sharpeRatio, maxDrawdown, winRate };
  }

  /**
   * Get trading health status
   */
  getTradingHealth(): 'excellent' | 'good' | 'fair' | 'poor' | 'critical' {
    const avgLatency = this.getAverageExecutionLatency();
    const avgFillRate = this.getAverageOrderFillRate();
    const avgPerformance = this.getAverageStrategyPerformance();

    let score = 100;

    if (avgLatency > 100) score -= 25;
    else if (avgLatency > 50) score -= 15;
    else if (avgLatency > 20) score -= 5;

    if (avgFillRate < 80) score -= 20;
    else if (avgFillRate < 90) score -= 10;
    else if (avgFillRate < 95) score -= 5;

    if (avgPerformance.maxDrawdown > 20) score -= 20;
    else if (avgPerformance.maxDrawdown > 15) score -= 10;
    else if (avgPerformance.maxDrawdown > 10) score -= 5;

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
