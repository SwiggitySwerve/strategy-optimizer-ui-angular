import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest, of } from 'rxjs';
import { map, distinctUntilChanged, switchMap, catchError, tap } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { AppState } from '../../../store/app.state';
import * as UiActions from '../../../store/actions/ui.actions';

import { FlowNode, FlowConnection } from '../components/flow-canvas/canvas/flow-types';
import { 
  StrategyState, 
  StrategyMetadata, 
  StrategyTemplate, 
  StrategyVersion 
} from './strategy-state.types';

// New focused services
import { StrategyApiService } from './strategy-api.service';
import { StrategyVersionService } from './strategy-version.service';
import { StrategyAnalyticsService } from './strategy-analytics.service';
import { StrategySerializationService } from './strategy-serialization.service';

@Injectable({
  providedIn: 'root'
})
export class StrategyStateService {
  // Core state
  private state$ = new BehaviorSubject<StrategyState>({
    currentStrategy: null,
    nodes: [],
    connections: [],
    canvasMetadata: null,
    isDirty: false,
    isSaving: false,
    isValidating: false,
    validationErrors: [],
    lastSavedAt: null,
    versions: []
  });

  // Injected services
  private apiService = inject(StrategyApiService);
  private versionService = inject(StrategyVersionService);
  private analyticsService = inject(StrategyAnalyticsService);
  private serializationService = inject(StrategySerializationService);
  private store = inject(Store<AppState>);

  // Public observables
  get state(): Observable<StrategyState> {
    return this.state$.asObservable();
  }

  get currentStrategy(): Observable<StrategyMetadata | null> {
    return this.state$.pipe(
      map(state => state.currentStrategy),
      distinctUntilChanged()
    );
  }

  get nodes(): Observable<FlowNode[]> {
    return this.state$.pipe(
      map(state => state.nodes),
      distinctUntilChanged()
    );
  }

  get connections(): Observable<FlowConnection[]> {
    return this.state$.pipe(
      map(state => state.connections),
      distinctUntilChanged()
    );
  }

  get isDirty(): Observable<boolean> {
    return this.state$.pipe(
      map(state => state.isDirty),
      distinctUntilChanged()
    );
  }

  get isSaving(): Observable<boolean> {
    return this.state$.pipe(
      map(state => state.isSaving),
      distinctUntilChanged()
    );
  }

  get validationErrors(): Observable<string[]> {
    return this.state$.pipe(
      map(state => state.validationErrors),
      distinctUntilChanged()
    );
  }

  get versions(): Observable<StrategyVersion[]> {
    return this.state$.pipe(
      map(state => state.versions),
      distinctUntilChanged()
    );
  }

  // Combined observables
  get strategyWithContent(): Observable<{ strategy: StrategyMetadata | null; nodes: FlowNode[]; connections: FlowConnection[] }> {
    return combineLatest([
      this.currentStrategy,
      this.nodes,
      this.connections
    ]).pipe(
      map(([strategy, nodes, connections]) => ({ strategy, nodes, connections }))
    );
  }

  get currentState(): StrategyState {
    return this.state$.value;
  }

  // API Integration Methods
  loadStrategyFromAPI(strategyId: string): Observable<{ strategy: StrategyMetadata; nodes: FlowNode[]; connections: FlowConnection[] }> {
    return this.apiService.loadStrategyFromAPI(strategyId).pipe(
      tap(({ strategy, nodes, connections }) => {
        this.loadStrategy(strategy, nodes, connections);
      }),
      catchError(error => {
        this.showErrorNotification('Failed to load strategy', error.message);
        throw error;
      })
    );
  }

  saveStrategyToAPI(): Observable<StrategyMetadata> {
    const currentState = this.currentState;
    if (!currentState.currentStrategy) {
      throw new Error('No current strategy to save');
    }

    this.setSaving(true);

    return this.apiService.saveStrategyToAPI(
      currentState.currentStrategy,
      currentState.nodes,
      currentState.connections,
      currentState.canvasMetadata
    ).pipe(
      tap(updatedStrategy => {
        this.updateState({
          currentStrategy: updatedStrategy,
          isDirty: false,
          lastSavedAt: updatedStrategy.updatedAt
        });
        this.showSuccessNotification('Strategy saved successfully');
      }),
      catchError(error => {
        this.showErrorNotification('Failed to save strategy', error.message);
        throw error;
      }),
      tap(() => this.setSaving(false))
    );
  }

  createStrategyInAPI(
    strategyData: Partial<StrategyMetadata>,
    nodes: FlowNode[] = [],
    connections: FlowConnection[] = [],
    metadata: Record<string, any> | null = null
  ): Observable<StrategyMetadata> {
    return this.apiService.createStrategyInAPI(strategyData, nodes, connections, metadata).pipe(
      tap(strategy => {
        this.loadStrategy(strategy, nodes, connections, metadata);
        this.showSuccessNotification('Strategy created successfully');
      }),
      catchError(error => {
        this.showErrorNotification('Failed to create strategy', error.message);
        throw error;
      })
    );
  }

  deleteStrategyFromAPI(strategyId: string): Observable<void> {
    return this.apiService.deleteStrategyFromAPI(strategyId).pipe(
      tap(() => {
        const currentState = this.currentState;
        if (currentState.currentStrategy?.id === strategyId) {
          this.updateState({
            currentStrategy: null,
            nodes: [],
            connections: [],
            isDirty: false
          });
        }
        this.showSuccessNotification('Strategy deleted successfully');
      }),
      catchError(error => {
        this.showErrorNotification('Failed to delete strategy', error.message);
        throw error;
      })
    );
  }

  loadStrategyTemplatesFromAPI(): Observable<StrategyTemplate[]> {
    return this.apiService.loadStrategyTemplatesFromAPI();
  }

  // Strategy Management
  createNewStrategy(metadata: Partial<StrategyMetadata>): StrategyMetadata {
    const strategy: StrategyMetadata = {
      id: this.generateId(),
      name: metadata.name || 'Untitled Strategy',
      description: metadata.description || '',
      tags: metadata.tags || [],
      category: metadata.category || 'custom',
      author: metadata.author || 'Anonymous',
      version: '1.0.0',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isValid: false,
      validationScore: 0,
      permissions: {
        isPublic: false,
        allowedUsers: [],
        canEdit: true,
        canDelete: true
      },
      statistics: {
        nodeCount: 0,
        connectionCount: 0,
        complexityScore: 0,
        estimatedExecutionTime: 0
      },
      ...metadata
    };

    this.updateState({
      currentStrategy: strategy,
      nodes: [],
      connections: [],
      canvasMetadata: null,
      isDirty: true,
      versions: []
    });

    return strategy;
  }

  loadStrategy(
    strategy: StrategyMetadata,
    nodes: FlowNode[],
    connections: FlowConnection[],
    metadata: Record<string, any> | null = null
  ): void {
    this.updateState({
      currentStrategy: strategy,
      nodes,
      connections,
      canvasMetadata: metadata,
      isDirty: false,
      validationErrors: [],
      lastSavedAt: strategy.updatedAt
    });
  }

  updateStrategy(updates: Partial<StrategyMetadata>): void {
    const currentState = this.currentState;
    if (!currentState.currentStrategy) return;

    const updatedStrategy = {
      ...currentState.currentStrategy,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    this.updateState({
      currentStrategy: updatedStrategy,
      isDirty: true
    });
  }

  // Node and Connection Management
  updateNodes(nodes: FlowNode[]): void {
    this.updateState({
      nodes,
      isDirty: true
    });
    this.updateStatistics();
  }

  updateConnections(connections: FlowConnection[]): void {
    this.updateState({
      connections,
      isDirty: true
    });
    this.updateStatistics();
  }

  addNode(node: FlowNode): void {
    const currentState = this.currentState;
    const updatedNodes = [...currentState.nodes, node];

    this.updateState({
      nodes: updatedNodes,
      isDirty: true
    });
    this.updateStatistics();
  }

  removeNode(nodeId: string): void {
    const currentState = this.currentState;
    const updatedNodes = currentState.nodes.filter(node => node.id !== nodeId);
    const updatedConnections = currentState.connections.filter(
      conn => conn.source !== nodeId && conn.target !== nodeId
    );

    this.updateState({
      nodes: updatedNodes,
      connections: updatedConnections,
      isDirty: true
    });
    this.updateStatistics();
  }

  updateNode(nodeId: string, updates: Partial<FlowNode>): void {
    const currentState = this.currentState;
    const updatedNodes = currentState.nodes.map(node =>
      node.id === nodeId ? { ...node, ...updates } : node
    );

    this.updateState({
      nodes: updatedNodes,
      isDirty: true
    });
  }

  addConnection(connection: FlowConnection): void {
    const currentState = this.currentState;
    const updatedConnections = [...currentState.connections, connection];

    this.updateState({
      connections: updatedConnections,
      isDirty: true
    });
    this.updateStatistics();
  }

  removeConnection(connectionId: string): void {
    const currentState = this.currentState;
    const updatedConnections = currentState.connections.filter(
      conn => conn.id !== connectionId
    );

    this.updateState({
      connections: updatedConnections,
      isDirty: true
    });
    this.updateStatistics();
  }

  // State Management
  markAsDirty(): void {
    this.updateState({ isDirty: true });
  }

  markAsSaved(): void {
    this.updateState({
      isDirty: false,
      lastSavedAt: new Date().toISOString()
    });
  }

  setSaving(isSaving: boolean): void {
    this.updateState({ isSaving });
  }

  setValidating(isValidating: boolean): void {
    this.updateState({ isValidating });
  }

  updateValidation(errors: string[], isValid: boolean, score: number): void {
    const currentState = this.currentState;
    if (currentState.currentStrategy) {
      const updatedStrategy = {
        ...currentState.currentStrategy,
        isValid,
        validationScore: score,
        lastValidatedAt: new Date().toISOString()
      };

      this.updateState({
        currentStrategy: updatedStrategy,
        validationErrors: errors,
        isValidating: false
      });
    }
  }

  // Version Management
  createVersion(changes: string[]): StrategyVersion {
    const currentState = this.currentState;
    if (!currentState.currentStrategy) {
      throw new Error('No current strategy to version');
    }

    const version = this.versionService.createVersion(
      currentState.currentStrategy,
      currentState.nodes,
      currentState.connections,
      currentState.canvasMetadata,
      changes,
      currentState.versions
    );

    const updatedVersions = this.versionService.updateVersionsWithNewCurrent(
      currentState.versions,
      version
    );

    this.updateState({
      versions: updatedVersions,
      isDirty: false
    });

    return version;
  }

  loadVersion(version: StrategyVersion): void {
    const versionData = this.versionService.loadVersion(version);
    this.updateState({
      nodes: versionData.nodes,
      connections: versionData.connections,
      isDirty: false,
      lastSavedAt: versionData.lastSavedAt,
      canvasMetadata: versionData.canvasMetadata
    });
  }

  getVersions(): StrategyVersion[] {
    return this.currentState.versions;
  }

  getCurrentVersion(): StrategyVersion | null {
    return this.versionService.getCurrentVersion(this.currentState.versions);
  }

  // Template Management
  getTemplates(): StrategyTemplate[] {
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

  createFromTemplate(templateId: string): { strategy: StrategyMetadata; nodes: FlowNode[]; connections: FlowConnection[] } {
    const template = this.getTemplates().find(t => t.id === templateId);
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }

    const strategy = this.createNewStrategy({
      name: template.name,
      description: template.description,
      tags: template.tags,
      category: template.category
    });

    return {
      strategy,
      nodes: template.nodes,
      connections: template.connections
    };
  }

  // Statistics and Analytics
  private updateStatistics(): void {
    const currentState = this.currentState;
    if (!currentState.currentStrategy) return;

    const statistics = this.analyticsService.calculateStatistics(
      currentState.nodes,
      currentState.connections
    );

    const updatedStrategy = {
      ...currentState.currentStrategy,
      statistics
    };

    this.updateState({
      currentStrategy: updatedStrategy
    });
  }

  getStrategyInsights(): string[] {
    const currentState = this.currentState;
    return this.analyticsService.generateInsights(
      currentState.nodes,
      currentState.connections
    );
  }

  getStrategyAnalytics(): any {
    const currentState = this.currentState;
    return {
      statistics: this.analyticsService.calculateStatistics(currentState.nodes, currentState.connections),
      nodeDistribution: this.analyticsService.analyzeNodeDistribution(currentState.nodes),
      connectionPatterns: this.analyticsService.analyzeConnectionPatterns(currentState.connections),
      efficiency: this.analyticsService.calculateEfficiencyMetrics(currentState.nodes, currentState.connections)
    };
  }

  // Export/Import
  exportStrategy(): string {
    const currentState = this.currentState;
    if (!currentState.currentStrategy) {
      throw new Error('No strategy to export');
    }

    return this.serializationService.exportStrategy(
      currentState.currentStrategy,
      currentState.nodes,
      currentState.connections,
      currentState.canvasMetadata,
      currentState.versions
    );
  }

  importStrategy(jsonData: string): StrategyImportResult {
    const result = this.serializationService.importStrategy(jsonData);
    this.loadStrategy(result.strategy, result.nodes, result.connections, result.metadata || null);
    return result;
  }

  // Getters
  getCurrentStrategy(): StrategyMetadata | null {
    return this.currentState.currentStrategy;
  }

  getNodes(): FlowNode[] {
    return this.currentState.nodes;
  }

  getConnections(): FlowConnection[] {
    return this.currentState.connections;
  }

  isDirty(): boolean {
    return this.currentState.isDirty;
  }

  hasUnsavedChanges(): boolean {
    return this.currentState.isDirty;
  }

  // Utility Methods
  private updateState(updates: Partial<StrategyState>): void {
    const currentState = this.currentState;
    this.state$.next({ ...currentState, ...updates });
  }

  private generateId(): string {
    return `strategy-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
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
}

// Re-export types for convenience
export type { StrategyImportResult } from './strategy-state.types';
