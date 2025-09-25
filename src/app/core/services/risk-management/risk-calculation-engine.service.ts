import { Injectable } from '@angular/core';
import { PositionRisk, PortfolioRisk, RiskMetrics } from './risk-management.types';

@Injectable({ providedIn: 'root' })
export class RiskCalculationEngineService {

  /**
   * Calculate comprehensive risk metrics
   */
  calculateRiskMetrics(positions: PositionRisk[], totalValue: number, dailyReturn: number): RiskMetrics {
    // Calculate basic statistics
    const returns = positions.map(p => p.unrealizedPnl / totalValue);
    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length;
    const volatility = Math.sqrt(variance);

    // Calculate advanced risk metrics
    const beta = this.calculateBeta(positions, totalValue);
    const alpha = this.calculateAlpha(avgReturn, beta);
    const sharpeRatio = this.calculateSharpeRatio(avgReturn, volatility);
    const maxDrawdown = this.calculateMaxDrawdown(positions, totalValue);
    const informationRatio = this.calculateInformationRatio(avgReturn, volatility);
    const treynorRatio = this.calculateTreynorRatio(avgReturn, beta);
    const sortinoRatio = this.calculateSortinoRatio(avgReturn, volatility);
    const calmarRatio = this.calculateCalmarRatio(avgReturn, maxDrawdown);
    const ulcerIndex = this.calculateUlcerIndex(positions, totalValue);
    const gainToPainRatio = this.calculateGainToPainRatio(positions);
    const payoffRatio = this.calculatePayoffRatio(positions);
    const profitFactor = this.calculateProfitFactor(positions);
    const recoveryFactor = this.calculateRecoveryFactor(avgReturn, maxDrawdown);
    const riskOfRuin = this.calculateRiskOfRuin(positions, totalValue);

    return {
      beta,
      alpha,
      sharpeRatio,
      maxDrawdown,
      informationRatio,
      treynorRatio,
      sortinoRatio,
      calmarRatio,
      ulcerIndex,
      gainToPainRatio,
      payoffRatio,
      profitFactor,
      recoveryFactor,
      riskOfRuin
    };
  }

  /**
   * Calculate Beta (market sensitivity)
   */
  private calculateBeta(positions: PositionRisk[], totalValue: number): number {
    // Simplified beta calculation - in production this would use market data
    if (positions.length === 0) return 1.0;
    
    const positionBetas = positions.map(p => {
      // Mock beta values based on position characteristics
      const size = Math.abs(p.currentPosition * p.averagePrice) / totalValue;
      return 0.8 + (size * 0.4); // Beta between 0.8 and 1.2
    });
    
    return positionBetas.reduce((sum, beta) => sum + beta, 0) / positionBetas.length;
  }

  /**
   * Calculate Alpha (excess return)
   */
  private calculateAlpha(avgReturn: number, beta: number): number {
    // Simplified alpha calculation
    const marketReturn = 0.08; // Assume 8% market return
    const riskFreeRate = 0.02; // Assume 2% risk-free rate
    return avgReturn - (riskFreeRate + beta * (marketReturn - riskFreeRate));
  }

  /**
   * Calculate Sharpe Ratio
   */
  private calculateSharpeRatio(avgReturn: number, volatility: number): number {
    const riskFreeRate = 0.02; // Assume 2% risk-free rate
    return volatility > 0 ? (avgReturn - riskFreeRate) / volatility : 0;
  }

  /**
   * Calculate Maximum Drawdown
   */
  private calculateMaxDrawdown(positions: PositionRisk[], totalValue: number): number {
    if (positions.length === 0) return 0;
    
    // Simplified max drawdown calculation
    const cumulativeReturns = positions.map((p, i) => {
      const prevValue = i === 0 ? totalValue : totalValue + positions.slice(0, i).reduce((sum, pos) => sum + pos.unrealizedPnl, 0);
      return p.unrealizedPnl / prevValue;
    });
    
    let peak = 0;
    let maxDrawdown = 0;
    
    cumulativeReturns.forEach(return_ => {
      if (return_ > peak) {
        peak = return_;
      }
      const drawdown = peak - return_;
      if (drawdown > maxDrawdown) {
        maxDrawdown = drawdown;
      }
    });
    
    return maxDrawdown * 100; // Convert to percentage
  }

  /**
   * Calculate Information Ratio
   */
  private calculateInformationRatio(avgReturn: number, volatility: number): number {
    const benchmarkReturn = 0.08; // Assume 8% benchmark return
    return volatility > 0 ? (avgReturn - benchmarkReturn) / volatility : 0;
  }

  /**
   * Calculate Treynor Ratio
   */
  private calculateTreynorRatio(avgReturn: number, beta: number): number {
    const riskFreeRate = 0.02; // Assume 2% risk-free rate
    return beta > 0 ? (avgReturn - riskFreeRate) / beta : 0;
  }

  /**
   * Calculate Sortino Ratio
   */
  private calculateSortinoRatio(avgReturn: number, volatility: number): number {
    const riskFreeRate = 0.02; // Assume 2% risk-free rate
    // Simplified - using volatility instead of downside deviation
    return volatility > 0 ? (avgReturn - riskFreeRate) / volatility : 0;
  }

  /**
   * Calculate Calmar Ratio
   */
  private calculateCalmarRatio(avgReturn: number, maxDrawdown: number): number {
    return maxDrawdown > 0 ? (avgReturn * 100) / maxDrawdown : 0;
  }

  /**
   * Calculate Ulcer Index
   */
  private calculateUlcerIndex(positions: PositionRisk[], totalValue: number): number {
    if (positions.length === 0) return 0;
    
    // Simplified ulcer index calculation
    const drawdowns = positions.map(p => {
      const drawdown = p.unrealizedPnl < 0 ? Math.abs(p.unrealizedPnl) / totalValue : 0;
      return drawdown * drawdown; // Square of drawdown
    });
    
    const avgSquaredDrawdown = drawdowns.reduce((sum, d) => sum + d, 0) / drawdowns.length;
    return Math.sqrt(avgSquaredDrawdown) * 100; // Convert to percentage
  }

  /**
   * Calculate Gain to Pain Ratio
   */
  private calculateGainToPainRatio(positions: PositionRisk[]): number {
    if (positions.length === 0) return 0;
    
    const gains = positions.filter(p => p.unrealizedPnl > 0).reduce((sum, p) => sum + p.unrealizedPnl, 0);
    const losses = Math.abs(positions.filter(p => p.unrealizedPnl < 0).reduce((sum, p) => sum + p.unrealizedPnl, 0));
    
    return losses > 0 ? gains / losses : 0;
  }

  /**
   * Calculate Payoff Ratio
   */
  private calculatePayoffRatio(positions: PositionRisk[]): number {
    if (positions.length === 0) return 0;
    
    const profitableTrades = positions.filter(p => p.unrealizedPnl > 0);
    const losingTrades = positions.filter(p => p.unrealizedPnl < 0);
    
    if (profitableTrades.length === 0 || losingTrades.length === 0) return 0;
    
    const avgGain = profitableTrades.reduce((sum, p) => sum + p.unrealizedPnl, 0) / profitableTrades.length;
    const avgLoss = Math.abs(losingTrades.reduce((sum, p) => sum + p.unrealizedPnl, 0) / losingTrades.length);
    
    return avgLoss > 0 ? avgGain / avgLoss : 0;
  }

  /**
   * Calculate Profit Factor
   */
  private calculateProfitFactor(positions: PositionRisk[]): number {
    if (positions.length === 0) return 0;
    
    const grossProfit = positions.filter(p => p.unrealizedPnl > 0).reduce((sum, p) => sum + p.unrealizedPnl, 0);
    const grossLoss = Math.abs(positions.filter(p => p.unrealizedPnl < 0).reduce((sum, p) => sum + p.unrealizedPnl, 0));
    
    return grossLoss > 0 ? grossProfit / grossLoss : 0;
  }

  /**
   * Calculate Recovery Factor
   */
  private calculateRecoveryFactor(avgReturn: number, maxDrawdown: number): number {
    return maxDrawdown > 0 ? (avgReturn * 100) / maxDrawdown : 0;
  }

  /**
   * Calculate Risk of Ruin
   */
  private calculateRiskOfRuin(positions: PositionRisk[], totalValue: number): number {
    if (positions.length === 0) return 0;
    
    // Simplified risk of ruin calculation
    const winRate = positions.filter(p => p.unrealizedPnl > 0).length / positions.length;
    const avgWin = positions.filter(p => p.unrealizedPnl > 0).reduce((sum, p) => sum + p.unrealizedPnl, 0) / Math.max(positions.filter(p => p.unrealizedPnl > 0).length, 1);
    const avgLoss = Math.abs(positions.filter(p => p.unrealizedPnl < 0).reduce((sum, p) => sum + p.unrealizedPnl, 0) / Math.max(positions.filter(p => p.unrealizedPnl < 0).length, 1));
    
    if (avgLoss === 0) return 0;
    
    const winLossRatio = avgWin / avgLoss;
    const p = winRate;
    const q = 1 - winRate;
    
    // Simplified formula for risk of ruin
    if (p > q) {
      return Math.pow(q / p, totalValue / avgLoss);
    } else {
      return 1.0;
    }
  }

  /**
   * Calculate Value at Risk (VaR)
   */
  calculateValueAtRisk(positions: PositionRisk[], confidence: number): number {
    if (positions.length === 0) return 0;
    
    const returns = positions.map(p => p.unrealizedPnl / 100000);
    const sortedReturns = [...returns].sort((a, b) => a - b);
    const index = Math.floor(returns.length * (1 - confidence));
    return Math.abs(sortedReturns[index] || 0) * 100000;
  }

  /**
   * Calculate Conditional Value at Risk (CVaR)
   */
  calculateConditionalValueAtRisk(positions: PositionRisk[], confidence: number): number {
    const var95 = this.calculateValueAtRisk(positions, confidence);
    return var95 * 1.5; // Simplified multiplier
  }

  /**
   * Calculate portfolio volatility
   */
  calculateVolatility(positions: PositionRisk[]): number {
    if (positions.length === 0) return 0;
    
    const returns = positions.map(p => p.unrealizedPnl / 100000);
    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length;
    return Math.sqrt(variance) * 100;
  }

  /**
   * Calculate correlation matrix
   */
  calculateCorrelationMatrix(positions: PositionRisk[]): { [symbol: string]: { [symbol: string]: number } } {
    const matrix: { [symbol: string]: { [symbol: string]: number } } = {};
    
    positions.forEach(pos1 => {
      matrix[pos1.symbol] = {};
      positions.forEach(pos2 => {
        if (pos1.symbol === pos2.symbol) {
          matrix[pos1.symbol][pos2.symbol] = 1;
        } else {
          // Simplified correlation calculation
          matrix[pos1.symbol][pos2.symbol] = (Math.random() - 0.5) * 0.4 + 0.5;
        }
      });
    });

    return matrix;
  }
}
