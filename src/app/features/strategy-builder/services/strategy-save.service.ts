import { Injectable, inject } from '@angular/core';
import { Observable, Subject, BehaviorSubject, firstValueFrom } from 'rxjs';
import { debounceTime, filter, take, takeUntil, map, distinctUntilChanged } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { Actions } from '@ngrx/effects';
import { AppState } from '../../../store/app.state';
import * as StrategiesActions from '../../../store/actions/strategies.actions';
import * as UiActions from '../../../store/actions/ui.actions';
import { FlowNode, FlowConnection } from '../components/flow-canvas/canvas/flow-types';
import { CanvasValidationService } from '../components/flow-canvas/services/validation.service';
import { serializeCanvasState, CanvasSerializationMetadata } from '../components/flow-canvas/utils/canvas-serialization.util';
import { Strategy } from '../../../store/app.state';

export interface CanvasSaveStatusSnapshot {
  saving: boolean;
  lastSavedAt: string | null;
  error: string | null;
  source: 'manual' | 'auto' | null;
}

@Injectable({
  providedIn: 'root'
})
export class StrategySaveService {
  private store = inject(Store<AppState>);
  private actions$ = inject(Actions);
  private canvasValidation = inject(CanvasValidationService);

  private saveRequests$ = new Subject<void>();
  private saveStatus$ = new BehaviorSubject<CanvasSaveStatusSnapshot>({
    saving: false,
    lastSavedAt: null,
    error: null,
    source: null
  });

  // Public observables
  get saveStatus(): Observable<CanvasSaveStatusSnapshot> {
    return this.saveStatus$.asObservable();
  }

  get isSaving(): Observable<boolean> {
    return this.saveStatus$.pipe(
      map(status => status.saving),
      distinctUntilChanged()
    );
  }

  get lastSavedAt(): Observable<string | null> {
    return this.saveStatus$.pipe(
      map(status => status.lastSavedAt),
      distinctUntilChanged()
    );
  }

  get saveError(): Observable<string | null> {
    return this.saveStatus$.pipe(
      map(status => status.error),
      distinctUntilChanged()
    );
  }

  /**
   * Initialize the save service with auto-save functionality
   */
  initializeAutoSave(): void {
    // Debounced auto-save
    this.saveRequests$
      .pipe(debounceTime(600))
      .subscribe(() => {
        this.performAutoSave();
      });
  }

  /**
   * Request a save operation
   */
  requestSave(): void {
    this.saveRequests$.next();
  }

  /**
   * Save strategy manually
   */
  async saveStrategy(
    strategy: Strategy,
    canvasData: { nodes: FlowNode[]; connections: FlowConnection[]; metadata?: Record<string, any> },
    onSuccess?: () => void,
    onError?: (error: string) => void
  ): Promise<boolean> {
    if (!strategy) {
      const error = 'No strategy loaded to save.';
      onError?.(error);
      return false;
    }

    if (!canvasData) {
      const error = 'Unable to retrieve canvas data.';
      onError?.(error);
      return false;
    }

    // Pre-save validation for manual saves
    if (strategy.id) {
      try {
        await firstValueFrom(
          this.canvasValidation.validate(
            strategy.id,
            canvasData.nodes,
            canvasData.connections,
            canvasData.metadata
          ).pipe(take(1))
        );
      } catch (error) {
        console.warn('Pre-save validation failed', error);
      }
    }

    const latestValidation = this.canvasValidation.getLatestResult();
    if (latestValidation && latestValidation.source === 'remote' && !latestValidation.isValid) {
      const errorCount = latestValidation.errors.length;
      const summary = errorCount === 1
        ? '1 validation error must be resolved before saving.'
        : `${errorCount} validation errors must be resolved before saving.`;
      const firstError = latestValidation.errors[0];
      const detail = firstError?.message ?? summary;

      onError?.(detail);
      this.showValidationErrorNotification(summary, detail);
      return false;
    }

    const serialized = serializeCanvasState(canvasData.nodes, canvasData.connections, {
      existingMetadata: (strategy.canvas_data?.metadata || strategy.flow_data?.metadata) as Record<string, any> | undefined
    });

    const strategyId = strategy.id;

    this.store.dispatch(StrategiesActions.updateStrategyCanvas({
      strategyId,
      canvas: serialized.canvas,
      source: 'manual'
    }));

    try {
      const result = await firstValueFrom(
        this.actions$.pipe(
          filter(action =>
            action.type === StrategiesActions.updateStrategyCanvasSuccess.type ||
            action.type === StrategiesActions.updateStrategyCanvasFailure.type
          ),
          filter(action => action.strategyId === strategyId),
          take(1)
        )
      );

      if (result.type === StrategiesActions.updateStrategyCanvasSuccess.type) {
        this.updateSaveStatus({
          saving: false,
          lastSavedAt: new Date().toISOString(),
          error: null,
          source: 'manual'
        });
        onSuccess?.();
        return true;
      }

      return false;
    } catch (error) {
      console.error('Save canvas error:', error);
      const errorMessage = 'Failed to save strategy';
      this.updateSaveStatus({
        saving: false,
        lastSavedAt: null,
        error: errorMessage,
        source: 'manual'
      });
      onError?.(errorMessage);
      return false;
    }
  }

  /**
   * Perform auto-save
   */
  private async performAutoSave(): Promise<boolean> {
    // This would be called by the auto-save service
    // Implementation would be similar to saveStrategy but with 'auto' source
    return true;
  }

  /**
   * Save canvas changes with source tracking
   */
  async saveCanvasChanges(
    strategy: Strategy,
    canvasData: { nodes: FlowNode[]; connections: FlowConnection[]; metadata?: Record<string, any> },
    source: 'manual' | 'auto' = 'manual'
  ): Promise<boolean> {
    if (!strategy) {
      if (source === 'manual') {
        this.showErrorNotification('Save failed', 'No strategy loaded to save.');
      }
      return false;
    }

    if (!canvasData) {
      if (source === 'manual') {
        this.showErrorNotification('Save failed', 'Unable to retrieve canvas data.');
      }
      return false;
    }

    // Update save status to indicate saving
    this.updateSaveStatus({
      saving: true,
      lastSavedAt: null,
      error: null,
      source
    });

    const serialized = serializeCanvasState(canvasData.nodes, canvasData.connections, {
      existingMetadata: (strategy.canvas_data?.metadata || strategy.flow_data?.metadata) as Record<string, any> | undefined
    });

    const strategyId = strategy.id;

    this.store.dispatch(StrategiesActions.updateStrategyCanvas({
      strategyId,
      canvas: serialized.canvas,
      source
    }));

    try {
      const result = await firstValueFrom(
        this.actions$.pipe(
          filter(action =>
            action.type === StrategiesActions.updateStrategyCanvasSuccess.type ||
            action.type === StrategiesActions.updateStrategyCanvasFailure.type
          ),
          filter(action => action.strategyId === strategyId),
          take(1)
        )
      );

      if (result.type === StrategiesActions.updateStrategyCanvasSuccess.type) {
        this.updateSaveStatus({
          saving: false,
          lastSavedAt: new Date().toISOString(),
          error: null,
          source
        });
        return true;
      }

      this.updateSaveStatus({
        saving: false,
        lastSavedAt: null,
        error: 'Failed to save strategy',
        source
      });
      return false;
    } catch (error) {
      console.error('Save canvas error:', error);
      const errorMessage = 'Failed to save strategy';
      this.updateSaveStatus({
        saving: false,
        lastSavedAt: null,
        error: errorMessage,
        source
      });
      if (source === 'manual') {
        this.showErrorNotification('Save failed', errorMessage);
      }
      return false;
    }
  }

  /**
   * Update canvas metadata after successful save
   */
  updatePersistedCanvasMetadata(
    strategy: Strategy,
    metadata: CanvasSerializationMetadata
  ): Strategy {
    if (!strategy) {
      return strategy;
    }

    const existingCanvas = strategy.canvas_data || strategy.flow_data || { nodes: [], connections: [] };
    const updatedCanvas = {
      ...existingCanvas,
      metadata: {
        ...(existingCanvas as any)?.metadata,
        ...metadata
      }
    };

    return {
      ...strategy,
      canvas_data: updatedCanvas,
      flow_data: updatedCanvas
    } as Strategy;
  }

  /**
   * Handle save status changes
   */
  handleSaveStatusChange(status: CanvasSaveStatusSnapshot): void {
    const previous = this.saveStatus$.value;

    if (status.saving && !previous.saving) {
      const message = status.source === 'auto' ? 'Auto-saving…' : 'Saving…';
      this.showSaveStatus(message, false);
    }

    if (!status.saving && previous.saving) {
      if (status.error) {
        const failureMessage =
          status.source === 'auto'
            ? status.error || 'Auto-save failed. Please save manually.'
            : status.error || 'Failed to save strategy';
        this.showSaveStatus(failureMessage, false);
      } else if (status.lastSavedAt) {
        this.showSaveStatus('All changes saved', true);
      }
    } else if (!status.saving && status.error && status.error !== previous.error) {
      this.showSaveStatus(status.error, false);
    }

    this.updateSaveStatus(status);
  }

  /**
   * Update save status
   */
  private updateSaveStatus(status: CanvasSaveStatusSnapshot): void {
    this.saveStatus$.next(status);
  }

  /**
   * Show save status notification
   */
  private showSaveStatus(message: string, isSuccess: boolean): void {
    // This would integrate with the inline status service
    console.log(`Save status: ${message} (${isSuccess ? 'success' : 'error'})`);
  }

  /**
   * Show error notification
   */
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

  /**
   * Show validation error notification
   */
  private showValidationErrorNotification(summary: string, detail: string): void {
    this.store.dispatch(UiActions.showNotification({
      notification: {
        type: 'error',
        title: 'Resolve validation errors',
        message: `${summary} ${detail !== summary ? `Latest error: ${detail}` : ''}`.trim(),
        autoClose: false
      }
    }));
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    this.saveRequests$.complete();
    this.saveStatus$.complete();
  }
}
