import { Injectable } from '@angular/core';
import { FlowNode, FlowConnection } from '../components/flow-canvas/canvas/flow-types';
import { ExecutionStep, ExecutionPlan } from './workflow-execution.types';

@Injectable({
  providedIn: 'root'
})
export class ExecutionPlanningService {

  /**
   * Create execution plan from nodes and connections
   */
  createExecutionPlan(nodes: FlowNode[], connections: FlowConnection[]): ExecutionPlan {
    const dependencyGraph = this.buildDependencyGraph(nodes, connections);
    const executionOrder = this.topologicalSort(nodes, dependencyGraph);
    const steps = this.createExecutionSteps(nodes, executionOrder, dependencyGraph);
    const criticalPath = this.findCriticalPath(steps, dependencyGraph);
    const estimatedDuration = this.estimateExecutionDuration(steps);

    return {
      steps,
      dependencies: dependencyGraph,
      estimatedDuration,
      criticalPath
    };
  }

  /**
   * Build dependency graph from connections
   */
  private buildDependencyGraph(nodes: FlowNode[], connections: FlowConnection[]): Map<string, string[]> {
    const graph = new Map<string, string[]>();

    // Initialize graph with all nodes
    nodes.forEach(node => graph.set(node.id, []));

    // Add dependencies based on connections
    connections.forEach(connection => {
      const dependencies = graph.get(connection.target) || [];
      if (!dependencies.includes(connection.source)) {
        dependencies.push(connection.source);
        graph.set(connection.target, dependencies);
      }
    });

    return graph;
  }

  /**
   * Topological sort for execution order
   */
  private topologicalSort(nodes: FlowNode[], dependencyGraph: Map<string, string[]>): string[] {
    const result: string[] = [];
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

    const visit = (nodeId: string): void => {
      if (recursionStack.has(nodeId)) {
        throw new Error(`Circular dependency detected involving node: ${nodeId}`);
      }

      if (visited.has(nodeId)) return;

      recursionStack.add(nodeId);

      const dependencies = dependencyGraph.get(nodeId) || [];
      dependencies.forEach(visit);

      recursionStack.delete(nodeId);
      visited.add(nodeId);
      result.push(nodeId);
    };

    nodes.forEach(node => {
      if (!visited.has(node.id)) {
        visit(node.id);
      }
    });

    return result;
  }

  /**
   * Create execution steps from sorted nodes
   */
  private createExecutionSteps(
    nodes: FlowNode[],
    executionOrder: string[],
    dependencyGraph: Map<string, string[]>
  ): ExecutionStep[] {
    const nodeMap = new Map(nodes.map(node => [node.id, node]));
    const steps: ExecutionStep[] = [];

    executionOrder.forEach((nodeId, index) => {
      const node = nodeMap.get(nodeId);
      if (node) {
        const dependencies = dependencyGraph.get(nodeId) || [];
        steps.push({
          id: `step-${index}`,
          nodeId,
          order: index,
          dependencies,
          status: dependencies.length === 0 ? 'ready' : 'pending'
        });
      }
    });

    return steps;
  }

  /**
   * Find critical path in execution plan
   */
  private findCriticalPath(steps: ExecutionStep[], dependencyGraph: Map<string, string[]>): string[] {
    // Simple implementation - in a real scenario, this would use critical path method
    // For now, return the longest dependency chain
    const criticalPath: string[] = [];
    const visited = new Set<string>();

    const findLongestPath = (nodeId: string, currentPath: string[]): string[] => {
      if (visited.has(nodeId)) return currentPath;
      
      visited.add(nodeId);
      const newPath = [...currentPath, nodeId];
      
      const dependencies = dependencyGraph.get(nodeId) || [];
      let longestPath = newPath;
      
      dependencies.forEach(depId => {
        const path = findLongestPath(depId, newPath);
        if (path.length > longestPath.length) {
          longestPath = path;
        }
      });
      
      return longestPath;
    };

    // Find the longest path starting from each node
    steps.forEach(step => {
      if (!visited.has(step.nodeId)) {
        const path = findLongestPath(step.nodeId, []);
        if (path.length > criticalPath.length) {
          criticalPath.length = 0;
          criticalPath.push(...path);
        }
      }
    });

    return criticalPath;
  }

  /**
   * Estimate execution duration based on node types
   */
  private estimateExecutionDuration(steps: ExecutionStep[]): number {
    const nodeTypeDurations: Record<string, number> = {
      'data': 50,
      'indicator': 100,
      'condition': 10,
      'action': 25,
      'utility': 5
    };

    return steps.reduce((total, step) => {
      // This would need access to node types - simplified for now
      return total + 50; // Average duration
    }, 0);
  }

  /**
   * Validate execution plan for issues
   */
  validateExecutionPlan(plan: ExecutionPlan): { isValid: boolean; issues: string[] } {
    const issues: string[] = [];

    // Check for circular dependencies
    try {
      this.topologicalSort([], plan.dependencies);
    } catch (error) {
      issues.push(`Circular dependency detected: ${error}`);
    }

    // Check for orphaned nodes
    const allNodeIds = new Set<string>();
    plan.dependencies.forEach((deps, nodeId) => {
      allNodeIds.add(nodeId);
      deps.forEach(dep => allNodeIds.add(dep));
    });

    // Check for missing dependencies
    plan.steps.forEach(step => {
      step.dependencies.forEach(depId => {
        if (!allNodeIds.has(depId)) {
          issues.push(`Node ${step.nodeId} depends on missing node: ${depId}`);
        }
      });
    });

    // Check for unreachable nodes
    const reachableNodes = new Set<string>();
    const startNodes = plan.steps.filter(step => step.dependencies.length === 0);
    
    const markReachable = (nodeId: string) => {
      if (reachableNodes.has(nodeId)) return;
      reachableNodes.add(nodeId);
      
      plan.steps.forEach(step => {
        if (step.dependencies.includes(nodeId)) {
          markReachable(step.nodeId);
        }
      });
    };

    startNodes.forEach(step => markReachable(step.nodeId));

    plan.steps.forEach(step => {
      if (!reachableNodes.has(step.nodeId)) {
        issues.push(`Unreachable node: ${step.nodeId}`);
      }
    });

    return {
      isValid: issues.length === 0,
      issues
    };
  }

  /**
   * Optimize execution plan for parallel execution
   */
  optimizeForParallelExecution(plan: ExecutionPlan): ExecutionPlan {
    const optimizedSteps = [...plan.steps];
    
    // Group steps that can run in parallel
    const parallelGroups: ExecutionStep[][] = [];
    const processed = new Set<string>();

    optimizedSteps.forEach(step => {
      if (processed.has(step.nodeId)) return;

      const parallelGroup = [step];
      processed.add(step.nodeId);

      // Find other steps that can run in parallel with this one
      optimizedSteps.forEach(otherStep => {
        if (processed.has(otherStep.nodeId)) return;
        if (otherStep.dependencies.length === 0 || 
            otherStep.dependencies.every(dep => processed.has(dep))) {
          parallelGroup.push(otherStep);
          processed.add(otherStep.nodeId);
        }
      });

      parallelGroups.push(parallelGroup);
    });

    // Reorder steps to prioritize parallel execution
    const reorderedSteps: ExecutionStep[] = [];
    parallelGroups.forEach((group, groupIndex) => {
      group.forEach((step, stepIndex) => {
        reorderedSteps.push({
          ...step,
          order: groupIndex * 1000 + stepIndex // Group by parallel execution
        });
      });
    });

    return {
      ...plan,
      steps: reorderedSteps
    };
  }

  /**
   * Get execution dependencies for a specific node
   */
  getNodeDependencies(nodeId: string, plan: ExecutionPlan): string[] {
    return plan.dependencies.get(nodeId) || [];
  }

  /**
   * Get nodes that depend on a specific node
   */
  getDependentNodes(nodeId: string, plan: ExecutionPlan): string[] {
    const dependents: string[] = [];
    
    plan.dependencies.forEach((deps, id) => {
      if (deps.includes(nodeId)) {
        dependents.push(id);
      }
    });

    return dependents;
  }

  /**
   * Calculate execution priority for nodes
   */
  calculateNodePriorities(plan: ExecutionPlan): Map<string, number> {
    const priorities = new Map<string, number>();
    
    // Calculate priority based on dependency depth
    const calculatePriority = (nodeId: string, visited = new Set<string>()): number => {
      if (visited.has(nodeId)) return 0;
      if (priorities.has(nodeId)) return priorities.get(nodeId)!;
      
      visited.add(nodeId);
      
      const dependencies = plan.dependencies.get(nodeId) || [];
      const maxDepPriority = dependencies.length > 0 
        ? Math.max(...dependencies.map(dep => calculatePriority(dep, visited)))
        : 0;
      
      const priority = maxDepPriority + 1;
      priorities.set(nodeId, priority);
      
      return priority;
    };

    plan.steps.forEach(step => {
      calculatePriority(step.nodeId);
    });

    return priorities;
  }
}
