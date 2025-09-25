import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface RiskLimits {
  maxPositionSize: number;
  maxDrawdown: number;
  maxDailyLoss: number;
  maxLeverage: number;
  maxConcentration: number;
  maxCorrelation: number;
  stopLossThreshold: number;
  takeProfitThreshold: number;
}

export interface PositionRisk {
  symbol: string;
  currentPosition: number;
  averagePrice: number;
  marketValue: number;
  unrealizedPnl: number;
  marginRequired: number;
  riskExposure: number;
  stopLossPrice: number;
  takeProfitPrice: number;
  lastUpdate: Date;
}

export interface PortfolioRisk {
  totalValue: number;
  dailyReturn: number;
  currentDrawdown: number;
  volatility: number;
  sharpeRatio: number;
  maxDrawdown: number;
  var95: number;
  cvar95: number;
}

export interface RiskAlert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  category: string;
  message: string;
  severity: number;
  timestamp: Date;
  acknowledged: boolean;
  suggestedActions: string[];
}

export interface ComplianceRule {
  id: string;
  name: string;
  description: string;
  category: string;
  conditions: Array<{
    field: string;
    operator: string;
    value: any;
  }>;
  actions: Array<{
    type: string;
    parameters: any;
  }>;
  priority: number;
  enabled: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class RiskCalculationService {
  private riskLimitsSubject = new BehaviorSubject<RiskLimits>(this.getDefaultRiskLimits());
  private positionRisksSubject = new BehaviorSubject<PositionRisk[]>([]);
  private portfolioRiskSubject = new BehaviorSubject<PortfolioRisk | null>(null);
  private riskAlertsSubject = new BehaviorSubject<RiskAlert[]>([]);
  private complianceRulesSubject = new BehaviorSubject<ComplianceRule[]>([]);

  public readonly riskLimits = this.riskLimitsSubject.asObservable();
  public readonly positionRisks = this.positionRisksSubject.asObservable();
  public readonly portfolioRisk = this.portfolioRiskSubject.asObservable();
  public readonly riskAlerts = this.riskAlertsSubject.asObservable();
  public readonly complianceRules = this.complianceRulesSubject.asObservable();

  constructor() {
    this.initializeData();
  }

  private initializeData(): void {
    // Initialize with sample data
    this.addSamplePositions();
    this.initializeComplianceRules();
    this.calculatePortfolioRisk();
  }

  // Risk Limits Management
  updateRiskLimits(limits: RiskLimits): void {
    this.riskLimitsSubject.next(limits);
    this.validateRiskLimits(limits);
  }

  private validateRiskLimits(limits: RiskLimits): void {
    const alerts: RiskAlert[] = [];
    
    // Check if current portfolio exceeds new limits
    const currentPortfolio = this.portfolioRiskSubject.value;
    if (currentPortfolio) {
      if (currentPortfolio.currentDrawdown > limits.maxDrawdown) {
        alerts.push(this.createRiskAlert('critical', 'drawdown', 
          `Current drawdown (${currentPortfolio.currentDrawdown.toFixed(2)}%) exceeds limit (${limits.maxDrawdown}%)`,
          9, ['Reduce position sizes', 'Implement stop losses']));
      }
    }

    if (alerts.length > 0) {
      this.addRiskAlerts(alerts);
    }
  }

  // Position Management
  addPosition(position: Omit<PositionRisk, 'lastUpdate'>): void {
    const newPosition: PositionRisk = {
      ...position,
      lastUpdate: new Date()
    };
    
    const currentPositions = this.positionRisksSubject.value;
    const updatedPositions = [...currentPositions, newPosition];
    this.positionRisksSubject.next(updatedPositions);
    
    this.calculatePortfolioRisk();
    this.validatePositionRisk(newPosition);
  }

  removePosition(symbol: string): void {
    const currentPositions = this.positionRisksSubject.value;
    const updatedPositions = currentPositions.filter(p => p.symbol !== symbol);
    this.positionRisksSubject.next(updatedPositions);
    
    this.calculatePortfolioRisk();
  }

  private addSamplePositions(): void {
    const samplePositions = [
      {
        symbol: 'AAPL',
        currentPosition: 1000,
        averagePrice: 150.00,
        marketValue: 150000,
        unrealizedPnl: 5000,
        marginRequired: 15000,
        riskExposure: 150000,
        stopLossPrice: 135.00,
        takeProfitPrice: 165.00
      },
      {
        symbol: 'GOOGL',
        currentPosition: 500,
        averagePrice: 2800.00,
        marketValue: 1400000,
        unrealizedPnl: -20000,
        marginRequired: 140000,
        riskExposure: 1400000,
        stopLossPrice: 2520.00,
        takeProfitPrice: 3080.00
      },
      {
        symbol: 'TSLA',
        currentPosition: 2000,
        averagePrice: 200.00,
        marketValue: 400000,
        unrealizedPnl: 30000,
        marginRequired: 40000,
        riskExposure: 400000,
        stopLossPrice: 180.00,
        takeProfitPrice: 220.00
      }
    ];

    samplePositions.forEach(pos => this.addPosition(pos));
  }

  // Portfolio Risk Calculation
  private calculatePortfolioRisk(): void {
    const positions = this.positionRisksSubject.value;
    if (positions.length === 0) {
      this.portfolioRiskSubject.next(null);
      return;
    }

    const totalValue = positions.reduce((sum, pos) => sum + pos.marketValue, 0);
    const totalPnl = positions.reduce((sum, pos) => sum + pos.unrealizedPnl, 0);
    const dailyReturn = (totalPnl / totalValue) * 100;
    
    // Calculate drawdown (simplified)
    const currentDrawdown = Math.max(0, (totalPnl / totalValue) * 100);
    
    // Calculate volatility (simplified)
    const returns = positions.map(pos => (pos.unrealizedPnl / pos.marketValue) * 100);
    const volatility = this.calculateVolatility(returns);
    
    // Calculate Sharpe ratio (simplified)
    const riskFreeRate = 0.02; // 2% annual
    const sharpeRatio = (dailyReturn - riskFreeRate) / volatility;
    
    // Calculate VaR (simplified)
    const var95 = this.calculateVaR(returns, 0.95);
    const cvar95 = this.calculateCVaR(returns, 0.95);

    const portfolioRisk: PortfolioRisk = {
      totalValue,
      dailyReturn,
      currentDrawdown,
      volatility,
      sharpeRatio,
      maxDrawdown: Math.max(currentDrawdown, 0),
      var95,
      cvar95
    };

    this.portfolioRiskSubject.next(portfolioRisk);
  }

  private calculateVolatility(returns: number[]): number {
    if (returns.length < 2) return 0;
    
    const mean = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
    const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - mean, 2), 0) / (returns.length - 1);
    return Math.sqrt(variance);
  }

  private calculateVaR(returns: number[], confidence: number): number {
    if (returns.length === 0) return 0;
    
    const sortedReturns = [...returns].sort((a, b) => a - b);
    const index = Math.floor((1 - confidence) * sortedReturns.length);
    return sortedReturns[index] || 0;
  }

  private calculateCVaR(returns: number[], confidence: number): number {
    if (returns.length === 0) return 0;
    
    const varValue = this.calculateVaR(returns, confidence);
    const tailReturns = returns.filter(ret => ret <= varValue);
    
    if (tailReturns.length === 0) return varValue;
    return tailReturns.reduce((sum, ret) => sum + ret, 0) / tailReturns.length;
  }

  // Risk Validation
  private validatePositionRisk(position: PositionRisk): void {
    const limits = this.riskLimitsSubject.value;
    const alerts: RiskAlert[] = [];

    // Check position size
    if (position.marketValue > limits.maxPositionSize) {
      alerts.push(this.createRiskAlert('critical', 'position-size',
        `Position in ${position.symbol} exceeds max size limit`,
        8, ['Reduce position size', 'Review risk limits']));
    }

    // Check leverage
    const leverage = position.marketValue / position.marginRequired;
    if (leverage > limits.maxLeverage) {
      alerts.push(this.createRiskAlert('warning', 'leverage',
        `Position in ${position.symbol} exceeds leverage limit`,
        7, ['Reduce position size', 'Increase margin']));
    }

    // Check stop loss
    const stopLossPercent = ((position.averagePrice - position.stopLossPrice) / position.averagePrice) * 100;
    if (stopLossPercent > limits.stopLossThreshold) {
      alerts.push(this.createRiskAlert('warning', 'stop-loss',
        `Stop loss for ${position.symbol} exceeds threshold`,
        6, ['Adjust stop loss', 'Review risk parameters']));
    }

    if (alerts.length > 0) {
      this.addRiskAlerts(alerts);
    }
  }

  // Risk Alerts Management
  addRiskAlert(alert: Omit<RiskAlert, 'id' | 'timestamp'>): void {
    const newAlert: RiskAlert = {
      ...alert,
      id: this.generateId(),
      timestamp: new Date()
    };
    
    const currentAlerts = this.riskAlertsSubject.value;
    this.riskAlertsSubject.next([newAlert, ...currentAlerts]);
  }

  private addRiskAlerts(alerts: RiskAlert[]): void {
    const currentAlerts = this.riskAlertsSubject.value;
    this.riskAlertsSubject.next([...alerts, ...currentAlerts]);
  }

  acknowledgeAlert(alertId: string): void {
    const currentAlerts = this.riskAlertsSubject.value;
    const updatedAlerts = currentAlerts.map(alert => 
      alert.id === alertId ? { ...alert, acknowledged: true } : alert
    );
    this.riskAlertsSubject.next(updatedAlerts);
  }

  clearAlert(alertId: string): void {
    const currentAlerts = this.riskAlertsSubject.value;
    const updatedAlerts = currentAlerts.filter(alert => alert.id !== alertId);
    this.riskAlertsSubject.next(updatedAlerts);
  }

  private createRiskAlert(
    type: RiskAlert['type'],
    category: string,
    message: string,
    severity: number,
    suggestedActions: string[]
  ): RiskAlert {
    return {
      id: this.generateId(),
      type,
      category,
      message,
      severity,
      timestamp: new Date(),
      acknowledged: false,
      suggestedActions
    };
  }

  // Compliance Rules Management
  private initializeComplianceRules(): void {
    const defaultRules: ComplianceRule[] = [
      {
        id: 'rule-1',
        name: 'Position Size Limit',
        description: 'Ensure no single position exceeds maximum allowed size',
        category: 'position',
        conditions: [
          { field: 'marketValue', operator: 'gt', value: 1000000 }
        ],
        actions: [
          { type: 'alert', parameters: { level: 'warning' } },
          { type: 'restrict', parameters: { action: 'prevent_trade' } }
        ],
        priority: 1,
        enabled: true
      },
      {
        id: 'rule-2',
        name: 'Drawdown Protection',
        description: 'Monitor portfolio drawdown and trigger alerts',
        category: 'portfolio',
        conditions: [
          { field: 'currentDrawdown', operator: 'gt', value: 15 }
        ],
        actions: [
          { type: 'alert', parameters: { level: 'critical' } },
          { type: 'action', parameters: { action: 'reduce_exposure' } }
        ],
        priority: 2,
        enabled: true
      }
    ];

    this.complianceRulesSubject.next(defaultRules);
  }

  updateComplianceRule(ruleId: string, updates: Partial<ComplianceRule>): void {
    const currentRules = this.complianceRulesSubject.value;
    const updatedRules = currentRules.map(rule => 
      rule.id === ruleId ? { ...rule, ...updates } : rule
    );
    this.complianceRulesSubject.next(updatedRules);
  }

  // Utility Methods
  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private getDefaultRiskLimits(): RiskLimits {
    return {
      maxPositionSize: 1000000,
      maxDrawdown: 20,
      maxDailyLoss: 100000,
      maxLeverage: 3,
      maxConcentration: 25,
      maxCorrelation: 0.7,
      stopLossThreshold: 10,
      takeProfitThreshold: 20
    };
  }

  // Public Methods for External Use
  getPortfolioChartData(): any[] {
    const portfolio = this.portfolioRiskSubject.value;
    if (!portfolio) return [];

    // Generate sample chart data
    return [{
      name: 'Portfolio Value',
      series: [
        { name: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), value: portfolio.totalValue * 0.95 },
        { name: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000), value: portfolio.totalValue * 0.97 },
        { name: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), value: portfolio.totalValue * 0.96 },
        { name: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), value: portfolio.totalValue * 0.98 },
        { name: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), value: portfolio.totalValue * 1.02 },
        { name: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), value: portfolio.totalValue * 1.01 },
        { name: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), value: portfolio.totalValue * 1.03 },
        { name: new Date(), value: portfolio.totalValue }
      ]
    }];
  }

  refreshData(): void {
    // Simulate data refresh
    this.calculatePortfolioRisk();
    this.validateAllPositions();
  }

  private validateAllPositions(): void {
    const positions = this.positionRisksSubject.value;
    positions.forEach(position => this.validatePositionRisk(position));
  }
}
