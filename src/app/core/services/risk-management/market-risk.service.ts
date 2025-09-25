import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { PositionRisk, PortfolioRisk, RiskMetrics } from './risk-management.types';

@Injectable({ providedIn: 'root' })
export class MarketRiskService {
  private positionRisks$ = new BehaviorSubject<PositionRisk[]>([]);
  private portfolioRisk$ = new BehaviorSubject<PortfolioRisk | null>(null);

  readonly positionRisks = this.positionRisks$.asObservable();
  readonly portfolioRisk = this.portfolioRisk$.asObservable();

  /**
   * Update position risk metrics
   */
  updatePositionRisks(): void {
    const currentPositions = this.positionRisks$.value;
    
    // Simulate market updates (in production, this would come from real market data)
    const updatedPositions = currentPositions.map(position => {
      const priceChange = (Math.random() - 0.5) * 0.02; // ±1% price change
      const newPrice = position.averagePrice * (1 + priceChange);
      const newMarketValue = position.currentPosition * newPrice;
      const newUnrealizedPnl = (newPrice - position.averagePrice) * position.currentPosition;
      
      return {
        ...position,
        marketValue: newMarketValue,
        unrealizedPnl: newUnrealizedPnl,
        riskExposure: Math.abs(newMarketValue),
        lastUpdate: new Date().toISOString()
      };
    });

    this.positionRisks$.next(updatedPositions);
  }

  /**
   * Update portfolio risk metrics
   */
  updatePortfolioRisk(): void {
    const positions = this.positionRisks$.value;
    if (positions.length === 0) return;

    const totalValue = positions.reduce((sum, p) => sum + p.marketValue, 0);
    const totalExposure = positions.reduce((sum, p) => sum + p.riskExposure, 0);
    const totalPnL = positions.reduce((sum, p) => sum + p.unrealizedPnl, 0);
    
    // Calculate daily metrics (simplified)
    const dailyReturn = totalValue > 0 ? (totalPnL / totalValue) * 100 : 0;
    
    // Calculate risk metrics
    const riskMetrics = this.calculateRiskMetrics(positions, totalValue, dailyReturn);
    
    // Calculate correlation matrix
    const correlationMatrix = this.calculateCorrelationMatrix(positions);
    
    const portfolioRisk: PortfolioRisk = {
      totalValue,
      totalExposure,
      totalMargin: totalExposure * 0.1, // 10% margin requirement
      availableMargin: totalValue - (totalExposure * 0.1),
      currentDrawdown: this.calculateCurrentDrawdown(totalValue),
      dailyPnL: totalPnL,
      dailyReturn,
      volatility: this.calculateVolatility(positions),
      var95: this.calculateValueAtRisk(positions, 0.95),
      cvar95: this.calculateConditionalValueAtRisk(positions, 0.95),
      sharpeRatio: riskMetrics.sharpeRatio,
      maxDrawdown: riskMetrics.maxDrawdown,
      correlationMatrix,
      riskMetrics,
      lastUpdate: new Date().toISOString()
    };

    this.portfolioRisk$.next(portfolioRisk);
  }

  /**
   * Calculate risk metrics
   */
  private calculateRiskMetrics(positions: PositionRisk[], totalValue: number, dailyReturn: number): RiskMetrics {
    // Simplified calculations for demonstration
    const returns = positions.map(p => p.unrealizedPnl / totalValue);
    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length;
    const volatility = Math.sqrt(variance);

    return {
      beta: 1.0, // Simplified
      alpha: avgReturn,
      sharpeRatio: volatility > 0 ? avgReturn / volatility : 0,
      maxDrawdown: 0.05, // Simplified
      informationRatio: volatility > 0 ? avgReturn / volatility : 0,
      treynorRatio: 1.0, // Simplified
      sortinoRatio: volatility > 0 ? avgReturn / volatility : 0,
      calmarRatio: 1.0, // Simplified
      ulcerIndex: 0.5, // Simplified
      gainToPainRatio: 1.2, // Simplified
      payoffRatio: 1.1, // Simplified
      profitFactor: 1.3, // Simplified
      recoveryFactor: 1.5, // Simplified
      riskOfRuin: 0.01 // Simplified
    };
  }

  /**
   * Calculate correlation matrix
   */
  private calculateCorrelationMatrix(positions: PositionRisk[]): { [symbol: string]: { [symbol: string]: number } } {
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

  /**
   * Calculate current drawdown
   */
  private calculateCurrentDrawdown(totalValue: number): number {
    // Simplified - in production this would track peak value
    return Math.max(0, (100000 - totalValue) / 100000 * 100);
  }

  /**
   * Calculate volatility
   */
  private calculateVolatility(positions: PositionRisk[]): number {
    // Simplified volatility calculation
    const returns = positions.map(p => p.unrealizedPnl / 100000);
    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length;
    return Math.sqrt(variance) * 100;
  }

  /**
   * Calculate Value at Risk
   */
  private calculateValueAtRisk(positions: PositionRisk[], confidence: number): number {
    // Simplified VaR calculation
    const returns = positions.map(p => p.unrealizedPnl / 100000);
    const sortedReturns = [...returns].sort((a, b) => a - b);
    const index = Math.floor(returns.length * (1 - confidence));
    return Math.abs(sortedReturns[index] || 0) * 100000;
  }

  /**
   * Calculate Conditional Value at Risk
   */
  private calculateConditionalValueAtRisk(positions: PositionRisk[], confidence: number): number {
    // Simplified CVaR calculation
    const var95 = this.calculateValueAtRisk(positions, confidence);
    return var95 * 1.5; // Simplified multiplier
  }

  /**
   * Get current position risks
   */
  getCurrentPositionRisks(): PositionRisk[] {
    return this.positionRisks$.value;
  }

  /**
   * Get current portfolio risk
   */
  getCurrentPortfolioRisk(): PortfolioRisk | null {
    return this.portfolioRisk$.value;
  }

  /**
   * Add new position
   */
  addPosition(position: Omit<PositionRisk, 'lastUpdate'>): void {
    const newPosition: PositionRisk = {
      ...position,
      lastUpdate: new Date().toISOString()
    };

    const currentPositions = this.positionRisks$.value;
    this.positionRisks$.next([...currentPositions, newPosition]);
  }

  /**
   * Update position
   */
  updatePosition(symbol: string, updates: Partial<PositionRisk>): void {
    const currentPositions = this.positionRisks$.value;
    const updatedPositions = currentPositions.map(p => 
      p.symbol === symbol ? { ...p, ...updates, lastUpdate: new Date().toISOString() } : p
    );
    this.positionRisks$.next(updatedPositions);
  }

  /**
   * Remove position
   */
  removePosition(symbol: string): void {
    const currentPositions = this.positionRisks$.value;
    const filteredPositions = currentPositions.filter(p => p.symbol !== symbol);
    this.positionRisks$.next(filteredPositions);
  }

  /**
   * Clear all positions
   */
  clearPositions(): void {
    this.positionRisks$.next([]);
  }
}
