import { Injectable, inject } from '@angular/core';
import { Observable, combineLatest, map } from 'rxjs';

import { BacktestRequest, BacktestResult, BacktestProgress } from './backtesting.types';
import { BacktestExecutionService } from './backtest-execution.service';
import { BacktestAnalysisService } from './backtest-analysis.service';
import { BacktestReportingService } from './backtest-reporting.service';

@Injectable({
  providedIn: 'root'
})
export class BacktestOrchestratorService {
  private executionService = inject(BacktestExecutionService);
  private analysisService = inject(BacktestAnalysisService);
  private reportingService = inject(BacktestReportingService);

  constructor() {}

  /**
   * Start a new backtest with comprehensive analysis
   */
  startBacktest(request: BacktestRequest): Observable<BacktestResult> {
    return this.executionService.startBacktest(request);
  }

  /**
   * Cancel a running backtest
   */
  cancelBacktest(backtestId: string): Observable<boolean> {
    return this.executionService.cancelBacktest(backtestId);
  }

  /**
   * Cancel all running backtests
   */
  cancelAllBacktests(): Observable<boolean> {
    return this.executionService.cancelAllBacktests();
  }

  /**
   * Get active backtests
   */
  getActiveBacktests(): Observable<BacktestResult[]> {
    return this.executionService.getActiveBacktests();
  }

  /**
   * Get backtest progress
   */
  getBacktestProgress(): Observable<BacktestProgress[]> {
    return this.executionService.backtestProgress;
  }

  /**
   * Get all backtest results
   */
  getAllBacktestResults(): Observable<BacktestResult[]> {
    return this.reportingService.getAllBacktestResults();
  }

  /**
   * Get backtest result by ID
   */
  getBacktestResult(backtestId: string): Observable<BacktestResult | null> {
    return this.reportingService.getBacktestResult(backtestId);
  }

  /**
   * Remove a backtest result
   */
  removeBacktestResult(backtestId: string): Observable<boolean> {
    return this.reportingService.removeBacktestResult(backtestId);
  }

  /**
   * Clear all backtest results
   */
  clearBacktestResults(): Observable<boolean> {
    return this.reportingService.clearBacktestResults();
  }

  /**
   * Export backtest results to CSV
   */
  exportResults(backtestId: string): Observable<boolean> {
    return this.reportingService.exportResults(backtestId);
  }

  /**
   * Export all backtest results to CSV
   */
  exportAllResults(): Observable<boolean> {
    return this.reportingService.exportAllResults();
  }

  /**
   * Export backtest results to JSON
   */
  exportResultsToJSON(backtestId: string): Observable<boolean> {
    return this.reportingService.exportResultsToJSON(backtestId);
  }

  /**
   * Generate performance report for a specific backtest
   */
  generatePerformanceReport(backtestId: string): Observable<string> {
    return this.reportingService.generatePerformanceReport(backtestId);
  }

  /**
   * Generate summary report for all backtests
   */
  generateSummaryReport(): Observable<string> {
    return this.reportingService.generateSummaryReport();
  }

  /**
   * Get comprehensive backtest statistics
   */
  getBacktestStatistics(): Observable<{
    totalBacktests: number;
    completedBacktests: number;
    activeBacktests: number;
    averageReturn: number;
    averageSharpeRatio: number;
    averageMaxDrawdown: number;
    bestPerformer: BacktestResult | null;
    worstPerformer: BacktestResult | null;
  }> {
    return combineLatest([
      this.getAllBacktestResults(),
      this.getActiveBacktests()
    ]).pipe(
      map(([allResults, activeResults]) => {
        const completedResults = allResults.filter(r => r.status === 'completed');
        const totalBacktests = allResults.length;
        const completedBacktests = completedResults.length;
        const activeBacktests = activeResults.length;

        if (completedResults.length === 0) {
          return {
            totalBacktests,
            completedBacktests,
            activeBacktests,
            averageReturn: 0,
            averageSharpeRatio: 0,
            averageMaxDrawdown: 0,
            bestPerformer: null,
            worstPerformer: null
          };
        }

        const averageReturn = completedResults.reduce((sum, r) => sum + r.totalReturn, 0) / completedResults.length;
        const averageSharpeRatio = completedResults.reduce((sum, r) => sum + r.sharpeRatio, 0) / completedResults.length;
        const averageMaxDrawdown = completedResults.reduce((sum, r) => sum + r.maxDrawdown, 0) / completedResults.length;

        const bestPerformer = completedResults.reduce((best, current) => 
          current.totalReturn > best.totalReturn ? current : best
        );

        const worstPerformer = completedResults.reduce((worst, current) => 
          current.totalReturn < worst.totalReturn ? current : worst
        );

        return {
          totalBacktests,
          completedBacktests,
          activeBacktests,
          averageReturn,
          averageSharpeRatio,
          averageMaxDrawdown,
          bestPerformer,
          worstPerformer
        };
      })
    );
  }

  /**
   * Get backtest results with enhanced analysis
   */
  getBacktestResultsWithAnalysis(): Observable<Array<BacktestResult & {
    riskLevel: 'low' | 'medium' | 'high';
    summary: string;
    recommendations: string[];
  }>> {
    return this.getAllBacktestResults().pipe(
      map(results => results.map(result => {
        const analysis = this.analysisService.generatePerformanceSummary(result);
        return {
          ...result,
          ...analysis
        };
      }))
    );
  }

  /**
   * Get backtest result with enhanced analysis by ID
   */
  getBacktestResultWithAnalysis(backtestId: string): Observable<(BacktestResult & {
    riskLevel: 'low' | 'medium' | 'high';
    summary: string;
    recommendations: string[];
  }) | null> {
    return this.getBacktestResult(backtestId).pipe(
      map(result => {
        if (!result) return null;
        
        const analysis = this.analysisService.generatePerformanceSummary(result);
        return {
          ...result,
          ...analysis
        };
      })
    );
  }

  /**
   * Calculate advanced risk metrics for a backtest
   */
  calculateAdvancedRiskMetrics(backtestId: string): Observable<{
    riskMetrics: any;
    drawdownStats: any;
    consecutiveLosses: number;
    averageTradeDuration: number;
    profitFactorBySymbol: Map<string, number>;
  } | null> {
    return this.getBacktestResult(backtestId).pipe(
      map(result => {
        if (!result) return null;

        const riskMetrics = this.analysisService.calculateRiskMetrics(
          result.equityCurve,
          result.trades,
          result.totalReturn
        );

        const drawdownStats = this.analysisService.calculateDrawdownStats(result.equityCurve);
        const consecutiveLosses = this.analysisService.calculateMaxConsecutiveLosses(result.trades);
        const averageTradeDuration = this.analysisService.calculateAverageTradeDuration(result.trades);
        const profitFactorBySymbol = this.analysisService.calculateProfitFactorBySymbol(result.trades);

        return {
          riskMetrics,
          drawdownStats,
          consecutiveLosses,
          averageTradeDuration,
          profitFactorBySymbol
        };
      })
    );
  }

  /**
   * Get backtest queue status
   */
  getQueueStatus(): Observable<{
    activeCount: number;
    completedCount: number;
    totalCount: number;
    queueHealth: 'healthy' | 'warning' | 'critical';
  }> {
    return combineLatest([
      this.getActiveBacktests(),
      this.getAllBacktestResults()
    ]).pipe(
      map(([active, all]) => {
        const activeCount = active.length;
        const completedCount = all.filter(r => r.status === 'completed').length;
        const totalCount = all.length;

        let queueHealth: 'healthy' | 'warning' | 'critical' = 'healthy';
        
        if (activeCount > 5) {
          queueHealth = 'critical';
        } else if (activeCount > 3) {
          queueHealth = 'warning';
        }

        return {
          activeCount,
          completedCount,
          totalCount,
          queueHealth
        };
      })
    );
  }

  /**
   * Bulk export backtest results
   */
  bulkExportBacktests(backtestIds: string[], format: 'csv' | 'json'): Observable<boolean> {
    if (format === 'csv') {
      // For CSV, we'll export all results and filter client-side
      return this.exportAllResults();
    } else {
      // For JSON, we'll export individual results
      const exportPromises = backtestIds.map(id => 
        this.exportResultsToJSON(id).toPromise()
      );
      
      return new Observable(observer => {
        Promise.all(exportPromises)
          .then(() => observer.next(true))
          .catch(() => observer.next(false))
          .finally(() => observer.complete());
      });
    }
  }

  /**
   * Get backtest performance comparison
   */
  getPerformanceComparison(strategyIds: string[]): Observable<{
    strategyId: string;
    totalReturn: number;
    sharpeRatio: number;
    maxDrawdown: number;
    winRate: number;
    riskLevel: 'low' | 'medium' | 'high';
  }[]> {
    return this.getAllBacktestResults().pipe(
      map(results => {
        const strategyResults = new Map<string, BacktestResult[]>();
        
        // Group results by strategy
        results.forEach(result => {
          if (strategyIds.includes(result.strategyId)) {
            if (!strategyResults.has(result.strategyId)) {
              strategyResults.set(result.strategyId, []);
            }
            strategyResults.get(result.strategyId)!.push(result);
          }
        });

        // Calculate averages for each strategy
        return Array.from(strategyResults.entries()).map(([strategyId, strategyResults]) => {
          const completedResults = strategyResults.filter(r => r.status === 'completed');
          
          if (completedResults.length === 0) {
            return {
              strategyId,
              totalReturn: 0,
              sharpeRatio: 0,
              maxDrawdown: 0,
              winRate: 0,
              riskLevel: 'low' as const
            };
          }

          const avgReturn = completedResults.reduce((sum, r) => sum + r.totalReturn, 0) / completedResults.length;
          const avgSharpe = completedResults.reduce((sum, r) => sum + r.sharpeRatio, 0) / completedResults.length;
          const avgDrawdown = completedResults.reduce((sum, r) => sum + r.maxDrawdown, 0) / completedResults.length;
          const avgWinRate = completedResults.reduce((sum, r) => sum + r.winRate, 0) / completedResults.length;

          // Determine risk level based on averages
          let riskLevel: 'low' | 'medium' | 'high' = 'low';
          if (avgDrawdown > 20 || avgSharpe < 0.5) {
            riskLevel = 'high';
          } else if (avgDrawdown > 15 || avgSharpe < 1.0) {
            riskLevel = 'medium';
          }

          return {
            strategyId,
            totalReturn: avgReturn,
            sharpeRatio: avgSharpe,
            maxDrawdown: avgDrawdown,
            winRate: avgWinRate,
            riskLevel
          };
        });
      })
    );
  }
}
