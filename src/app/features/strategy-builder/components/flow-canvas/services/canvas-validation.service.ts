import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, EMPTY } from 'rxjs';
import { catchError, debounceTime, switchMap, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { FlowNode, FlowConnection } from '../canvas/flow-types';
import { CanvasValidationResult, StrategyValidationDiagnostic } from '../../../../../shared/models/strategy';

@Injectable({
  providedIn: 'root'
})
export class CanvasValidationService {
  private result$ = new BehaviorSubject<CanvasValidationResult | null>(null);
  private validationRequests$ = new Subject<void>();
  private destroy$ = new Subject<void>();

  get result(): Observable<CanvasValidationResult | null> {
    return this.result$.asObservable();
  }

  constructor() {
    this.setupValidationPipeline();
  }

  private setupValidationPipeline(): void {
    this.validationRequests$
      .pipe(
        takeUntil(this.destroy$),
        debounceTime(250),
        switchMap(() => {
          // This would typically call the actual validation service
          // For now, we'll return a mock result
          return this.performValidation().pipe(
            catchError(error => {
              console.error('Canvas validation request failed', error);
              return EMPTY;
            })
          );
        })
      )
      .subscribe(result => {
        this.result$.next(result);
      });
  }

  private performValidation(): Observable<CanvasValidationResult> {
    // This is a placeholder - in the real implementation, this would call
    // the actual validation service with the current canvas state
    return new Observable(subscriber => {
      // Mock validation result
      const result: CanvasValidationResult = {
        isValid: true,
        diagnostics: [],
        errors: [],
        warnings: [],
        info: [],
        summary: {
          totalIssues: 0,
          errors: 0,
          warnings: 0,
          info: 0
        }
      };
      subscriber.next(result);
      subscriber.complete();
    });
  }

  /**
   * Request validation for the current canvas state
   */
  requestValidation(strategyId: string | null, nodes: FlowNode[], connections: FlowConnection[], metadata: any): void {
    if (this.validationRequests$.closed) {
      return;
    }
    this.validationRequests$.next();
  }

  /**
   * Apply validation diagnostics to nodes
   */
  applyValidationDiagnostics(
    result: CanvasValidationResult | null,
    nodes: FlowNode[]
  ): FlowNode[] {
    if (!result) {
      return nodes.map(node => ({
        ...node,
        validationIssues: undefined,
        inputs: node.inputs?.map(io => ({ ...io, diagnostics: undefined })),
        outputs: node.outputs?.map(io => ({ ...io, diagnostics: undefined }))
      }));
    }

    const groupedNodeIssues = new Map<string, StrategyValidationDiagnostic[]>();
    const groupedHandleIssues = new Map<string, Map<string, StrategyValidationDiagnostic[]>>();

    [...result.errors, ...result.warnings].forEach(diag => {
      if (!diag.nodeId) {
        return;
      }
      if (diag.handleId) {
        const handleMap = groupedHandleIssues.get(diag.nodeId) ?? new Map<string, StrategyValidationDiagnostic[]>();
        const entries = handleMap.get(diag.handleId) ?? [];
        entries.push(diag);
        handleMap.set(diag.handleId, entries);
        groupedHandleIssues.set(diag.nodeId, handleMap);
      } else {
        const issues = groupedNodeIssues.get(diag.nodeId) ?? [];
        issues.push(diag);
        groupedNodeIssues.set(diag.nodeId, issues);
      }
    });

    return nodes.map(node => {
      const handleMap = groupedHandleIssues.get(node.id);
      const validationIssues = groupedNodeIssues.get(node.id) ?? [];

      return {
        ...node,
        validationIssues,
        inputs: node.inputs?.map(io => ({
          ...io,
          diagnostics: handleMap?.get(io.id) ?? []
        })),
        outputs: node.outputs?.map(io => ({
          ...io,
          diagnostics: handleMap?.get(io.id) ?? []
        }))
      };
    });
  }

  /**
   * Check if a node has validation errors
   */
  hasNodeError(node: FlowNode): boolean {
    return (node.validationIssues ?? []).some(diag => diag.type === 'error');
  }

  /**
   * Check if a node has validation warnings
   */
  hasNodeWarning(node: FlowNode): boolean {
    return (node.validationIssues ?? []).some(diag => diag.type === 'warning');
  }

  /**
   * Get tooltip text for a node's validation issues
   */
  getNodeTooltip(node: FlowNode): string | null {
    const messages = (node.validationIssues ?? []).map(issue => issue.message);
    return messages.length ? messages.join('\n') : null;
  }

  /**
   * Check if a handle has validation errors
   */
  hasHandleError(io: any): boolean {
    return (io?.diagnostics ?? []).some((diag: any) => diag.severity === 'error');
  }

  /**
   * Check if a handle has validation warnings
   */
  hasHandleWarning(io: any): boolean {
    return (io?.diagnostics ?? []).some((diag: any) => diag.severity === 'warning');
  }

  /**
   * Get tooltip text for a handle's validation issues
   */
  getHandleTooltip(io: any): string | null {
    const messages = (io?.diagnostics ?? []).map((issue: any) => issue.message);
    return messages.length ? messages.join('\n') : null;
  }

  /**
   * Clear validation results
   */
  clear(): void {
    this.result$.next(null);
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.validationRequests$.complete();
  }
}
