import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import {
  BacktestResults,
  MarketConditionAnalysis,
  MarketDataPoint,
  PerformanceAnalysis,
  RiskMetrics,
  RobustnessAnalysis,
  StrategyTemplate
} from './ai-strategy.types';

@Injectable({
  providedIn: 'root'
})
export class AiStrategyAnalysisService {
  analyzeStrategyPerformance(strategy: StrategyTemplate, historicalData: MarketDataPoint[]): Observable<PerformanceAnalysis> {
    const analysis: PerformanceAnalysis = {
      strategyId: strategy.id,
      backtestResults: this.runBacktest(historicalData),
      riskMetrics: this.calculateStrategyRiskMetrics(historicalData),
      robustness: this.analyzeRobustness(strategy),
      marketConditions: this.analyzeMarketConditions(historicalData)
    };

    return of(analysis);
  }

  private runBacktest(historicalData: MarketDataPoint[]): BacktestResults {
    const returns = this.calculateReturns(historicalData);
    const totalReturn = this.calculateTotalReturn(returns);
    const winRate = returns.length > 0 ? returns.filter(value => value > 0).length / returns.length : 0;

    return {
      totalReturn: Number(totalReturn.toFixed(4)),
      winRate: Number(winRate.toFixed(4)),
      maxDrawdown: Number(this.calculateMaxDrawdown(returns).toFixed(4)),
      sharpeRatio: Number(this.calculateSharpeRatio(returns).toFixed(4)),
      totalTrades: historicalData.length,
      period: `${historicalData.length} days`
    };
  }

  private calculateStrategyRiskMetrics(historicalData: MarketDataPoint[]): RiskMetrics {
    const returns = this.calculateReturns(historicalData);
    const volatility = this.calculateVolatility(returns);
    const marketReturns = this.generateSyntheticMarketReturns(returns.length);

    return {
      volatility: Number(volatility.toFixed(4)),
      valueAtRisk95: Number(this.calculateValueAtRiskFromReturns(returns, 0.95).toFixed(4)),
      beta: Number(this.calculateBeta(returns, marketReturns).toFixed(4)),
      correlation: Number(this.calculateCorrelation(returns, marketReturns).toFixed(4))
    };
  }

  private analyzeRobustness(strategy: StrategyTemplate): RobustnessAnalysis {
    const stabilityBase = strategy.complexity === 'simple' ? 0.85 : strategy.complexity === 'medium' ? 0.8 : 0.75;
    const sensitivityBase = strategy.riskLevel === 'high' ? 0.25 : strategy.riskLevel === 'medium' ? 0.18 : 0.12;
    const adaptabilityBase = strategy.category === 'trend' ? 0.78 : strategy.category === 'momentum' ? 0.82 : 0.75;
    const consistencyBase = strategy.parameters.length > 2 ? 0.8 : 0.75;

    return {
      stability: Number((stabilityBase + Math.random() * 0.05).toFixed(2)),
      sensitivity: Number((sensitivityBase + Math.random() * 0.05).toFixed(2)),
      adaptability: Number((adaptabilityBase + Math.random() * 0.05).toFixed(2)),
      consistency: Number((consistencyBase + Math.random() * 0.05).toFixed(2))
    };
  }

  private analyzeMarketConditions(historicalData: MarketDataPoint[]): MarketConditionAnalysis {
    const returns = this.calculateReturns(historicalData);
    const averageReturn = returns.length > 0 ? returns.reduce((sum, value) => sum + value, 0) / returns.length : 0;
    const volatility = this.calculateVolatility(returns);

    const trend: MarketConditionAnalysis['trend'] = averageReturn >= 0 ? 'bullish' : 'bearish';
    const volatilityLevel: MarketConditionAnalysis['volatility'] =
      volatility > 0.02 ? 'high' : volatility > 0.01 ? 'medium' : 'low';
    const momentum: MarketConditionAnalysis['momentum'] = averageReturn >= 0 ? 'positive' : 'negative';

    return {
      trend,
      volatility: volatilityLevel,
      momentum
    };
  }

  private calculateReturns(historicalData: MarketDataPoint[]): number[] {
    if (historicalData.length < 2) {
      return [];
    }

    const returns: number[] = [];
    for (let index = 1; index < historicalData.length; index++) {
      const previousPrice = historicalData[index - 1].price;
      const currentPrice = historicalData[index].price;
      returns.push(previousPrice === 0 ? 0 : (currentPrice - previousPrice) / previousPrice);
    }

    return returns;
  }

  private calculateTotalReturn(returns: number[]): number {
    return returns.reduce((accumulator, current) => accumulator * (1 + current), 1) - 1;
  }

  private calculateVolatility(returns: number[]): number {
    if (returns.length === 0) {
      return 0;
    }

    const mean = returns.reduce((sum, value) => sum + value, 0) / returns.length;
    const variance = returns.reduce((sum, value) => sum + Math.pow(value - mean, 2), 0) / returns.length;
    return Math.sqrt(variance * 252);
  }

  private calculateSharpeRatio(returns: number[]): number {
    if (returns.length === 0) {
      return 0;
    }

    const annualizedReturn = this.calculateAnnualizedReturn(returns);
    const volatility = this.calculateVolatility(returns);
    const riskFreeRate = 0.02;

    return volatility > 0 ? (annualizedReturn - riskFreeRate) / volatility : 0;
  }

  private calculateAnnualizedReturn(returns: number[]): number {
    if (returns.length === 0) {
      return 0;
    }

    const years = returns.length / 252;
    const totalReturn = this.calculateTotalReturn(returns);

    return years > 0 ? Math.pow(1 + totalReturn, 1 / years) - 1 : 0;
  }

  private calculateMaxDrawdown(returns: number[]): number {
    let peak = 1;
    let maxDrawdown = 0;
    let cumulative = 1;

    returns.forEach(value => {
      cumulative *= 1 + value;
      if (cumulative > peak) {
        peak = cumulative;
      }
      const drawdown = peak > 0 ? (peak - cumulative) / peak : 0;
      maxDrawdown = Math.max(maxDrawdown, drawdown);
    });

    return maxDrawdown;
  }

  private calculateBeta(returns: number[], marketReturns: number[]): number {
    if (returns.length === 0 || marketReturns.length === 0) {
      return 0;
    }

    const meanStrategy = this.calculateAverage(returns);
    const meanMarket = this.calculateAverage(marketReturns);

    let covariance = 0;
    let varianceMarket = 0;

    for (let index = 0; index < returns.length; index++) {
      const strategyDiff = returns[index] - meanStrategy;
      const marketDiff = marketReturns[index] - meanMarket;
      covariance += strategyDiff * marketDiff;
      varianceMarket += marketDiff * marketDiff;
    }

    return varianceMarket > 0 ? covariance / varianceMarket : 0;
  }

  private calculateCorrelation(returns: number[], marketReturns: number[]): number {
    if (returns.length === 0 || marketReturns.length === 0) {
      return 0;
    }

    const meanStrategy = this.calculateAverage(returns);
    const meanMarket = this.calculateAverage(marketReturns);

    let numerator = 0;
    let sumSqStrategy = 0;
    let sumSqMarket = 0;

    for (let index = 0; index < returns.length; index++) {
      const strategyDiff = returns[index] - meanStrategy;
      const marketDiff = marketReturns[index] - meanMarket;
      numerator += strategyDiff * marketDiff;
      sumSqStrategy += strategyDiff * strategyDiff;
      sumSqMarket += marketDiff * marketDiff;
    }

    const denominator = Math.sqrt(sumSqStrategy * sumSqMarket);
    return denominator > 0 ? numerator / denominator : 0;
  }

  private calculateValueAtRiskFromReturns(returns: number[], confidence: number): number {
    if (returns.length === 0) {
      return 0;
    }

    const sortedReturns = [...returns].sort((a, b) => a - b);
    const index = Math.min(sortedReturns.length - 1, Math.max(0, Math.floor((1 - confidence) * sortedReturns.length)));
    return -sortedReturns[index];
  }

  private calculateAverage(values: number[]): number {
    return values.length > 0 ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
  }

  private generateSyntheticMarketReturns(length: number): number[] {
    return Array.from({ length }, () => Math.random() * 0.02 - 0.01);
  }
}

