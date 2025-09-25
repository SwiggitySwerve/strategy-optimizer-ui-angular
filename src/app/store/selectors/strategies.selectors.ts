import { createSelector, createFeatureSelector } from '@ngrx/store';
import { StrategiesState } from '../app.state';

// Feature selector
export const selectStrategiesState = createFeatureSelector<StrategiesState>('strategies');

// Basic selectors
export const selectStrategies = createSelector(
  selectStrategiesState,
  (state: StrategiesState) => {
    console.log('🎯 [CLI] selectStrategies called:', state.strategies?.length || 0, 'strategies');
    if (state.strategies?.length > 0) {
      console.log('  [CLI] - First strategy:', state.strategies[0]);
    }
    return state.strategies;
  }
);

export const selectSelectedStrategy = createSelector(
  selectStrategiesState,
  (state: StrategiesState) => state.selectedStrategy
);

export const selectIsLoading = createSelector(
  selectStrategiesState,
  (state: StrategiesState) => state.isLoading
);

export const selectError = createSelector(
  selectStrategiesState,
  (state: StrategiesState) => state.error
);

export const selectTotal = createSelector(
  selectStrategiesState,
  (state: StrategiesState) => state.total
);

export const selectCurrentPage = createSelector(
  selectStrategiesState,
  (state: StrategiesState) => state.currentPage
);

export const selectPageSize = createSelector(
  selectStrategiesState,
  (state: StrategiesState) => state.pageSize
);

export const selectFilters = createSelector(
  selectStrategiesState,
  (state: StrategiesState) => state.filters
);

// Derived selectors
export const selectStrategiesCount = createSelector(
  selectStrategies,
  (strategies) => strategies.length
);

export const selectActiveStrategies = createSelector(
  selectStrategies,
  (strategies) => strategies.filter(s => s.status === 'active')
);

export const selectDraftStrategies = createSelector(
  selectStrategies,
  (strategies) => strategies.filter(s => s.status === 'draft')
);

export const selectStrategiesByType = (type: string) => createSelector(
  selectStrategies,
  (strategies) => strategies.filter(s => s.strategy_type === type)
);

export const selectStrategiesByTag = (tag: string) => createSelector(
  selectStrategies,
  (strategies) => strategies.filter(s => s.tags?.includes(tag))
);

export const selectStrategyById = (id: string) => createSelector(
  selectStrategies,
  (strategies) => strategies.find(s => s.id === id)
);

export const selectStrategyNames = createSelector(
  selectStrategies,
  (strategies) => strategies.map(s => ({ id: s.id, name: s.name }))
);

export const selectStrategiesStatus = createSelector(
  selectStrategiesState,
  (state: StrategiesState) => {
    const status = {
      isLoading: state.isLoading,
      hasError: !!state.error,
      total: state.total,
      currentPage: state.currentPage
    };
    console.log('📊 [CLI] Strategies status:', status);
    return status;
  }
);

export const selectStrategiesWithSelection = createSelector(
  selectStrategies,
  selectSelectedStrategy,
  (strategies, selectedStrategy) => ({
    strategies,
    selectedStrategy,
    hasSelection: !!selectedStrategy
  })
);

export const selectManualCanvasVersionsMap = createSelector(
  selectStrategiesState,
  (state: StrategiesState) => state.manualVersions
);

export const selectManualCanvasVersionsForSelected = createSelector(
  selectStrategiesState,
  (state: StrategiesState) => {
    return state.manualVersions || [];
  }
);

export const selectCanvasSaveStatus = createSelector(
  selectStrategiesState,
  (state: StrategiesState) => ({
    saving: state.savingCanvas,
    lastSavedAt: state.lastSavedAt,
    error: state.lastSaveError,
    source: state.lastSaveSource
  })
);

// Notification count selector for navigation badge
export const selectStrategyNotifications = createSelector(
  selectStrategiesState,
  (state: StrategiesState) => 0 // Strategies don't have error/failed status, always return 0
);

// Flow canvas selectors -----------------------------------------------------

export const selectSelectedStrategyFlow = createSelector(
  selectSelectedStrategy,
  (strategy) => strategy?.canvas_data || strategy?.flow_data || null
);

export const selectCanvasNodes = createSelector(
  selectSelectedStrategyFlow,
  (flow) => flow?.nodes ?? []
);

export const selectCanvasConnections = createSelector(
  selectSelectedStrategyFlow,
  (flow) => flow?.connections ?? []
);

export const selectCanvasMetadata = createSelector(
  selectSelectedStrategyFlow,
  (flow) => flow?.metadata ?? {}
);