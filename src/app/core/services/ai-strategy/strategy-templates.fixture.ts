import { StrategyTemplate } from './ai-strategy.types';

const MOVING_AVERAGE_CROSSOVER_TEMPLATE: StrategyTemplate = {
  id: 'ma-crossover',
  name: 'Moving Average Crossover',
  description: 'Classic moving average crossover strategy for trend following',
  category: 'trend',
  complexity: 'simple',
  riskLevel: 'medium',
  expectedReturn: 0.12,
  parameters: [
    {
      name: 'fastPeriod',
      type: 'number',
      defaultValue: 9,
      min: 5,
      max: 20,
      step: 1,
      description: 'Fast moving average period'
    },
    {
      name: 'slowPeriod',
      type: 'number',
      defaultValue: 21,
      min: 10,
      max: 50,
      step: 1,
      description: 'Slow moving average period'
    }
  ],
  nodes: [
    {
      id: 'ma_fast',
      type: 'indicator',
      position: { x: 100, y: 100 },
      data: { indicator: 'SMA', period: 9 },
      inputs: ['price'],
      outputs: ['value']
    },
    {
      id: 'ma_slow',
      type: 'indicator',
      position: { x: 100, y: 200 },
      data: { indicator: 'SMA', period: 21 },
      inputs: ['price'],
      outputs: ['value']
    },
    {
      id: 'crossover_condition',
      type: 'condition',
      position: { x: 300, y: 150 },
      data: { operator: 'crosses_above' },
      inputs: ['fast_ma', 'slow_ma'],
      outputs: ['signal']
    },
    {
      id: 'buy_action',
      type: 'action',
      position: { x: 500, y: 100 },
      data: { action: 'buy', quantity: 100 },
      inputs: ['signal'],
      outputs: []
    }
  ],
  connections: [
    { id: '1', source: 'ma_fast', target: 'crossover_condition', sourceHandle: 'value', targetHandle: 'fast_ma' },
    { id: '2', source: 'ma_slow', target: 'crossover_condition', sourceHandle: 'value', targetHandle: 'slow_ma' },
    { id: '3', source: 'crossover_condition', target: 'buy_action', sourceHandle: 'signal', targetHandle: 'signal' }
  ]
};

const RSI_MOMENTUM_TEMPLATE: StrategyTemplate = {
  id: 'rsi-momentum',
  name: 'RSI Momentum Strategy',
  description: 'RSI-based momentum strategy with overbought/oversold signals',
  category: 'momentum',
  complexity: 'medium',
  riskLevel: 'medium',
  expectedReturn: 0.15,
  parameters: [
    {
      name: 'rsiPeriod',
      type: 'number',
      defaultValue: 14,
      min: 7,
      max: 21,
      step: 1,
      description: 'RSI calculation period'
    },
    {
      name: 'overboughtLevel',
      type: 'number',
      defaultValue: 70,
      min: 60,
      max: 80,
      step: 1,
      description: 'Overbought RSI level'
    },
    {
      name: 'oversoldLevel',
      type: 'number',
      defaultValue: 30,
      min: 20,
      max: 40,
      step: 1,
      description: 'Oversold RSI level'
    }
  ],
  nodes: [],
  connections: []
};

const BOLLINGER_BANDS_TEMPLATE: StrategyTemplate = {
  id: 'bollinger-bands',
  name: 'Bollinger Bands Strategy',
  description: 'Mean reversion strategy using Bollinger Bands',
  category: 'mean-reversion',
  complexity: 'medium',
  riskLevel: 'low',
  expectedReturn: 0.08,
  parameters: [
    {
      name: 'period',
      type: 'number',
      defaultValue: 20,
      min: 10,
      max: 50,
      step: 1,
      description: 'Bollinger Bands period'
    },
    {
      name: 'standardDeviations',
      type: 'number',
      defaultValue: 2,
      min: 1.5,
      max: 3,
      step: 0.1,
      description: 'Standard deviations for bands'
    }
  ],
  nodes: [],
  connections: []
};

const MACD_TEMPLATE: StrategyTemplate = {
  id: 'macd',
  name: 'MACD Strategy',
  description: 'MACD-based momentum strategy with signal line crossovers',
  category: 'momentum',
  complexity: 'complex',
  riskLevel: 'medium',
  expectedReturn: 0.18,
  parameters: [
    {
      name: 'fastPeriod',
      type: 'number',
      defaultValue: 12,
      min: 8,
      max: 20,
      step: 1,
      description: 'Fast EMA period'
    },
    {
      name: 'slowPeriod',
      type: 'number',
      defaultValue: 26,
      min: 20,
      max: 40,
      step: 1,
      description: 'Slow EMA period'
    },
    {
      name: 'signalPeriod',
      type: 'number',
      defaultValue: 9,
      min: 5,
      max: 15,
      step: 1,
      description: 'Signal line EMA period'
    }
  ],
  nodes: [],
  connections: []
};

const SUPPORT_RESISTANCE_TEMPLATE: StrategyTemplate = {
  id: 'support-resistance',
  name: 'Support & Resistance Strategy',
  description: 'Breakout strategy based on support and resistance levels',
  category: 'breakout',
  complexity: 'complex',
  riskLevel: 'high',
  expectedReturn: 0.25,
  parameters: [
    {
      name: 'lookbackPeriod',
      type: 'number',
      defaultValue: 50,
      min: 20,
      max: 100,
      step: 5,
      description: 'Lookback period for level calculation'
    },
    {
      name: 'breakoutThreshold',
      type: 'number',
      defaultValue: 0.02,
      min: 0.005,
      max: 0.05,
      step: 0.005,
      description: 'Percentage threshold for breakout confirmation'
    }
  ],
  nodes: [],
  connections: []
};

export const DEFAULT_STRATEGY_TEMPLATES: StrategyTemplate[] = [
  MOVING_AVERAGE_CROSSOVER_TEMPLATE,
  RSI_MOMENTUM_TEMPLATE,
  BOLLINGER_BANDS_TEMPLATE,
  MACD_TEMPLATE,
  SUPPORT_RESISTANCE_TEMPLATE
];

