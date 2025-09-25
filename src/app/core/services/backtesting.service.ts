import { Injectable, inject } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';

import { BacktestRequest, BacktestResult, BacktestProgress } from './backtesting/backtesting.types';
import { BacktestOrchestratorService } from './backtesting/backtest-orchestrator.service';

// Re-export types for backward compatibility
export type { BacktestRequest, BacktestResult, BacktestProgress, Trade, EquityPoint, DrawdownPoint, MonthlyReturn, RiskMetrics } from './backtesting/backtesting.types';

@Injectable({
  providedIn: 'root'
})
export class BacktestingService {
  private orchestratorService = inject(BacktestOrchestratorService);
  
  // Backward compatibility properties
  private backtestResults$ = new BehaviorSubject<BacktestResult[]>([]);
  readonly backtestResults = this.backtestResults$.asObservable();

  constructor() {}

  /**
   * Start a new backtest
   */
  startBacktest(request: BacktestRequest): Observable<BacktestResult> {
    return this.orchestratorService.startBacktest(request);
  }

  /**
   * Cancel a running backtest
   */
  cancelBacktest(backtestId: string): Observable<boolean> {
    return this.orchestratorService.cancelBacktest(backtestId);
  }

  /**
   * Cancel all running backtests
   */
  cancelAllBacktests(): Observable<boolean> {
    return this.orchestratorService.cancelAllBacktests();
  }

  /**
   * Get active backtests
   */
  getActiveBacktests(): Observable<BacktestResult[]> {
    return this.orchestratorService.getActiveBacktests();
  }

  /**
   * Get backtest progress
   */
  get backtestProgress(): Observable<BacktestProgress[]> {
    return this.orchestratorService.getBacktestProgress();
  }

  /**
   * Get all backtest results
   */
  getAllBacktestResults(): Observable<BacktestResult[]> {
    return this.orchestratorService.getAllBacktestResults();
  }

  /**
   * Get backtest result by ID
   */
  getBacktestResult(backtestId: string): Observable<BacktestResult | null> {
    return this.orchestratorService.getBacktestResult(backtestId);
  }

  /**
   * Clear backtest results
   */
  clearBacktestResults(): Observable<boolean> {
    return this.orchestratorService.clearBacktestResults();
  }

  /**
   * Export backtest results to CSV
   */
  exportResults(backtestId: string): Observable<boolean> {
    return this.orchestratorService.exportResults(backtestId);
  }

  /**
   * Export all backtest results to CSV
   */
  exportAllResults(): Observable<boolean> {
    return this.orchestratorService.exportAllResults();
  }

  /**
   * Generate unique backtest ID
   */
  generateBacktestId(): string {
    return `backtest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Additional methods from the orchestrator service for enhanced functionality
  /**
   * Get comprehensive backtest statistics
   */
  getBacktestStatistics() {
    return this.orchestratorService.getBacktestStatistics();
  }

  /**
   * Get backtest results with enhanced analysis
   */
  getBacktestResultsWithAnalysis() {
    return this.orchestratorService.getBacktestResultsWithAnalysis();
  }

  /**
   * Get backtest result with enhanced analysis by ID
   */
  getBacktestResultWithAnalysis(backtestId: string) {
    return this.orchestratorService.getBacktestResultWithAnalysis(backtestId);
  }

  /**
   * Calculate advanced risk metrics for a backtest
   */
  calculateAdvancedRiskMetrics(backtestId: string) {
    return this.orchestratorService.calculateAdvancedRiskMetrics(backtestId);
  }

  /**
   * Get backtest queue status
   */
  getQueueStatus() {
    return this.orchestratorService.getQueueStatus();
  }

  /**
   * Get backtest performance comparison
   */
  getPerformanceComparison(strategyIds: string[]) {
    return this.orchestratorService.getPerformanceComparison(strategyIds);
  }

  /**
   * Remove from queue (backward compatibility)
   */
  removeFromQueue(backtestId: string): Observable<boolean> {
    // This method was removed in the refactoring, but we'll provide a stub for backward compatibility
    console.warn('removeFromQueue is deprecated. Use cancelBacktest instead.');
    return this.cancelBacktest(backtestId);
  }

  /**
   * Load backtest results from storage (backward compatibility)
   */
  loadBacktestResults(): void {
    // This method is now handled internally by the orchestrator service
    console.warn('loadBacktestResults is deprecated. Results are loaded automatically.');
  }

  /**
   * Save backtest results to storage (backward compatibility)
   */
  private saveBacktestResults(): void {
    // This method is now handled internally by the orchestrator service
    console.warn('saveBacktestResults is deprecated. Results are saved automatically.');
  }
}
