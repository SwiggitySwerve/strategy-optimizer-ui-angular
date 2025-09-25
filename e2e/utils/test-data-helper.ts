/**
 * Test Data Helper - Provides test data and utilities for E2E tests
 */
export class TestDataHelper {

  // Strategy templates for testing
  private readonly strategyTemplates = {
    'trend-following': {
      name: 'Trend Following Strategy',
      nodes: [
        { type: 'price-data', position: { x: 100, y: 100 } },
        { type: 'sma-indicator', position: { x: 300, y: 100 } },
        { type: 'ema-indicator', position: { x: 300, y: 200 } },
        { type: 'crossover-condition', position: { x: 500, y: 150 } },
        { type: 'buy-signal', position: { x: 700, y: 100 } },
        { type: 'sell-signal', position: { x: 700, y: 200 } }
      ],
      connections: [
        { from: 0, to: 1 }, // Price Data -> SMA
        { from: 0, to: 2 }, // Price Data -> EMA
        { from: 1, to: 3 }, // SMA -> Crossover
        { from: 2, to: 3 }, // EMA -> Crossover
        { from: 3, to: 4 }, // Crossover -> Buy
        { from: 3, to: 5 }  // Crossover -> Sell
      ]
    },
    'mean-reversion': {
      name: 'Mean Reversion Strategy',
      nodes: [
        { type: 'price-data', position: { x: 100, y: 100 } },
        { type: 'bollinger-bands', position: { x: 300, y: 100 } },
        { type: 'threshold-condition', position: { x: 500, y: 100 } },
        { type: 'rsi-indicator', position: { x: 300, y: 200 } },
        { type: 'and-condition', position: { x: 500, y: 200 } },
        { type: 'buy-signal', position: { x: 700, y: 100 } },
        { type: 'sell-signal', position: { x: 700, y: 200 } }
      ],
      connections: [
        { from: 0, to: 1 }, // Price Data -> Bollinger
        { from: 0, to: 3 }, // Price Data -> RSI
        { from: 1, to: 2 }, // Bollinger -> Threshold
        { from: 3, to: 4 }, // RSI -> AND
        { from: 2, to: 4 }, // Threshold -> AND
        { from: 4, to: 5 }, // AND -> Buy
        { from: 4, to: 6 }  // AND -> Sell
      ]
    },
    'breakout': {
      name: 'Breakout Strategy',
      nodes: [
        { type: 'price-data', position: { x: 100, y: 100 } },
        { type: 'support-resistance', position: { x: 300, y: 100 } },
        { type: 'volume-indicator', position: { x: 300, y: 200 } },
        { type: 'breakout-condition', position: { x: 500, y: 150 } },
        { type: 'buy-signal', position: { x: 700, y: 100 } },
        { type: 'sell-signal', position: { x: 700, y: 200 } }
      ],
      connections: [
        { from: 0, to: 1 }, // Price Data -> Support/Resistance
        { from: 0, to: 2 }, // Price Data -> Volume
        { from: 1, to: 3 }, // Support/Resistance -> Breakout
        { from: 2, to: 3 }, // Volume -> Breakout
        { from: 3, to: 4 }, // Breakout -> Buy
        { from: 3, to: 5 }  // Breakout -> Sell
      ]
    }
  };

  // Node types available in the system
  private readonly nodeTypes = [
    'price-data',
    'volume-data',
    'sma-indicator',
    'ema-indicator',
    'rsi-indicator',
    'macd-indicator',
    'bollinger-bands',
    'support-resistance',
    'threshold-condition',
    'crossover-condition',
    'breakout-condition',
    'and-condition',
    'or-condition',
    'not-condition',
    'buy-signal',
    'sell-signal',
    'stop-loss',
    'take-profit',
    'trailing-stop'
  ];

  // Test data for different scenarios
  private readonly testScenarios = {
    validStrategy: {
      name: 'Valid Complete Strategy',
      nodes: ['price-data', 'sma-indicator', 'threshold-condition', 'buy-signal'],
      connections: [[0, 1], [1, 2], [2, 3]]
    },
    invalidStrategy: {
      name: 'Invalid Strategy - Unconnected Nodes',
      nodes: ['price-data', 'sma-indicator', 'buy-signal'],
      connections: [[0, 1]] // Missing connection to buy-signal
    },
    complexStrategy: {
      name: 'Complex Multi-Indicator Strategy',
      nodes: ['price-data', 'sma-indicator', 'ema-indicator', 'rsi-indicator', 'and-condition', 'buy-signal'],
      connections: [[0, 1], [0, 2], [0, 3], [1, 4], [2, 4], [4, 5]]
    }
  };

  /**
   * Generate a unique strategy name for testing
   */
  generateStrategyName(prefix: string = 'Test Strategy'): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `${prefix} ${timestamp}-${random}`;
  }

  /**
   * Get a strategy template by name
   */
  getStrategyTemplate(templateName: string) {
    return this.strategyTemplates[templateName as keyof typeof this.strategyTemplates];
  }

  /**
   * Get all available strategy templates
   */
  getAllStrategyTemplates() {
    return Object.keys(this.strategyTemplates);
  }

  /**
   * Get a test scenario by name
   */
  getTestScenario(scenarioName: string) {
    return this.testScenarios[scenarioName as keyof typeof this.testScenarios];
  }

  /**
   * Get all available node types
   */
  getNodeTypes(): string[] {
    return [...this.nodeTypes];
  }

  /**
   * Generate random node positions for testing
   */
  generateRandomNodePositions(count: number): Array<{ x: number; y: number }> {
    const positions: Array<{ x: number; y: number }> = [];
    const canvasWidth = 800;
    const canvasHeight = 600;
    const margin = 50;

    for (let i = 0; i < count; i++) {
      const x = margin + Math.random() * (canvasWidth - 2 * margin);
      const y = margin + Math.random() * (canvasHeight - 2 * margin);
      positions.push({ x: Math.round(x), y: Math.round(y) });
    }

    return positions;
  }

  /**
   * Generate test data for node properties
   */
  generateNodeProperties(nodeType: string): Record<string, any> {
    const baseProperties = {
      label: `${nodeType} Node`,
      id: `test-node-${Date.now()}-${Math.random()}`
    };

    switch (nodeType) {
      case 'sma-indicator':
      case 'ema-indicator':
        return {
          ...baseProperties,
          period: Math.floor(Math.random() * 50) + 5, // 5-55
          source: 'close'
        };
      case 'rsi-indicator':
        return {
          ...baseProperties,
          period: Math.floor(Math.random() * 20) + 7, // 7-27
          overbought: 70,
          oversold: 30
        };
      case 'threshold-condition':
        return {
          ...baseProperties,
          operator: 'greater',
          value: Math.random() * 100
        };
      case 'bollinger-bands':
        return {
          ...baseProperties,
          period: Math.floor(Math.random() * 30) + 10, // 10-40
          standardDeviations: 2
        };
      default:
        return baseProperties;
    }
  }

  /**
   * Generate mock market data for testing
   */
  generateMockMarketData(points: number = 100): Array<{ timestamp: number; price: number; volume: number }> {
    const data: Array<{ timestamp: number; price: number; volume: number }> = [];
    const basePrice = 100;
    const volatility = 0.02; // 2% volatility
    let currentPrice = basePrice;

    const now = Date.now();

    for (let i = 0; i < points; i++) {
      // Random walk with slight upward trend
      const change = (Math.random() - 0.5) * 2 * volatility * currentPrice;
      currentPrice += change + 0.001; // Slight upward bias

      data.push({
        timestamp: now - (points - i) * 60000, // 1 minute intervals
        price: Math.round(currentPrice * 100) / 100,
        volume: Math.floor(Math.random() * 1000000) + 100000
      });
    }

    return data;
  }

  /**
   * Generate mock execution results
   */
  generateMockExecutionResults(): {
    trades: Array<{
      id: string;
      type: 'buy' | 'sell';
      price: number;
      timestamp: number;
      quantity: number;
    }>;
    performance: {
      totalReturn: number;
      winRate: number;
      maxDrawdown: number;
      sharpeRatio: number;
    };
  } {
    const trades = [];
    let currentPrice = 100;

    // Generate 10-20 random trades
    const tradeCount = Math.floor(Math.random() * 10) + 10;

    for (let i = 0; i < tradeCount; i++) {
      const isBuy = Math.random() > 0.5;
      currentPrice += (Math.random() - 0.5) * 10;

      trades.push({
        id: `trade-${i}`,
        type: isBuy ? 'buy' : 'sell',
        price: Math.round(currentPrice * 100) / 100,
        timestamp: Date.now() - (tradeCount - i) * 60000,
        quantity: Math.floor(Math.random() * 100) + 1
      });
    }

    // Calculate performance metrics
    const winningTrades = trades.filter(t => t.type === 'sell').length;
    const totalReturn = trades.reduce((sum, trade) => {
      return trade.type === 'sell' ? sum + (trade.price - 100) : sum;
    }, 0);

    return {
      trades,
      performance: {
        totalReturn: Math.round(totalReturn * 100) / 100,
        winRate: Math.round((winningTrades / trades.length) * 100),
        maxDrawdown: Math.round(Math.random() * 20 * 100) / 100,
        sharpeRatio: Math.round((Math.random() * 4 - 1) * 100) / 100 // -1 to 3
      }
    };
  }

  /**
   * Generate validation errors for testing
   */
  generateValidationErrors(): Array<{
    id: string;
    type: 'error' | 'warning';
    message: string;
    nodeId?: string;
  }> {
    const errorTemplates = [
      'Node is not connected to any other node',
      'Required property "period" is not set',
      'Invalid connection: output type does not match input type',
      'Circular dependency detected in node connections',
      'Node configuration is incomplete',
      'Strategy has no entry or exit signals'
    ];

    const errors = [];
    const errorCount = Math.floor(Math.random() * 4) + 1;

    for (let i = 0; i < errorCount; i++) {
      errors.push({
        id: `error-${i}`,
        type: Math.random() > 0.7 ? 'error' : 'warning',
        message: errorTemplates[Math.floor(Math.random() * errorTemplates.length)],
        nodeId: Math.random() > 0.5 ? `node-${Math.floor(Math.random() * 5)}` : undefined
      });
    }

    return errors;
  }

  /**
   * Wait for a random amount of time (for testing async behavior)
   */
  async randomDelay(min: number = 100, max: number = 1000): Promise<void> {
    const delay = Math.random() * (max - min) + min;
    await new Promise(resolve => setTimeout(resolve, delay));
  }

  /**
   * Generate a random valid strategy configuration
   */
  generateRandomValidStrategy(): {
    name: string;
    nodes: Array<{ type: string; properties: Record<string, any>; position: { x: number; y: number } }>;
    connections: Array<[number, number]>;
  } {
    const nodeCount = Math.floor(Math.random() * 5) + 3; // 3-8 nodes
    const positions = this.generateRandomNodePositions(nodeCount);

    const nodes = [];
    for (let i = 0; i < nodeCount; i++) {
      const nodeType = this.nodeTypes[Math.floor(Math.random() * this.nodeTypes.length)];
      nodes.push({
        type: nodeType,
        properties: this.generateNodeProperties(nodeType),
        position: positions[i]
      });
    }

    // Generate connections (ensure some connectivity)
    const connections: Array<[number, number]> = [];
    const connectedNodes = new Set([0]); // Start with first node

    for (let i = 1; i < nodeCount; i++) {
      const sourceIndex = Math.floor(Math.random() * connectedNodes.size);
      const sourceArray = Array.from(connectedNodes);
      connections.push([sourceArray[sourceIndex], i]);
      connectedNodes.add(i);
    }

    // Add some additional random connections
    const extraConnections = Math.floor(Math.random() * 3);
    for (let i = 0; i < extraConnections; i++) {
      const source = Math.floor(Math.random() * nodeCount);
      const target = Math.floor(Math.random() * nodeCount);
      if (source !== target && !connections.some(([s, t]) => s === source && t === target)) {
        connections.push([source, target]);
      }
    }

    return {
      name: this.generateStrategyName('Random Valid Strategy'),
      nodes,
      connections
    };
  }
}
