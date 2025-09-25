import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';

import { ApiService, StrategyValidationPayload, StrategyValidationResponse } from '../../../../../core/services/api.service';
import { FlowNode, FlowConnection, FlowNodeIO } from '../canvas/flow-types';
import {
  CanvasValidationResult,
  StrategyValidationDiagnostic
} from '../../../../../shared/models/strategy';

function hashSignature(value: string): string {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(16);
}

function cloneNode(node: FlowNode): FlowNode {
  return JSON.parse(JSON.stringify(node));
}

function cloneConnections(connections: FlowConnection[]): Array<{ id: string; source: string; target: string; sourceHandle?: string; targetHandle?: string }> {
  return connections.map(connection => ({
    id: connection.id,
    source: connection.source,
    target: connection.target,
    sourceHandle: connection.sourceHandle,
    targetHandle: connection.targetHandle
  }));
}

function cloneMetadata(metadata: Record<string, unknown> | undefined | null): Record<string, unknown> | undefined {
  if (!metadata) {
    return undefined;
  }
  return JSON.parse(JSON.stringify(metadata));
}

@Injectable({
  providedIn: 'root'
})
export class CanvasValidationService {
  private api = inject(ApiService);
  private cache = new Map<string, CanvasValidationResult>();
  private resultSubject = new BehaviorSubject<CanvasValidationResult | null>(null);

  result$ = this.resultSubject.asObservable();

  validate(
    strategyId: string | null,
    nodes: FlowNode[],
    connections: FlowConnection[],
    metadata?: Record<string, unknown>
  ): Observable<CanvasValidationResult> {
    const { payload, signature } = this.createPayloadSignature(strategyId, nodes, connections, metadata);

    const cached = this.cache.get(signature);
    if (cached) {
      this.resultSubject.next(cached);
      return of(cached);
    }

    if (!strategyId) {
      const result = this.runLocalValidation(nodes, connections, signature, 'local');
      this.cache.set(signature, result);
      this.resultSubject.next(result);
      return of(result);
    }

    return this.api.validateStrategy(strategyId, payload).pipe(
      map(response => this.mapResponse(signature, response)),
      tap(result => {
        this.cache.set(signature, result);
        this.resultSubject.next(result);
      }),
      catchError(error => {
        if (this.isNetworkError(error)) {
          const fallbackSignature = this.createFallbackSignature(signature);
          const fallback = this.runLocalValidation(nodes, connections, fallbackSignature, 'local');
          this.cache.set(signature, fallback);
          this.cache.set(fallbackSignature, fallback);
          this.resultSubject.next(fallback);
          return of(fallback);
        }

        return throwError(() => error);
      })
    );
  }

  validateLocally(
    nodes: FlowNode[],
    connections: FlowConnection[],
    source: 'local' | 'remote' = 'local',
    metadata?: Record<string, unknown>
  ): CanvasValidationResult {
    const { signature } = this.createPayloadSignature(source, nodes, connections, metadata);
    const result = this.runLocalValidation(nodes, connections, signature, source);
    this.cache.set(signature, result);
    this.resultSubject.next(result);
    return result;
  }

  getLatestResult(): CanvasValidationResult | null {
    return this.resultSubject.value;
  }

  clear(): void {
    this.cache.clear();
    this.resultSubject.next(null);
  }

  private buildPayload(
    nodes: FlowNode[],
    connections: FlowConnection[],
    metadata?: Record<string, unknown>
  ): StrategyValidationPayload {
    const sanitizedNodes = nodes.map(cloneNode);
    const sanitizedConnections = cloneConnections(connections);
    const metadataClone = cloneMetadata(metadata);

    sanitizedNodes.forEach(node => {
      delete (node as any).selected;
      delete (node as any).validationIssues;
      if (node.inputs) {
        node.inputs = node.inputs.map(io => this.stripIo(io));
      }
      if (node.outputs) {
        node.outputs = node.outputs.map(io => this.stripIo(io));
      }
    });

    return {
      canvas_data: {
        nodes: sanitizedNodes,
        connections: sanitizedConnections,
        ...(metadataClone ? { metadata: metadataClone } : {})
      }
    };
  }

  private stripIo(io: FlowNodeIO): FlowNodeIO {
    const cloned = { ...io };
    delete (cloned as any).diagnostics;
    return cloned;
  }

  private mapResponse(signature: string, response: StrategyValidationResponse): CanvasValidationResult {
    const diagnostics = response.diagnostics?.map(d => this.normaliseDiagnostic(d)) ?? [];

    const fallbackErrors = response.errors?.map((message, index) => this.createDiagnostic('error', message, index)) ?? [];
    const fallbackWarnings = response.warnings?.map((message, index) => this.createDiagnostic('warning', message, index)) ?? [];

    const errorDiagnostics = diagnostics.filter(diag => diag.type === 'error').concat(fallbackErrors);
    const warningDiagnostics = diagnostics.filter(diag => diag.type === 'warning').concat(fallbackWarnings);

    return {
      isValid: response.is_valid && errorDiagnostics.length === 0,
      diagnostics: [...errorDiagnostics, ...warningDiagnostics],
      errors: errorDiagnostics,
      warnings: warningDiagnostics,
      info: [],
      summary: {
        totalIssues: errorDiagnostics.length + warningDiagnostics.length,
        errors: errorDiagnostics.length,
        warnings: warningDiagnostics.length,
        info: 0
      }
    };
  }

  private normaliseDiagnostic(raw: StrategyValidationDiagnostic | (StrategyValidationDiagnostic & { [key: string]: unknown })): StrategyValidationDiagnostic {
    const severity = (raw.severity ?? (raw as any).level ?? 'critical') as 'low' | 'medium' | 'high' | 'critical';
    const nodeId = raw.nodeId ?? (raw as any).node_id;
    const handleId = raw.handleId ?? (raw as any).handle_id;
    // const handleType = raw.handleType ?? (raw as any).handle_type;
    const connectionId = raw.connectionId ?? (raw as any).connection_id;

    return {
      id: raw.id || `${severity}-${Math.random().toString(36).slice(2)}`,
      type: raw.type || 'error',
      message: raw.message,
      nodeId: nodeId as string | undefined,
      handleId: handleId as string | undefined,
      connectionId: connectionId as string | undefined,
      severity,
      category: 'syntax',
      timestamp: new Date()
    };
  }

  private createDiagnostic(type: 'error' | 'warning' | 'info', message: string, index: number): StrategyValidationDiagnostic {
    return {
      id: `${type}-${index}`,
      type,
      message,
      severity: type === 'error' ? 'high' : type === 'warning' ? 'medium' : 'low',
      category: 'syntax',
      timestamp: new Date()
    };
  }

  private runLocalValidation(
    nodes: FlowNode[],
    connections: FlowConnection[],
    signature: string,
    source: 'local' | 'remote'
  ): CanvasValidationResult {
    const errors: StrategyValidationDiagnostic[] = [];
    const warnings: StrategyValidationDiagnostic[] = [];

    if (nodes.length === 0) {
      errors.push({
        id: 'local-empty',
        type: 'error',
        severity: 'high',
        message: 'Strategy must contain at least one node',
        category: 'syntax',
        timestamp: new Date()
      });
    }

    if (source === 'local') {
      warnings.push({
        id: 'local-unsaved',
        type: 'warning',
        severity: 'medium',
        message: 'Save the strategy to run server-side validation.',
        category: 'syntax',
        timestamp: new Date()
      });
    }

    const targetConnections = new Map<string, FlowConnection[]>();
    connections.forEach(connection => {
      const targetId = this.getConnectionTarget(connection);
      if (!targetId) {
        return;
      }
      const list = targetConnections.get(targetId) ?? [];
      list.push(connection);
      targetConnections.set(targetId, list);
    });

    nodes.forEach(node => {
      node.inputs?.forEach(input => {
        if (!input.required) {
          return;
        }
        const incoming = targetConnections.get(node.id) ?? [];
        const hasConnection = incoming.some(conn => this.getConnectionTargetHandle(conn) === input.id);
        if (!hasConnection) {
          errors.push({
            id: `unconnected-${node.id}-${input.id}`,
            type: 'error',
            severity: 'high',
            message: `Required input "${input.label}" on node "${node.label ?? node.id}" is not connected.`,
            nodeId: node.id,
            handleId: input.id,
            category: 'syntax',
            timestamp: new Date()
          });
        }
      });

      if (node.type === 'data' && !this.hasValue(node.data?.symbol)) {
        warnings.push({
          id: `data-missing-symbol-${node.id}`,
          type: 'warning',
          severity: 'medium',
          message: `Data node "${node.label ?? node.id}" should specify a trading symbol.`,
          nodeId: node.id,
          category: 'syntax',
          timestamp: new Date()
        });
      }

      if (node.type === 'indicator' && !this.hasValue((node.data?.period ?? node.data?.parameters?.period))) {
        warnings.push({
          id: `indicator-period-${node.id}`,
          type: 'warning',
          severity: 'medium',
          message: `Indicator node "${node.label ?? node.id}" should specify a period.`,
          nodeId: node.id,
          category: 'syntax',
          timestamp: new Date()
        });
      }

      if (node.type === 'action') {
        const hasInput = (targetConnections.get(node.id) ?? []).length > 0;
        if (!hasInput) {
          warnings.push({
            id: `action-orphan-${node.id}`,
            type: 'warning',
            severity: 'medium',
            message: `Action node "${node.label ?? node.id}" has no input connections.`,
            nodeId: node.id,
            category: 'syntax',
            timestamp: new Date()
          });
        }
      }
    });

    if (this.detectCircularDependencies(nodes, connections)) {
      errors.push({
        id: 'circular-dependency',
        type: 'error',
        severity: 'high',
        message: 'Circular dependencies detected in strategy flow.',
        category: 'logic',
        timestamp: new Date()
      });
    }

    const diagnostics = [...errors, ...warnings];
    const info: StrategyValidationDiagnostic[] = [];

    return {
      isValid: errors.length === 0,
      diagnostics,
      errors,
      warnings,
      info,
      summary: {
        totalIssues: errors.length + warnings.length,
        errors: errors.length,
        warnings: warnings.length,
        info: 0
      }
    };
  }

  private createPayloadSignature(
    strategyKey: string | null,
    nodes: FlowNode[],
    connections: FlowConnection[],
    metadata?: Record<string, unknown>
  ): { payload: StrategyValidationPayload; signature: string } {
    const payload = this.buildPayload(nodes, connections, metadata);
    const prefix = strategyKey ?? 'local';
    const signature = `${prefix}:${hashSignature(JSON.stringify(payload.canvas_data))}`;
    return { payload, signature };
  }

  private createFallbackSignature(signature: string): string {
    const colonIndex = signature.indexOf(':');
    const hash = colonIndex >= 0 ? signature.slice(colonIndex + 1) : signature;
    return `local-fallback:${hash}`;
  }

  private getConnectionTarget(connection: FlowConnection): string | undefined {
    return (connection as any).targetId ?? (connection as any).target;
  }

  private getConnectionTargetHandle(connection: FlowConnection): string | undefined {
    return connection.targetHandle ?? (connection as any).targetHandle;
  }

  private hasValue(value: unknown): boolean {
    return value !== undefined && value !== null && value !== '';
  }

  private detectCircularDependencies(nodes: FlowNode[], connections: FlowConnection[]): boolean {
    const adjacency = new Map<string, string[]>();
    connections.forEach(connection => {
      const sourceId = (connection as any).sourceId ?? (connection as any).source;
      const targetId = this.getConnectionTarget(connection);
      if (!sourceId || !targetId) {
        return;
      }
      const targets = adjacency.get(sourceId) ?? [];
      targets.push(targetId);
      adjacency.set(sourceId, targets);
    });

    const visited = new Set<string>();
    const stack = new Set<string>();

    const visit = (nodeId: string): boolean => {
      if (stack.has(nodeId)) {
        return true;
      }
      if (visited.has(nodeId)) {
        return false;
      }

      visited.add(nodeId);
      stack.add(nodeId);

      const neighbours = adjacency.get(nodeId) ?? [];
      for (const neighbour of neighbours) {
        if (visit(neighbour)) {
          return true;
        }
      }

      stack.delete(nodeId);
      return false;
    };

    return nodes.some(node => visit(node.id));
  }

  private estimateComplexityScore(nodeCount: number, connectionCount: number): number {
    const nodeWeight = nodeCount * 6;
    const connectionWeight = connectionCount * 4;
    return Math.max(0, Math.min(100, nodeWeight + connectionWeight));
  }

  private isNetworkError(error: unknown): error is HttpErrorResponse {
    return error instanceof HttpErrorResponse && error.status === 0;
  }
}
