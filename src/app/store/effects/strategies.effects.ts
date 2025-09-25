import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, catchError, tap, switchMap } from 'rxjs/operators';
import { Router } from '@angular/router';

import * as StrategiesActions from '../actions/strategies.actions';
import { ApiService } from '../../core/services/api.service';
import { ErrorHandlerService } from '../../core/services/error-handler.service';
import { StrategyOperationsService } from '../../features/strategy-builder/services/strategy-operations.service';
import { NodeFactoryService } from '../../features/strategy-builder/components/flow-canvas/services/node-factory.service';
import { CanvasSerializer } from '../../features/strategy-builder/services/canvas-serializer';
import * as CatalogActions from '../actions/catalog.actions';
import { Strategy, FlowData, FlowConnection } from '../app.state';

@Injectable()
export class StrategiesEffects {
  private actions$ = inject(Actions);
  private apiService = inject(ApiService);
  private errorHandler = inject(ErrorHandlerService);
  private router = inject(Router);
  private strategyOperations = inject(StrategyOperationsService);
  private nodeFactory = inject(NodeFactoryService);

  constructor() {}

  // Load strategies
  loadStrategies$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StrategiesActions.loadStrategies),
      mergeMap(({ page = 1, limit = 10, status, search, tags }) =>
        this.apiService.getStrategies({
          // Don't send public parameter to get all strategies (user-owned + public)
          // public: status === 'public'
        }).pipe(
          map((strategies: any[]) => {
            // Transform API data to frontend format
            const transformedStrategies = (strategies || []).map(strategy => this.transformStrategyData(strategy));
            return StrategiesActions.loadStrategiesSuccess({
              strategies: transformedStrategies,
              total: transformedStrategies.length,
              page
            });
          }),
          catchError(error => {
            console.error('❌ Error loading strategies:', error);
            return of(StrategiesActions.loadStrategiesFailure({
              error: this.extractErrorMessage(error)
            }));
          })
        )
      )
    )
  );

  // Load single strategy
  loadStrategy$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StrategiesActions.loadStrategy),
      mergeMap(({ strategyId }) =>
        this.apiService.getStrategy(strategyId).pipe(
          mergeMap(strategy => {
            const transformed = this.transformStrategyData(strategy);
            const nodeIds = this.extractCatalogNodeIds((transformed as any)?.canvas_data?.nodes);
            const strategyAction = StrategiesActions.loadStrategySuccess({
              strategy: transformed
            });
            
            if (nodeIds.length > 0) {
              return of(strategyAction, CatalogActions.ensureCatalogEntries({ nodeIds }));
            }
            return of(strategyAction);
          }),
          catchError(error =>
            of(StrategiesActions.loadStrategyFailure({
              error: this.extractErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  // Create strategy
  createStrategy$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StrategiesActions.createStrategy),
      mergeMap(({ strategy }) => {
        const payload = this.prepareStrategyPayload(strategy);
        return this.apiService.createStrategy(payload).pipe(
          map(createdStrategy => StrategiesActions.createStrategySuccess({
            strategy: this.transformStrategyData(createdStrategy)
          })),
          catchError(error =>
            of(StrategiesActions.createStrategyFailure({
              error: this.extractErrorMessage(error)
            }))
          )
        );
      })
    )
  );

  // Create strategy success
  createStrategySuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StrategiesActions.createStrategySuccess),
      tap(({ strategy }) => {
        this.router.navigate(['/strategies', strategy.id]);
      })
    ),
    { dispatch: false }
  );

  // Update strategy
  updateStrategy$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StrategiesActions.updateStrategy),
      mergeMap(({ strategyId, strategy }) => {
        const payload = this.prepareStrategyPayload(strategy);
        return this.apiService.updateStrategy(strategyId, payload).pipe(
          map(updatedStrategy => StrategiesActions.updateStrategySuccess({
            strategy: this.transformStrategyData(updatedStrategy)
          })),
          catchError(error =>
            of(StrategiesActions.updateStrategyFailure({
              error: this.extractErrorMessage(error)
            }))
          )
        );
      })
    )
  );

  // Delete strategy
  deleteStrategy$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StrategiesActions.deleteStrategy),
      mergeMap(({ strategyId }) =>
        this.apiService.deleteStrategy(strategyId).pipe(
          map(() => StrategiesActions.deleteStrategySuccess({ strategyId })),
          catchError(error =>
            of(StrategiesActions.deleteStrategyFailure({
              error: this.extractErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  // Update strategy canvas
  updateStrategyCanvas$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StrategiesActions.updateStrategyCanvas),
      mergeMap(({ strategyId, canvas, source }) =>
        this.strategyOperations.saveStrategy(strategyId, canvas, { source }).pipe(
          map(result => {
            if (result.success && result.data) {
              return StrategiesActions.updateStrategyCanvasSuccess({
                strategy: this.transformStrategyData(result.data),
                strategyId,
                source
              });
            }

            return StrategiesActions.updateStrategyCanvasFailure({
              strategyId,
              error: result.message || 'Failed to save strategy',
              source
            });
          }),
          catchError(error =>
            of(
              StrategiesActions.updateStrategyCanvasFailure({
                strategyId,
                error: this.extractErrorMessage(error),
                source
              })
            )
          )
        )
      )
    )
  );

  // Clone strategy
  cloneStrategy$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StrategiesActions.cloneStrategy),
      switchMap(({ strategyId }) =>
        this.apiService.getStrategy(strategyId).pipe(
          mergeMap(originalStrategy => {
            const clonedStrategy = {
              ...originalStrategy,
              id: undefined,
              name: `${originalStrategy.name} (Copy)`,
              created_at: undefined,
              updated_at: undefined
            };
            const payload = this.prepareStrategyPayload(clonedStrategy);
            return this.apiService.createStrategy(payload);
          }),
          map(clonedStrategy => StrategiesActions.cloneStrategySuccess({ 
            strategy: this.transformStrategyData(clonedStrategy) 
          })),
          catchError(error =>
            of(StrategiesActions.cloneStrategyFailure({
              error: this.extractErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  // Handle failures with notifications
  handleFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        StrategiesActions.loadStrategiesFailure,
        StrategiesActions.loadStrategyFailure,
        StrategiesActions.createStrategyFailure,
        StrategiesActions.updateStrategyFailure,
        StrategiesActions.updateStrategyCanvasFailure,
        StrategiesActions.deleteStrategyFailure,
        StrategiesActions.cloneStrategyFailure
      ),
      tap(({ error }) => {
        this.errorHandler.handleError(error, { context: 'strategies' });
      })
    ),
    { dispatch: false }
  );

  private extractErrorMessage(error: any): string {
    if (typeof error === 'string') {
      return error;
    }
    if (error?.message) {
      return error.message;
    }
    if (error?.error?.message) {
      return error.error.message;
    }
    return 'An error occurred while managing strategies';
  }

  /**
   * Transform API strategy data to frontend format
   * Handles snake_case to camelCase conversion and adds default values
   */
  private transformStrategyData(apiStrategy: any): Strategy {
    if (!apiStrategy) {
      return apiStrategy;
    }

    const extractedCanvasData = this.extractCanvasData(apiStrategy);
    const metadataSources = [
      extractedCanvasData.metadata,
      this.asMetadata((apiStrategy as any)?.canvas_metadata),
      this.asMetadata((apiStrategy as any)?.canvasMetadata)
    ];

    const normalizedCanvas = CanvasSerializer.normalize({
      nodes: extractedCanvasData.nodes,
      connections: extractedCanvasData.connections,
      metadataSources
    });

    const hydratedNodes = this.nodeFactory.hydrateNodes(normalizedCanvas.nodes);
    const normalizedConnections: FlowConnection[] = normalizedCanvas.connections.map((connection, index) => {
      const normalized: FlowConnection = {
        id: String(connection.id ?? `connection-${index + 1}`),
        source: String(connection.source),
        target: String(connection.target)
      };

      if (connection.sourceHandle) {
        normalized.sourceHandle = String(connection.sourceHandle);
      }

      if (connection.targetHandle) {
        normalized.targetHandle = String(connection.targetHandle);
      }

      if (typeof connection.animated === 'boolean') {
        normalized.animated = connection.animated;
      }

      return normalized;
    });

    const canvasData: FlowData = normalizedCanvas.metadata
      ? { nodes: hydratedNodes, connections: normalizedConnections, metadata: normalizedCanvas.metadata }
      : { nodes: hydratedNodes, connections: normalizedConnections };

    const performance = this.extractPerformance(apiStrategy);

    const transformed = {
      id: apiStrategy.id,
      name: apiStrategy.name || 'Untitled Strategy',
      description: apiStrategy.description || '',
      status: apiStrategy.status || 'draft',
      strategy_type: apiStrategy.strategy_type || apiStrategy.strategyType || 'custom',
      createdAt: apiStrategy.createdAt || apiStrategy.created_at || new Date().toISOString(),
      updatedAt: apiStrategy.updatedAt || apiStrategy.updated_at || new Date().toISOString(),
      tags: apiStrategy.tags || [],
      flow_data: canvasData,
      canvas_data: canvasData,
      parameters: apiStrategy.parameters || {},
      version: apiStrategy.version || apiStrategy.strategy_version || '1.0.0',
      performance
    };

    return transformed;
  }

  private extractCatalogNodeIds(nodes: any[] | undefined): string[] {
    if (!Array.isArray(nodes)) {
      return [];
    }

    const ids = new Set<string>();
    nodes.forEach(node => {
      const candidates = [
        node?.definitionId,
        node?.definition_id,
        node?.catalogId,
        node?.catalog_id,
        node?.templateId,
        node?.template_id,
        node?.nodeType,
        node?.type
      ];

      candidates.forEach(candidate => {
        if (typeof candidate === 'string' && candidate.trim()) {
          ids.add(candidate.trim());
        }
      });
    });

    return Array.from(ids);
  }

  private asMetadata(value: unknown): Record<string, any> | undefined {
    if (!value) {
      return undefined;
    }

    let candidate = value;

    if (typeof candidate === 'string') {
      try {
        candidate = JSON.parse(candidate);
      } catch {
        return undefined;
      }
    }

    if (typeof candidate !== 'object' || Array.isArray(candidate)) {
      return undefined;
    }

    const metadata = candidate as Record<string, any>;
    return Object.keys(metadata).length > 0 ? metadata : undefined;
  }

  private extractPerformance(apiStrategy: any): Strategy['performance'] {
    const source = apiStrategy?.performance || apiStrategy?.performance_metrics || apiStrategy?.metrics || {};
    const now = new Date().toISOString();

    return {
      totalPnL: source.totalPnL ?? source.total_pnl ?? source.total_return ?? 0,
      winRate: source.winRate ?? source.win_rate ?? 0,
      totalTrades: source.totalTrades ?? source.total_trades ?? 0,
      maxDrawdown: source.maxDrawdown ?? source.max_drawdown ?? 0,
      sharpeRatio: source.sharpeRatio ?? source.sharpe_ratio ?? 0,
      startDate: source.startDate || apiStrategy.createdAt || apiStrategy.created_at || now,
      endDate: source.endDate || apiStrategy.updatedAt || apiStrategy.updated_at || now
    };
  }

  private prepareStrategyPayload(strategy: Partial<Strategy>): any {
    return {
      name: strategy.name,
      description: strategy.description,
      canvas_data: strategy.canvas_data,
      parameters: strategy.parameters,
      tags: strategy.tags || [],
      is_public: (strategy as any).is_public || false
    };
  }

  private extractCanvasData(apiStrategy: any): FlowData {
    const rawCanvas =
      apiStrategy?.canvas_data ??
      apiStrategy?.canvasData ??
      apiStrategy?.flow_data ??
      apiStrategy?.flowData ??
      {};

    const parsed = this.parseCanvasPayload(rawCanvas);

    const nodes = Array.isArray(parsed?.nodes) ? parsed.nodes : [];
    const connections = Array.isArray(parsed?.connections) ? parsed.connections : [];
    const metadata = this.asMetadata(parsed?.metadata);

    return metadata ? { nodes, connections, metadata } : { nodes, connections };
  }

  private parseCanvasPayload(source: unknown): Record<string, any> {
    if (!source) {
      return {};
    }

    if (typeof source === 'string') {
      try {
        return JSON.parse(source);
      } catch {
        return {};
      }
    }

    if (typeof source === 'object') {
      const candidate = source as Record<string, any>;

      if (candidate.canvas_data || candidate.canvasData) {
        const nested = candidate.canvas_data ?? candidate.canvasData;
        return this.parseCanvasPayload(nested);
      }

      return candidate;
    }

    return {};
  }
}
