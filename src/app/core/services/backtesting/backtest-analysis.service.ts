import { Injectable } from '@angular/core';
import { BacktestResult, Trade, EquityPoint, RiskMetrics } from './backtesting.types';

@Injectable({
  providedIn: 'root'
})
export class BacktestAnalysisService {

  constructor() {}

  /**
   * Calculate comprehensive risk metrics
   */
  calculateRiskMetrics(equityCurve: EquityPoint[], trades: Trade[], totalReturn: number): RiskMetrics {
    const returns = equityCurve.map((point, index) => {
      if (index === 0) return 0;
      return ((point.equity - equityCurve[index - 1].equity) / equityCurve[index - 1].equity) * 100;
    }).slice(1);

    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length;
    const volatility = Math.sqrt(variance);

    // Value at Risk (95% confidence)
    const sortedReturns = [...returns].sort((a, b) => a - b);
    const varIndex = Math.floor(returns.length * 0.05);
    const valueAtRisk = Math.abs(sortedReturns[varIndex] || 0);

    // Conditional Value at Risk (Expected Shortfall)
    const tailReturns = sortedReturns.slice(0, varIndex);
    const conditionalValueAtRisk = tailReturns.length > 0 
      ? tailReturns.reduce((sum, r) => sum + Math.abs(r), 0) / tailReturns.length 
      : 0;

    // Downside deviation
    const downsideReturns = returns.filter(r => r < avgReturn);
    const downsideDeviation = downsideReturns.length > 0
      ? Math.sqrt(downsideReturns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / downsideReturns.length)
      : 0;

    // Information ratio
    const benchmarkReturn = 0; // Assuming 0% benchmark
    const informationRatio = volatility > 0 ? (avgReturn - benchmarkReturn) / volatility : 0;

    // Treynor ratio (assuming risk-free rate of 2%)
    const riskFreeRate = 2;
    const beta = 1; // Simplified beta calculation
    const treynorRatio = beta > 0 ? (avgReturn - riskFreeRate) / beta : 0;

    // Jensen's Alpha
    const jensenAlpha = avgReturn - (riskFreeRate + beta * (avgReturn - riskFreeRate));

    // Ulcer Index (measure of downside risk)
    const drawdowns = equityCurve.map(p => p.drawdown);
    const ulcerIndex = Math.sqrt(drawdowns.reduce((sum, dd) => sum + Math.pow(dd, 2), 0) / drawdowns.length);

    // Gain to Pain ratio
    const gains = trades.filter(t => t.pnl > 0).reduce((sum, t) => sum + t.pnl, 0);
    const losses = Math.abs(trades.filter(t => t.pnl < 0).reduce((sum, t) => sum + t.pnl, 0));
    const gainToPainRatio = losses > 0 ? gains / losses : 0;

    return {
      valueAtRisk,
      conditionalValueAtRisk,
      downsideDeviation,
      informationRatio,
      treynorRatio,
      jensenAlpha,
      ulcerIndex,
      gainToPainRatio
    };
  }

  /**
   * Calculate Sortino ratio
   */
  calculateSortinoRatio(returns: number[], riskFreeRate: number = 2): number {
    if (returns.length === 0) return 0;
    
    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const downsideReturns = returns.filter(r => r < avgReturn);
    
    if (downsideReturns.length === 0) return 0;
    
    const downsideDeviation = Math.sqrt(
      downsideReturns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / downsideReturns.length
    );
    
    return downsideDeviation > 0 ? (avgReturn - riskFreeRate) / downsideDeviation : 0;
  }

  /**
   * Calculate Beta (market correlation)
   */
  calculateBeta(returns: number[], marketReturns: number[]): number {
    if (returns.length !== marketReturns.length || returns.length < 2) return 1;
    
    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const avgMarketReturn = marketReturns.reduce((sum, r) => sum + r, 0) / marketReturns.length;
    
    let numerator = 0;
    let denominator = 0;
    
    for (let i = 0; i < returns.length; i++) {
      const returnDiff = returns[i] - avgReturn;
      const marketDiff = marketReturns[i] - avgMarketReturn;
      numerator += returnDiff * marketDiff;
      denominator += marketDiff * marketDiff;
    }
    
    return denominator > 0 ? numerator / denominator : 1;
  }

  /**
   * Calculate Alpha (excess return)
   */
  calculateAlpha(returns: number[], marketReturns: number[], riskFreeRate: number = 2): number {
    const beta = this.calculateBeta(returns, marketReturns);
    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const avgMarketReturn = marketReturns.reduce((sum, r) => sum + r, 0) / marketReturns.length;
    
    return avgReturn - (riskFreeRate + beta * (avgMarketReturn - riskFreeRate));
  }

  /**
   * Calculate maximum consecutive losses
   */
  calculateMaxConsecutiveLosses(trades: Trade[]): number {
    let maxConsecutive = 0;
    let currentConsecutive = 0;
    
    for (const trade of trades) {
      if (trade.pnl < 0) {
        currentConsecutive++;
        maxConsecutive = Math.max(maxConsecutive, currentConsecutive);
      } else {
        currentConsecutive = 0;
      }
    }
    
    return maxConsecutive;
  }

  /**
   * Calculate average trade duration
   */
  calculateAverageTradeDuration(trades: Trade[]): number {
    if (trades.length < 2) return 0;
    
    let totalDuration = 0;
    let tradeCount = 0;
    
    for (let i = 1; i < trades.length; i++) {
      const currentTime = new Date(trades[i].timestamp).getTime();
      const previousTime = new Date(trades[i - 1].timestamp).getTime();
      const duration = currentTime - previousTime;
      
      if (duration > 0) {
        totalDuration += duration;
        tradeCount++;
      }
    }
    
    return tradeCount > 0 ? totalDuration / tradeCount : 0;
  }

  /**
   * Calculate profit factor by symbol
   */
  calculateProfitFactorBySymbol(trades: Trade[]): Map<string, number> {
    const symbolStats = new Map<string, { gains: number; losses: number }>();
    
    for (const trade of trades) {
      if (!symbolStats.has(trade.symbol)) {
        symbolStats.set(trade.symbol, { gains: 0, losses: 0 });
      }
      
      const stats = symbolStats.get(trade.symbol)!;
      if (trade.pnl > 0) {
        stats.gains += trade.pnl;
      } else {
        stats.losses += Math.abs(trade.pnl);
      }
    }
    
    const profitFactors = new Map<string, number>();
    for (const [symbol, stats] of symbolStats.entries()) {
      profitFactors.set(symbol, stats.losses > 0 ? stats.gains / stats.losses : 0);
    }
    
    return profitFactors;
  }

  /**
   * Calculate drawdown statistics
   */
  calculateDrawdownStats(equityCurve: EquityPoint[]): {
    maxDrawdown: number;
    avgDrawdown: number;
    drawdownDuration: number;
    recoveryTime: number;
  } {
    if (equityCurve.length < 2) {
      return { maxDrawdown: 0, avgDrawdown: 0, drawdownDuration: 0, recoveryTime: 0 };
    }
    
    let maxDrawdown = 0;
    let totalDrawdown = 0;
    let drawdownCount = 0;
    let inDrawdown = false;
    let drawdownStart = 0;
    let maxDrawdownDuration = 0;
    let recoveryTime = 0;
    
    for (let i = 0; i < equityCurve.length; i++) {
      const point = equityCurve[i];
      
      if (point.drawdown > 0) {
        if (!inDrawdown) {
          inDrawdown = true;
          drawdownStart = i;
        }
        
        maxDrawdown = Math.max(maxDrawdown, point.drawdown);
        totalDrawdown += point.drawdown;
        drawdownCount++;
      } else if (inDrawdown) {
        inDrawdown = false;
        const duration = i - drawdownStart;
        maxDrawdownDuration = Math.max(maxDrawdownDuration, duration);
        
        // Calculate recovery time (time to reach previous peak)
        if (i < equityCurve.length - 1) {
          const peakEquity = equityCurve[drawdownStart].equity;
          let recoveryIndex = i;
          while (recoveryIndex < equityCurve.length && equityCurve[recoveryIndex].equity < peakEquity) {
            recoveryIndex++;
          }
          if (recoveryIndex < equityCurve.length) {
            recoveryTime = Math.max(recoveryTime, recoveryIndex - i);
          }
        }
      }
    }
    
    return {
      maxDrawdown,
      avgDrawdown: drawdownCount > 0 ? totalDrawdown / drawdownCount : 0,
      drawdownDuration: maxDrawdownDuration,
      recoveryTime
    };
  }

  /**
   * Generate performance summary
   */
  generatePerformanceSummary(result: BacktestResult): {
    summary: string;
    riskLevel: 'low' | 'medium' | 'high';
    recommendations: string[];
  } {
    const riskLevel = this.assessRiskLevel(result);
    const summary = this.createSummaryText(result);
    const recommendations = this.generateRecommendations(result, riskLevel);
    
    return { summary, riskLevel, recommendations };
  }

  /**
   * Assess overall risk level
   */
  private assessRiskLevel(result: BacktestResult): 'low' | 'medium' | 'high' {
    let riskScore = 0;
    
    // High volatility increases risk
    if (result.volatility > 30) riskScore += 3;
    else if (result.volatility > 20) riskScore += 2;
    else if (result.volatility > 10) riskScore += 1;
    
    // High drawdown increases risk
    if (result.maxDrawdown > 25) riskScore += 3;
    else if (result.maxDrawdown > 15) riskScore += 2;
    else if (result.maxDrawdown > 10) riskScore += 1;
    
    // Low Sharpe ratio increases risk
    if (result.sharpeRatio < 0.5) riskScore += 2;
    else if (result.sharpeRatio < 1.0) riskScore += 1;
    
    // Low win rate increases risk
    if (result.winRate < 40) riskScore += 2;
    else if (result.winRate < 50) riskScore += 1;
    
    if (riskScore >= 6) return 'high';
    if (riskScore >= 3) return 'medium';
    return 'low';
  }

  /**
   * Create summary text
   */
  private createSummaryText(result: BacktestResult): string {
    const returnText = result.totalReturn >= 0 ? 'positive' : 'negative';
    const returnValue = Math.abs(result.totalReturn).toFixed(2);
    
    return `Strategy ${result.strategyId} achieved a ${returnText} return of ${returnValue}% over the backtest period. ` +
           `The strategy executed ${result.totalTrades} trades with a ${result.winRate.toFixed(1)}% win rate. ` +
           `Maximum drawdown was ${result.maxDrawdown.toFixed(2)}% with a Sharpe ratio of ${result.sharpeRatio.toFixed(2)}.`;
  }

  /**
   * Generate recommendations
   */
  private generateRecommendations(result: BacktestResult, riskLevel: 'low' | 'medium' | 'high'): string[] {
    const recommendations: string[] = [];
    
    if (riskLevel === 'high') {
      recommendations.push('Consider reducing position sizes to manage risk exposure');
      recommendations.push('Review and tighten stop-loss parameters');
      recommendations.push('Analyze losing trades for pattern recognition');
    }
    
    if (result.winRate < 50) {
      recommendations.push('Focus on improving entry/exit criteria to increase win rate');
      recommendations.push('Review risk-reward ratios for individual trades');
    }
    
    if (result.maxDrawdown > 20) {
      recommendations.push('Implement stricter risk management rules');
      recommendations.push('Consider portfolio diversification strategies');
    }
    
    if (result.sharpeRatio < 1.0) {
      recommendations.push('Optimize strategy parameters for better risk-adjusted returns');
      recommendations.push('Review market timing and trend following approaches');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('Strategy performance is within acceptable risk parameters');
      recommendations.push('Continue monitoring and consider parameter optimization');
    }
    
    return recommendations;
  }
}
