import { FlowNode, FlowConnection } from '../components/flow-canvas/canvas/flow-types';

export interface ExecutionContext {
  symbol: string;
  timeframe: string;
  startDate: Date;
  endDate: Date;
  initialCapital: number;
  commission: number;
  slippage: number;
  data: any[];
}

export interface ExecutionResult {
  nodeId: string;
  nodeType: string;
  output: any;
  executionTime: number;
  memoryUsage?: number;
  errors?: string[];
  warnings?: string[];
}

export interface WorkflowExecution {
  id: string;
  strategyId: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  startTime: number;
  endTime?: number;
  duration?: number;
  context: ExecutionContext;
  results: Map<string, ExecutionResult>;
  errors: string[];
  performance: WorkflowPerformance;
}

export interface WorkflowPerformance {
  totalNodes: number;
  executedNodes: number;
  failedNodes: number;
  averageExecutionTime: number;
  peakMemoryUsage: number;
  throughput: number;
  bottlenecks: string[];
}

export interface ExecutionStep {
  id: string;
  nodeId: string;
  order: number;
  dependencies: string[];
  status: 'pending' | 'ready' | 'running' | 'completed' | 'failed';
  startTime?: number;
  endTime?: number;
  result?: ExecutionResult;
  error?: string;
}

export interface DataFlow {
  sourceNodeId: string;
  targetNodeId: string;
  sourceHandle: string;
  targetHandle: string;
  data: any;
  timestamp: number;
  dataType: string;
}

export interface ExecutionPlan {
  steps: ExecutionStep[];
  dependencies: Map<string, string[]>;
  estimatedDuration: number;
  criticalPath: string[];
}

export interface MarketDataPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface BacktestConfig {
  startDate: Date;
  endDate: Date;
  initialCapital: number;
  symbol: string;
  timeframe: string;
  commission?: number;
  slippage?: number;
}

export interface BacktestResult {
  totalReturn: number;
  annualizedReturn: number;
  sharpeRatio: number;
  maxDrawdown: number;
  winRate: number;
  totalTrades: number;
  profitFactor: number;
  trades: any[];
  equityCurve: any[];
  metrics: Record<string, number>;
}
