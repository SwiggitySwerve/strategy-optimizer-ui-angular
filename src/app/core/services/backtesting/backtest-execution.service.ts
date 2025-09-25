import { Injectable, inject, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import { BehaviorSubject, Observable, Subject, of } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { AppState } from '../../../store/app.state';
import * as UiActions from '../../../store/actions/ui.actions';
import * as ResultsActions from '../../../store/actions/results.actions';
import * as StrategiesActions from '../../../store/actions/strategies.actions';

import { BacktestRequest, BacktestResult, BacktestProgress } from './backtesting.types';
import { OptimizationResult } from '../../../store/app.state';

@Injectable({
  providedIn: 'root'
})
export class BacktestExecutionService implements OnDestroy {
  private store = inject(Store<AppState>);
  private destroy$ = new Subject<void>();

  // Active backtests tracking
  private activeBacktests = new Map<string, BacktestResult>();
  private backtestProgress$ = new BehaviorSubject<BacktestProgress[]>([]);

  // Public observables
  readonly backtestProgress = this.backtestProgress$.asObservable();

  constructor() {}

  /**
   * Start a new backtest
   */
  startBacktest(request: BacktestRequest): Observable<BacktestResult> {
    const backtestId = this.generateBacktestId();
    
    // Create initial backtest result
    const backtestResult: BacktestResult = {
      id: backtestId,
      strategyId: request.strategyId,
      status: 'running',
      progress: 0,
      startDate: request.startDate,
      endDate: request.endDate,
      initialCapital: request.initialCapital,
      finalCapital: request.initialCapital,
      totalReturn: 0,
      annualizedReturn: 0,
      sharpeRatio: 0,
      maxDrawdown: 0,
      winRate: 0,
      totalTrades: 0,
      profitableTrades: 0,
      averageWin: 0,
      averageLoss: 0,
      profitFactor: 0,
      calmarRatio: 0,
      sortinoRatio: 0,
      beta: 0,
      alpha: 0,
      volatility: 0,
      trades: [],
      equityCurve: [],
      drawdownCurve: [],
      monthlyReturns: [],
      riskMetrics: {} as any,
      executionTime: 0,
      completedAt: new Date().toISOString()
    };

    // Add to active backtests
    this.activeBacktests.set(backtestId, backtestResult);

    // Show notification
    this.store.dispatch(UiActions.showNotification({
      notification: {
        type: 'info',
        title: 'Backtest Started',
        message: `Backtesting strategy ${request.strategyId}`,
        autoClose: true,
        duration: 3000
      }
    }));

    // Start the backtest process
    this.executeBacktest(backtestId, request);

    return of(backtestResult);
  }

  /**
   * Execute the backtest
   */
  private executeBacktest(backtestId: string, request: BacktestRequest): void {
    const startTime = Date.now();

    // Simulate backtest execution with progress updates
    const totalSteps = 100;
    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep++;
      const progress = Math.min((currentStep / totalSteps) * 100, 100);

      this.updateBacktestProgress(backtestId, progress);

      if (progress >= 100) {
        clearInterval(interval);
        this.completeBacktest(backtestId, startTime);
      }
    }, 100); // Update every 100ms for smooth progress
  }

  /**
   * Complete the backtest
   */
  private completeBacktest(backtestId: string, startTime: number): void {
    const backtest = this.activeBacktests.get(backtestId);
    if (!backtest) return;

    // Calculate final results
    const executionTime = Date.now() - startTime;
    const finalResult = this.calculateBacktestResults(backtest, executionTime);

    // Update status
    finalResult.status = 'completed';
    finalResult.completedAt = new Date().toISOString();

    // Remove from active backtests
    this.activeBacktests.delete(backtestId);

    // Convert BacktestResult to OptimizationResult format
    const optimizationResult = this.convertToOptimizationResult(finalResult);

    // Dispatch actions
    this.store.dispatch(ResultsActions.addBacktestResult({ result: optimizationResult }));
    this.store.dispatch(StrategiesActions.updateStrategyPerformance({ 
      strategyId: finalResult.strategyId, 
      performance: this.extractPerformanceMetrics(finalResult) 
    }));

    // Show completion notification
    this.store.dispatch(UiActions.showNotification({
      notification: {
        type: 'success',
        title: 'Backtest Completed',
        message: `Strategy ${finalResult.strategyId} completed with ${finalResult.totalReturn.toFixed(2)}% return`,
        autoClose: true,
        duration: 5000
      }
    }));
  }

  /**
   * Calculate comprehensive backtest results
   */
  private calculateBacktestResults(backtest: BacktestResult, executionTime: number): BacktestResult {
    // Simulate realistic trading results
    const totalReturn = (Math.random() - 0.5) * 100; // -50% to +50%
    const finalCapital = backtest.initialCapital * (1 + totalReturn / 100);
    
    // Generate sample trades
    const trades = this.generateSampleTrades(backtest.initialCapital, totalReturn);
    
    // Calculate metrics
    const metrics = this.calculatePerformanceMetrics(trades, backtest.initialCapital, totalReturn);
    
    // Generate equity curve
    const equityCurve = this.generateEquityCurve(backtest.initialCapital, trades, backtest.startDate, backtest.endDate);
    
    // Calculate drawdown
    const drawdownCurve = this.calculateDrawdownCurve(equityCurve);
    
    // Calculate monthly returns
    const monthlyReturns = this.calculateMonthlyReturns(equityCurve);

    return {
      ...backtest,
      finalCapital,
      totalReturn,
      ...metrics,
      trades,
      equityCurve,
      drawdownCurve,
      monthlyReturns,
      executionTime
    };
  }

  /**
   * Generate sample trades for demonstration
   */
  private generateSampleTrades(initialCapital: number, totalReturn: number): any[] {
    const trades: any[] = [];
    const numTrades = Math.floor(Math.random() * 50) + 10; // 10-60 trades
    
    const currentCapital = initialCapital;
    let cumulativePnl = 0;

    for (let i = 0; i < numTrades; i++) {
      const tradePnl = (Math.random() - 0.5) * (initialCapital * 0.02); // ±1% of capital per trade
      const side = tradePnl > 0 ? 'buy' : 'sell';
      const quantity = Math.floor(Math.random() * 100) + 1;
      const price = 100 + (Math.random() - 0.5) * 20; // $90-$110
      const commission = price * quantity * 0.001; // 0.1% commission
      const slippage = price * quantity * 0.0005; // 0.05% slippage
      
      cumulativePnl += tradePnl;

      trades.push({
        id: `trade_${i}`,
        symbol: ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'AMZN'][Math.floor(Math.random() * 5)],
        side,
        quantity,
        price,
        timestamp: new Date(Date.now() - (numTrades - i) * 86400000).toISOString(), // Spread over days
        commission,
        slippage,
        pnl: tradePnl,
        cumulativePnl
      });
    }

    return trades;
  }

  /**
   * Calculate performance metrics
   */
  private calculatePerformanceMetrics(trades: any[], initialCapital: number, totalReturn: number): Partial<BacktestResult> {
    const profitableTrades = trades.filter(t => t.pnl > 0);
    const losingTrades = trades.filter(t => t.pnl < 0);
    
    const totalTrades = trades.length;
    const winRate = totalTrades > 0 ? (profitableTrades.length / totalTrades) * 100 : 0;
    
    const averageWin = profitableTrades.length > 0 
      ? profitableTrades.reduce((sum, t) => sum + t.pnl, 0) / profitableTrades.length 
      : 0;
    
    const averageLoss = losingTrades.length > 0 
      ? losingTrades.reduce((sum, t) => sum + t.pnl, 0) / losingTrades.length 
      : 0;
    
    const profitFactor = Math.abs(averageLoss) > 0 ? averageWin / Math.abs(averageLoss) : 0;
    
    // Calculate annualized return (assuming 1 year period)
    const annualizedReturn = totalReturn;
    
    // Calculate Sharpe ratio (simplified)
    const returns = trades.map(t => t.pnl / initialCapital);
    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length;
    const volatility = Math.sqrt(variance);
    const sharpeRatio = volatility > 0 ? avgReturn / volatility : 0;
    
    // Calculate max drawdown (simplified)
    const maxDrawdown = Math.abs(Math.min(...trades.map(t => t.cumulativePnl))) / initialCapital * 100;
    
    // Calculate Calmar ratio
    const calmarRatio = maxDrawdown > 0 ? annualizedReturn / maxDrawdown : 0;

    return {
      totalTrades,
      profitableTrades: profitableTrades.length,
      winRate,
      averageWin,
      averageLoss,
      profitFactor,
      annualizedReturn,
      sharpeRatio,
      maxDrawdown,
      calmarRatio,
      volatility: volatility * 100
    };
  }

  /**
   * Generate equity curve
   */
  private generateEquityCurve(initialCapital: number, trades: any[], startDate: string, endDate: string): any[] {
    const equityCurve: any[] = [];
    let currentEquity = initialCapital;
    let peakEquity = initialCapital;
    
    // Add initial point
    equityCurve.push({
      timestamp: startDate,
      equity: initialCapital,
      drawdown: 0,
      return: 0
    });

    // Add points for each trade
    trades.forEach((trade) => {
      currentEquity += trade.pnl;
      peakEquity = Math.max(peakEquity, currentEquity);
      const drawdown = ((peakEquity - currentEquity) / peakEquity) * 100;
      const returnPercent = ((currentEquity - initialCapital) / initialCapital) * 100;

      equityCurve.push({
        timestamp: trade.timestamp,
        equity: currentEquity,
        drawdown,
        return: returnPercent
      });
    });

    // Add final point
    equityCurve.push({
      timestamp: endDate,
      equity: currentEquity,
      drawdown: ((peakEquity - currentEquity) / peakEquity) * 100,
      return: ((currentEquity - initialCapital) / initialCapital) * 100
    });

    return equityCurve;
  }

  /**
   * Calculate drawdown curve
   */
  private calculateDrawdownCurve(equityCurve: any[]): any[] {
    return equityCurve.map(point => ({
      timestamp: point.timestamp,
      drawdown: point.drawdown,
      peak: point.equity + (point.equity * point.drawdown / 100),
      valley: point.equity
    }));
  }

  /**
   * Calculate monthly returns
   */
  private calculateMonthlyReturns(equityCurve: any[]): any[] {
    const monthlyReturns: any[] = [];
    let cumulativeReturn = 0;

    // Group by month and calculate returns
    const monthlyData = new Map<string, { start: number; end: number }>();
    
    equityCurve.forEach(point => {
      const month = point.timestamp.substring(0, 7); // YYYY-MM
      
      if (!monthlyData.has(month)) {
        monthlyData.set(month, { start: point.equity, end: point.equity });
      } else {
        monthlyData.get(month)!.end = point.equity;
      }
    });

    monthlyData.forEach((data, month) => {
      const monthlyReturn = ((data.end - data.start) / data.start) * 100;
      cumulativeReturn += monthlyReturn;
      
      monthlyReturns.push({
        month,
        return: monthlyReturn,
        cumulativeReturn
      });
    });

    return monthlyReturns;
  }

  /**
   * Update backtest progress
   */
  private updateBacktestProgress(backtestId: string, progress: number): void {
    const currentProgress = this.backtestProgress$.value;
    const existingIndex = currentProgress.findIndex(p => p.id === backtestId);
    
    const progressUpdate: BacktestProgress = {
      id: backtestId,
      progress,
      currentDate: new Date().toISOString(),
      processedBars: Math.floor(progress),
      totalBars: 100,
      currentEquity: 100000, // Mock data
      currentDrawdown: 0,
      tradesExecuted: Math.floor(progress / 10),
      estimatedTimeRemaining: progress < 100 ? `${Math.ceil((100 - progress) / 10)}s` : '0s'
    };

    if (existingIndex >= 0) {
      currentProgress[existingIndex] = progressUpdate;
    } else {
      currentProgress.push(progressUpdate);
    }

    this.backtestProgress$.next([...currentProgress]);
  }

  /**
   * Cancel a running backtest
   */
  cancelBacktest(backtestId: string): Observable<boolean> {
    const backtest = this.activeBacktests.get(backtestId);
    if (!backtest) {
      return of(false);
    }

    backtest.status = 'cancelled';
    this.activeBacktests.delete(backtestId);

    // Remove from progress
    const currentProgress = this.backtestProgress$.value.filter(p => p.id !== backtestId);
    this.backtestProgress$.next(currentProgress);

    // Show notification
    this.store.dispatch(UiActions.showNotification({
      notification: {
        type: 'warning',
        title: 'Backtest Cancelled',
        message: `Backtest ${backtestId} has been cancelled`,
        autoClose: true,
        duration: 3000
      }
    }));

    return of(true);
  }

  /**
   * Cancel all running backtests
   */
  cancelAllBacktests(): Observable<boolean> {
    const cancelledCount = this.activeBacktests.size;
    
    if (cancelledCount === 0) {
      return of(false);
    }
    
    // Cancel all active backtests
    for (const [backtestId, backtest] of this.activeBacktests.entries()) {
      backtest.status = 'cancelled';
      backtest.completedAt = new Date().toISOString();
      
      // Update progress - set to 100% for cancelled backtests
      this.updateBacktestProgress(backtestId, 100);
    }
    
    // Clear active backtests
    this.activeBacktests.clear();
    
    // Show notification
    this.store.dispatch(UiActions.showNotification({
      notification: {
        type: 'info',
        title: 'All Backtests Cancelled',
        message: `${cancelledCount} backtest(s) have been cancelled`,
        autoClose: true,
        duration: 3000
      }
    }));
    
    return of(true);
  }

  /**
   * Get active backtests
   */
  getActiveBacktests(): Observable<BacktestResult[]> {
    return of(Array.from(this.activeBacktests.values()));
  }

  /**
   * Extract performance metrics for strategy update
   */
  private extractPerformanceMetrics(result: BacktestResult): any {
    return {
      totalReturn: result.totalReturn,
      sharpeRatio: result.sharpeRatio,
      maxDrawdown: result.maxDrawdown,
      winRate: result.winRate,
      totalTrades: result.totalTrades,
      lastUpdated: result.completedAt
    };
  }

  /**
   * Convert BacktestResult to OptimizationResult format
   */
  private convertToOptimizationResult(backtestResult: BacktestResult): OptimizationResult {
    return {
      id: backtestResult.id,
      campaign_id: '',
      strategy_id: backtestResult.strategyId,
      parameters: {
        startDate: backtestResult.startDate,
        endDate: backtestResult.endDate,
        initialCapital: backtestResult.initialCapital
      },
      performance_metrics: {
        total_return: backtestResult.totalReturn,
        sharpe_ratio: backtestResult.sharpeRatio,
        max_drawdown: backtestResult.maxDrawdown,
        win_rate: backtestResult.winRate,
        total_trades: backtestResult.totalTrades,
        profit_factor: backtestResult.profitFactor
      },
      timestamp: new Date().toISOString(),
      status: 'success' as const
    };
  }

  /**
   * Generate unique backtest ID
   */
  generateBacktestId(): string {
    return `backtest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Cleanup on service destruction
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
