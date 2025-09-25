export interface BacktestRequest {
  strategyId: string;
  startDate: string;
  endDate: string;
  initialCapital: number;
  commission: number;
  slippage: number;
  dataSource: 'historical' | 'live' | 'synthetic';
  symbols: string[];
  parameters?: { [key: string]: any };
}

export interface BacktestResult {
  id: string;
  strategyId: string;
  status: 'running' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  startDate: string;
  endDate: string;
  initialCapital: number;
  finalCapital: number;
  totalReturn: number;
  annualizedReturn: number;
  sharpeRatio: number;
  maxDrawdown: number;
  winRate: number;
  totalTrades: number;
  profitableTrades: number;
  averageWin: number;
  averageLoss: number;
  profitFactor: number;
  calmarRatio: number;
  sortinoRatio: number;
  beta: number;
  alpha: number;
  volatility: number;
  trades: Trade[];
  equityCurve: EquityPoint[];
  drawdownCurve: DrawdownPoint[];
  monthlyReturns: MonthlyReturn[];
  riskMetrics: RiskMetrics;
  executionTime: number;
  completedAt: string;
  error?: string;
}

export interface Trade {
  id: string;
  symbol: string;
  side: 'buy' | 'sell';
  quantity: number;
  price: number;
  timestamp: string;
  commission: number;
  slippage: number;
  pnl: number;
  cumulativePnl: number;
}

export interface EquityPoint {
  timestamp: string;
  equity: number;
  drawdown: number;
  return: number;
}

export interface DrawdownPoint {
  timestamp: string;
  drawdown: number;
  peak: number;
  valley: number;
}

export interface MonthlyReturn {
  month: string;
  return: number;
  cumulativeReturn: number;
}

export interface RiskMetrics {
  valueAtRisk: number;
  conditionalValueAtRisk: number;
  downsideDeviation: number;
  informationRatio: number;
  treynorRatio: number;
  jensenAlpha: number;
  ulcerIndex: number;
  gainToPainRatio: number;
}

export interface BacktestProgress {
  id: string;
  progress: number;
  currentDate: string;
  processedBars: number;
  totalBars: number;
  currentEquity: number;
  currentDrawdown: number;
  tradesExecuted: number;
  estimatedTimeRemaining: string;
}
