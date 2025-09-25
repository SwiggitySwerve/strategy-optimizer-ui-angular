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
  lastUpdate: string;
}

export interface PortfolioRisk {
  totalValue: number;
  totalExposure: number;
  totalMargin: number;
  availableMargin: number;
  currentDrawdown: number;
  dailyPnL: number;
  dailyReturn: number;
  volatility: number;
  var95: number;
  cvar95: number;
  sharpeRatio: number;
  maxDrawdown: number;
  correlationMatrix: { [symbol: string]: { [symbol: string]: number } };
  riskMetrics: RiskMetrics;
  lastUpdate: string;
}

export interface RiskMetrics {
  beta: number;
  alpha: number;
  sharpeRatio: number;
  maxDrawdown: number;
  informationRatio: number;
  treynorRatio: number;
  sortinoRatio: number;
  calmarRatio: number;
  ulcerIndex: number;
  gainToPainRatio: number;
  payoffRatio: number;
  profitFactor: number;
  recoveryFactor: number;
  riskOfRuin: number;
}

export interface RiskAlert {
  id: string;
  type: 'warning' | 'critical' | 'info';
  category: 'position' | 'portfolio' | 'compliance' | 'system';
  message: string;
  severity: number; // 1-10
  timestamp: string;
  acknowledged: boolean;
  actionRequired: boolean;
  suggestedActions: string[];
}

export interface ComplianceRule {
  id: string;
  name: string;
  description: string;
  category: 'position' | 'risk' | 'trading' | 'regulatory';
  enabled: boolean;
  conditions: ComplianceCondition[];
  actions: ComplianceAction[];
  priority: number;
}

export interface ComplianceCondition {
  field: string;
  operator: 'equals' | 'greater_than' | 'less_than' | 'contains' | 'in_range';
  value: any;
  threshold?: number;
}

export interface ComplianceAction {
  type: 'alert' | 'block' | 'reduce' | 'close' | 'notify';
  parameters: { [key: string]: any };
}
