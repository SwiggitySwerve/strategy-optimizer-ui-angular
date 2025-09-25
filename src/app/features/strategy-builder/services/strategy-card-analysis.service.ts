import { Injectable } from '@angular/core';
import { Strategy } from '../../../store/app.state';

export interface StrategyAnalysis {
  nodeCount: number;
  connectionCount: number;
  isEmpty: boolean;
  isIncomplete: boolean;
  completenessPercentage: number;
  status: 'empty' | 'incomplete' | 'complete';
  warnings: string[];
}

export interface StrategyStats {
  nodeCount: number;
  connectionCount: number;
  hasNodes: boolean;
  hasConnections: boolean;
  needsSetup: boolean;
  needsConnections: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class StrategyCardAnalysisService {

  /**
   * Analyze a strategy and return comprehensive analysis
   */
  analyzeStrategy(strategy: Strategy): StrategyAnalysis {
    const nodeCount = this.getNodeCount(strategy);
    const connectionCount = this.getConnectionCount(strategy);
    const isEmpty = nodeCount === 0;
    const isIncomplete = nodeCount > 0 && (nodeCount < 2 || connectionCount === 0);
    const completenessPercentage = this.calculateCompletenessPercentage(strategy);
    const status = this.determineStatus(isEmpty, isIncomplete);
    const warnings = this.generateWarnings(nodeCount, connectionCount);

    return {
      nodeCount,
      connectionCount,
      isEmpty,
      isIncomplete,
      completenessPercentage,
      status,
      warnings
    };
  }

  /**
   * Get strategy statistics
   */
  getStrategyStats(strategy: Strategy): StrategyStats {
    const nodeCount = this.getNodeCount(strategy);
    const connectionCount = this.getConnectionCount(strategy);

    return {
      nodeCount,
      connectionCount,
      hasNodes: nodeCount > 0,
      hasConnections: connectionCount > 0,
      needsSetup: nodeCount === 0,
      needsConnections: nodeCount > 1 && connectionCount === 0
    };
  }

  /**
   * Get node count from strategy
   */
  getNodeCount(strategy: Strategy): number {
    try {
      const flowData = strategy.canvas_data || strategy.flow_data;
      if (flowData && typeof flowData === 'object' && flowData.nodes) {
        return Array.isArray(flowData.nodes) ? flowData.nodes.length : 0;
      }
      return 0;
    } catch {
      return 0;
    }
  }

  /**
   * Get connection count from strategy
   */
  getConnectionCount(strategy: Strategy): number {
    try {
      const flowData = strategy.canvas_data || strategy.flow_data;
      if (flowData && typeof flowData === 'object' && flowData.connections) {
        return Array.isArray(flowData.connections) ? flowData.connections.length : 0;
      }
      return 0;
    } catch {
      return 0;
    }
  }

  /**
   * Check if strategy is empty
   */
  isEmptyStrategy(strategy: Strategy): boolean {
    return this.getNodeCount(strategy) === 0;
  }

  /**
   * Check if strategy is incomplete
   */
  isIncompleteStrategy(strategy: Strategy): boolean {
    const nodeCount = this.getNodeCount(strategy);
    const connectionCount = this.getConnectionCount(strategy);
    
    return nodeCount > 0 && (nodeCount < 2 || connectionCount === 0);
  }

  /**
   * Calculate completeness percentage
   */
  calculateCompletenessPercentage(strategy: Strategy): number {
    const nodeCount = this.getNodeCount(strategy);
    const connectionCount = this.getConnectionCount(strategy);
    
    if (nodeCount === 0) return 0;
    if (nodeCount === 1) return 25;
    if (nodeCount >= 2 && connectionCount === 0) return 50;
    if (nodeCount >= 2 && connectionCount >= 1) return 75;
    if (nodeCount >= 3 && connectionCount >= 2 && strategy.description) return 100;
    
    return Math.min(90, Math.round((nodeCount * 20) + (connectionCount * 15)));
  }

  /**
   * Determine strategy status
   */
  private determineStatus(isEmpty: boolean, isIncomplete: boolean): 'empty' | 'incomplete' | 'complete' {
    if (isEmpty) return 'empty';
    if (isIncomplete) return 'incomplete';
    return 'complete';
  }

  /**
   * Generate warnings for strategy
   */
  private generateWarnings(nodeCount: number, connectionCount: number): string[] {
    const warnings: string[] = [];

    if (nodeCount === 0) {
      warnings.push('Setup needed');
    } else if (nodeCount > 1 && connectionCount === 0) {
      warnings.push('Connect nodes');
    }

    return warnings;
  }

  /**
   * Get strategy type label
   */
  getStrategyTypeLabel(type: string): string {
    switch (type) {
      case 'trend_following': return 'Trend Following';
      case 'mean_reversion': return 'Mean Reversion';
      case 'breakout': return 'Breakout';
      case 'scalping': return 'Scalping';
      case 'swing': return 'Swing';
      case 'arbitrage': return 'Arbitrage';
      default: return type;
    }
  }

  /**
   * Get status label
   */
  getStatusLabel(status: string): string {
    switch (status) {
      case 'draft': return 'Draft';
      case 'active': return 'Active';
      case 'paused': return 'Paused';
      case 'completed': return 'Complete';
      default: return status;
    }
  }

  /**
   * Get status icon
   */
  getStatusIcon(status: string): string {
    switch (status) {
      case 'draft': return 'pi pi-file-edit';
      case 'active': return 'pi pi-play-circle';
      case 'paused': return 'pi pi-pause-circle';
      case 'completed': return 'pi pi-check-circle';
      default: return 'pi pi-question-circle';
    }
  }

  /**
   * Get strategy icon based on analysis
   */
  getStrategyIcon(analysis: StrategyAnalysis): string {
    if (analysis.isEmpty) {
      return 'pi pi-plus-circle';
    }
    if (analysis.isIncomplete) {
      return 'pi pi-exclamation-triangle';
    }
    return 'pi pi-sitemap';
  }

  /**
   * Get strategy icon class based on analysis
   */
  getStrategyIconClass(analysis: StrategyAnalysis): string {
    if (analysis.isEmpty) {
      return 'empty';
    }
    if (analysis.isIncomplete) {
      return 'incomplete';
    }
    return 'complete';
  }

  /**
   * Get strategy health score (0-100)
   */
  getHealthScore(strategy: Strategy): number {
    const analysis = this.analyzeStrategy(strategy);
    let score = analysis.completenessPercentage;

    // Bonus points for having description
    if (strategy.description && strategy.description.trim().length > 0) {
      score += 10;
    }

    // Bonus points for having tags
    if (strategy.tags && strategy.tags.length > 0) {
      score += 5;
    }

    // Bonus points for being active
    if (strategy.status === 'active') {
      score += 5;
    }

    return Math.min(100, score);
  }

  /**
   * Get strategy complexity level
   */
  getComplexityLevel(strategy: Strategy): 'simple' | 'moderate' | 'complex' {
    const nodeCount = this.getNodeCount(strategy);
    const connectionCount = this.getConnectionCount(strategy);

    if (nodeCount <= 3 && connectionCount <= 2) {
      return 'simple';
    } else if (nodeCount <= 6 && connectionCount <= 5) {
      return 'moderate';
    } else {
      return 'complex';
    }
  }

  /**
   * Get strategy readiness assessment
   */
  getReadinessAssessment(strategy: Strategy): {
    isReady: boolean;
    missingRequirements: string[];
    recommendations: string[];
  } {
    const analysis = this.analyzeStrategy(strategy);
    const missingRequirements: string[] = [];
    const recommendations: string[] = [];

    if (analysis.isEmpty) {
      missingRequirements.push('No nodes configured');
      recommendations.push('Add at least one data source node');
    } else if (analysis.isIncomplete) {
      if (analysis.nodeCount === 1) {
        missingRequirements.push('Need more nodes');
        recommendations.push('Add indicator and action nodes');
      }
      if (analysis.nodeCount > 1 && analysis.connectionCount === 0) {
        missingRequirements.push('No connections between nodes');
        recommendations.push('Connect nodes to create a workflow');
      }
    }

    if (!strategy.description || strategy.description.trim().length === 0) {
      missingRequirements.push('No description');
      recommendations.push('Add a description to explain the strategy');
    }

    if (!strategy.tags || strategy.tags.length === 0) {
      recommendations.push('Add tags for better organization');
    }

    const isReady = missingRequirements.length === 0 && analysis.status === 'complete';

    return {
      isReady,
      missingRequirements,
      recommendations
    };
  }
}
