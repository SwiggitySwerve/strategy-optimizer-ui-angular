import { Injectable } from '@angular/core';
import { FlowNode, FlowConnection } from '../components/flow-canvas/canvas/flow-types';
import { ExecutionContext, ExecutionResult, ExecutionStep, WorkflowExecution } from './workflow-execution.types';

@Injectable({
  providedIn: 'root'
})
export class NodeExecutionService {

  /**
   * Execute a single node
   */
  async executeNode(
    step: ExecutionStep,
    nodes: FlowNode[],
    connections: FlowConnection[],
    execution: WorkflowExecution
  ): Promise<ExecutionResult> {
    const node = nodes.find(n => n.id === step.nodeId);
    if (!node) {
      throw new Error(`Node ${step.nodeId} not found`);
    }

    const startTime = performance.now();

    try {
      // Gather input data from connected nodes
      const inputData = this.gatherNodeInputs(node, nodes, connections, execution);

      // Execute node based on type
      const output = await this.executeNodeByType(node, inputData, execution.context);

      // Record data flow
      this.recordDataFlow(node, output, execution);

      const endTime = performance.now();
      const executionTime = endTime - startTime;

      return {
        nodeId: node.id,
        nodeType: node.type,
        output,
        executionTime,
        memoryUsage: this.getMemoryUsage(),
        errors: [],
        warnings: []
      };

    } catch (error) {
      const endTime = performance.now();
      const executionTime = endTime - startTime;

      return {
        nodeId: node.id,
        nodeType: node.type,
        output: null,
        executionTime,
        memoryUsage: this.getMemoryUsage(),
        errors: [error instanceof Error ? error.message : 'Execution error'],
        warnings: []
      };
    }
  }

  /**
   * Gather input data from connected nodes
   */
  private gatherNodeInputs(
    node: FlowNode,
    nodes: FlowNode[],
    connections: FlowConnection[],
    execution: WorkflowExecution
  ): Map<string, any> {
    const inputData = new Map<string, any>();

    if (!node.inputs) return inputData;

    // Get data from connected source nodes
    const incomingConnections = connections.filter(conn => conn.target === node.id);

    incomingConnections.forEach(connection => {
      const sourceResult = execution.results.get(connection.source);
      if (sourceResult && sourceResult.output !== null) {
        if (connection.targetHandle) {
          inputData.set(connection.targetHandle, sourceResult.output);
        }
      }
    });

    return inputData;
  }

  /**
   * Execute node based on its type
   */
  private async executeNodeByType(
    node: FlowNode,
    inputData: Map<string, any>,
    context: ExecutionContext
  ): Promise<any> {
    switch (node.type) {
      case 'data':
        return this.executeDataNode(node, inputData, context);
      case 'indicator':
        return this.executeIndicatorNode(node, inputData, context);
      case 'condition':
        return this.executeConditionNode(node, inputData, context);
      case 'action':
        return this.executeActionNode(node, inputData, context);
      case 'utility':
        return this.executeUtilityNode(node, inputData, context);
      default:
        throw new Error(`Unknown node type: ${node.type}`);
    }
  }

  /**
   * Execute data node
   */
  private async executeDataNode(node: FlowNode, inputData: Map<string, any>, context: ExecutionContext): Promise<any> {
    const symbol = node.data?.symbol || context.symbol;
    const timeframe = node.data?.timeframe || context.timeframe;

    // In a real implementation, this would fetch actual market data
    const mockData = this.generateMockMarketData(symbol, timeframe, context.startDate, context.endDate);

    return {
      symbol,
      timeframe,
      data: mockData,
      timestamp: Date.now()
    };
  }

  /**
   * Execute indicator node
   */
  private async executeIndicatorNode(node: FlowNode, inputData: Map<string, any>, context: ExecutionContext): Promise<any> {
    const priceData = inputData.get('price') || inputData.get('data');
    if (!priceData) {
      throw new Error('Indicator node requires price data input');
    }

    const period = node.data?.period || 14;
    const indicatorType = node.data?.indicatorType || 'sma';

    // Calculate indicator
    switch (indicatorType) {
      case 'sma':
        return this.calculateSMA(priceData.data, period);
      case 'ema':
        return this.calculateEMA(priceData.data, period);
      case 'rsi':
        return this.calculateRSI(priceData.data, period);
      case 'macd':
        return this.calculateMACD(priceData.data);
      default:
        throw new Error(`Unknown indicator type: ${indicatorType}`);
    }
  }

  /**
   * Execute condition node
   */
  private async executeConditionNode(node: FlowNode, inputData: Map<string, any>, context: ExecutionContext): Promise<any> {
    const operator = node.data?.operator || '>';
    const threshold = node.data?.threshold || 0;

    const value1 = inputData.get('value1') || inputData.get('input1');
    const value2 = inputData.get('value2') || inputData.get('input2') || threshold;

    if (value1 === undefined) {
      throw new Error('Condition node requires at least one input value');
    }

    const result = this.evaluateCondition(value1, value2, operator);

    return {
      condition: `${value1} ${operator} ${value2}`,
      result,
      timestamp: Date.now()
    };
  }

  /**
   * Execute action node
   */
  private async executeActionNode(node: FlowNode, inputData: Map<string, any>, context: ExecutionContext): Promise<any> {
    const actionType = node.data?.actionType || 'hold';
    const signal = inputData.get('signal') || inputData.get('condition');

    if (!signal) {
      return { action: 'hold', reason: 'No signal received' };
    }

    switch (actionType) {
      case 'buy':
        return this.executeBuyAction(node, context);
      case 'sell':
        return this.executeSellAction(node, context);
      case 'hold':
        return { action: 'hold', reason: 'Hold signal' };
      default:
        return { action: 'hold', reason: 'Unknown action type' };
    }
  }

  /**
   * Execute utility node
   */
  private async executeUtilityNode(node: FlowNode, inputData: Map<string, any>, context: ExecutionContext): Promise<any> {
    const utilityType = node.data?.utilityType || 'delay';

    switch (utilityType) {
      case 'delay': {
        const delay = node.data?.delay || 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
        return { delayed: true, delay };
      }
      case 'filter':
        return this.applyFilter(inputData, node.data);
      case 'transform':
        return this.applyTransformation(inputData, node.data);
      default:
        return { processed: true };
    }
  }

  // Technical Analysis Calculations
  private calculateSMA(data: any[], period: number): any {
    if (data.length < period) {
      throw new Error(`Insufficient data for SMA calculation. Required: ${period}, Available: ${data.length}`);
    }

    const values = data.slice(-period).map(d => d.close || d.value || d);
    const sum = values.reduce((acc, val) => acc + val, 0);
    const average = sum / period;

    return {
      indicator: 'SMA',
      period,
      value: average,
      timestamp: Date.now()
    };
  }

  private calculateEMA(data: any[], period: number): any {
    if (data.length < period) {
      throw new Error(`Insufficient data for EMA calculation. Required: ${period}, Available: ${data.length}`);
    }

    const multiplier = 2 / (period + 1);
    let ema = data[0].close || data[0].value || data[0];

    for (let i = 1; i < data.length; i++) {
      const value = data[i].close || data[i].value || data[i];
      ema = (value * multiplier) + (ema * (1 - multiplier));
    }

    return {
      indicator: 'EMA',
      period,
      value: ema,
      timestamp: Date.now()
    };
  }

  private calculateRSI(data: any[], period: number): any {
    if (data.length < period + 1) {
      throw new Error(`Insufficient data for RSI calculation. Required: ${period + 1}, Available: ${data.length}`);
    }

    const gains: number[] = [];
    const losses: number[] = [];

    for (let i = 1; i < data.length; i++) {
      const current = data[i].close || data[i].value || data[i];
      const previous = data[i - 1].close || data[i - 1].value || data[i - 1];
      const change = current - previous;

      gains.push(change > 0 ? change : 0);
      losses.push(change < 0 ? Math.abs(change) : 0);
    }

    const avgGain = gains.slice(-period).reduce((sum, gain) => sum + gain, 0) / period;
    const avgLoss = losses.slice(-period).reduce((sum, loss) => sum + loss, 0) / period;

    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    const rsi = 100 - (100 / (1 + rs));

    return {
      indicator: 'RSI',
      period,
      value: rsi,
      timestamp: Date.now()
    };
  }

  private calculateMACD(data: any[]): any {
    const fastPeriod = 12;
    const slowPeriod = 26;
    const signalPeriod = 9;

    if (data.length < slowPeriod) {
      throw new Error(`Insufficient data for MACD calculation. Required: ${slowPeriod}, Available: ${data.length}`);
    }

    const fastEMA = this.calculateEMA(data, fastPeriod);
    const slowEMA = this.calculateEMA(data, slowPeriod);

    const macd = fastEMA.value - slowEMA.value;

    return {
      indicator: 'MACD',
      fastPeriod,
      slowPeriod,
      signalPeriod,
      macd,
      signal: 0, // Would need more data for signal line
      histogram: macd - 0,
      timestamp: Date.now()
    };
  }

  // Utility Methods
  private evaluateCondition(value1: any, value2: any, operator: string): boolean {
    const num1 = Number(value1);
    const num2 = Number(value2);

    switch (operator) {
      case '>':
        return num1 > num2;
      case '<':
        return num1 < num2;
      case '>=':
        return num1 >= num2;
      case '<=':
        return num1 <= num2;
      case '=':
      case '==':
        return num1 === num2;
      case '!=':
        return num1 !== num2;
      case 'crosses-above':
        return num1 > num2; // Simplified
      case 'crosses-below':
        return num1 < num2; // Simplified
      default:
        return false;
    }
  }

  private async executeBuyAction(node: FlowNode, context: ExecutionContext): Promise<any> {
    const amount = node.data?.amount || context.initialCapital * 0.1;

    return {
      action: 'buy',
      amount,
      symbol: context.symbol,
      timestamp: Date.now(),
      commission: amount * context.commission,
      slippage: amount * context.slippage
    };
  }

  private async executeSellAction(node: FlowNode, context: ExecutionContext): Promise<any> {
    const amount = node.data?.amount || context.initialCapital * 0.1;

    return {
      action: 'sell',
      amount,
      symbol: context.symbol,
      timestamp: Date.now(),
      commission: amount * context.commission,
      slippage: amount * context.slippage
    };
  }

  private applyFilter(inputData: Map<string, any>, config: any): any {
    const data = inputData.get('data') || inputData.get('input');
    if (!data) return { filtered: false, reason: 'No data to filter' };

    const filterType = config?.filterType || 'threshold';
    const threshold = config?.threshold || 0;

    switch (filterType) {
      case 'threshold':
        return data > threshold ? data : null;
      case 'range': {
        const min = config?.min || 0;
        const max = config?.max || 100;
        return (data >= min && data <= max) ? data : null;
      }
      default:
        return data;
    }
  }

  private applyTransformation(inputData: Map<string, any>, config: any): any {
    const data = inputData.get('data') || inputData.get('input');
    if (!data) return { transformed: false, reason: 'No data to transform' };

    const transformType = config?.transformType || 'multiply';
    const factor = config?.factor || 1;

    switch (transformType) {
      case 'multiply':
        return data * factor;
      case 'add':
        return data + factor;
      case 'log':
        return Math.log(data);
      case 'sqrt':
        return Math.sqrt(data);
      default:
        return data;
    }
  }

  private generateMockMarketData(symbol: string, timeframe: string, startDate: Date, endDate: Date): any[] {
    const data: any[] = [];
    const days = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

    let price = 100 + Math.random() * 50; // Starting price

    for (let i = 0; i < days; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);

      const change = (Math.random() - 0.5) * 2; // Random change between -1 and 1
      price += change;

      data.push({
        date: date.toISOString(),
        open: price - Math.random(),
        high: price + Math.random(),
        low: price - Math.random(),
        close: price,
        volume: Math.floor(Math.random() * 1000000)
      });
    }

    return data;
  }

  private recordDataFlow(node: FlowNode, output: any, execution: WorkflowExecution): void {
    // In a real implementation, this would record data flow for debugging/analysis
    // This is a placeholder for data flow recording
  }

  private getMemoryUsage(): number {
    // In a real implementation, this would use performance.memory
    // For now, return a mock value
    return Math.floor(Math.random() * 10000000) + 1000000; // 1-11 MB
  }
}
