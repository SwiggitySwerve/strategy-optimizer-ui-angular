export type StrategyGenerationMethod = 'template' | 'genetic' | 'ml' | 'scratch';

export type StrategyComplexity = 'simple' | 'medium' | 'complex';

export type StrategyRiskLevel = 'low' | 'medium' | 'high';

export type MarketVolatility = 'low' | 'medium' | 'high';

export type StrategyTrend = 'bull' | 'bear' | 'sideways';

export interface LabeledOption<TValue extends string> {
  label: string;
  value: TValue;
}

export interface StrategyGenerationRequest {
  method: StrategyGenerationMethod;
  templateId?: string;
  complexity: StrategyComplexity;
  riskLevel: StrategyRiskLevel;
  volatility: MarketVolatility;
  trend: StrategyTrend;
}

export interface MarketDataPoint {
  date: Date;
  price: number;
  volume: number;
}
