import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { RiskLimits, PositionRisk, PortfolioRisk } from './risk-management.types';

@Injectable({ providedIn: 'root' })
export class CreditRiskService {
  private riskLimits$ = new BehaviorSubject<RiskLimits>(this.getDefaultRiskLimits());

  readonly riskLimits = this.riskLimits$.asObservable();

  /**
   * Get default risk limits
   */
  private getDefaultRiskLimits(): RiskLimits {
    return {
      maxPositionSize: 1000000, // $1M
      maxDrawdown: 20, // 20%
      maxDailyLoss: 100000, // $100K
      maxLeverage: 3, // 3x
      maxConcentration: 25, // 25%
      maxCorrelation: 0.7, // 70%
      stopLossThreshold: 10, // 10%
      takeProfitThreshold: 20 // 20%
    };
  }

  /**
   * Update risk limits
   */
  updateRiskLimits(newLimits: Partial<RiskLimits>): void {
    const currentLimits = this.riskLimits$.value;
    this.riskLimits$.next({ ...currentLimits, ...newLimits });
  }

  /**
   * Get current risk limits
   */
  getCurrentRiskLimits(): RiskLimits {
    return this.riskLimits$.value;
  }

  /**
   * Check position size limits
   */
  checkPositionSizeLimit(position: PositionRisk): { violated: boolean; message?: string } {
    const limits = this.riskLimits$.value;
    const positionValue = Math.abs(position.currentPosition * position.averagePrice);
    
    if (positionValue > limits.maxPositionSize) {
      return {
        violated: true,
        message: `Position size ${positionValue.toFixed(2)} exceeds limit ${limits.maxPositionSize.toFixed(2)}`
      };
    }
    
    return { violated: false };
  }

  /**
   * Check drawdown limits
   */
  checkDrawdownLimit(currentDrawdown: number): { violated: boolean; message?: string } {
    const limits = this.riskLimits$.value;
    
    if (currentDrawdown > limits.maxDrawdown) {
      return {
        violated: true,
        message: `Drawdown ${currentDrawdown.toFixed(2)}% exceeds limit ${limits.maxDrawdown}%`
      };
    }
    
    return { violated: false };
  }

  /**
   * Check daily loss limits
   */
  checkDailyLossLimit(dailyPnL: number): { violated: boolean; message?: string } {
    const limits = this.riskLimits$.value;
    
    if (dailyPnL < -limits.maxDailyLoss) {
      return {
        violated: true,
        message: `Daily loss ${Math.abs(dailyPnL).toFixed(2)} exceeds limit ${limits.maxDailyLoss.toFixed(2)}`
      };
    }
    
    return { violated: false };
  }

  /**
   * Check leverage limits
   */
  checkLeverageLimit(portfolio: PortfolioRisk): { violated: boolean; message?: string } {
    const limits = this.riskLimits$.value;
    const currentLeverage = portfolio.totalExposure / portfolio.totalValue;
    
    if (currentLeverage > limits.maxLeverage) {
      return {
        violated: true,
        message: `Leverage ${currentLeverage.toFixed(2)}x exceeds limit ${limits.maxLeverage}x`
      };
    }
    
    return { violated: false };
  }

  /**
   * Check concentration limits
   */
  checkConcentrationLimit(positions: PositionRisk[]): { violated: boolean; message?: string; symbol?: string } {
    const limits = this.riskLimits$.value;
    
    if (positions.length === 0) return { violated: false };
    
    const totalValue = positions.reduce((sum, p) => sum + p.marketValue, 0);
    if (totalValue === 0) return { violated: false };

    const maxPositionValue = Math.max(...positions.map(p => p.marketValue));
    const concentration = (maxPositionValue / totalValue) * 100;
    
    if (concentration > limits.maxConcentration) {
      const maxPosition = positions.find(p => p.marketValue === maxPositionValue);
      return {
        violated: true,
        message: `Concentration ${concentration.toFixed(2)}% exceeds limit ${limits.maxConcentration}%`,
        symbol: maxPosition?.symbol
      };
    }
    
    return { violated: false };
  }

  /**
   * Check correlation limits
   */
  checkCorrelationLimit(correlationMatrix: { [symbol: string]: { [symbol: string]: number } }): { violated: boolean; message?: string; pairs?: string[] } {
    const limits = this.riskLimits$.value;
    const violations: string[] = [];
    
    Object.keys(correlationMatrix).forEach(symbol1 => {
      Object.keys(correlationMatrix[symbol1]).forEach(symbol2 => {
        if (symbol1 !== symbol2) {
          const correlation = Math.abs(correlationMatrix[symbol1][symbol2]);
          if (correlation > limits.maxCorrelation) {
            violations.push(`${symbol1}-${symbol2}: ${correlation.toFixed(3)}`);
          }
        }
      });
    });
    
    if (violations.length > 0) {
      return {
        violated: true,
        message: `Correlation violations: ${violations.join(', ')}`,
        pairs: violations
      };
    }
    
    return { violated: false };
  }

  /**
   * Calculate margin requirement for a position
   */
  calculateMarginRequirement(position: PositionRisk): number {
    // Simplified margin calculation - 10% of position value
    return Math.abs(position.currentPosition * position.averagePrice) * 0.1;
  }

  /**
   * Calculate total margin requirement for portfolio
   */
  calculateTotalMarginRequirement(positions: PositionRisk[]): number {
    return positions.reduce((sum, position) => sum + this.calculateMarginRequirement(position), 0);
  }

  /**
   * Check if portfolio has sufficient margin
   */
  checkMarginSufficiency(portfolio: PortfolioRisk): { sufficient: boolean; required: number; available: number; shortfall: number } {
    const required = portfolio.totalMargin;
    const available = portfolio.availableMargin;
    const shortfall = Math.max(0, required - available);
    
    return {
      sufficient: available >= required,
      required,
      available,
      shortfall
    };
  }

  /**
   * Get risk limit utilization percentages
   */
  getRiskLimitUtilization(portfolio: PortfolioRisk, positions: PositionRisk[]): {
    positionSize: number;
    drawdown: number;
    dailyLoss: number;
    leverage: number;
    concentration: number;
  } {
    const limits = this.riskLimits$.value;
    
    const maxPositionValue = positions.length > 0 ? Math.max(...positions.map(p => Math.abs(p.currentPosition * p.averagePrice))) : 0;
    const positionSizeUtilization = (maxPositionValue / limits.maxPositionSize) * 100;
    
    const drawdownUtilization = (portfolio.currentDrawdown / limits.maxDrawdown) * 100;
    
    const dailyLossUtilization = portfolio.dailyPnL < 0 ? (Math.abs(portfolio.dailyPnL) / limits.maxDailyLoss) * 100 : 0;
    
    const currentLeverage = portfolio.totalExposure / portfolio.totalValue;
    const leverageUtilization = (currentLeverage / limits.maxLeverage) * 100;
    
    const totalValue = positions.reduce((sum, p) => sum + p.marketValue, 0);
    const maxPositionValue2 = positions.length > 0 ? Math.max(...positions.map(p => p.marketValue)) : 0;
    const concentrationUtilization = totalValue > 0 ? (maxPositionValue2 / totalValue) * 100 : 0;
    
    return {
      positionSize: Math.min(positionSizeUtilization, 100),
      drawdown: Math.min(drawdownUtilization, 100),
      dailyLoss: Math.min(dailyLossUtilization, 100),
      leverage: Math.min(leverageUtilization, 100),
      concentration: Math.min(concentrationUtilization, 100)
    };
  }
}
