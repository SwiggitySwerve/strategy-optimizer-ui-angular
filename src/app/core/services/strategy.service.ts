import { Injectable, inject } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { ApiService, StrategyVersionSummary, StrategyVersionDetail } from './api.service';
import { CanvasSerializer } from '../../features/strategy-builder/components/flow-canvas/utils/canvas-serializer';

export interface VisualStrategy {
  id: string;
  name: string;
  description?: string;
  user_id: string;
  canvasData?: any;
  canvas_data: {
    nodes: any[];
    connections: any[];
    metadata?: any;
  };
  canvas_metadata?: Record<string, any>;
  strategy_settings: any;
  compilation_status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'COMPILING';
  compilation_errors: string[];
  compiled_strategy?: any;
  tags: string[];
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface StrategyTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  complexity: string;
  canvas_data: {
    nodes: any[];
    connections: any[];
  };
}

export interface StrategyNodeTemplate {
  id: string;
  name: string;
  type: string;
  category: string;
  description: string;
  icon: string;
  inputs: any[];
  outputs: any[];
  config_schema: any;
  default_config: any;
}

@Injectable({
  providedIn: 'root'
})
export class StrategyService {
  private apiService = inject(ApiService);

  // Local state for current strategy
  private currentStrategySubject = new BehaviorSubject<VisualStrategy | null>(null);
  public currentStrategy$ = this.currentStrategySubject.asObservable();

  // Strategy management
  getStrategies(params?: { public?: boolean }): Observable<VisualStrategy[]> {
    return this.apiService.getStrategies(params).pipe(
      map(strategies => (strategies || []).map(strategy => this.transformStrategy(strategy)))
    );
  }

  getStrategy(id: string): Observable<VisualStrategy> {
    return this.apiService.getStrategy(id).pipe(
      map(strategy => this.transformStrategy(strategy)),
      tap(strategy => this.currentStrategySubject.next(strategy))
    );
  }

  createStrategy(strategyData: any): Observable<VisualStrategy> {
    const payload = this.prepareStrategyPayload(strategyData);

    return this.apiService.createStrategy(payload).pipe(
      map(strategy => this.transformStrategy(strategy)),
      tap(strategy => this.currentStrategySubject.next(strategy))
    );
  }

  updateStrategy(id: string, strategyData: Partial<VisualStrategy>): Observable<VisualStrategy> {
    const payload = this.prepareStrategyPayload(strategyData);

    return this.apiService.updateStrategy(id, payload).pipe(
      map(strategy => this.transformStrategy(strategy)),
      tap(strategy => this.currentStrategySubject.next(strategy))
    );
  }

  updateStrategyCanvas(id: string, nodes: any[], connections: any[], metadata?: any): Observable<VisualStrategy> {
    return this.apiService.updateStrategyCanvas(id, nodes, connections, metadata).pipe(
      map(strategy => this.transformStrategy(strategy)),
      tap(strategy => this.currentStrategySubject.next(strategy))
    );
  }

  deleteStrategy(id: string): Observable<void> {
    return this.apiService.deleteStrategy(id).pipe(
      tap(() => {
        if (this.currentStrategySubject.value?.id === id) {
          this.currentStrategySubject.next(null);
        }
      })
    );
  }

  duplicateStrategy(id: string, newName: string): Observable<VisualStrategy> {
    const name = (newName || '').trim();
    return this.apiService.duplicateStrategy(id, name).pipe(
      map(strategy => strategy as unknown as VisualStrategy),
      tap(strategy => this.currentStrategySubject.next(strategy))
    );
  }

  // Template management
  getStrategyTemplates(): Observable<StrategyTemplate[]> {
    return this.apiService.getStrategyTemplates();
  }

  getNodeTemplates(): Observable<StrategyNodeTemplate[]> {
    return this.apiService.getNodeTemplates();
  }

  createFromTemplate(templateId: string, name: string): Observable<VisualStrategy> {
    return this.apiService.createStrategyFromTemplate(templateId, (name || '').trim()).pipe(
      map(strategy => strategy as unknown as VisualStrategy),
      tap(strategy => this.currentStrategySubject.next(strategy))
    );
  }

  // Compilation
  compileStrategy(id: string): Observable<VisualStrategy> {
    return this.apiService.compileStrategy(id).pipe(
      map(strategy => this.transformStrategy(strategy)),
      tap(strategy => {
        if (this.currentStrategySubject.value?.id === id) {
          this.currentStrategySubject.next(strategy);
        }
      })
    );
  }

  // Version management
  listVersions(id: string): Observable<StrategyVersionSummary[]> {
    return this.apiService.getStrategyVersions(id);
  }

  getVersionDetail(id: string, versionId: string): Observable<StrategyVersionDetail> {
    return this.apiService.getStrategyVersionDetail(id, versionId);
  }

  // Export/Import
  exportStrategy(id: string): Observable<any> {
    return this.apiService.getStrategy(id).pipe(
      map(strategy => ({
        strategy: this.transformStrategy(strategy),
        exported_at: new Date().toISOString()
      }))
    );
  }

  // Validation
  validateStrategy(id: string): Observable<{
    is_valid: boolean;
    errors: string[];
    warnings: string[];
    node_count: number;
    connection_count: number;
    complexity_score: number;
  }> {
    // Mock validation - would be implemented in API
    return this.getStrategy(id).pipe(
      map(strategy => {
        const nodeCount = strategy.canvasData?.nodes?.length ?? strategy.canvas_data?.nodes?.length ?? 0;
        const connectionCount = strategy.canvasData?.connections?.length ?? strategy.canvas_data?.connections?.length ?? 0;

        return {
        is_valid: strategy.compilation_status === 'SUCCESS',
        errors: strategy.compilation_errors,
        warnings: [],
        node_count: nodeCount,
        connection_count: connectionCount,
        complexity_score: nodeCount * 2
      };
      })
    );
  }

  // Current strategy management
  setCurrentStrategy(strategy: VisualStrategy | null): void {
    this.currentStrategySubject.next(strategy);
  }

  getCurrentStrategy(): VisualStrategy | null {
    return this.currentStrategySubject.value;
  }

  private transformStrategy(strategy: any): VisualStrategy {
    if (!strategy) {
      return strategy;
    }

    const rawCanvas = strategy.canvasData || strategy.canvas_data || strategy.flow_data || strategy.flowData || {};
    const metadataSource = strategy.canvas_metadata || strategy.canvasMetadata || rawCanvas?.metadata;

    const normalized = CanvasSerializer.normalize({
      ...(rawCanvas || {}),
      ...(metadataSource && typeof metadataSource === 'object' ? { metadata: metadataSource } : {})
    });

    const serialized = CanvasSerializer.toApi(normalized);
    const { metadata: canvasMeta, ...canvasPayload } = serialized;

    const transformed: VisualStrategy = {
      ...strategy,
      canvasData: normalized,
      canvas_data: canvasPayload,
      ...(canvasMeta && Object.keys(canvasMeta).length > 0 ? { canvas_metadata: canvasMeta } : {})
    };

    delete (transformed as any).flow_data;
    delete (transformed as any).flowData;
    delete (transformed as any).canvasMetadata;

    return transformed;
  }

  private prepareStrategyPayload(strategyData: Partial<VisualStrategy> | any): any {
    if (!strategyData) {
      return strategyData;
    }

    const payload: any = { ...strategyData };

    const hasCanvas =
      payload.canvasData !== undefined ||
      payload.canvas_data !== undefined ||
      payload.flow_data !== undefined ||
      payload.flowData !== undefined;

    if (hasCanvas) {
      const rawCanvas = payload.canvasData || payload.canvas_data || payload.flow_data || payload.flowData || {};
      const metadataSource = payload.canvasMetadata || payload.canvas_metadata || rawCanvas?.metadata;

      const normalized = CanvasSerializer.normalize({
        ...(rawCanvas || {}),
        ...(metadataSource && typeof metadataSource === 'object' ? { metadata: metadataSource } : {})
      });

      const serialized = CanvasSerializer.toApi(normalized);
      const { metadata: canvasMeta, ...canvasPayload } = serialized;

      payload.canvas_data = canvasPayload;

      if (canvasMeta && Object.keys(canvasMeta).length > 0) {
        payload.canvas_metadata = canvasMeta;
      } else {
        delete payload.canvas_metadata;
      }
    }

    delete payload.canvasData;
    delete payload.canvasMetadata;
    delete payload.flow_data;
    delete payload.flowData;

    return payload;
  }

  // Utility methods
  isCompiled(strategy: VisualStrategy): boolean {
    return strategy.compilation_status === 'SUCCESS';
  }

  hasErrors(strategy: VisualStrategy): boolean {
    return strategy.compilation_errors.length > 0;
  }

  getCompilationStatus(strategy: VisualStrategy): string {
    return strategy.compilation_status;
  }
}
