import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest } from 'rxjs';
import { map, distinctUntilChanged } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { AppState, Strategy, FlowData } from '../../../store/app.state';
import { FlowNode, FlowConnection } from '../components/flow-canvas/canvas/flow-types';
import { StrategyVersionDetail } from '../../../core/services/api.service';
import { ValidationResult } from './strategy-operations.service';

export interface StrategyBuilderState {
  currentStrategy: Strategy | null;
  selectedNode: FlowNode | null;
  canvasNodeCount: number;
  canvasConnectionCount: number;
  hasUnsavedChanges: boolean;
  lastSavedAt: Date | null;
  validationResult: ValidationResult | null;
  validationStatus: string;
  validationStatusClass: string;
  manualVersions: ManualCanvasVersion[];
  currentStrategySettings: any;
  currentCanvasSettings: any;
}

export interface StrategyStats {
  nodeCount: number;
  connectionCount: number;
  validationStatus: string;
  validationStatusClass: string;
  hasUnsavedChanges: boolean;
  lastSavedAt: Date | null;
  autoSave: boolean;
  autoValidate?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class StrategyBuilderStateService {
  private store = inject(Store<AppState>);
  
  private state$ = new BehaviorSubject<StrategyBuilderState>({
    currentStrategy: null,
    selectedNode: null,
    canvasNodeCount: 0,
    canvasConnectionCount: 0,
    hasUnsavedChanges: false,
    lastSavedAt: null,
    validationResult: null,
    validationStatus: 'Empty',
    validationStatusClass: 'text-gray-500',
    manualVersions: [],
    currentStrategySettings: null,
    currentCanvasSettings: null
  });

  // Public observables
  get state(): Observable<StrategyBuilderState> {
    return this.state$.asObservable();
  }

  get currentStrategy(): Observable<Strategy | null> {
    return this.state$.pipe(
      map(state => state.currentStrategy),
      distinctUntilChanged()
    );
  }

  get selectedNode(): Observable<FlowNode | null> {
    return this.state$.pipe(
      map(state => state.selectedNode),
      distinctUntilChanged()
    );
  }

  get canvasStats(): Observable<{ nodeCount: number; connectionCount: number }> {
    return this.state$.pipe(
      map(state => ({
        nodeCount: state.canvasNodeCount,
        connectionCount: state.canvasConnectionCount
      })),
      distinctUntilChanged()
    );
  }

  get hasUnsavedChanges(): Observable<boolean> {
    return this.state$.pipe(
      map(state => state.hasUnsavedChanges),
      distinctUntilChanged()
    );
  }

  get validationResult(): Observable<ValidationResult | null> {
    return this.state$.pipe(
      map(state => state.validationResult),
      distinctUntilChanged()
    );
  }

  get validationStatus(): Observable<{ status: string; statusClass: string }> {
    return this.state$.pipe(
      map(state => ({
        status: state.validationStatus,
        statusClass: state.validationStatusClass
      })),
      distinctUntilChanged()
    );
  }

  get manualVersions(): Observable<ManualCanvasVersion[]> {
    return this.state$.pipe(
      map(state => state.manualVersions),
      distinctUntilChanged()
    );
  }

  get currentState(): StrategyBuilderState {
    return this.state$.value;
  }

  // State management methods
  setCurrentStrategy(strategy: Strategy | null): void {
    this.updateState({
      currentStrategy: strategy,
      lastSavedAt: strategy?.updatedAt ? new Date(strategy.updatedAt) : null
    });
  }

  setSelectedNode(node: FlowNode | null): void {
    this.updateState({ selectedNode: node });
  }

  updateCanvasStats(nodeCount: number, connectionCount: number): void {
    this.updateState({
      canvasNodeCount: nodeCount,
      canvasConnectionCount: connectionCount
    });
  }

  setHasUnsavedChanges(hasChanges: boolean): void {
    this.updateState({ hasUnsavedChanges: hasChanges });
  }

  setLastSavedAt(date: Date | null): void {
    this.updateState({ lastSavedAt: date });
  }

  setValidationResult(result: ValidationResult | null): void {
    this.updateState({ validationResult: result });
    this.updateValidationStatus(result);
  }

  setManualVersions(versions: ManualCanvasVersion[]): void {
    this.updateState({ manualVersions: versions });
  }

  setStrategySettings(settings: any): void {
    this.updateState({ currentStrategySettings: settings });
  }

  setCanvasSettings(settings: any): void {
    this.updateState({ currentCanvasSettings: settings });
  }

  // Computed properties
  get footerStats(): StrategyStats {
    const currentState = this.currentState;
    return {
      nodeCount: currentState.canvasNodeCount,
      connectionCount: currentState.canvasConnectionCount,
      validationStatus: currentState.validationStatus,
      validationStatusClass: currentState.validationStatusClass,
      hasUnsavedChanges: currentState.hasUnsavedChanges,
      lastSavedAt: currentState.lastSavedAt,
      autoSave: true // This would come from a service
    };
  }

  // Validation status management
  private updateValidationStatus(result: ValidationResult | null): void {
    if (result) {
      const description = this.describeValidationResult(result);
      this.updateState({
        validationStatus: description.statusText,
        validationStatusClass: description.statusClass
      });
      return;
    }

    const currentState = this.currentState;
    if (currentState.canvasNodeCount === 0) {
      this.updateState({
        validationStatus: 'Empty',
        validationStatusClass: 'text-gray-500'
      });
    } else {
      this.updateState({
        validationStatus: 'Needs validation',
        validationStatusClass: 'text-amber-600'
      });
    }
  }

  private describeValidationResult(result: ValidationResult): { statusText: string; statusClass: string } {
    const scoreText = `Score ${Math.round(result.score)}/100`;

    if (!result.isValid && result.errors.length > 0) {
      const errorText = `${result.errors.length} error${result.errors.length === 1 ? '' : 's'}`;
      return {
        statusText: `${scoreText} • ${errorText}`,
        statusClass: 'text-red-600'
      };
    }

    if (result.warnings.length > 0) {
      const warningText = `${result.warnings.length} warning${result.warnings.length === 1 ? '' : 's'}`;
      const statusClass = result.isValid ? 'text-amber-600' : 'text-red-600';
      return {
        statusText: `${scoreText} • ${warningText}`,
        statusClass
      };
    }

    if (result.isValid) {
      return {
        statusText: scoreText,
        statusClass: 'text-green-600'
      };
    }

    return {
      statusText: scoreText,
      statusClass: 'text-amber-600'
    };
  }

  // Strategy validation helpers
  isStrategyValid(): boolean {
    const currentState = this.currentState;
    if (currentState.validationResult) {
      return currentState.validationResult.isValid;
    }
    return currentState.canvasNodeCount > 0;
  }

  isStrategyPublished(): boolean {
    const currentState = this.currentState;
    return currentState.currentStrategy?.status === 'active';
  }

  // Canvas data helpers
  getCanvasNodes(): FlowNode[] {
    const currentState = this.currentState;
    const canvasData = currentState.currentStrategy?.canvas_data || currentState.currentStrategy?.flow_data;
    return (canvasData as FlowData)?.nodes || [];
  }

  getCanvasConnections(): FlowConnection[] {
    const currentState = this.currentState;
    const canvasData = currentState.currentStrategy?.canvas_data || currentState.currentStrategy?.flow_data;
    return (canvasData as FlowData)?.connections || [];
  }

  getCurrentCanvasData(): { nodes: FlowNode[]; connections: FlowConnection[]; metadata?: Record<string, any> } | null {
    const currentState = this.currentState;
    const canvasData = currentState.currentStrategy?.canvas_data || currentState.currentStrategy?.flow_data;
    if (!canvasData) return null;

    return {
      nodes: (canvasData as FlowData)?.nodes || [],
      connections: (canvasData as FlowData)?.connections || [],
      metadata: (canvasData as FlowData)?.metadata
    };
  }

  // Utility methods
  private updateState(updates: Partial<StrategyBuilderState>): void {
    const currentState = this.currentState;
    this.state$.next({ ...currentState, ...updates });
  }

  // Reset state
  resetState(): void {
    this.state$.next({
      currentStrategy: null,
      selectedNode: null,
      canvasNodeCount: 0,
      canvasConnectionCount: 0,
      hasUnsavedChanges: false,
      lastSavedAt: null,
      validationResult: null,
      validationStatus: 'Empty',
      validationStatusClass: 'text-gray-500',
      manualVersions: [],
      currentStrategySettings: null,
      currentCanvasSettings: null
    });
  }
}
