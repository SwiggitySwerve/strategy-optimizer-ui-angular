import { createAction, props } from '@ngrx/store';
import { Strategy, FlowData } from '../app.state';

// Load strategies
export const loadStrategies = createAction(
  '[Strategies] Load Strategies',
  props<{
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
    tags?: string[];
  }>()
);

export const loadStrategiesSuccess = createAction(
  '[Strategies] Load Strategies Success',
  props<{ strategies: Strategy[]; total: number; page: number }>()
);

export const loadStrategiesFailure = createAction(
  '[Strategies] Load Strategies Failure',
  props<{ error: string }>()
);

// Load single strategy
export const loadStrategy = createAction(
  '[Strategies] Load Strategy',
  props<{ strategyId: string }>()
);

export const loadStrategySuccess = createAction(
  '[Strategies] Load Strategy Success',
  props<{ strategy: Strategy }>()
);

export const loadStrategyFailure = createAction(
  '[Strategies] Load Strategy Failure',
  props<{ error: string }>()
);

// Create strategy
export const createStrategy = createAction(
  '[Strategies] Create Strategy',
  props<{ strategy: Partial<Strategy> }>()
);

export const createStrategySuccess = createAction(
  '[Strategies] Create Strategy Success',
  props<{ strategy: Strategy }>()
);

export const createStrategyFailure = createAction(
  '[Strategies] Create Strategy Failure',
  props<{ error: string }>()
);

// Update strategy
export const updateStrategy = createAction(
  '[Strategies] Update Strategy',
  props<{ strategyId: string; strategy: Partial<Strategy> }>()
);

export const updateStrategySuccess = createAction(
  '[Strategies] Update Strategy Success',
  props<{ strategy: Strategy }>()
);

export const updateStrategyFailure = createAction(
  '[Strategies] Update Strategy Failure',
  props<{ error: string }>()
);

// Update strategy canvas
export const updateStrategyCanvas = createAction(
  '[Strategies] Update Strategy Canvas',
  props<{ strategyId: string; canvas: FlowData; source?: 'manual' | 'auto' }>()
);

export const updateStrategyCanvasSuccess = createAction(
  '[Strategies] Update Strategy Canvas Success',
  props<{ strategy: Strategy; strategyId: string; source?: 'manual' | 'auto' }>()
);

export const updateStrategyCanvasFailure = createAction(
  '[Strategies] Update Strategy Canvas Failure',
  props<{ strategyId: string; error: string; source?: 'manual' | 'auto' }>()
);

export const renameManualCanvasVersion = createAction(
  '[Strategies] Rename Manual Canvas Version',
  props<{ strategyId: string; versionId: string; name: string; promoted?: boolean }>()
);

// Delete strategy
export const deleteStrategy = createAction(
  '[Strategies] Delete Strategy',
  props<{ strategyId: string }>()
);

export const deleteStrategySuccess = createAction(
  '[Strategies] Delete Strategy Success',
  props<{ strategyId: string }>()
);

export const deleteStrategyFailure = createAction(
  '[Strategies] Delete Strategy Failure',
  props<{ error: string }>()
);

// Clone strategy
export const cloneStrategy = createAction(
  '[Strategies] Clone Strategy',
  props<{ strategyId: string }>()
);

export const cloneStrategySuccess = createAction(
  '[Strategies] Clone Strategy Success',
  props<{ strategy: Strategy }>()
);

export const cloneStrategyFailure = createAction(
  '[Strategies] Clone Strategy Failure',
  props<{ error: string }>()
);

// Filters and selection
export const setStrategiesFilters = createAction(
  '[Strategies] Set Strategies Filters',
  props<{
    status?: string;
    search?: string;
    tags?: string[];
  }>()
);

export const setSelectedStrategy = createAction(
  '[Strategies] Set Selected Strategy',
  props<{ strategy: Strategy | null }>()
);

// Clear errors
export const clearStrategiesError = createAction('[Strategies] Clear Strategies Error');

// Performance update
export const updateStrategyPerformance = createAction(
  '[Strategies] Update Strategy Performance',
  props<{ strategyId: string; performance: number; metrics?: any }>()
);