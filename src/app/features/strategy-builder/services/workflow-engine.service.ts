import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, switchMap, catchError, tap } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { AppState } from '../../../store/app.state';
import * as UiActions from '../../../store/actions/ui.actions';

import { FlowNode, FlowConnection } from '../components/flow-canvas/canvas/flow-types';
import { 
  ExecutionContext, 
  WorkflowExecution, 
  ExecutionStep, 
  BacktestConfig, 
  BacktestResult,
  MarketDataPoint
} from './workflow-execution.types';

// New focused services
import { ExecutionPlanningService } from './execution-planning.service';
import { NodeExecutionService } from './node-execution.service';
import { ExecutionMonitoringService } from './execution-monitoring.service';
import { BacktestEngineService } from './backtest-engine.service';

@Injectable({
  providedIn: 'root'
})
export class WorkflowEngineRefactoredService {
  // Injected services
  private planningService = inject(ExecutionPlanningService);
  private nodeExecutionService = inject(NodeExecutionService);
  private monitoringService = inject(ExecutionMonitoringService);
  private backtestService = inject(BacktestEngineService);
  private store = inject(Store<AppState>);

  // Public observables (delegated to monitoring service)
  get executions(): Observable<Map<string, WorkflowExecution>> {
    return this.monitoringService.executions;
  }

  get activeExecution(): Observable<WorkflowExecution | null> {
    return this.monitoringService.activeExecution;
  }

  get dataFlows(): Observable<any[]> {
    return this.monitoringService.dataFlows;
  }

  /**
   * Start workflow execution
   */
  startExecution(
    strategyId: string,
    nodes: FlowNode[],
    connections: FlowConnection[],
    context: ExecutionContext
  ): Observable<WorkflowExecution> {
    const executionId = this.generateExecutionId();
    const execution: WorkflowExecution = {
      id: executionId,
      strategyId,
      status: 'pending',
      progress: 0,
      startTime: Date.now(),
      context,
      results: new Map(),
      errors: [],
      performance: {
        totalNodes: nodes.length,
        executedNodes: 0,
        failedNodes: 0,
        averageExecutionTime: 0,
        peakMemoryUsage: 0,
        throughput: 0,
        bottlenecks: []
      }
    };

    // Add to monitoring service
    this.monitoringService.updateExecution(execution);
    this.monitoringService.setActiveExecution(execution);

    // Start execution process
    this.executeWorkflow(execution, nodes, connections);

    return of(execution);
  }

  /**
   * Execute workflow asynchronously
   */
  private async executeWorkflow(
    execution: WorkflowExecution,
    nodes: FlowNode[],
    connections: FlowConnection[]
  ): Promise<void> {
    try {
      execution.status = 'running';
      this.monitoringService.updateExecution(execution);

      // Create execution plan
      const executionPlan = this.planningService.createExecutionPlan(nodes, connections);

      // Execute nodes in order
      for (const step of executionPlan.steps) {
        if (execution.status === 'cancelled' || execution.status === 'failed') break;

        step.status = 'running';
        step.startTime = Date.now();

        try {
          const result = await this.nodeExecutionService.executeNode(step, nodes, connections, execution);
          step.result = result;
          step.status = 'completed';
          step.endTime = Date.now();

          // Update execution results
          execution.results.set(step.nodeId, result);
          execution.performance.executedNodes++;

        } catch (error) {
          step.status = 'failed';
          step.error = error instanceof Error ? error.message : 'Unknown error';
          step.endTime = Date.now();

          execution.errors.push(`Node ${step.nodeId}: ${step.error}`);
          execution.performance.failedNodes++;
        }

        // Update progress
        execution.progress = (execution.performance.executedNodes + execution.performance.failedNodes) / execution.performance.totalNodes * 100;
        this.monitoringService.updateExecution(execution);
      }

      // Calculate final performance metrics
      const performance = this.monitoringService.calculatePerformanceMetrics(execution, executionPlan.steps);
      execution.performance = performance;

      // Complete execution
      execution.status = execution.errors.length === 0 ? 'completed' : 'failed';
      execution.endTime = Date.now();
      execution.duration = execution.endTime - execution.startTime;

      this.monitoringService.updateExecution(execution);

    } catch (error) {
      execution.status = 'failed';
      execution.errors.push(error instanceof Error ? error.message : 'Execution failed');
      execution.endTime = Date.now();
      execution.duration = execution.endTime - execution.startTime;
      this.monitoringService.updateExecution(execution);
    }
  }

  /**
   * Run backtest via API
   */
  runBacktestViaAPI(
    strategyId: string,
    backtestConfig: BacktestConfig
  ): Observable<BacktestResult> {
    return this.backtestService.runBacktestViaAPI(strategyId, backtestConfig).pipe(
      tap(result => {
        this.showSuccessNotification('Backtest completed successfully');
      }),
      catchError(error => {
        this.showErrorNotification('Backtest failed', error.message);
        throw error;
      })
    );
  }

  /**
   * Get market data
   */
  getMarketData(
    symbol: string,
    timeframe: string,
    startDate: Date,
    endDate: Date
  ): Observable<MarketDataPoint[]> {
    return this.backtestService.getMarketData(symbol, timeframe, startDate, endDate);
  }

  /**
   * Get execution status
   */
  getExecutionStatus(executionId: string): Observable<any> {
    const execution = this.monitoringService.getExecution(executionId);
    if (execution) {
      return of({
        id: execution.id,
        status: execution.status,
        progress: execution.progress,
        startTime: execution.startTime,
        endTime: execution.endTime,
        duration: execution.duration,
        errors: execution.errors,
        performance: execution.performance
      });
    }
    return of({ status: 'unknown', error: 'Execution not found' });
  }

  // Execution Control Methods (delegated to monitoring service)
  cancelExecution(executionId: string): void {
    this.monitoringService.cancelExecution(executionId);
  }

  pauseExecution(executionId: string): void {
    this.monitoringService.pauseExecution(executionId);
  }

  resumeExecution(executionId: string): void {
    this.monitoringService.resumeExecution(executionId);
  }

  // Getters (delegated to monitoring service)
  getExecution(executionId: string): WorkflowExecution | undefined {
    return this.monitoringService.getExecution(executionId);
  }

  getActiveExecution(): WorkflowExecution | null {
    return this.monitoringService.getCurrentActiveExecution();
  }

  getAllExecutions(): WorkflowExecution[] {
    return this.monitoringService.getAllExecutions();
  }

  getExecutionsForStrategy(strategyId: string): WorkflowExecution[] {
    return this.monitoringService.getExecutionsForStrategy(strategyId);
  }

  // Data Flow Analysis (delegated to monitoring service)
  getDataFlows(): any[] {
    return this.monitoringService.getAllDataFlows();
  }

  getDataFlowsForExecution(executionId: string): any[] {
    return this.monitoringService.getDataFlowsForExecution(executionId);
  }

  // Performance and Analytics
  getExecutionStatistics(): any {
    return this.monitoringService.getExecutionStatistics();
  }

  getPerformanceInsights(): string[] {
    return this.monitoringService.getPerformanceInsights();
  }

  getExecutionHealth(executionId: string): any {
    return this.monitoringService.getExecutionHealth(executionId);
  }

  // Validation
  validateBacktestConfig(config: BacktestConfig): { isValid: boolean; errors: string[] } {
    return this.backtestService.validateBacktestConfig(config);
  }

  validateExecutionPlan(nodes: FlowNode[], connections: FlowConnection[]): { isValid: boolean; issues: string[] } {
    const plan = this.planningService.createExecutionPlan(nodes, connections);
    return this.planningService.validateExecutionPlan(plan);
  }

  // Utility Methods
  private generateExecutionId(): string {
    return `exec-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private showSuccessNotification(message: string): void {
    this.store.dispatch(UiActions.showNotification({
      notification: {
        type: 'success',
        title: 'Success',
        message,
        autoClose: true,
        duration: 3000
      }
    }));
  }

  private showErrorNotification(title: string, message: string): void {
    this.store.dispatch(UiActions.showNotification({
      notification: {
        type: 'error',
        title,
        message,
        autoClose: false
      }
    }));
  }

  // Cleanup Methods (delegated to monitoring service)
  clearExecutionHistory(): void {
    this.monitoringService.clearExecutionHistory();
  }

  clearOldExecutions(daysOld: number = 30): void {
    this.monitoringService.clearOldExecutions(daysOld);
  }

  // Export/Import
  exportExecutionResults(executionId: string): string {
    return this.monitoringService.exportExecutionResults(executionId);
  }

  // Advanced Features
  optimizeExecutionPlan(nodes: FlowNode[], connections: FlowConnection[]): any {
    const plan = this.planningService.createExecutionPlan(nodes, connections);
    return this.planningService.optimizeForParallelExecution(plan);
  }

  getNodeDependencies(nodeId: string, nodes: FlowNode[], connections: FlowConnection[]): string[] {
    const plan = this.planningService.createExecutionPlan(nodes, connections);
    return this.planningService.getNodeDependencies(nodeId, plan);
  }

  getDependentNodes(nodeId: string, nodes: FlowNode[], connections: FlowConnection[]): string[] {
    const plan = this.planningService.createExecutionPlan(nodes, connections);
    return this.planningService.getDependentNodes(nodeId, plan);
  }

  calculateNodePriorities(nodes: FlowNode[], connections: FlowConnection[]): Map<string, number> {
    const plan = this.planningService.createExecutionPlan(nodes, connections);
    return this.planningService.calculateNodePriorities(plan);
  }
}
