import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { WorkflowExecution, ExecutionStep, WorkflowPerformance, DataFlow } from './workflow-execution.types';

@Injectable({
  providedIn: 'root'
})
export class ExecutionMonitoringService {
  private executions$ = new BehaviorSubject<Map<string, WorkflowExecution>>(new Map());
  private activeExecution$ = new BehaviorSubject<WorkflowExecution | null>(null);
  private dataFlows$ = new BehaviorSubject<DataFlow[]>([]);

  // Public observables
  get executions(): Observable<Map<string, WorkflowExecution>> {
    return this.executions$.asObservable();
  }

  get activeExecution(): Observable<WorkflowExecution | null> {
    return this.activeExecution$.asObservable();
  }

  get dataFlows(): Observable<DataFlow[]> {
    return this.dataFlows$.asObservable();
  }

  get currentExecutions(): Map<string, WorkflowExecution> {
    return this.executions$.value;
  }

  get currentActiveExecution(): WorkflowExecution | null {
    return this.activeExecution$.value;
  }

  /**
   * Add or update an execution
   */
  updateExecution(execution: WorkflowExecution): void {
    const currentExecutions = this.currentExecutions;
    const updatedExecutions = new Map(currentExecutions);
    updatedExecutions.set(execution.id, { ...execution });
    this.executions$.next(updatedExecutions);

    // Update active execution if this is the active one
    if (this.currentActiveExecution?.id === execution.id) {
      this.activeExecution$.next({ ...execution });
    }
  }

  /**
   * Set active execution
   */
  setActiveExecution(execution: WorkflowExecution | null): void {
    this.activeExecution$.next(execution);
  }

  /**
   * Get execution by ID
   */
  getExecution(executionId: string): WorkflowExecution | undefined {
    return this.currentExecutions.get(executionId);
  }

  /**
   * Get all executions
   */
  getAllExecutions(): WorkflowExecution[] {
    return Array.from(this.currentExecutions.values());
  }

  /**
   * Get executions for a specific strategy
   */
  getExecutionsForStrategy(strategyId: string): WorkflowExecution[] {
    return this.getAllExecutions().filter(execution => execution.strategyId === strategyId);
  }

  /**
   * Cancel an execution
   */
  cancelExecution(executionId: string): boolean {
    const execution = this.getExecution(executionId);
    if (execution && execution.status === 'running') {
      execution.status = 'cancelled';
      execution.endTime = Date.now();
      execution.duration = execution.endTime - execution.startTime;
      this.updateExecution(execution);
      return true;
    }
    return false;
  }

  /**
   * Pause an execution
   */
  pauseExecution(executionId: string): boolean {
    const execution = this.getExecution(executionId);
    if (execution && execution.status === 'running') {
      // In a real implementation, this would pause the execution
      console.log(`Pausing execution ${executionId}`);
      return true;
    }
    return false;
  }

  /**
   * Resume an execution
   */
  resumeExecution(executionId: string): boolean {
    const execution = this.getExecution(executionId);
    if (execution && execution.status === 'paused') {
      // In a real implementation, this would resume the execution
      console.log(`Resuming execution ${executionId}`);
      return true;
    }
    return false;
  }

  /**
   * Calculate performance metrics for an execution
   */
  calculatePerformanceMetrics(execution: WorkflowExecution, steps: ExecutionStep[]): WorkflowPerformance {
    const completedSteps = steps.filter(step => step.status === 'completed');
    const executionTimes = completedSteps.map(step => step.endTime! - step.startTime!);

    let averageExecutionTime = 0;
    if (executionTimes.length > 0) {
      averageExecutionTime = executionTimes.reduce((sum, time) => sum + time, 0) / executionTimes.length;
    }

    let throughput = 0;
    if (execution.duration) {
      throughput = execution.performance.executedNodes / (execution.duration / 1000);
    }

    // Identify bottlenecks (steps that took longer than average)
    const bottlenecks = completedSteps
      .filter(step => (step.endTime! - step.startTime!) > averageExecutionTime * 1.5)
      .map(step => step.nodeId);

    return {
      totalNodes: execution.performance.totalNodes,
      executedNodes: execution.performance.executedNodes,
      failedNodes: execution.performance.failedNodes,
      averageExecutionTime,
      peakMemoryUsage: execution.performance.peakMemoryUsage,
      throughput,
      bottlenecks
    };
  }

  /**
   * Record data flow between nodes
   */
  recordDataFlow(dataFlow: DataFlow): void {
    const currentFlows = this.dataFlows$.value;
    this.dataFlows$.next([...currentFlows, dataFlow]);
  }

  /**
   * Get data flows for a specific execution
   */
  getDataFlowsForExecution(executionId: string): DataFlow[] {
    // In a real implementation, this would filter by execution ID
    return this.dataFlows$.value;
  }

  /**
   * Get all data flows
   */
  getAllDataFlows(): DataFlow[] {
    return this.dataFlows$.value;
  }

  /**
   * Get execution statistics
   */
  getExecutionStatistics(): {
    totalExecutions: number;
    runningExecutions: number;
    completedExecutions: number;
    failedExecutions: number;
    cancelledExecutions: number;
    averageExecutionTime: number;
    successRate: number;
  } {
    const executions = this.getAllExecutions();
    
    if (executions.length === 0) {
      return {
        totalExecutions: 0,
        runningExecutions: 0,
        completedExecutions: 0,
        failedExecutions: 0,
        cancelledExecutions: 0,
        averageExecutionTime: 0,
        successRate: 0
      };
    }

    const runningExecutions = executions.filter(e => e.status === 'running').length;
    const completedExecutions = executions.filter(e => e.status === 'completed').length;
    const failedExecutions = executions.filter(e => e.status === 'failed').length;
    const cancelledExecutions = executions.filter(e => e.status === 'cancelled').length;

    const completedWithDuration = executions.filter(e => e.duration && e.duration > 0);
    const averageExecutionTime = completedWithDuration.length > 0
      ? completedWithDuration.reduce((sum, e) => sum + e.duration!, 0) / completedWithDuration.length
      : 0;

    const successRate = executions.length > 0 
      ? (completedExecutions / executions.length) * 100 
      : 0;

    return {
      totalExecutions: executions.length,
      runningExecutions,
      completedExecutions,
      failedExecutions,
      cancelledExecutions,
      averageExecutionTime,
      successRate
    };
  }

  /**
   * Get performance insights
   */
  getPerformanceInsights(): string[] {
    const insights: string[] = [];
    const stats = this.getExecutionStatistics();

    if (stats.successRate < 80) {
      insights.push(`Low success rate: ${stats.successRate.toFixed(1)}% - consider reviewing failed executions`);
    }

    if (stats.averageExecutionTime > 30000) { // 30 seconds
      insights.push('High average execution time - consider optimizing strategy performance');
    }

    if (stats.failedExecutions > stats.completedExecutions) {
      insights.push('More failed executions than successful ones - review strategy logic');
    }

    const recentExecutions = this.getAllExecutions()
      .filter(e => Date.now() - e.startTime < 24 * 60 * 60 * 1000) // Last 24 hours
      .sort((a, b) => b.startTime - a.startTime)
      .slice(0, 10);

    if (recentExecutions.length > 0) {
      const recentFailures = recentExecutions.filter(e => e.status === 'failed').length;
      if (recentFailures > recentExecutions.length * 0.5) {
        insights.push('High failure rate in recent executions - check for systematic issues');
      }
    }

    return insights;
  }

  /**
   * Clear execution history
   */
  clearExecutionHistory(): void {
    this.executions$.next(new Map());
    this.activeExecution$.next(null);
    this.dataFlows$.next([]);
  }

  /**
   * Clear old executions
   */
  clearOldExecutions(daysOld: number = 30): void {
    const cutoffDate = Date.now() - (daysOld * 24 * 60 * 60 * 1000);
    const currentExecutions = this.currentExecutions;
    const filteredExecutions = new Map();

    currentExecutions.forEach((execution, id) => {
      if (execution.startTime > cutoffDate) {
        filteredExecutions.set(id, execution);
      }
    });

    this.executions$.next(filteredExecutions);
  }

  /**
   * Export execution results
   */
  exportExecutionResults(executionId: string): string {
    const execution = this.getExecution(executionId);
    if (!execution) {
      throw new Error(`Execution ${executionId} not found`);
    }

    const exportData = {
      execution: {
        ...execution,
        results: Array.from(execution.results.entries())
      },
      dataFlows: this.getDataFlowsForExecution(executionId),
      exportedAt: Date.now()
    };

    return JSON.stringify(exportData, null, 2);
  }

  /**
   * Get execution health status
   */
  getExecutionHealth(executionId: string): {
    status: 'healthy' | 'warning' | 'critical';
    issues: string[];
    recommendations: string[];
  } {
    const execution = this.getExecution(executionId);
    if (!execution) {
      return {
        status: 'critical',
        issues: ['Execution not found'],
        recommendations: ['Check execution ID']
      };
    }

    const issues: string[] = [];
    const recommendations: string[] = [];

    // Check execution duration
    if (execution.duration && execution.duration > 300000) { // 5 minutes
      issues.push('Long execution time');
      recommendations.push('Consider optimizing strategy performance');
    }

    // Check error rate
    const errorRate = execution.errors.length / execution.performance.totalNodes;
    if (errorRate > 0.1) { // 10% error rate
      issues.push('High error rate');
      recommendations.push('Review strategy logic and node configurations');
    }

    // Check memory usage
    if (execution.performance.peakMemoryUsage > 100000000) { // 100MB
      issues.push('High memory usage');
      recommendations.push('Optimize memory usage in strategy');
    }

    // Check throughput
    if (execution.performance.throughput < 1) { // Less than 1 node per second
      issues.push('Low throughput');
      recommendations.push('Consider parallel execution or optimization');
    }

    let status: 'healthy' | 'warning' | 'critical' = 'healthy';
    if (issues.length > 2) {
      status = 'critical';
    } else if (issues.length > 0) {
      status = 'warning';
    }

    return {
      status,
      issues,
      recommendations
    };
  }
}
