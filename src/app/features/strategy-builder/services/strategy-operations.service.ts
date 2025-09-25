import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, BehaviorSubject, of, throwError } from 'rxjs';
import { map, catchError, tap, finalize, take } from 'rxjs/operators';
import { HttpErrorResponse } from '@angular/common/http';

import { AppState } from '../../../store/app.state';
import { ApiService, StrategyValidationResponse, StrategyValidationPayload } from '../../../core/services/api.service';
import * as StrategiesActions from '../../../store/actions/strategies.actions';
import * as UiActions from '../../../store/actions/ui.actions';
import { FlowNode } from '../components/flow-canvas/canvas/flow-types';
import { FlowData, CanvasMetadata } from '../../../store/app.state';
import { InlineStatusService } from '../components/inline-indicators/inline-status.service';
import { StrategyValidationDiagnostic, ValidationSeverity } from '../../../shared/models/strategy';

export interface StrategyOperationResult {
  success: boolean;
  message: string;
  data?: any;
  timestamp: number;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  infos: string[];
  score: number; // 0-100 validation score
  source?: 'remote' | 'local' | 'local-fallback';
  diagnostics?: StrategyValidationDiagnostic[];
  metadata?: Record<string, any>;
}

export interface SaveStrategyOptions {
  source?: 'manual' | 'auto';
}

@Injectable({
  providedIn: 'root'
})
export class StrategyOperationsService {
  private operationInProgress = new BehaviorSubject<string | null>(null);
  private lastValidationResult = new BehaviorSubject<ValidationResult | null>(null);

  operationInProgress$ = this.operationInProgress.asObservable();
  lastValidationResult$ = this.lastValidationResult.asObservable();

  private store = inject(Store<AppState>);
  private api = inject(ApiService);
  private inlineStatus = inject(InlineStatusService);

  constructor() {}

  // Validation Operations
  validateStrategy(
    strategyId: string | null,
    nodes: FlowNode[],
    connections: any[],
    metadata?: CanvasMetadata
  ): Observable<ValidationResult> {
    this.operationInProgress.next('validate');

    if (!strategyId) {
      const localResult = this.performValidation(nodes, connections, 'local', metadata);
      const annotatedResult: ValidationResult = {
        ...localResult,
        infos: [
          ...localResult.infos,
          'Strategy must be saved before server-side validation can run.'
        ],
        source: 'local'
      };
      this.lastValidationResult.next(annotatedResult);
      this.operationInProgress.next(null);
      return of(annotatedResult);
    }

    const payload = this.buildValidationPayload(nodes, connections, metadata);

    return this.api.validateStrategy(strategyId, payload).pipe(
      map(response => this.mapServerValidationResponse(response)),
      tap(result => this.lastValidationResult.next(result)),
      catchError(error => {
        if (this.isNetworkError(error)) {
          const fallback = this.performValidation(nodes, connections, 'local-fallback', metadata);
          const annotatedFallback: ValidationResult = {
            ...fallback,
            infos: [
              ...fallback.infos,
              'Remote validation service is unavailable. Showing local heuristic results.'
            ],
            source: 'local-fallback'
          };
          this.lastValidationResult.next(annotatedFallback);
          return of(annotatedFallback);
        }

        return throwError(() => error);
      }),
      finalize(() => this.operationInProgress.next(null))
    );
  }

  private performValidation(
    nodes: FlowNode[],
    connections: any[],
    source: 'local' | 'local-fallback' = 'local',
    metadata?: CanvasMetadata
  ): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const infos: string[] = [];

    // Basic validation rules
    if (nodes.length === 0) {
      errors.push('Strategy must contain at least one node');
    }

    // Check for unconnected inputs
    nodes.forEach(node => {
      if (node.inputs) {
        node.inputs.forEach(input => {
          if (input.required) {
            const isConnected = connections.some(conn =>
              conn.target === node.id && conn.targetHandle === input.id
            );

            if (!isConnected) {
              errors.push(`Node "${node.label || node.type}" has unconnected required input "${input.label}"`);
            }
          }
        });
      }
    });

    // Check for circular dependencies
    const hasCircularDeps = this.detectCircularDependencies(nodes, connections);
    if (hasCircularDeps) {
      errors.push('Circular dependencies detected in strategy flow');
    }

    // Check for data nodes without symbols
    const dataNodes = nodes.filter(n => n.type === 'data');
    dataNodes.forEach(node => {
      if (!node.data?.symbol) {
        warnings.push(`Data node "${node.label || node.type}" should specify a trading symbol`);
      }
    });

    // Check for indicator nodes without periods
    const indicatorNodes = nodes.filter(n => n.type === 'indicator');
    indicatorNodes.forEach(node => {
      if (!node.data?.period) {
        warnings.push(`Indicator node "${node.label || node.type}" should specify a period`);
      }
    });

    // Check for orphaned action nodes
    const actionNodes = nodes.filter(n => n.type === 'action');
    actionNodes.forEach(node => {
      const hasInput = connections.some(conn => conn.target === node.id);
      if (!hasInput) {
        warnings.push(`Action node "${node.label || node.type}" has no input connections`);
      }
    });

    // Performance suggestions
    if (nodes.length > 20) {
      infos.push('Consider breaking large strategies into smaller components');
    }

    // Calculate validation score
    const totalIssues = errors.length + warnings.length + infos.length;
    let score = 100;
    score -= errors.length * 20; // Each error reduces score by 20
    score -= warnings.length * 5; // Each warning reduces score by 5
    score = Math.max(0, score);

    const metadataClone = metadata ? this.cloneMetadata(metadata) : undefined;

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      infos,
      score,
      source,
      ...(metadataClone ? { metadata: metadataClone } : {})
    };
  }

  private buildValidationPayload(
    nodes: FlowNode[],
    connections: any[],
    metadata?: CanvasMetadata
  ): StrategyValidationPayload {
    const sanitizedNodes = nodes.map(node => this.sanitizeNode(node));
    const sanitizedConnections = connections.map(connection => this.cloneConnection(connection));
    const metadataClone = metadata ? this.cloneMetadata(metadata) : undefined;

    return {
      canvas_data: {
        nodes: sanitizedNodes,
        connections: sanitizedConnections,
        ...(metadataClone ? { metadata: metadataClone } : {})
      }
    };
  }

  private sanitizeNode(node: FlowNode): any {
    const cloned = JSON.parse(JSON.stringify(node));
    delete cloned.selected;
    delete cloned.validationIssues;

    if (Array.isArray(cloned.inputs)) {
      cloned.inputs = cloned.inputs.map((input: any) => this.stripIo(input));
    }

    if (Array.isArray(cloned.outputs)) {
      cloned.outputs = cloned.outputs.map((output: any) => this.stripIo(output));
    }

    return cloned;
  }

  private stripIo(io: any): any {
    if (!io || typeof io !== 'object') {
      return io;
    }
    const cloned = { ...io };
    delete cloned.diagnostics;
    return cloned;
  }

  private cloneConnection(connection: any): any {
    return JSON.parse(JSON.stringify(connection));
  }

  private cloneMetadata(metadata: CanvasMetadata | Record<string, any>): Record<string, any> {
    return JSON.parse(JSON.stringify(metadata));
  }

  private mapServerValidationResponse(response: StrategyValidationResponse): ValidationResult {
    const diagnostics = this.normalizeDiagnostics(response.diagnostics);
    const errorMessages = this.dedupeMessages([
      ...(response.errors ?? []),
      ...diagnostics.filter(diag => diag.severity === 'high' || diag.severity === 'critical').map(diag => diag.message)
    ]);
    const warningMessages = this.dedupeMessages([
      ...(response.warnings ?? []),
      ...diagnostics.filter(diag => diag.severity === 'medium' || diag.severity === 'low').map(diag => diag.message)
    ]);

    const baseScore = 100 - errorMessages.length * 20 - warningMessages.length * 5;
    const nodePenalty = Math.max(0, response.node_count - 10);
    const score = Math.max(0, Math.min(100, baseScore - nodePenalty));

    const metadataClone = response.metadata ? this.cloneMetadata(response.metadata) : undefined;
    const infos = [
      `Validated ${response.node_count} node${response.node_count === 1 ? '' : 's'} and ${response.connection_count} connection${response.connection_count === 1 ? '' : 's'}.`,
      `Complexity score ${response.complexity_score}/100.`,
      ...this.summarizeMetadata(metadataClone)
    ];

    const hasErrors = errorMessages.length > 0;

    return {
      isValid: response.is_valid && !hasErrors,
      errors: errorMessages,
      warnings: warningMessages,
      infos,
      score,
      source: 'remote',
      diagnostics,
      ...(metadataClone ? { metadata: metadataClone } : {})
    };
  }

  private isNetworkError(error: unknown): boolean {
    return error instanceof HttpErrorResponse && error.status === 0;
  }

  private normalizeDiagnostics(
    diagnostics: StrategyValidationDiagnostic[] | undefined
  ): StrategyValidationDiagnostic[] {
    if (!Array.isArray(diagnostics)) {
      return [];
    }

    return diagnostics
      .map((raw, index) => {
        const message = raw.message ?? (raw as any)?.message;
        if (!message) {
          return null;
        }

        const severity = this.normalizeSeverity((raw as any)?.severity ?? (raw as any)?.level);
        const nodeId = raw.nodeId ?? (raw as any)?.node_id;
        const handleId = raw.handleId ?? (raw as any)?.handle_id;
        const connectionId = raw.connectionId ?? (raw as any)?.connection_id;

        const diagnostic: StrategyValidationDiagnostic = {
          id: raw.id ?? `${severity}-${index}`,
          type: severity === 'critical' || severity === 'high' ? 'error' : 'warning',
          message,
          severity,
          category: 'syntax', // Default category
          timestamp: new Date()
        };

        if (nodeId) diagnostic.nodeId = nodeId;
        if (handleId) diagnostic.handleId = handleId;
        if (connectionId) diagnostic.connectionId = connectionId;

        return diagnostic;
      })
      .filter((diag): diag is StrategyValidationDiagnostic => diag !== null);
  }

  private normalizeSeverity(value: unknown): 'low' | 'medium' | 'high' | 'critical' {
    if (typeof value === 'string') {
      const lower = value.toLowerCase();
      if (lower === 'warning') return 'medium';
      if (lower === 'error') return 'high';
      if (lower === 'critical') return 'critical';
      if (lower === 'low') return 'low';
      if (lower === 'medium') return 'medium';
      if (lower === 'high') return 'high';
    }
    return 'high'; // Default to high for errors
  }

  private normalizeHandleType(value: unknown): 'input' | 'output' | undefined {
    if (value === 'input' || value === 'output') {
      return value;
    }

    if (typeof value === 'string') {
      const normalised = value.toLowerCase();
      if (normalised === 'input' || normalised === 'output') {
        return normalised as 'input' | 'output';
      }
    }

    return undefined;
  }

  private dedupeMessages(messages: string[]): string[] {
    const seen = new Set<string>();
    const results: string[] = [];

    messages.forEach(message => {
      if (typeof message !== 'string') {
        return;
      }

      const trimmed = message.trim();
      if (!trimmed || seen.has(trimmed)) {
        return;
      }

      seen.add(trimmed);
      results.push(trimmed);
    });

    return results;
  }

  private summarizeMetadata(metadata: Record<string, any> | undefined): string[] {
    if (!metadata) {
      return [];
    }

    const primitiveEntries = Object.entries(metadata).filter(([, value]) => {
      const type = typeof value;
      return type === 'string' || type === 'number' || type === 'boolean';
    });

    if (primitiveEntries.length === 0) {
      return ['Server provided additional validation metadata.'];
    }

    const summary = primitiveEntries
      .map(([key, value]) => `${key}=${value}`)
      .join(', ');

    return [`Server metadata: ${summary}`];
  }

  private detectCircularDependencies(nodes: FlowNode[], connections: any[]): boolean {
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

    const hasCycle = (nodeId: string): boolean => {
      if (recursionStack.has(nodeId)) return true;
      if (visited.has(nodeId)) return false;

      visited.add(nodeId);
      recursionStack.add(nodeId);

      const outgoingConnections = connections.filter(conn => conn.source === nodeId);
      for (const conn of outgoingConnections) {
        if (hasCycle(conn.target)) {
          return true;
        }
      }

      recursionStack.delete(nodeId);
      return false;
    };

    for (const node of nodes) {
      if (hasCycle(node.id)) {
        return true;
      }
    }

    return false;
  }

  // Save Operations
  saveStrategy(
    strategyId: string,
    canvasData: FlowData,
    options: SaveStrategyOptions = {}
  ): Observable<StrategyOperationResult> {
    this.operationInProgress.next('save');

    return this.api.updateStrategyCanvas(
      strategyId,
      canvasData.nodes,
      canvasData.connections,
      canvasData.metadata
    ).pipe(
      map(response => ({
        success: true,
        message: 'Strategy saved successfully',
        data: response,
        timestamp: Date.now()
      })),
      catchError(error => of({
        success: false,
        message: `Failed to save strategy: ${error.message || 'Unknown error'}`,
        timestamp: Date.now()
      })),
      tap(result => {
        this.operationInProgress.next(null);
        if (result.success) {
          this.refreshValidationAfterSave(strategyId, canvasData);
        }
        if (options.source !== 'auto' || !result.success) {
          this.showNotification(result);
          if (result.success) {
            this.inlineStatus.showSaveStatus('Strategy saved successfully', true);
          } else {
            this.inlineStatus.showSaveStatus(
              result.message || 'Failed to save strategy',
              false
            );
          }
        }
      })
    );
  }

  // Publish Operations
  publishStrategy(strategyId: string): Observable<StrategyOperationResult> {
    this.operationInProgress.next('publish');

    // First validate before publishing
    const validation = this.lastValidationResult.value;
    if (!validation?.isValid) {
      this.operationInProgress.next(null);
      const result: StrategyOperationResult = {
        success: false,
        message: 'Cannot publish invalid strategy. Please fix validation errors first.',
        timestamp: Date.now()
      };
      this.showNotification(result);
      return of(result);
    }

    return this.api.compileStrategy(strategyId).pipe(
      map(response => ({
        success: true,
        message: 'Strategy published successfully',
        data: response,
        timestamp: Date.now()
      })),
      catchError(error => of({
        success: false,
        message: `Failed to publish strategy: ${error.message || 'Unknown error'}`,
        timestamp: Date.now()
      })),
      tap(result => {
        this.operationInProgress.next(null);
        this.showNotification(result);
      })
    );
  }

  // Backtest Operations
  runBacktest(strategyId: string, parameters: any = {}): Observable<StrategyOperationResult> {
    this.operationInProgress.next('backtest');

    return this.api.runBacktest(strategyId, parameters).pipe(
      map(response => ({
        success: true,
        message: 'Backtest completed successfully',
        data: response,
        timestamp: Date.now()
      })),
      catchError(error => of({
        success: false,
        message: `Backtest failed: ${error.message || 'Unknown error'}`,
        timestamp: Date.now()
      })),
      tap(result => {
        this.operationInProgress.next(null);
        this.showNotification(result);
      })
    );
  }

  // Helper Methods
  isOperationInProgress(): boolean {
    return this.operationInProgress.value !== null;
  }

  getCurrentOperation(): string | null {
    return this.operationInProgress.value;
  }

  private refreshValidationAfterSave(strategyId: string, canvasData: FlowData): void {
    if (!strategyId) {
      return;
    }

    this.validateStrategy(
      strategyId,
      (canvasData.nodes ?? []) as any,
      canvasData.connections ?? [],
      canvasData.metadata
    )
      .pipe(
        take(1),
        catchError(error => {
          console.warn('Post-save validation refresh failed', error);
          return of(null);
        })
      )
      .subscribe();
  }

  private showNotification(result: StrategyOperationResult): void {
    this.store.dispatch(UiActions.showNotification({
      notification: {
        type: result.success ? 'success' : 'error',
        title: result.success ? 'Operation Successful' : 'Operation Failed',
        message: result.message,
        autoClose: true,
        duration: 3000
      }
    }));
  }

  // Get validation summary for UI display
  getValidationSummary(): ValidationResult | null {
    return this.lastValidationResult.value;
  }

  // Reset validation state
  resetValidation(): void {
    this.lastValidationResult.next(null);
  }
}
