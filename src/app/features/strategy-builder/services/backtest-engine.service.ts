import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { ApiService } from '../../../core/services/api.service';
import { FlowNode, FlowConnection } from '../components/flow-canvas/canvas/flow-types';
import { BacktestConfig, BacktestResult, MarketDataPoint } from './workflow-execution.types';

@Injectable({
  providedIn: 'root'
})
export class BacktestEngineService {
  private apiService = inject(ApiService);

  /**
   * Run backtest via API
   */
  runBacktestViaAPI(
    strategyId: string,
    backtestConfig: BacktestConfig
  ): Observable<BacktestResult> {
    const backtestData = {
      strategyId,
      startDate: backtestConfig.startDate.toISOString(),
      endDate: backtestConfig.endDate.toISOString(),
      initialCapital: backtestConfig.initialCapital,
      symbol: backtestConfig.symbol,
      timeframe: backtestConfig.timeframe,
      commission: backtestConfig.commission || 0.001,
      slippage: backtestConfig.slippage || 0.0005
    };

    return this.apiService.runBacktest(strategyId, backtestData).pipe(
      map(result => this.processBacktestResult(result)),
      catchError(error => {
        console.error('Backtest failed:', error);
        throw error;
      })
    );
  }

  /**
   * Get market data for backtesting
   */
  getMarketData(
    symbol: string,
    timeframe: string,
    startDate: Date,
    endDate: Date
  ): Observable<MarketDataPoint[]> {
    const marketDataRequest = {
      symbol,
      timeframe,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString()
    };

    // Simulate API call - replace with actual endpoint when available
    return of(this.generateMockMarketData(symbol, timeframe, startDate, endDate)).pipe(
      tap(data => console.log(`Loaded ${data.length} market data points for ${symbol}`)),
      catchError(error => {
        console.error('Failed to load market data:', error);
        return of([]);
      })
    );
  }

  /**
   * Run local backtest simulation
   */
  runLocalBacktest(
    nodes: FlowNode[],
    connections: FlowConnection[],
    config: BacktestConfig
  ): Observable<BacktestResult> {
    return new Observable(subscriber => {
      try {
        const result = this.simulateBacktest(nodes, connections, config);
        subscriber.next(result);
        subscriber.complete();
      } catch (error) {
        subscriber.error(error);
      }
    });
  }

  /**
   * Validate backtest configuration
   */
  validateBacktestConfig(config: BacktestConfig): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!config.symbol || config.symbol.trim() === '') {
      errors.push('Symbol is required');
    }

    if (!config.timeframe || config.timeframe.trim() === '') {
      errors.push('Timeframe is required');
    }

    if (!config.startDate || !config.endDate) {
      errors.push('Start date and end date are required');
    }

    if (config.startDate && config.endDate && config.startDate >= config.endDate) {
      errors.push('Start date must be before end date');
    }

    if (config.initialCapital <= 0) {
      errors.push('Initial capital must be greater than 0');
    }

    if (config.commission && config.commission < 0) {
      errors.push('Commission cannot be negative');
    }

    if (config.slippage && config.slippage < 0) {
      errors.push('Slippage cannot be negative');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Calculate backtest metrics
   */
  calculateBacktestMetrics(trades: any[], initialCapital: number): {
    totalReturn: number;
    annualizedReturn: number;
    sharpeRatio: number;
    maxDrawdown: number;
    winRate: number;
    totalTrades: number;
    profitFactor: number;
  } {
    if (trades.length === 0) {
      return {
        totalReturn: 0,
        annualizedReturn: 0,
        sharpeRatio: 0,
        maxDrawdown: 0,
        winRate: 0,
        totalTrades: 0,
        profitFactor: 0
      };
    }

    const totalReturn = this.calculateTotalReturn(trades, initialCapital);
    const annualizedReturn = this.calculateAnnualizedReturn(trades, totalReturn);
    const sharpeRatio = this.calculateSharpeRatio(trades);
    const maxDrawdown = this.calculateMaxDrawdown(trades);
    const winRate = this.calculateWinRate(trades);
    const totalTrades = trades.length;
    const profitFactor = this.calculateProfitFactor(trades);

    return {
      totalReturn,
      annualizedReturn,
      sharpeRatio,
      maxDrawdown,
      winRate,
      totalTrades,
      profitFactor
    };
  }

  /**
   * Generate equity curve from trades
   */
  generateEquityCurve(trades: any[], initialCapital: number): any[] {
    const equityCurve: any[] = [];
    let currentCapital = initialCapital;

    equityCurve.push({
      date: trades[0]?.timestamp || Date.now(),
      equity: initialCapital,
      return: 0
    });

    trades.forEach(trade => {
      if (trade.profit !== undefined) {
        currentCapital += trade.profit;
        const returnPct = ((currentCapital - initialCapital) / initialCapital) * 100;
        
        equityCurve.push({
          date: trade.timestamp,
          equity: currentCapital,
          return: returnPct
        });
      }
    });

    return equityCurve;
  }

  /**
   * Process backtest result from API
   */
  private processBacktestResult(apiResult: any): BacktestResult {
    return {
      totalReturn: apiResult.totalReturn || 0,
      annualizedReturn: apiResult.annualizedReturn || 0,
      sharpeRatio: apiResult.sharpeRatio || 0,
      maxDrawdown: apiResult.maxDrawdown || 0,
      winRate: apiResult.winRate || 0,
      totalTrades: apiResult.totalTrades || 0,
      profitFactor: apiResult.profitFactor || 0,
      trades: apiResult.trades || [],
      equityCurve: apiResult.equityCurve || [],
      metrics: apiResult.metrics || {}
    };
  }

  /**
   * Simulate backtest locally
   */
  private simulateBacktest(
    nodes: FlowNode[],
    connections: FlowConnection[],
    config: BacktestConfig
  ): BacktestResult {
    // This is a simplified simulation - in a real implementation,
    // this would execute the strategy against historical data
    
    const mockTrades = this.generateMockTrades(config);
    const metrics = this.calculateBacktestMetrics(mockTrades, config.initialCapital);
    const equityCurve = this.generateEquityCurve(mockTrades, config.initialCapital);

    return {
      ...metrics,
      trades: mockTrades,
      equityCurve,
      metrics: {
        ...metrics,
        volatility: 0.15,
        beta: 1.0,
        alpha: 0.02
      }
    };
  }

  /**
   * Generate mock market data
   */
  private generateMockMarketData(symbol: string, timeframe: string, startDate: Date, endDate: Date): MarketDataPoint[] {
    const data: MarketDataPoint[] = [];
    const days = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

    let price = 100 + Math.random() * 50; // Starting price

    for (let i = 0; i < days; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);

      const change = (Math.random() - 0.5) * 2; // Random change between -1 and 1
      price += change;

      data.push({
        date: date.toISOString(),
        open: price - Math.random(),
        high: price + Math.random(),
        low: price - Math.random(),
        close: price,
        volume: Math.floor(Math.random() * 1000000)
      });
    }

    return data;
  }

  /**
   * Generate mock trades for simulation
   */
  private generateMockTrades(config: BacktestConfig): any[] {
    const trades: any[] = [];
    const numTrades = Math.floor(Math.random() * 50) + 10; // 10-60 trades

    for (let i = 0; i < numTrades; i++) {
      const isWin = Math.random() > 0.4; // 60% win rate
      const profit = isWin 
        ? Math.random() * 1000 + 100 // $100-$1100 profit
        : -(Math.random() * 500 + 50); // $50-$550 loss

      trades.push({
        id: `trade-${i}`,
        timestamp: Date.now() - (numTrades - i) * 86400000, // Spread over time
        symbol: config.symbol,
        action: Math.random() > 0.5 ? 'buy' : 'sell',
        amount: Math.random() * 1000 + 100,
        price: 100 + Math.random() * 50,
        profit,
        commission: Math.random() * 10,
        slippage: Math.random() * 5
      });
    }

    return trades.sort((a, b) => a.timestamp - b.timestamp);
  }

  // Metric calculation methods
  private calculateTotalReturn(trades: any[], initialCapital: number): number {
    const totalProfit = trades.reduce((sum, trade) => sum + (trade.profit || 0), 0);
    return (totalProfit / initialCapital) * 100;
  }

  private calculateAnnualizedReturn(trades: any[], totalReturn: number): number {
    if (trades.length === 0) return 0;
    
    const firstTrade = trades[0];
    const lastTrade = trades[trades.length - 1];
    const days = (lastTrade.timestamp - firstTrade.timestamp) / (1000 * 60 * 60 * 24);
    const years = days / 365;
    
    return years > 0 ? Math.pow(1 + totalReturn / 100, 1 / years) - 1 : 0;
  }

  private calculateSharpeRatio(trades: any[]): number {
    if (trades.length < 2) return 0;
    
    const returns = trades.map(trade => trade.profit || 0);
    const meanReturn = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
    const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - meanReturn, 2), 0) / returns.length;
    const stdDev = Math.sqrt(variance);
    
    return stdDev > 0 ? meanReturn / stdDev : 0;
  }

  private calculateMaxDrawdown(trades: any[]): number {
    let maxDrawdown = 0;
    let peak = 0;
    let currentValue = 0;

    trades.forEach(trade => {
      currentValue += trade.profit || 0;
      if (currentValue > peak) {
        peak = currentValue;
      }
      const drawdown = (peak - currentValue) / peak;
      if (drawdown > maxDrawdown) {
        maxDrawdown = drawdown;
      }
    });

    return maxDrawdown * 100;
  }

  private calculateWinRate(trades: any[]): number {
    if (trades.length === 0) return 0;
    
    const winningTrades = trades.filter(trade => (trade.profit || 0) > 0).length;
    return (winningTrades / trades.length) * 100;
  }

  private calculateProfitFactor(trades: any[]): number {
    const grossProfit = trades
      .filter(trade => (trade.profit || 0) > 0)
      .reduce((sum, trade) => sum + (trade.profit || 0), 0);
    
    const grossLoss = Math.abs(trades
      .filter(trade => (trade.profit || 0) < 0)
      .reduce((sum, trade) => sum + (trade.profit || 0), 0));
    
    return grossLoss > 0 ? grossProfit / grossLoss : 0;
  }
}
