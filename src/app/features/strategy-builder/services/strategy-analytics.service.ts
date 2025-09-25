import { Injectable } from '@angular/core';
import { FlowNode, FlowConnection } from '../components/flow-canvas/canvas/flow-types';
import { StrategyStatistics } from './strategy-state.types';

@Injectable({
  providedIn: 'root'
})
export class StrategyAnalyticsService {

  /**
   * Calculate strategy statistics
   */
  calculateStatistics(nodes: FlowNode[], connections: FlowConnection[]): StrategyStatistics {
    return {
      nodeCount: nodes.length,
      connectionCount: connections.length,
      complexityScore: this.calculateComplexityScore(nodes, connections),
      estimatedExecutionTime: this.estimateExecutionTime(nodes)
    };
  }

  /**
   * Calculate complexity score based on nodes and connections
   */
  calculateComplexityScore(nodes: FlowNode[], connections: FlowConnection[]): number {
    let score = 0;

    // Base complexity from node types
    nodes.forEach(node => {
      switch (node.type) {
        case 'data':
          score += 1;
          break;
        case 'indicator':
          score += 2;
          break;
        case 'condition':
          score += 3;
          break;
        case 'action':
          score += 2;
          break;
        case 'utility':
          score += 1;
          break;
        default:
          score += 1;
      }
    });

    // Add complexity for connections
    score += connections.length * 0.5;

    // Add complexity for node interconnections
    const interconnectedNodes = new Set<string>();
    connections.forEach(conn => {
      interconnectedNodes.add(conn.source);
      interconnectedNodes.add(conn.target);
    });
    score += interconnectedNodes.size * 0.3;

    return Math.round(score);
  }

  /**
   * Estimate execution time based on node types
   */
  estimateExecutionTime(nodes: FlowNode[]): number {
    let totalTime = 0;

    nodes.forEach(node => {
      switch (node.type) {
        case 'data':
          totalTime += 50; // Data fetching
          break;
        case 'indicator':
          totalTime += 100; // Calculation intensive
          break;
        case 'condition':
          totalTime += 10; // Logic evaluation
          break;
        case 'action':
          totalTime += 25; // Order execution
          break;
        case 'utility':
          totalTime += 5; // Minimal processing
          break;
        default:
          totalTime += 20;
      }
    });

    return totalTime;
  }

  /**
   * Analyze node distribution by type
   */
  analyzeNodeDistribution(nodes: FlowNode[]): Record<string, number> {
    const distribution: Record<string, number> = {};
    
    nodes.forEach(node => {
      distribution[node.type] = (distribution[node.type] || 0) + 1;
    });

    return distribution;
  }

  /**
   * Analyze connection patterns
   */
  analyzeConnectionPatterns(connections: FlowConnection[]): {
    totalConnections: number;
    averageConnectionsPerNode: number;
    mostConnectedNode: string | null;
    leastConnectedNode: string | null;
    isolatedNodes: string[];
  } {
    if (connections.length === 0) {
      return {
        totalConnections: 0,
        averageConnectionsPerNode: 0,
        mostConnectedNode: null,
        leastConnectedNode: null,
        isolatedNodes: []
      };
    }

    const nodeConnections = new Map<string, number>();
    
    connections.forEach(conn => {
      nodeConnections.set(conn.source, (nodeConnections.get(conn.source) || 0) + 1);
      nodeConnections.set(conn.target, (nodeConnections.get(conn.target) || 0) + 1);
    });

    const connectionCounts = Array.from(nodeConnections.entries());
    const totalConnections = connections.length;
    const averageConnectionsPerNode = totalConnections / nodeConnections.size;

    const mostConnected = connectionCounts.reduce((max, [node, count]) => 
      count > max[1] ? [node, count] : max, ['', 0]
    );
    const mostConnectedNode = mostConnected[0] || null;

    const leastConnected = connectionCounts.reduce((min, [node, count]) => 
      count < min[1] ? [node, count] : min, ['', Infinity]
    );
    const leastConnectedNode = leastConnected[1] === Infinity ? null : leastConnected[0];

    return {
      totalConnections,
      averageConnectionsPerNode: Math.round(averageConnectionsPerNode * 100) / 100,
      mostConnectedNode,
      leastConnectedNode,
      isolatedNodes: [] // Would need node list to calculate this
    };
  }

  /**
   * Calculate strategy efficiency metrics
   */
  calculateEfficiencyMetrics(nodes: FlowNode[], connections: FlowConnection[]): {
    nodeEfficiency: number;
    connectionEfficiency: number;
    overallEfficiency: number;
  } {
    const nodeDistribution = this.analyzeNodeDistribution(nodes);
    const connectionPatterns = this.analyzeConnectionPatterns(connections);

    // Node efficiency: ratio of functional nodes to total nodes
    const functionalNodes = nodes.filter(node => 
      ['indicator', 'condition', 'action'].includes(node.type)
    ).length;
    const nodeEfficiency = nodes.length > 0 ? functionalNodes / nodes.length : 0;

    // Connection efficiency: ratio of meaningful connections to total possible
    const maxPossibleConnections = nodes.length * (nodes.length - 1);
    const connectionEfficiency = maxPossibleConnections > 0 ? 
      connections.length / maxPossibleConnections : 0;

    // Overall efficiency: weighted average
    const overallEfficiency = (nodeEfficiency * 0.6) + (connectionEfficiency * 0.4);

    return {
      nodeEfficiency: Math.round(nodeEfficiency * 100) / 100,
      connectionEfficiency: Math.round(connectionEfficiency * 100) / 100,
      overallEfficiency: Math.round(overallEfficiency * 100) / 100
    };
  }

  /**
   * Generate strategy insights
   */
  generateInsights(nodes: FlowNode[], connections: FlowConnection[]): string[] {
    const insights: string[] = [];
    const statistics = this.calculateStatistics(nodes, connections);
    const nodeDistribution = this.analyzeNodeDistribution(nodes);
    const connectionPatterns = this.analyzeConnectionPatterns(connections);
    const efficiency = this.calculateEfficiencyMetrics(nodes, connections);

    // Complexity insights
    if (statistics.complexityScore > 50) {
      insights.push('High complexity strategy - consider breaking into smaller components');
    } else if (statistics.complexityScore < 10) {
      insights.push('Simple strategy - consider adding more sophisticated logic');
    }

    // Node distribution insights
    const dataNodes = nodeDistribution['data'] || 0;
    const actionNodes = nodeDistribution['action'] || 0;
    
    if (dataNodes === 0) {
      insights.push('No data nodes found - strategy may lack input data');
    }
    
    if (actionNodes === 0) {
      insights.push('No action nodes found - strategy may not execute trades');
    }

    // Connection insights
    if (connectionPatterns.totalConnections === 0) {
      insights.push('No connections found - nodes are not linked together');
    } else if (connectionPatterns.averageConnectionsPerNode < 1) {
      insights.push('Low connectivity - consider adding more connections between nodes');
    }

    // Efficiency insights
    if (efficiency.overallEfficiency < 0.3) {
      insights.push('Low efficiency - consider optimizing node types and connections');
    }

    // Execution time insights
    if (statistics.estimatedExecutionTime > 1000) {
      insights.push('High execution time - consider optimizing for performance');
    }

    return insights;
  }

  /**
   * Compare two strategies
   */
  compareStrategies(
    strategy1: { nodes: FlowNode[]; connections: FlowConnection[] },
    strategy2: { nodes: FlowNode[]; connections: FlowConnection[] }
  ): {
    nodeCountDifference: number;
    connectionCountDifference: number;
    complexityDifference: number;
    executionTimeDifference: number;
    efficiencyDifference: number;
  } {
    const stats1 = this.calculateStatistics(strategy1.nodes, strategy1.connections);
    const stats2 = this.calculateStatistics(strategy2.nodes, strategy2.connections);
    const efficiency1 = this.calculateEfficiencyMetrics(strategy1.nodes, strategy1.connections);
    const efficiency2 = this.calculateEfficiencyMetrics(strategy2.nodes, strategy2.connections);

    return {
      nodeCountDifference: stats1.nodeCount - stats2.nodeCount,
      connectionCountDifference: stats1.connectionCount - stats2.connectionCount,
      complexityDifference: stats1.complexityScore - stats2.complexityScore,
      executionTimeDifference: stats1.estimatedExecutionTime - stats2.estimatedExecutionTime,
      efficiencyDifference: efficiency1.overallEfficiency - efficiency2.overallEfficiency
    };
  }
}
