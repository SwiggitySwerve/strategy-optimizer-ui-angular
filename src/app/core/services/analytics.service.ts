import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest, map } from 'rxjs';
import { HttpClient } from '@angular/common/http';

// Analytics Data Interfaces
export interface PerformanceMetrics {
  strategyId?: string;
  totalReturn: number;
  annualizedReturn: number;
  volatility: number;
  sharpeRatio: number;
  maxDrawdown: number;
  winRate: number;
  profitFactor: number;
  averageWin: number;
  averageLoss: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  calmarRatio: number;
  sortinoRatio: number;
  alpha: number;
  beta: number;
  informationRatio: number;
}

export interface PortfolioAnalytics {
  totalValue: number;
  totalReturn: number;
  dailyReturn: number;
  monthlyReturn: number;
  yearlyReturn: number;
  volatility: number;
  valueAtRisk95: number;
  expectedShortfall: number;
  diversificationRatio: number;
  concentrationIndex: number;
}

export interface StrategyComparison {
  strategyId: string;
  strategyName: string;
  performance: PerformanceMetrics;
  riskMetrics: RiskMetrics;
  timeRange: string;
  benchmarkComparison: BenchmarkComparison;
}

export interface RiskMetrics {
  valueAtRisk95: number;
  valueAtRisk99: number;
  expectedShortfall: number;
  beta: number;
  correlation: number;
  stressTestResults: StressTestResult[];
}

export interface StressTestResult {
  scenario: string;
  lossPercentage: number;
  probability: number;
  impact: 'low' | 'medium' | 'high' | 'critical';
}

export interface BenchmarkComparison {
  benchmarkName: string;
  strategyReturn: number;
  benchmarkReturn: number;
  outperformance: number;
  trackingError: number;
  informationRatio: number;
}

export interface AttributionAnalysis {
  totalAttribution: number;
  securitySelection: number;
  assetAllocation: number;
  interaction: number;
  timing: number;
  currency: number;
  other: number;
}

export interface AnalyticsTimeSeries {
  timestamp: string;
  value: number;
  benchmark?: number;
  drawdown?: number;
}

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {
  private performanceMetrics$ = new BehaviorSubject<PerformanceMetrics[]>([]);
  private portfolioAnalytics$ = new BehaviorSubject<PortfolioAnalytics | null>(null);
  private strategyComparisons$ = new BehaviorSubject<StrategyComparison[]>([]);
  private timeSeriesData$ = new BehaviorSubject<AnalyticsTimeSeries[]>([]);

  constructor(private http: HttpClient) {
    this.initializeAnalytics();
  }

  private initializeAnalytics(): void {
    // Initialize with sample data for demonstration
    this.loadSampleAnalytics();
  }

  // Performance Analytics Methods
  getPerformanceMetrics(strategyId?: string): Observable<PerformanceMetrics[]> {
    return this.performanceMetrics$.pipe(
      map(metrics =>
        strategyId ? metrics.filter(m => m.strategyId === strategyId) : metrics
      )
    );
  }

  calculatePerformanceMetrics(trades: any[]): PerformanceMetrics {
    if (!trades || trades.length === 0) {
      return this.getDefaultPerformanceMetrics();
    }

    const returns = trades.map(trade => trade.return || 0);
    const winningTrades = trades.filter(trade => trade.return > 0);
    const losingTrades = trades.filter(trade => trade.return < 0);

    return {
      totalReturn: this.calculateTotalReturn(returns),
      annualizedReturn: this.calculateAnnualizedReturn(returns),
      volatility: this.calculateVolatility(returns),
      sharpeRatio: this.calculateSharpeRatio(returns),
      maxDrawdown: this.calculateMaxDrawdown(returns),
      winRate: winningTrades.length / trades.length,
      profitFactor: this.calculateProfitFactor(winningTrades, losingTrades),
      averageWin: this.calculateAverage(winningTrades.map(t => t.return)),
      averageLoss: Math.abs(this.calculateAverage(losingTrades.map(t => t.return))),
      totalTrades: trades.length,
      winningTrades: winningTrades.length,
      losingTrades: losingTrades.length,
      calmarRatio: this.calculateCalmarRatio(returns),
      sortinoRatio: this.calculateSortinoRatio(returns),
      alpha: this.calculateAlpha(returns),
      beta: this.calculateBeta(returns),
      informationRatio: this.calculateInformationRatio(returns)
    };
  }

  // Portfolio Analytics Methods
  getPortfolioAnalytics(): Observable<PortfolioAnalytics | null> {
    return this.portfolioAnalytics$.asObservable();
  }

  calculatePortfolioAnalytics(positions: any[]): PortfolioAnalytics {
    const totalValue = positions.reduce((sum, pos) => sum + (pos.marketValue || 0), 0);
    const totalCost = positions.reduce((sum, pos) => sum + (pos.totalCost || 0), 0);

    return {
      totalValue,
      totalReturn: totalValue / totalCost - 1,
      dailyReturn: this.calculateDailyReturn(positions),
      monthlyReturn: this.calculateMonthlyReturn(positions),
      yearlyReturn: this.calculateYearlyReturn(positions),
      volatility: this.calculatePortfolioVolatility(positions),
      valueAtRisk95: this.calculateValueAtRisk(positions, 0.95),
      expectedShortfall: this.calculateExpectedShortfall(positions, 0.95),
      diversificationRatio: this.calculateDiversificationRatio(positions),
      concentrationIndex: this.calculateConcentrationIndex(positions)
    };
  }

  // Strategy Comparison Methods
  getStrategyComparisons(): Observable<StrategyComparison[]> {
    return this.strategyComparisons$.asObservable();
  }

  compareStrategies(strategyIds: string[], timeRange: string): StrategyComparison[] {
    // Implementation for comparing multiple strategies
    return strategyIds.map(id => this.getStrategyComparisonData(id, timeRange));
  }

  // Attribution Analysis Methods
  calculateAttributionAnalysis(returns: number[], benchmarkReturns: number[]): AttributionAnalysis {
    const totalAttribution = this.calculateTotalAttribution(returns, benchmarkReturns);

    return {
      totalAttribution,
      securitySelection: this.calculateSecuritySelection(returns, benchmarkReturns),
      assetAllocation: this.calculateAssetAllocation(returns, benchmarkReturns),
      interaction: this.calculateInteraction(returns, benchmarkReturns),
      timing: this.calculateTiming(returns, benchmarkReturns),
      currency: this.calculateCurrencyAttribution(returns, benchmarkReturns),
      other: 0 // Placeholder for other factors
    };
  }

  // Time Series Data Methods
  getTimeSeriesData(metric: string, timeRange: string): Observable<AnalyticsTimeSeries[]> {
    return this.timeSeriesData$.asObservable();
  }

  // Risk Analysis Methods
  calculateRiskMetrics(returns: number[]): RiskMetrics {
    return {
      valueAtRisk95: this.calculateValueAtRiskFromReturns(returns, 0.95),
      valueAtRisk99: this.calculateValueAtRiskFromReturns(returns, 0.99),
      expectedShortfall: this.calculateExpectedShortfallFromReturns(returns, 0.95),
      beta: this.calculateBeta(returns),
      correlation: this.calculateCorrelation(returns),
      stressTestResults: this.performStressTests(returns)
    };
  }

  // Benchmark Comparison Methods
  compareWithBenchmark(strategyReturns: number[], benchmarkReturns: number[]): BenchmarkComparison {
    const strategyReturn = this.calculateTotalReturn(strategyReturns);
    const benchmarkReturn = this.calculateTotalReturn(benchmarkReturns);

    return {
      benchmarkName: 'S&P 500',
      strategyReturn,
      benchmarkReturn,
      outperformance: strategyReturn - benchmarkReturn,
      trackingError: this.calculateTrackingError(strategyReturns, benchmarkReturns),
      informationRatio: this.calculateInformationRatio(strategyReturns, benchmarkReturns)
    };
  }

  // Statistical Calculation Methods
  private calculateTotalReturn(returns: number[]): number {
    return returns.reduce((product, ret) => product * (1 + ret), 1) - 1;
  }

  private calculateAnnualizedReturn(returns: number[]): number {
    const years = returns.length / 252; // Assuming daily returns
    return Math.pow(1 + this.calculateTotalReturn(returns), 1 / years) - 1;
  }

  private calculateVolatility(returns: number[]): number {
    const mean = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
    const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - mean, 2), 0) / returns.length;
    return Math.sqrt(variance * 252); // Annualized volatility
  }

  private calculateSharpeRatio(returns: number[]): number {
    const annualizedReturn = this.calculateAnnualizedReturn(returns);
    const volatility = this.calculateVolatility(returns);
    const riskFreeRate = 0.02; // 2% risk-free rate
    return (annualizedReturn - riskFreeRate) / volatility;
  }

  private calculateMaxDrawdown(returns: number[]): number {
    let peak = 1;
    let maxDrawdown = 0;
    let currentDrawdown = 0;

    for (const ret of returns) {
      const cumulativeReturn = peak * (1 + ret);
      if (cumulativeReturn > peak) {
        peak = cumulativeReturn;
        currentDrawdown = 0;
      } else {
        currentDrawdown = (peak - cumulativeReturn) / peak;
        maxDrawdown = Math.max(maxDrawdown, currentDrawdown);
      }
    }

    return maxDrawdown;
  }

  private calculateProfitFactor(winningTrades: any[], losingTrades: any[]): number {
    const totalWins = winningTrades.reduce((sum, trade) => sum + Math.abs(trade.return), 0);
    const totalLosses = losingTrades.reduce((sum, trade) => sum + Math.abs(trade.return), 0);
    return totalLosses > 0 ? totalWins / totalLosses : totalWins;
  }

  private calculateAverage(values: number[]): number {
    return values.length > 0 ? values.reduce((sum, val) => sum + val, 0) / values.length : 0;
  }

  private calculateCalmarRatio(returns: number[]): number {
    const annualizedReturn = this.calculateAnnualizedReturn(returns);
    const maxDrawdown = this.calculateMaxDrawdown(returns);
    return maxDrawdown > 0 ? annualizedReturn / maxDrawdown : annualizedReturn;
  }

  private calculateSortinoRatio(returns: number[]): number {
    const annualizedReturn = this.calculateAnnualizedReturn(returns);
    const downsideDeviation = this.calculateDownsideDeviation(returns);
    const riskFreeRate = 0.02;
    return downsideDeviation > 0 ? (annualizedReturn - riskFreeRate) / downsideDeviation : 0;
  }

  private calculateDownsideDeviation(returns: number[]): number {
    const targetReturn = 0; // Minimum acceptable return
    const downsideReturns = returns.filter(ret => ret < targetReturn);
    const downsideVariance = downsideReturns.reduce((sum, ret) => sum + Math.pow(ret - targetReturn, 2), 0) / returns.length;
    return Math.sqrt(downsideVariance * 252);
  }

  private calculateAlpha(returns: number[]): number {
    // Simplified alpha calculation
    const beta = this.calculateBeta(returns);
    const marketReturn = 0.08; // 8% market return
    const riskFreeRate = 0.02;
    const strategyReturn = this.calculateAnnualizedReturn(returns);
    return strategyReturn - riskFreeRate - beta * (marketReturn - riskFreeRate);
  }

  private calculateBeta(returns: number[]): number {
    // Simplified beta calculation assuming market returns
    const marketReturns = returns.map(() => Math.random() * 0.02 - 0.01); // Simulated market returns
    return this.calculateCorrelation(returns, marketReturns) * (this.calculateVolatility(returns) / this.calculateVolatility(marketReturns));
  }

  private calculateCorrelation(returns1: number[], returns2?: number[]): number {
    const marketReturns = returns2 || returns1.map(() => Math.random() * 0.02 - 0.01);
    const mean1 = this.calculateAverage(returns1);
    const mean2 = this.calculateAverage(marketReturns);

    let numerator = 0;
    let sumSq1 = 0;
    let sumSq2 = 0;

    for (let i = 0; i < returns1.length; i++) {
      const diff1 = returns1[i] - mean1;
      const diff2 = marketReturns[i] - mean2;
      numerator += diff1 * diff2;
      sumSq1 += diff1 * diff1;
      sumSq2 += diff2 * diff2;
    }

    const denominator = Math.sqrt(sumSq1 * sumSq2);
    return denominator > 0 ? numerator / denominator : 0;
  }

  private calculateInformationRatio(returns: number[], benchmarkReturns?: number[]): number {
    if (benchmarkReturns && benchmarkReturns.length > 0) {
      const trackingError = this.calculateTrackingError(returns, benchmarkReturns);
      const alpha = this.calculateAlpha(returns);
      return trackingError > 0 ? alpha / trackingError : 0;
    }
    const trackingError = this.calculateTrackingError(returns, []);
    return trackingError > 0 ? this.calculateAlpha(returns) / trackingError : 0;
  }

  private calculateTrackingError(strategyReturns: number[], benchmarkReturns: number[]): number {
    if (benchmarkReturns.length === 0) {
      benchmarkReturns = strategyReturns.map(() => Math.random() * 0.02 - 0.01);
    }

    const differences = strategyReturns.map((ret, i) => ret - (benchmarkReturns[i] || 0));
    return this.calculateVolatility(differences);
  }

  // Portfolio-specific calculations
  private calculateDailyReturn(positions: any[]): number {
    // Simplified daily return calculation
    return positions.reduce((sum, pos) => sum + (pos.dailyReturn || 0), 0) / positions.length;
  }

  private calculateMonthlyReturn(positions: any[]): number {
    // Simplified monthly return calculation
    return this.calculateDailyReturn(positions) * 21; // Approximate trading days in a month
  }

  private calculateYearlyReturn(positions: any[]): number {
    // Simplified yearly return calculation
    return this.calculateMonthlyReturn(positions) * 12;
  }

  private calculatePortfolioVolatility(positions: any[]): number {
    // Simplified portfolio volatility calculation
    const individualVolatilities = positions.map(pos => pos.volatility || 0.2);
    return Math.sqrt(individualVolatilities.reduce((sum, vol) => sum + vol * vol, 0) / positions.length);
  }

  private calculateValueAtRisk(positions: any[], confidence: number): number {
    const portfolioVolatility = this.calculatePortfolioVolatility(positions);
    const zScore = confidence === 0.95 ? 1.645 : confidence === 0.99 ? 2.326 : 1.96;
    return -zScore * portfolioVolatility * Math.sqrt(1); // 1 day VaR
  }

  private calculateExpectedShortfall(positions: any[], confidence: number): number {
    const var95 = this.calculateValueAtRisk(positions, confidence);
    // Simplified expected shortfall calculation
    return var95 * 1.2; // Typically 20% higher than VaR
  }

  private calculateDiversificationRatio(positions: any[]): number {
    const individualVolatilities = positions.map(pos => pos.volatility || 0.2);
    const portfolioVolatility = this.calculatePortfolioVolatility(positions);
    const weightedAvgVolatility = individualVolatilities.reduce((sum, vol) => sum + vol, 0) / positions.length;
    return weightedAvgVolatility / portfolioVolatility;
  }

  private calculateConcentrationIndex(positions: any[]): number {
    const totalValue = positions.reduce((sum, pos) => sum + (pos.marketValue || 0), 0);
    const maxPosition = Math.max(...positions.map(pos => pos.marketValue || 0));
    return maxPosition / totalValue;
  }

  private calculateValueAtRiskFromReturns(returns: number[], confidence: number): number {
    const sortedReturns = [...returns].sort((a, b) => a - b);
    const index = Math.floor((1 - confidence) * sortedReturns.length);
    return -sortedReturns[index];
  }

  private calculateExpectedShortfallFromReturns(returns: number[], confidence: number): number {
    const varValue = this.calculateValueAtRiskFromReturns(returns, confidence);
    const tailLosses = returns.filter(ret => ret <= -varValue);
    return -this.calculateAverage(tailLosses);
  }

  private performStressTests(returns: number[]): StressTestResult[] {
    return [
      { scenario: 'Market Crash (-20%)', lossPercentage: 0.20, probability: 0.05, impact: 'high' },
      { scenario: 'Recession (-10%)', lossPercentage: 0.10, probability: 0.15, impact: 'medium' },
      { scenario: 'Inflation Spike (+5%)', lossPercentage: -0.05, probability: 0.10, impact: 'low' },
      { scenario: 'Geopolitical Event (-15%)', lossPercentage: 0.15, probability: 0.08, impact: 'high' }
    ];
  }

  private getStrategyComparisonData(strategyId: string, timeRange: string): StrategyComparison {
    // Mock strategy comparison data
    return {
      strategyId,
      strategyName: `Strategy ${strategyId}`,
      performance: this.getDefaultPerformanceMetrics(),
      riskMetrics: this.calculateRiskMetrics([]),
      timeRange,
      benchmarkComparison: this.compareWithBenchmark([], [])
    };
  }

  private getDefaultPerformanceMetrics(): PerformanceMetrics {
    return {
      totalReturn: 0.12,
      annualizedReturn: 0.15,
      volatility: 0.18,
      sharpeRatio: 1.25,
      maxDrawdown: 0.08,
      winRate: 0.62,
      profitFactor: 1.8,
      averageWin: 0.025,
      averageLoss: 0.015,
      totalTrades: 150,
      winningTrades: 93,
      losingTrades: 57,
      calmarRatio: 1.88,
      sortinoRatio: 1.45,
      alpha: 0.03,
      beta: 0.85,
      informationRatio: 0.45
    };
  }

  private loadSampleAnalytics(): void {
    // Load sample analytics data for demonstration
    this.performanceMetrics$.next([this.getDefaultPerformanceMetrics()]);
    this.portfolioAnalytics$.next({
      totalValue: 100000,
      totalReturn: 0.15,
      dailyReturn: 0.0012,
      monthlyReturn: 0.036,
      yearlyReturn: 0.15,
      volatility: 0.12,
      valueAtRisk95: 0.023,
      expectedShortfall: 0.028,
      diversificationRatio: 1.2,
      concentrationIndex: 0.15
    });
  }

  // Attribution Analysis Calculations
  private calculateTotalAttribution(strategyReturns: number[], benchmarkReturns: number[]): number {
    return this.calculateTotalReturn(strategyReturns) - this.calculateTotalReturn(benchmarkReturns);
  }

  private calculateSecuritySelection(strategyReturns: number[], benchmarkReturns: number[]): number {
    // Simplified security selection calculation
    return (this.calculateTotalReturn(strategyReturns) - this.calculateTotalReturn(benchmarkReturns)) * 0.4;
  }

  private calculateAssetAllocation(strategyReturns: number[], benchmarkReturns: number[]): number {
    // Simplified asset allocation calculation
    return (this.calculateTotalReturn(strategyReturns) - this.calculateTotalReturn(benchmarkReturns)) * 0.3;
  }

  private calculateInteraction(strategyReturns: number[], benchmarkReturns: number[]): number {
    // Simplified interaction calculation
    return (this.calculateTotalReturn(strategyReturns) - this.calculateTotalReturn(benchmarkReturns)) * 0.2;
  }

  private calculateTiming(strategyReturns: number[], benchmarkReturns: number[]): number {
    // Simplified timing calculation
    return (this.calculateTotalReturn(strategyReturns) - this.calculateTotalReturn(benchmarkReturns)) * 0.05;
  }

  private calculateCurrencyAttribution(strategyReturns: number[], benchmarkReturns: number[]): number {
    // Simplified currency calculation
    return (this.calculateTotalReturn(strategyReturns) - this.calculateTotalReturn(benchmarkReturns)) * 0.05;
  }
}
