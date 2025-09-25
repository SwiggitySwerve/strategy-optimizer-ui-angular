import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { ApiService } from '../../../core/services/api.service';
import { FlowNode, FlowConnection } from '../components/flow-canvas/canvas/flow-types';
import { CanvasSerializer } from '../components/flow-canvas/utils/canvas-serializer';
import { StrategyMetadata, StrategyTemplate } from './strategy-state.types';

@Injectable({
  providedIn: 'root'
})
export class StrategyApiService {
  private apiService = inject(ApiService);

  /**
   * Load strategy from API
   */
  loadStrategyFromAPI(strategyId: string): Observable<{ strategy: StrategyMetadata; nodes: FlowNode[]; connections: FlowConnection[] }> {
    return this.apiService.getStrategy(strategyId).pipe(
      map(apiStrategy => {
        // Convert API strategy to our format
        const strategy: StrategyMetadata = {
          id: apiStrategy.id,
          name: apiStrategy.name,
          description: apiStrategy.description || '',
          tags: (apiStrategy as any).tags || [],
          category: (apiStrategy as any).category || 'custom',
          author: (apiStrategy as any).author || 'Anonymous',
          version: String(apiStrategy.version || '1.0.0'),
          createdAt: new Date((apiStrategy as any).created_at || (apiStrategy as any).createdAt || Date.now()).toISOString(),
          updatedAt: new Date((apiStrategy as any).updated_at || (apiStrategy as any).updatedAt || Date.now()).toISOString(),
          lastValidatedAt: (apiStrategy as any).lastValidatedAt ? new Date((apiStrategy as any).lastValidatedAt).toISOString() : undefined,
          isValid: (apiStrategy as any).isValid || false,
          validationScore: (apiStrategy as any).validationScore || 0,
          thumbnail: (apiStrategy as any).thumbnail,
          permissions: {
            isPublic: (apiStrategy as any).isPublic || false,
            allowedUsers: (apiStrategy as any).allowedUsers || [],
            canEdit: (apiStrategy as any).canEdit !== false,
            canDelete: (apiStrategy as any).canDelete !== false
          },
          statistics: {
            nodeCount: (apiStrategy as any).nodeCount || 0,
            connectionCount: (apiStrategy as any).connectionCount || 0,
            complexityScore: (apiStrategy as any).complexityScore || 0,
            estimatedExecutionTime: (apiStrategy as any).estimatedExecutionTime || 0
          }
        };

        const fallbackCanvasSource = this.extractCanvasSource(apiStrategy);

        // Load canvas data separately
        return this.apiService.getStrategyCanvas(strategyId).pipe(
          map(canvasData => {
            const normalized = CanvasSerializer.normalize({
              nodes: (canvasData as any)?.nodes,
              connections: (canvasData as any)?.connections,
              metadataSources: [
                (canvasData as any)?.metadata,
                (canvasData as any)?.canvas_metadata,
                ...fallbackCanvasSource.metadataSources
              ]
            });

            return {
              strategy: this.attachCanvasToStrategy(strategy, normalized),
              ...this.mapCanvasResult(normalized)
            };
          }),
          catchError(error => {
            // If canvas data fails to load, fall back to whatever the base strategy already contains
            console.warn('Failed to load canvas data:', error);
            const normalized = CanvasSerializer.normalize(fallbackCanvasSource);
            return of({
              strategy: this.attachCanvasToStrategy(strategy, normalized),
              ...this.mapCanvasResult(normalized)
            });
          })
        );
      }),
      catchError(error => {
        console.error('Failed to load strategy:', error);
        throw error;
      })
    );
  }

  /**
   * Save strategy to API
   */
  saveStrategyToAPI(
    strategy: StrategyMetadata,
    nodes: FlowNode[],
    connections: FlowConnection[],
    metadata: Record<string, any> | null
  ): Observable<StrategyMetadata> {
    const strategyData = {
      ...strategy,
      version: String(parseFloat(strategy.version) || 1),
      nodeCount: nodes.length,
      connectionCount: connections.length,
      canvasData: {
        nodes,
        connections,
        metadata: metadata || undefined
      }
    };

    const normalizedCanvas = CanvasSerializer.normalize({
      nodes: strategyData.canvasData.nodes,
      connections: strategyData.canvasData.connections,
      metadata: strategyData.canvasData.metadata
    });

    const canvasPayload = CanvasSerializer.toApi(normalizedCanvas);

    const payload: any = {
      ...strategyData,
      canvas_data: {
        nodes: canvasPayload.nodes,
        connections: canvasPayload.connections
      }
    };

    if (canvasPayload.metadata && Object.keys(canvasPayload.metadata).length > 0) {
      payload.canvas_metadata = canvasPayload.metadata;
    }

    delete payload.canvasData;

    return this.apiService.updateStrategy(strategy.id, payload).pipe(
      map(apiStrategy => {
        const updatedStrategy: StrategyMetadata = {
          ...strategy,
          updatedAt: new Date((apiStrategy as any).updated_at || (apiStrategy as any).updatedAt).toISOString(),
          createdAt: new Date((apiStrategy as any).created_at || (apiStrategy as any).createdAt).toISOString(),
          version: String(apiStrategy.version || strategy.version)
        };

        return updatedStrategy;
      }),
      catchError(error => {
        console.error('Failed to save strategy:', error);
        throw error;
      })
    );
  }

  /**
   * Create new strategy in API
   */
  createStrategyInAPI(
    strategyData: Partial<StrategyMetadata>,
    nodes: FlowNode[] = [],
    connections: FlowConnection[] = [],
    metadata: Record<string, any> | null = null
  ): Observable<StrategyMetadata> {
    const apiStrategyData = {
      name: strategyData.name || 'Untitled Strategy',
      description: strategyData.description || '',
      tags: strategyData.tags || [],
      category: strategyData.category || 'custom',
      canvasData: { nodes, connections, metadata: metadata || undefined }
    };

    const normalizedCanvas = CanvasSerializer.normalize({ nodes, connections, metadata: metadata || undefined });
    const canvasPayload = CanvasSerializer.toApi(normalizedCanvas);

    const payload: any = {
      ...apiStrategyData,
      canvas_data: {
        nodes: canvasPayload.nodes,
        connections: canvasPayload.connections
      }
    };

    if (canvasPayload.metadata && Object.keys(canvasPayload.metadata).length > 0) {
      payload.canvas_metadata = canvasPayload.metadata;
    }

    delete payload.canvasData;

    return this.apiService.createStrategy(payload).pipe(
      map(apiStrategy => {
        const normalizedResponse = CanvasSerializer.normalize({
          nodes: (apiStrategy as any)?.canvas_data?.nodes || normalizedCanvas.nodes,
          connections: (apiStrategy as any)?.canvas_data?.connections || normalizedCanvas.connections,
          metadata: (apiStrategy as any)?.canvas_metadata || (apiStrategy as any)?.canvasMetadata || normalizedCanvas.metadata
        });

        const strategy: StrategyMetadata = {
          id: apiStrategy.id,
          name: apiStrategy.name,
          description: apiStrategy.description || '',
          tags: (apiStrategy as any).tags || [],
          category: (apiStrategy as any).category || 'custom',
          author: (apiStrategy as any).author || 'Anonymous',
          version: String(apiStrategy.version || '1.0.0'),
          createdAt: new Date((apiStrategy as any).created_at || (apiStrategy as any).createdAt).toISOString(),
          updatedAt: new Date((apiStrategy as any).updated_at || (apiStrategy as any).updatedAt).toISOString(),
          isValid: false,
          validationScore: 0,
          permissions: {
            isPublic: false,
            allowedUsers: [],
            canEdit: true,
            canDelete: true
          },
          statistics: {
            nodeCount: normalizedResponse.nodes.length,
            connectionCount: normalizedResponse.connections.length,
            complexityScore: 0,
            estimatedExecutionTime: 0
          }
        };

        return strategy;
      }),
      catchError(error => {
        console.error('Failed to create strategy:', error);
        throw error;
      })
    );
  }

  /**
   * Delete strategy from API
   */
  deleteStrategyFromAPI(strategyId: string): Observable<void> {
    return this.apiService.deleteStrategy(strategyId).pipe(
      catchError(error => {
        console.error('Failed to delete strategy:', error);
        throw error;
      })
    );
  }

  /**
   * Load strategy templates from API
   */
  loadStrategyTemplatesFromAPI(): Observable<StrategyTemplate[]> {
    return this.apiService.getStrategyTemplates().pipe(
      map(apiTemplates => apiTemplates.map(apiTemplate => ({
        id: apiTemplate.id,
        name: apiTemplate.name,
        description: apiTemplate.description,
        category: apiTemplate.category,
        difficulty: apiTemplate.difficulty || 'beginner',
        nodes: apiTemplate.nodes || [],
        connections: apiTemplate.connections || [],
        thumbnail: apiTemplate.thumbnail || '',
        tags: apiTemplate.tags || [],
        author: apiTemplate.author || 'System',
        rating: apiTemplate.rating || 0,
        usageCount: apiTemplate.usageCount || 0,
        isOfficial: apiTemplate.isOfficial || true
      }))),
      catchError(error => {
        console.warn('Failed to load templates from API, using defaults:', error);
        return of(this.getDefaultTemplates());
      })
    );
  }

  // Private helper methods
  private extractCanvasSource(apiStrategy: any): any {
    const canvas =
      (apiStrategy as any)?.canvas_data ||
      (apiStrategy as any)?.canvasData ||
      (apiStrategy as any)?.flow_data ||
      (apiStrategy as any)?.flowData ||
      (apiStrategy as any)?.canvas ||
      {};

    const metadataSources = [
      (canvas as any)?.metadata,
      (canvas as any)?.canvas_metadata,
      (apiStrategy as any)?.canvas_metadata,
      (apiStrategy as any)?.canvasMetadata,
      (apiStrategy as any)?.flow_metadata,
      (apiStrategy as any)?.flowMetadata
    ];

    return {
      nodes: (canvas as any)?.nodes,
      connections: (canvas as any)?.connections,
      metadataSources
    };
  }

  private attachCanvasToStrategy(strategy: StrategyMetadata, canvas: any): StrategyMetadata {
    const mergedMetadata = {
      ...((strategy.canvas_data as any)?.metadata || {}),
      ...((strategy.flow_data as any)?.metadata || {}),
      ...(strategy.canvas_metadata || {}),
      ...(canvas.metadata || {})
    };

    const hasMetadata = Object.keys(mergedMetadata).length > 0;

    const canvasData = {
      nodes: canvas.nodes,
      connections: canvas.connections,
      ...(hasMetadata ? { metadata: mergedMetadata } : {})
    };

    const updated: StrategyMetadata = {
      ...strategy,
      canvas_data: canvasData,
      flow_data: canvasData,
      statistics: {
        ...strategy.statistics,
        nodeCount: canvas.nodes.length,
        connectionCount: canvas.connections.length
      }
    };

    if (hasMetadata) {
      updated.canvas_metadata = mergedMetadata;
    }

    return updated;
  }

  private mapCanvasResult(canvas: any): { nodes: FlowNode[]; connections: FlowConnection[] } {
    return {
      nodes: canvas.nodes,
      connections: canvas.connections
    };
  }

  private getDefaultTemplates(): StrategyTemplate[] {
    return [
      {
        id: 'simple-trend-following',
        name: 'Simple Trend Following',
        description: 'A basic trend-following strategy using moving averages',
        category: 'trend-following',
        difficulty: 'beginner',
        nodes: [],
        connections: [],
        thumbnail: 'trend-following-thumb.png',
        tags: ['trend', 'moving-average', 'beginner'],
        author: 'StrategyBuilder Team',
        rating: 4.5,
        usageCount: 1250,
        isOfficial: true
      },
      {
        id: 'mean-reversion',
        name: 'Mean Reversion Strategy',
        description: 'Capitalize on price deviations from the mean',
        category: 'mean-reversion',
        difficulty: 'intermediate',
        nodes: [],
        connections: [],
        thumbnail: 'mean-reversion-thumb.png',
        tags: ['mean-reversion', 'statistical', 'intermediate'],
        author: 'StrategyBuilder Team',
        rating: 4.2,
        usageCount: 890,
        isOfficial: true
      },
      {
        id: 'breakout-trading',
        name: 'Breakout Trading System',
        description: 'Trade breakouts above resistance or below support',
        category: 'breakout',
        difficulty: 'advanced',
        nodes: [],
        connections: [],
        thumbnail: 'breakout-thumb.png',
        tags: ['breakout', 'volatility', 'advanced'],
        author: 'StrategyBuilder Team',
        rating: 4.7,
        usageCount: 567,
        isOfficial: true
      }
    ];
  }
}
