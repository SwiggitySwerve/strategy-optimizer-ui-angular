import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface PositionRisk {
  id: string;
  symbol: string;
  quantity: number;
  currentPosition: number;
  currentPrice: number;
  marketValue: number;
  unrealizedPnL: number;
  var95: number;
  exposure: number;
  volatility: number;
  averagePrice?: number;
  marginRequired?: number;
  stopLossPrice?: number;
  takeProfitPrice?: number;
  lastUpdate?: string;
}

export interface PortfolioRisk {
  totalValue: number;
  totalMargin?: number;
  availableMargin?: number;
  dailyPnL: number;
  var95: number;
  exposure: number;
  cvar95?: number;
  sharpeRatio?: number;
  maxDrawdown?: number;
  correlationMatrix?: any;
  riskMetrics?: any;
  lastUpdate?: string;
}

export interface RiskAlert {
  id: string;
  type: 'warning' | 'error' | 'info';
  message: string;
  severity: 'low' | 'medium' | 'high';
  timestamp: string;
  acknowledged: boolean;
  actionRequired: boolean;
}

export interface ComplianceRule {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  condition: {
    operator: 'equals' | 'greater_than' | 'less_than' | 'contains' | 'in_range';
    value: any;
    field: string;
  };
  action: {
    type: 'alert' | 'block' | 'notify';
    parameters: any;
  };
}

export interface RiskLimits {
  maxPositionSize: number;
  maxDrawdown: number;
  maxDailyLoss: number;
  maxLeverage: number;
  maxConcentration: number;
  maxCorrelation: number;
  stopLossThreshold: number;
  takeProfitThreshold: number;
  maxPortfolioValue?: number;
  maxDrawdownPercent?: number;
  maxVar95?: number;
  maxSinglePositionPercent?: number;
  maxConcentrationPercent?: number;
  maxVolatility?: number;
}

@Injectable({
  providedIn: 'root'
})
export class RiskManagementWrapperService {
  private positionRisks$ = new BehaviorSubject<PositionRisk[]>([]);
  private portfolioRisk$ = new BehaviorSubject<PortfolioRisk | null>(null);
  private riskAlerts$ = new BehaviorSubject<RiskAlert[]>([]);
  private complianceRules$ = new BehaviorSubject<ComplianceRule[]>([]);
  private riskLimits$ = new BehaviorSubject<RiskLimits>({
    maxPositionSize: 1000000,
    maxDrawdown: 100000,
    maxDailyLoss: 50000,
    maxLeverage: 3,
    maxConcentration: 25,
    maxCorrelation: 0.7,
    stopLossThreshold: 10,
    takeProfitThreshold: 20
  });

  constructor() {
    this.initializeSampleData();
  }

  // Position Risk Methods
  getPositionRisks(): Observable<PositionRisk[]> {
    return this.positionRisks$.asObservable();
  }

  getPortfolioRisk(): Observable<PortfolioRisk | null> {
    return this.portfolioRisk$.asObservable();
  }

  // Risk Alerts Methods
  getRiskAlerts(): Observable<RiskAlert[]> {
    return this.riskAlerts$.asObservable();
  }

  acknowledgeAlert(alertId: string): void {
    const alerts = this.riskAlerts$.value;
    const updatedAlerts = alerts.map(alert =>
      alert.id === alertId ? { ...alert, acknowledged: true } : alert
    );
    this.riskAlerts$.next(updatedAlerts);
  }

  acknowledgeAllAlerts(): void {
    const alerts = this.riskAlerts$.value;
    const updatedAlerts = alerts.map(alert => ({ ...alert, acknowledged: true }));
    this.riskAlerts$.next(updatedAlerts);
  }

  clearAlert(alertId: string): void {
    const alerts = this.riskAlerts$.value;
    const updatedAlerts = alerts.filter(alert => alert.id !== alertId);
    this.riskAlerts$.next(updatedAlerts);
  }

  // Compliance Rules Methods
  getComplianceRules(): Observable<ComplianceRule[]> {
    return this.complianceRules$.asObservable();
  }

  addComplianceRule(rule: ComplianceRule): void {
    const rules = this.complianceRules$.value;
    this.complianceRules$.next([...rules, rule]);
  }

  toggleComplianceRule(ruleId: string): void {
    const rules = this.complianceRules$.value;
    const updatedRules = rules.map(rule =>
      rule.id === ruleId ? { ...rule, enabled: !rule.enabled } : rule
    );
    this.complianceRules$.next(updatedRules);
  }

  // Risk Limits Methods
  getRiskLimits(): Observable<RiskLimits> {
    return this.riskLimits$.asObservable();
  }

  updateRiskLimits(limits: RiskLimits): void {
    this.riskLimits$.next(limits);
  }

  saveRiskLimits(): void {
    // Implementation for saving risk limits
    console.log('Saving risk limits:', this.riskLimits$.value);
  }

  resetRiskLimits(): void {
    this.riskLimits$.next({
      maxPositionSize: 1000000,
      maxDrawdown: 100000,
      maxDailyLoss: 50000,
      maxLeverage: 3,
      maxConcentration: 25,
      maxCorrelation: 0.7,
      stopLossThreshold: 10,
      takeProfitThreshold: 20
    });
  }

  // Sample Position Methods
  addSamplePosition(): void {
    const samplePosition: PositionRisk = {
      id: Date.now().toString(),
      symbol: 'AAPL',
      quantity: 100,
      currentPosition: 100,
      currentPrice: 150.00,
      marketValue: 15000,
      unrealizedPnL: 500,
      var95: 1200,
      exposure: 15000,
      volatility: 0.25,
      averagePrice: 145.00,
      marginRequired: 3000,
      stopLossPrice: 140.00,
      takeProfitPrice: 160.00,
      lastUpdate: new Date().toISOString()
    };

    const positions = this.positionRisks$.value;
    this.positionRisks$.next([...positions, samplePosition]);
  }

  // Risk Calculation Methods
  calculatePortfolioRisk(positions: PositionRisk[]): PortfolioRisk {
    const totalValue = positions.reduce((sum, pos) => sum + pos.marketValue, 0);
    const totalUnrealizedPnL = positions.reduce((sum, pos) => sum + pos.unrealizedPnL, 0);
    const totalVar95 = positions.reduce((sum, pos) => sum + pos.var95, 0);

    return {
      totalValue,
      dailyPnL: totalUnrealizedPnL,
      var95: totalVar95,
      exposure: totalValue,
      lastUpdate: new Date().toISOString()
    };
  }

  // Chart Data for Risk Analysis
  getPortfolioChartData(): any[] {
    return [
      {
        name: 'Portfolio Risk',
        series: [
          { name: 'VaR 95%', value: 50000 },
          { name: 'Expected Shortfall', value: 75000 },
          { name: 'Stress Test', value: 100000 }
        ]
      }
    ];
  }

  // Risk Report Export
  exportRiskReport(): void {
    console.log('Exporting risk report...');
  }

  // View/Edit Position Methods
  viewPosition(symbol: string): void {
    console.log('Viewing position:', symbol);
  }

  editPosition(symbol: string): void {
    console.log('Editing position:', symbol);
  }

  closePosition(symbol: string): void {
    console.log('Closing position:', symbol);
    const positions = this.positionRisks$.value;
    const updatedPositions = positions.filter(pos => pos.symbol !== symbol);
    this.positionRisks$.next(updatedPositions);
  }

  private initializeSampleData(): void {
    // Initialize with sample data
    const samplePositions: PositionRisk[] = [
      {
        id: '1',
        symbol: 'AAPL',
        quantity: 100,
        currentPosition: 100,
        currentPrice: 150.00,
        marketValue: 15000,
        unrealizedPnL: 500,
        var95: 1200,
        exposure: 15000,
        volatility: 0.25
      },
      {
        id: '2',
        symbol: 'GOOGL',
        quantity: 50,
        currentPosition: 50,
        currentPrice: 2500.00,
        marketValue: 125000,
        unrealizedPnL: 2500,
        var95: 10000,
        exposure: 125000,
        volatility: 0.30
      }
    ];

    const sampleAlerts: RiskAlert[] = [
      {
        id: '1',
        type: 'warning',
        message: 'Portfolio VaR exceeds threshold',
        severity: 'medium',
        timestamp: new Date().toISOString(),
        acknowledged: false,
        actionRequired: true
      }
    ];

    const sampleRules: ComplianceRule[] = [
      {
        id: '1',
        name: 'Position Size Limit',
        description: 'Maximum position size cannot exceed 25% of portfolio',
        enabled: true,
        condition: {
          operator: 'greater_than',
          value: 25,
          field: 'positionSizePercent'
        },
        action: {
          type: 'alert',
          parameters: { message: 'Position size limit exceeded' }
        }
      }
    ];

    this.positionRisks$.next(samplePositions);
    this.riskAlerts$.next(sampleAlerts);
    this.complianceRules$.next(sampleRules);

    // Calculate initial portfolio risk
    const portfolioRisk = this.calculatePortfolioRisk(samplePositions);
    this.portfolioRisk$.next(portfolioRisk);
  }
}