import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { BehaviorSubject, Observable, of } from 'rxjs';

import { AppState } from '../../../store/app.state';
import * as UiActions from '../../../store/actions/ui.actions';
import { BacktestResult } from './backtesting.types';

@Injectable({
  providedIn: 'root'
})
export class BacktestReportingService {
  private store = inject(Store<AppState>);
  
  // Backtest results storage
  private backtestResults$ = new BehaviorSubject<BacktestResult[]>([]);

  // Public observables
  readonly backtestResults = this.backtestResults$.asObservable();

  constructor() {
    this.loadBacktestResults();
  }

  /**
   * Add a new backtest result
   */
  addBacktestResult(result: BacktestResult): void {
    const currentResults = this.backtestResults$.value;
    this.backtestResults$.next([result, ...currentResults]);
    this.saveBacktestResults();
  }

  /**
   * Get backtest result by ID
   */
  getBacktestResult(backtestId: string): Observable<BacktestResult | null> {
    const result = this.backtestResults$.value.find(r => r.id === backtestId);
    return of(result || null);
  }

  /**
   * Get all backtest results
   */
  getAllBacktestResults(): Observable<BacktestResult[]> {
    return this.backtestResults$.asObservable();
  }

  /**
   * Clear backtest results
   */
  clearBacktestResults(): Observable<boolean> {
    this.backtestResults$.next([]);
    this.saveBacktestResults();
    return of(true);
  }

  /**
   * Remove a specific backtest result
   */
  removeBacktestResult(backtestId: string): Observable<boolean> {
    const currentResults = this.backtestResults$.value;
    const filteredResults = currentResults.filter(r => r.id !== backtestId);
    
    if (filteredResults.length < currentResults.length) {
      this.backtestResults$.next(filteredResults);
      this.saveBacktestResults();
      return of(true);
    }
    
    return of(false);
  }

  /**
   * Export backtest results to CSV
   */
  exportResults(backtestId: string): Observable<boolean> {
    const backtest = this.backtestResults$.value.find(r => r.id === backtestId);
    if (!backtest) {
      return of(false);
    }
    
    try {
      // Create CSV content
      const csvContent = this.createBacktestCSV(backtest);
      
      // Create and download file
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `backtest_${backtestId}_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      window.URL.revokeObjectURL(url);
      
      // Show notification
      this.store.dispatch(UiActions.showNotification({
        notification: {
          type: 'success',
          title: 'Export Successful',
          message: `Backtest results exported to CSV`,
          autoClose: true,
          duration: 3000
        }
      }));
      
      return of(true);
    } catch (error) {
      console.error('Error exporting backtest results:', error);
      return of(false);
    }
  }

  /**
   * Export all backtest results to CSV
   */
  exportAllResults(): Observable<boolean> {
    const results = this.backtestResults$.value;
    if (results.length === 0) {
      return of(false);
    }
    
    try {
      // Create CSV content for all results
      const csvContent = this.createAllBacktestsCSV(results);
      
      // Create and download file
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `all_backtests_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      window.URL.revokeObjectURL(url);
      
      // Show notification
      this.store.dispatch(UiActions.showNotification({
        notification: {
          type: 'success',
          title: 'Export Successful',
          message: `All backtest results exported to CSV`,
          autoClose: true,
          duration: 3000
        }
      }));
      
      return of(true);
    } catch (error) {
      console.error('Error exporting all backtest results:', error);
      return of(false);
    }
  }

  /**
   * Export backtest results to JSON
   */
  exportResultsToJSON(backtestId: string): Observable<boolean> {
    const backtest = this.backtestResults$.value.find(r => r.id === backtestId);
    if (!backtest) {
      return of(false);
    }
    
    try {
      const jsonContent = JSON.stringify(backtest, null, 2);
      const blob = new Blob([jsonContent], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `backtest_${backtestId}_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      window.URL.revokeObjectURL(url);
      
      this.store.dispatch(UiActions.showNotification({
        notification: {
          type: 'success',
          title: 'Export Successful',
          message: `Backtest results exported to JSON`,
          autoClose: true,
          duration: 3000
        }
      }));
      
      return of(true);
    } catch (error) {
      console.error('Error exporting backtest results to JSON:', error);
      return of(false);
    }
  }

  /**
   * Generate performance report
   */
  generatePerformanceReport(backtestId: string): Observable<string> {
    const backtest = this.backtestResults$.value.find(r => r.id === backtestId);
    if (!backtest) {
      return of('Backtest not found');
    }
    
    const report = this.createPerformanceReport(backtest);
    return of(report);
  }

  /**
   * Generate summary report for all backtests
   */
  generateSummaryReport(): Observable<string> {
    const results = this.backtestResults$.value;
    if (results.length === 0) {
      return of('No backtest results available');
    }
    
    const report = this.createSummaryReport(results);
    return of(report);
  }

  /**
   * Load backtest results from storage
   */
  private loadBacktestResults(): void {
    try {
      const stored = localStorage.getItem('backtest_results');
      if (stored) {
        const results = JSON.parse(stored);
        this.backtestResults$.next(results);
      }
    } catch (error) {
      console.error('Error loading backtest results:', error);
    }
  }

  /**
   * Save backtest results to storage
   */
  private saveBacktestResults(): void {
    try {
      const results = this.backtestResults$.value;
      localStorage.setItem('backtest_results', JSON.stringify(results));
    } catch (error) {
      console.error('Error saving backtest results:', error);
    }
  }

  /**
   * Create CSV content for a single backtest
   */
  private createBacktestCSV(backtest: BacktestResult): string {
    const headers = [
      'ID', 'Strategy ID', 'Status', 'Start Date', 'End Date',
      'Initial Capital', 'Final Capital', 'Total Return', 'Annualized Return',
      'Sharpe Ratio', 'Max Drawdown', 'Win Rate', 'Total Trades',
      'Profitable Trades', 'Average Win', 'Average Loss', 'Profit Factor',
      'Calmar Ratio', 'Sortino Ratio', 'Beta', 'Alpha', 'Volatility',
      'Execution Time', 'Completed At'
    ];
    
    const values = [
      backtest.id, backtest.strategyId, backtest.status, backtest.startDate, backtest.endDate,
      backtest.initialCapital, backtest.finalCapital, backtest.totalReturn, backtest.annualizedReturn,
      backtest.sharpeRatio, backtest.maxDrawdown, backtest.winRate, backtest.totalTrades,
      backtest.profitableTrades, backtest.averageWin, backtest.averageLoss, backtest.profitFactor,
      backtest.calmarRatio, backtest.sortinoRatio, backtest.beta, backtest.alpha, backtest.volatility,
      backtest.executionTime, backtest.completedAt
    ];
    
    return [headers.join(','), values.join(',')].join('\n');
  }

  /**
   * Create CSV content for all backtests
   */
  private createAllBacktestsCSV(results: BacktestResult[]): string {
    if (results.length === 0) return '';
    
    const headers = [
      'ID', 'Strategy ID', 'Status', 'Start Date', 'End Date',
      'Initial Capital', 'Final Capital', 'Total Return', 'Annualized Return',
      'Sharpe Ratio', 'Max Drawdown', 'Win Rate', 'Total Trades',
      'Profitable Trades', 'Average Win', 'Average Loss', 'Profit Factor',
      'Calmar Ratio', 'Sortino Ratio', 'Beta', 'Alpha', 'Volatility',
      'Execution Time', 'Completed At'
    ];
    
    const csvRows = [headers.join(',')];
    
    for (const result of results) {
      const values = [
        result.id, result.strategyId, result.status, result.startDate, result.endDate,
        result.initialCapital, result.finalCapital, result.totalReturn, result.annualizedReturn,
        result.sharpeRatio, result.maxDrawdown, result.winRate, result.totalTrades,
        result.profitableTrades, result.averageWin, result.averageLoss, result.profitFactor,
        result.calmarRatio, result.sortinoRatio, result.beta, result.alpha, result.volatility,
        result.executionTime, result.completedAt
      ];
      csvRows.push(values.join(','));
    }
    
    return csvRows.join('\n');
  }

  /**
   * Create performance report
   */
  private createPerformanceReport(backtest: BacktestResult): string {
    return `
BACKTEST PERFORMANCE REPORT
===========================

Strategy ID: ${backtest.strategyId}
Backtest ID: ${backtest.id}
Status: ${backtest.status}
Period: ${backtest.startDate} to ${backtest.endDate}

PERFORMANCE METRICS
-------------------
Initial Capital: $${backtest.initialCapital.toLocaleString()}
Final Capital: $${backtest.finalCapital.toLocaleString()}
Total Return: ${backtest.totalReturn.toFixed(2)}%
Annualized Return: ${backtest.annualizedReturn.toFixed(2)}%

RISK METRICS
------------
Sharpe Ratio: ${backtest.sharpeRatio.toFixed(2)}
Max Drawdown: ${backtest.maxDrawdown.toFixed(2)}%
Volatility: ${backtest.volatility.toFixed(2)}%
Beta: ${backtest.beta.toFixed(2)}
Alpha: ${backtest.alpha.toFixed(2)}%

TRADING METRICS
---------------
Total Trades: ${backtest.totalTrades}
Profitable Trades: ${backtest.profitableTrades}
Win Rate: ${backtest.winRate.toFixed(1)}%
Average Win: $${backtest.averageWin.toLocaleString()}
Average Loss: $${backtest.averageLoss.toLocaleString()}
Profit Factor: ${backtest.profitFactor.toFixed(2)}

ADDITIONAL METRICS
------------------
Calmar Ratio: ${backtest.calmarRatio.toFixed(2)}
Sortino Ratio: ${backtest.sortinoRatio.toFixed(2)}
Execution Time: ${backtest.executionTime}ms
Completed At: ${backtest.completedAt}
    `.trim();
  }

  /**
   * Create summary report
   */
  private createSummaryReport(results: BacktestResult[]): string {
    const completedResults = results.filter(r => r.status === 'completed');
    const totalResults = completedResults.length;
    
    if (totalResults === 0) {
      return 'No completed backtests available for summary';
    }
    
    const avgReturn = completedResults.reduce((sum, r) => sum + r.totalReturn, 0) / totalResults;
    const avgSharpe = completedResults.reduce((sum, r) => sum + r.sharpeRatio, 0) / totalResults;
    const avgDrawdown = completedResults.reduce((sum, r) => sum + r.maxDrawdown, 0) / totalResults;
    const avgWinRate = completedResults.reduce((sum, r) => sum + r.winRate, 0) / totalResults;
    
    const bestResult = completedResults.reduce((best, current) => 
      current.totalReturn > best.totalReturn ? current : best
    );
    
    const worstResult = completedResults.reduce((worst, current) => 
      current.totalReturn < worst.totalReturn ? current : worst
    );
    
    return `
BACKTEST SUMMARY REPORT
=======================

Total Backtests: ${totalResults}
Completed Backtests: ${completedResults.length}
Failed/Cancelled: ${results.length - completedResults.length}

AVERAGE PERFORMANCE
-------------------
Average Return: ${avgReturn.toFixed(2)}%
Average Sharpe Ratio: ${avgSharpe.toFixed(2)}
Average Max Drawdown: ${avgDrawdown.toFixed(2)}%
Average Win Rate: ${avgWinRate.toFixed(1)}%

BEST PERFORMANCE
----------------
Strategy: ${bestResult.strategyId}
Return: ${bestResult.totalReturn.toFixed(2)}%
Sharpe Ratio: ${bestResult.sharpeRatio.toFixed(2)}
Max Drawdown: ${bestResult.maxDrawdown.toFixed(2)}%

WORST PERFORMANCE
-----------------
Strategy: ${worstResult.strategyId}
Return: ${worstResult.totalReturn.toFixed(2)}%
Sharpe Ratio: ${worstResult.sharpeRatio.toFixed(2)}
Max Drawdown: ${worstResult.maxDrawdown.toFixed(2)}%

PERFORMANCE DISTRIBUTION
------------------------
Profitable Strategies: ${completedResults.filter(r => r.totalReturn > 0).length}
Losing Strategies: ${completedResults.filter(r => r.totalReturn < 0).length}
Break-even Strategies: ${completedResults.filter(r => r.totalReturn === 0).length}

High Sharpe (>1.0): ${completedResults.filter(r => r.sharpeRatio > 1.0).length}
Low Sharpe (<0.5): ${completedResults.filter(r => r.sharpeRatio < 0.5).length}
    `.trim();
  }
}
