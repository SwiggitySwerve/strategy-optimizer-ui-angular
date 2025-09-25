import { Observable } from 'rxjs';

export type StrategyCategory = 'trend' | 'mean-reversion' | 'momentum' | 'breakout' | 'arbitrage';
export type StrategyComplexity = 'simple' | 'medium' | 'complex';
export type StrategyRiskLevel = 'low' | 'medium' | 'high';

export type StrategyGenerationMethod = 'genetic' | 'ml' | 'rule-based' | 'template';

export type StrategyParameterType = 'number' | 'boolean' | 'string' | 'select';
export type StrategyParameterValue = number | boolean | string;

interface StrategyParameterBase<TType extends StrategyParameterType, TValue extends StrategyParameterValue> {
  name: string;
  type: TType;
  defaultValue: TValue;
  description: string;
}

export interface NumberStrategyParameter extends StrategyParameterBase<'number', number> {
  min: number;
  max: number;
  step?: number;
}

export interface BooleanStrategyParameter extends StrategyParameterBase<'boolean', boolean> {}

export interface StringStrategyParameter extends StrategyParameterBase<'string', string> {}

export interface SelectStrategyParameter extends StrategyParameterBase<'select', string> {
  options: string[];
}

export type StrategyParameter =
  | NumberStrategyParameter
  | BooleanStrategyParameter
  | StringStrategyParameter
  | SelectStrategyParameter;

export interface StrategyNode {
  id: string;
  type: 'indicator' | 'condition' | 'action' | 'data';
  position: { x: number; y: number };
  data: Record<string, StrategyParameterValue>;
  inputs: string[];
  outputs: string[];
}

export interface StrategyConnection {
  id: string;
  source: string;
  target: string;
  sourceHandle: string;
  targetHandle: string;
}

export interface StrategyTemplate {
  id: string;
  name: string;
  description: string;
  category: StrategyCategory;
  complexity: StrategyComplexity;
  riskLevel: StrategyRiskLevel;
  expectedReturn: number;
  parameters: StrategyParameter[];
  nodes: StrategyNode[];
  connections: StrategyConnection[];
}

export interface StrategyPerformancePrediction {
  return: number;
  risk: number;
  sharpeRatio: number;
}

export interface GeneratedStrategy {
  id: string;
  name: string;
  description: string;
  generationMethod: StrategyGenerationMethod;
  confidence: number;
  expectedPerformance: StrategyPerformancePrediction;
  strategy: StrategyTemplate;
}

export interface OptimizationGoals {
  maximizeReturn: boolean;
  minimizeRisk: boolean;
  maximizeSharpeRatio: boolean;
  ensureRobustness: boolean;
  targetRiskLevel: StrategyRiskLevel;
}

export interface StrategyImprovement {
  type: 'parameter' | 'structure' | 'logic';
  description: string;
  impact: number;
  confidence: number;
}

export interface OptimizationPerformance {
  originalScore: number;
  optimizedScore: number;
  improvement: number;
  stability: number;
  robustness: number;
}

export interface OptimizedParameter {
  name: string;
  originalValue: StrategyParameterValue;
  optimizedValue: StrategyParameterValue;
  improvement: number;
}

export interface OptimizationResult {
  originalStrategy: StrategyTemplate;
  optimizedStrategy: StrategyTemplate;
  improvements: StrategyImprovement[];
  performance: OptimizationPerformance;
  parameters: OptimizedParameter[];
}

export interface MarketConditions {
  volatility: StrategyRiskLevel;
  trend: 'bull' | 'bear' | 'sideways';
  marketCap: 'small' | 'mid' | 'large';
  sector: string;
  timeframe: string;
}

export interface MarketDataPoint {
  date: Date;
  price: number;
  volume: number;
}

export interface StrategyValidation {
  strategyId: string;
  isValid: boolean;
  score: number;
  issues: ValidationIssue[];
  recommendations: string[];
  riskAssessment: RiskAssessment;
}

export interface ValidationIssue {
  severity: 'low' | 'medium' | 'high' | 'critical';
  type: 'logic' | 'parameter' | 'performance' | 'risk';
  message: string;
  suggestion: string;
}

export interface RiskAssessment {
  overallRisk: 'low' | 'medium' | 'high' | 'extreme';
  riskFactors: RiskFactor[];
  mitigationStrategies: string[];
}

export interface RiskFactor {
  factor: string;
  level: 'low' | 'medium' | 'high';
  description: string;
}

export interface BacktestResults {
  totalReturn: number;
  winRate: number;
  maxDrawdown: number;
  sharpeRatio: number;
  totalTrades: number;
  period: string;
}

export interface RiskMetrics {
  volatility: number;
  valueAtRisk95: number;
  beta: number;
  correlation: number;
}

export interface RobustnessAnalysis {
  stability: number;
  sensitivity: number;
  adaptability: number;
  consistency: number;
}

export interface MarketConditionAnalysis {
  trend: 'bullish' | 'bearish';
  volatility: 'low' | 'medium' | 'high';
  momentum: 'positive' | 'negative';
}

export interface PerformanceAnalysis {
  strategyId: string;
  backtestResults: BacktestResults;
  riskMetrics: RiskMetrics;
  robustness: RobustnessAnalysis;
  marketConditions: MarketConditionAnalysis;
}

export interface StrategyCustomizations {
  parameters?: Record<string, StrategyParameterValue>;
}

export interface StrategyTemplateProvider {
  getStrategyTemplates(): Observable<StrategyTemplate[]>;
  getStrategyTemplateById(id: string): Observable<StrategyTemplate | null>;
}

