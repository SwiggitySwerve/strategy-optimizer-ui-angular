import { Type } from '@angular/core';
import { FlowNode, FlowConnection, FlowNodeIO } from '../canvas/flow-types';

export type NodeCategory = 'data' | 'analysis' | 'logic' | 'action' | 'utility';

export interface NodeTemplate {
  id: string;
  type: FlowNode['type'];
  label: string;
  description: string;
  icon: string;
  category: NodeCategory;
  defaultData: any;
  inputs?: FlowNodeIO[];
  outputs?: FlowNodeIO[];
  tags?: string[];
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  usageCount?: number;
  isOfficial?: boolean;
  createdAt?: number;
  updatedAt?: number;
  componentKey?: string;
  component?: Type<unknown>;
  metadata?: Record<string, any>;
}

export const NODE_TEMPLATES: NodeTemplate[] = [
  // Data Sources
  {
    id: 'price-data',
    type: 'data',
    label: 'Price Data',
    description: 'Market price data source',
    icon: 'pi pi-chart-line',
    category: 'data',
    tags: ['price', 'market', 'data'],
    difficulty: 'beginner',
    usageCount: 1000,
    isOfficial: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    defaultData: {
      symbol: 'CURRENT_ASSET',
      timeframe: 'CURRENT_TIMEFRAME',
      source: 'market',
      availableAssets: ['BTC/USD', 'ETH/USD', 'BNB/USD', 'ADA/USD', 'SOL/USD', 'DOT/USD', 'DOGE/USD', 'AVAX/USD'],
      availableTimeframes: ['1m', '5m', '15m', '30m', '1h', '4h', '1d', '1w']
    },
    inputs: [],
    outputs: [
      { id: 'output1', label: 'Open', type: 'output', dataType: 'price', required: false, connected: false },
      { id: 'output2', label: 'High', type: 'output', dataType: 'price', required: false, connected: false },
      { id: 'output3', label: 'Low', type: 'output', dataType: 'price', required: false, connected: false },
      { id: 'output4', label: 'Close', type: 'output', dataType: 'price', required: false, connected: false },
      { id: 'output5', label: 'Volume', type: 'output', dataType: 'volume', required: false, connected: false },
      { id: 'output6', label: 'Time', type: 'output', dataType: 'timestamp', required: false, connected: false }
    ]
  },
  {
    id: 'volume-data',
    type: 'data',
    label: 'Volume Data',
    description: 'Trading volume data',
    icon: 'pi pi-chart-bar',
    category: 'data',
    tags: ['volume', 'market', 'data'],
    difficulty: 'beginner',
    usageCount: 750,
    isOfficial: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    defaultData: { symbol: 'BTC', timeframe: '1h', source: 'volume' },
    inputs: [],
    outputs: [
      { id: 'output1', label: 'Volume', type: 'output', dataType: 'volume', required: false, connected: false }
    ]
  },

  // Indicators
  {
    id: 'sma-indicator',
    type: 'indicator',
    label: 'Simple Moving Average',
    description: 'SMA technical indicator',
    icon: 'pi pi-wave-pulse',
    category: 'analysis',
    tags: ['moving-average', 'trend', 'sma'],
    difficulty: 'beginner',
    usageCount: 1200,
    isOfficial: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    defaultData: { name: 'SMA', parameters: { period: 20 } },
    inputs: [
      { id: 'input1', label: 'Close Price', type: 'input', dataType: 'price', required: true, connected: false }
    ],
    outputs: [
      { id: 'output1', label: 'SMA Value', type: 'output', dataType: 'number', required: false, connected: false }
    ]
  },
  {
    id: 'rsi',
    type: 'indicator',
    label: 'RSI',
    description: 'Relative Strength Index',
    icon: 'pi pi-gauge',
    category: 'analysis',
    tags: ['indicator'],
    difficulty: 'beginner',
    usageCount: 500,
    isOfficial: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    defaultData: { name: 'RSI', parameters: { period: 14, overbought: 70, oversold: 30 } },
    inputs: [
      { id: 'input1', label: 'Close Price', type: 'input', dataType: 'price', required: true, connected: false }
    ],
    outputs: [
      { id: 'output1', label: 'RSI Value', type: 'output', dataType: 'number', required: false, connected: false }
    ]
  },
  {
    id: 'macd',
    type: 'indicator',
    label: 'MACD',
    description: 'Moving Average Convergence Divergence',
    icon: 'pi pi-chart-scatter',
    category: 'analysis',
    tags: ['indicator'],
    difficulty: 'beginner',
    usageCount: 500,
    isOfficial: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    defaultData: { name: 'MACD', parameters: { fast: 12, slow: 26, signal: 9 } },
    inputs: [
      { id: 'input1', label: 'Close Price', type: 'input', dataType: 'price', required: true, connected: false }
    ],
    outputs: [
      { id: 'output1', label: 'MACD Line', type: 'output', dataType: 'number', required: false, connected: false },
      { id: 'output2', label: 'Signal Line', type: 'output', dataType: 'number', required: false, connected: false },
      { id: 'output3', label: 'Histogram', type: 'output', dataType: 'number', required: false, connected: false }
    ]
  },
  {
    id: 'volume-average',
    type: 'indicator',
    label: 'Volume Average',
    description: 'Volume moving average',
    icon: 'pi pi-chart-bar',
    category: 'analysis',
    tags: ['indicator'],
    difficulty: 'beginner',
    usageCount: 500,
    isOfficial: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    defaultData: { name: 'VolumeMA', parameters: { period: 20 } },
    inputs: [
      { id: 'input1', label: 'Volume', type: 'input', dataType: 'volume', required: true, connected: false }
    ],
    outputs: [
      { id: 'output1', label: 'Volume MA', type: 'output', dataType: 'volume', required: false, connected: false }
    ]
  },

  // Conditions
  {
    id: 'price-cross',
    type: 'condition',
    label: 'Price Cross',
    description: 'Price crosses above/below threshold',
    icon: 'pi pi-arrow-up',
    category: 'analysis',
    tags: ['indicator'],
    difficulty: 'beginner',
    usageCount: 500,
    isOfficial: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    defaultData: { operator: 'crosses_above', leftValue: 'price', rightValue: 'threshold' },
    inputs: [
      { id: 'input1', label: 'Close Price', type: 'input', dataType: 'price', required: true, connected: false },
      { id: 'input2', label: 'Threshold', type: 'input', dataType: 'number', required: true, connected: false }
    ],
    outputs: [
      { id: 'output1', label: 'Cross Signal', type: 'output', dataType: 'boolean', required: false, connected: false }
    ]
  },
  {
    id: 'high-low-range',
    type: 'condition',
    label: 'High/Low Range',
    description: 'Check if price within range',
    icon: 'pi pi-arrows-h',
    category: 'analysis',
    tags: ['indicator'],
    difficulty: 'beginner',
    usageCount: 500,
    isOfficial: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    defaultData: { operator: 'between', rangeMin: 0, rangeMax: 0 },
    inputs: [
      { id: 'input1', label: 'High Price', type: 'input', dataType: 'price', required: true, connected: false },
      { id: 'input2', label: 'Low Price', type: 'input', dataType: 'price', required: true, connected: false },
      { id: 'input3', label: 'Target Price', type: 'input', dataType: 'price', required: true, connected: false }
    ],
    outputs: [
      { id: 'output1', label: 'In Range', type: 'output', dataType: 'boolean', required: false, connected: false }
    ]
  },
  {
    id: 'volume-threshold',
    type: 'condition',
    label: 'Volume Threshold',
    description: 'Volume above/below threshold',
    icon: 'pi pi-chart-bar',
    category: 'analysis',
    tags: ['indicator'],
    difficulty: 'beginner',
    usageCount: 500,
    isOfficial: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    defaultData: { operator: '>', threshold: 1000 },
    inputs: [
      { id: 'input1', label: 'Volume', type: 'input', dataType: 'volume', required: true, connected: false },
      { id: 'input2', label: 'Threshold', type: 'input', dataType: 'volume', required: true, connected: false }
    ],
    outputs: [
      { id: 'output1', label: 'Volume Signal', type: 'output', dataType: 'boolean', required: false, connected: false }
    ]
  },
  {
    id: 'time-filter',
    type: 'condition',
    label: 'Time Filter',
    description: 'Filter signals by time',
    icon: 'pi pi-clock',
    category: 'analysis',
    tags: ['indicator'],
    difficulty: 'beginner',
    usageCount: 500,
    isOfficial: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    defaultData: { operator: 'between', startTime: '09:00', endTime: '16:00' },
    inputs: [
      { id: 'input1', label: 'Timestamp', type: 'input', dataType: 'timestamp', required: true, connected: false },
      { id: 'input2', label: 'Signal', type: 'input', dataType: 'boolean', required: true, connected: false }
    ],
    outputs: [
      { id: 'output1', label: 'Filtered Signal', type: 'output', dataType: 'boolean', required: false, connected: false }
    ]
  },
  {
    id: 'indicator-compare',
    type: 'condition',
    label: 'Indicator Compare',
    description: 'Compare two indicators',
    icon: 'pi pi-balance-scale',
    category: 'analysis',
    tags: ['indicator'],
    difficulty: 'beginner',
    usageCount: 500,
    isOfficial: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    defaultData: { operator: '>', leftValue: 'indicator1', rightValue: 'indicator2' },
    inputs: [
      { id: 'input1', label: 'Indicator A', type: 'input', dataType: 'number', required: true, connected: false },
      { id: 'input2', label: 'Indicator B', type: 'input', dataType: 'number', required: true, connected: false }
    ],
    outputs: [
      { id: 'output1', label: 'Comparison Result', type: 'output', dataType: 'boolean', required: false, connected: false }
    ]
  },

  // Actions
  {
    id: 'buy-signal',
    type: 'action',
    label: 'Buy Signal',
    description: 'Generate buy order signal',
    icon: 'pi pi-shopping-cart',
    category: 'analysis',
    tags: ['indicator'],
    difficulty: 'beginner',
    usageCount: 500,
    isOfficial: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    defaultData: { type: 'buy', quantity: 1, price: 'market' },
    inputs: [
      { id: 'input1', label: 'Trigger Signal', type: 'input', dataType: 'boolean', required: true, connected: false }
    ],
    outputs: [
      { id: 'output1', label: 'Order Executed', type: 'output', dataType: 'signal', required: false, connected: false }
    ]
  },
  {
    id: 'sell-signal',
    type: 'action',
    label: 'Sell Signal',
    description: 'Generate sell order signal',
    icon: 'pi pi-dollar',
    category: 'analysis',
    tags: ['indicator'],
    difficulty: 'beginner',
    usageCount: 500,
    isOfficial: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    defaultData: { type: 'sell', quantity: 1, price: 'market' },
    inputs: [
      { id: 'input1', label: 'Trigger Signal', type: 'input', dataType: 'boolean', required: true, connected: false }
    ],
    outputs: [
      { id: 'output1', label: 'Order Executed', type: 'output', dataType: 'signal', required: false, connected: false }
    ]
  },

  // Utilities
  {
    id: 'delay',
    type: 'utility',
    label: 'Delay',
    description: 'Add time delay to signal',
    icon: 'pi pi-clock',
    category: 'analysis',
    tags: ['indicator'],
    difficulty: 'beginner',
    usageCount: 500,
    isOfficial: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    defaultData: { operation: 'delay', delay: 1 },
    inputs: [
      { id: 'input1', label: 'Input Signal', type: 'input', dataType: 'any', required: true, connected: false }
    ],
    outputs: [
      { id: 'output1', label: 'Delayed Output', type: 'output', dataType: 'any', required: false, connected: false }
    ]
  }
];

export function getDefaultNodeData(type: FlowNode['type']): any {
  switch (type) {
    case 'data':
      return { symbol: 'BTC', timeframe: '1h', source: 'market' };
    case 'indicator':
      return { name: '', parameters: {} };
    case 'condition':
      return { operator: '>', leftValue: '', rightValue: '' };
    case 'action':
      return { type: 'buy', quantity: 1, price: 'market' };
    case 'utility':
      return { operation: '', inputs: [] };
    case 'subgraph':
      return { name: '', nodes: [], connections: [] };
    default:
      return {};
  }
}

export type DefaultFlowName = 'basic';

export function buildDefaultFlow(
  generateId: () => string,
  templates: NodeTemplate[] = NODE_TEMPLATES,
  currentAsset: string = 'BTC/USD',
  currentTimeframe: string = '1h'
): { nodes: FlowNode[]; connections: FlowConnection[] } {
  const availableTemplates = templates.length ? templates : NODE_TEMPLATES;

  // Basic: Data -> SMA -> Condition -> Buy Action
  const priceDataTemplate =
    availableTemplates.find(t => t.label === 'Price Data') ||
    availableTemplates.find(t => t.type === 'data') ||
    NODE_TEMPLATES.find(t => t.label === 'Price Data');
  const smaTemplate =
    availableTemplates.find(t => t.label === 'Simple Moving Average') ||
    availableTemplates.find(t => t.type === 'indicator') ||
    NODE_TEMPLATES.find(t => t.label === 'Simple Moving Average');
  const conditionTemplate =
    availableTemplates.find(t => t.label === 'Price Cross') ||
    availableTemplates.find(t => t.type === 'condition') ||
    NODE_TEMPLATES.find(t => t.label === 'Price Cross');
  const actionTemplate =
    availableTemplates.find(t => t.label === 'Buy Signal') ||
    availableTemplates.find(t => t.type === 'action') ||
    NODE_TEMPLATES.find(t => t.label === 'Buy Signal');

  const spacingX = 240;
  const baseY = 180;

  // Resolve placeholders for default flow
  const resolvePlaceholders = (data: any) => {
    if (typeof data !== 'object' || data === null) {
      return data;
    }

    const resolved = { ...data };

    if (resolved.symbol === 'CURRENT_ASSET') {
      resolved.symbol = currentAsset;
    }

    if (resolved.timeframe === 'CURRENT_TIMEFRAME') {
      resolved.timeframe = currentTimeframe;
    }

    return resolved;
  };

  const fallbackDataTemplate = NODE_TEMPLATES.find(t => t.type === 'data');
  const dataNode: FlowNode = {
    id: generateId(),
    type: (priceDataTemplate || fallbackDataTemplate)!.type,
    position: { x: 200, y: baseY },
    data: resolvePlaceholders((priceDataTemplate || fallbackDataTemplate)!.defaultData),
    connections: [],
    label: (priceDataTemplate || fallbackDataTemplate)!.label,
    inputs: (priceDataTemplate || fallbackDataTemplate)!.inputs,
    outputs: (priceDataTemplate || fallbackDataTemplate)!.outputs
  };

  const fallbackIndicatorTemplate = NODE_TEMPLATES.find(t => t.type === 'indicator');
  const indicatorNode: FlowNode = {
    id: generateId(),
    type: (smaTemplate || fallbackIndicatorTemplate)!.type,
    position: { x: 200 + spacingX, y: baseY },
    data: resolvePlaceholders((smaTemplate || fallbackIndicatorTemplate)!.defaultData),
    connections: [],
    label: (smaTemplate || fallbackIndicatorTemplate)!.label,
    inputs: (smaTemplate || fallbackIndicatorTemplate)!.inputs,
    outputs: (smaTemplate || fallbackIndicatorTemplate)!.outputs
  };

  const fallbackConditionTemplate = NODE_TEMPLATES.find(t => t.type === 'condition');
  const conditionNode: FlowNode = {
    id: generateId(),
    type: (conditionTemplate || fallbackConditionTemplate)!.type,
    position: { x: 200 + spacingX * 2, y: baseY },
    data: resolvePlaceholders((conditionTemplate || fallbackConditionTemplate)!.defaultData),
    connections: [],
    label: (conditionTemplate || fallbackConditionTemplate)!.label,
    inputs: (conditionTemplate || fallbackConditionTemplate)!.inputs,
    outputs: (conditionTemplate || fallbackConditionTemplate)!.outputs
  };

  const fallbackActionTemplate = NODE_TEMPLATES.find(t => t.type === 'action');
  const actionNode: FlowNode = {
    id: generateId(),
    type: (actionTemplate || fallbackActionTemplate)!.type,
    position: { x: 200 + spacingX * 3, y: baseY },
    data: resolvePlaceholders((actionTemplate || fallbackActionTemplate)!.defaultData),
    connections: [],
    label: (actionTemplate || fallbackActionTemplate)!.label,
    inputs: (actionTemplate || fallbackActionTemplate)!.inputs,
    outputs: (actionTemplate || fallbackActionTemplate)!.outputs
  };

  const nodes: FlowNode[] = [dataNode, indicatorNode, conditionNode, actionNode];

  const connections: FlowConnection[] = [
    { id: generateId(), source: dataNode.id, target: indicatorNode.id, sourceHandle: 'output4', targetHandle: 'input1' }, // Close price to SMA
    { id: generateId(), source: indicatorNode.id, target: conditionNode.id, sourceHandle: 'output1', targetHandle: 'input1' }, // SMA to condition
    { id: generateId(), source: conditionNode.id, target: actionNode.id, sourceHandle: 'output1', targetHandle: 'input1' } // Condition to action
  ];

  return { nodes, connections };
}


