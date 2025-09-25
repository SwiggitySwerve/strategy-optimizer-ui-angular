import { createReducer, on } from '@ngrx/store';
import * as StrategiesActions from '../actions/strategies.actions';
import { Strategy, FlowData, ManualCanvasVersion } from '../app.state';

export interface StrategiesState {
  strategies: Strategy[];
  currentStrategy: Strategy | null;
  selectedStrategy: Strategy | null;
  loading: boolean;
  isLoading: boolean;
  error: string | null;
  total: number;
  page: number;
  manualVersions: ManualCanvasVersion[];
  hasUnsavedChanges: boolean;
  lastSavedAt: string | null;
  lastSaveSource: 'manual' | 'auto' | null;
  savingCanvas: boolean;
  lastSaveError: string | null;
  optimisticStrategyBackup: Strategy | null;
  filters: any;
}

const MANUAL_VERSION_LIMIT = 10;

function cloneFlowData(canvas?: FlowData | null): FlowData {
  return {
    nodes: canvas?.nodes ? canvas.nodes.map(node => ({ ...node })) : [],
    connections: canvas?.connections ? canvas.connections.map(connection => ({ ...connection })) : [],
    metadata: canvas?.metadata ? { ...canvas.metadata } : undefined
  };
}

function cloneStrategy(strategy: Strategy | null): Strategy | null {
  if (!strategy) {
    return null;
  }

  return {
    ...strategy,
    performance: strategy.performance ? { ...strategy.performance } : strategy.performance,
    tags: strategy.tags ? [...strategy.tags] : [],
    parameters: strategy.parameters ? { ...strategy.parameters } : strategy.parameters,
    canvas_data: strategy.canvas_data ? cloneFlowData(strategy.canvas_data) : undefined,
    flow_data: strategy.flow_data ? cloneFlowData(strategy.flow_data) : undefined
  };
}

function applyCanvasToStrategy(strategy: Strategy, canvas: FlowData): Strategy {
  const canvasClone = cloneFlowData(canvas);
  const flowClone = cloneFlowData(canvas);

  return {
    ...strategy,
    canvas_data: canvasClone,
    flow_data: flowClone,
    updatedAt: new Date().toISOString()
  };
}

function createManualVersionEntry(canvas: FlowData, timestamp: string): ManualCanvasVersion {
  const createdAt = timestamp || new Date().toISOString();
  const createdDate = new Date(createdAt);
  const timeLabel = createdDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return {
    id: `manual-${createdDate.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    name: `Manual save • ${timeLabel}`,
    createdAt,
    promoted: false,
    canvas: cloneFlowData(canvas),
    source: 'manual'
  };
}

function addManualVersionEntry(
  manualVersions: ManualCanvasVersion[] | Record<string, ManualCanvasVersion[]>,
  strategyId: string,
  canvas: FlowData,
  timestamp: string
): ManualCanvasVersion[] {
  const entry = createManualVersionEntry(canvas, timestamp);
  
  // Handle both array and record formats
  if (Array.isArray(manualVersions)) {
    return [entry, ...manualVersions].slice(0, MANUAL_VERSION_LIMIT);
  } else {
    const existing = manualVersions[strategyId] || [];
    const updated = [entry, ...existing].slice(0, MANUAL_VERSION_LIMIT);
    return updated;
  }
}

export const initialStrategiesState: StrategiesState = {
  strategies: [],
  selectedStrategy: null,
  currentStrategy: null,
  isLoading: false,
  loading: false,
  error: null,
  total: 0,
  page: 1,
  filters: {},
  savingCanvas: false,
  lastSaveError: null,
  lastSavedAt: null,
  lastSaveSource: null,
  optimisticStrategyBackup: null,
  manualVersions: [],
  hasUnsavedChanges: false
};

export const strategiesReducer = createReducer(
  initialStrategiesState,

  // Load strategies
  on(StrategiesActions.loadStrategies, (state) => {
    console.log('🔄 [CLI] Reducer: loadStrategies action received');
    return {
      ...state,
      isLoading: true,
      error: null
    };
  }),

  on(StrategiesActions.loadStrategiesSuccess, (state, { strategies, total, page }) => {
    console.log('✅ [CLI] Reducer: loadStrategiesSuccess -', strategies?.length || 0, 'strategies loaded');
    return {
      ...state,
      strategies,
      total,
      currentPage: page,
      isLoading: false,
      error: null
    };
  }),

  on(StrategiesActions.loadStrategiesFailure, (state, { error }) => {
    console.log('❌ [CLI] Reducer: loadStrategiesFailure -', error);
    return {
      ...state,
      isLoading: false,
      error
    };
  }),

  // Load single strategy
  on(StrategiesActions.loadStrategy, (state) => ({
    ...state,
    isLoading: true,
    error: null,
    savingCanvas: false
  })),

  on(StrategiesActions.loadStrategySuccess, (state, { strategy }) => ({
    ...state,
    selectedStrategy: strategy,
    isLoading: false,
    error: null,
    lastSavedAt: strategy.updatedAt || state.lastSavedAt,
    lastSaveError: null
  })),

  on(StrategiesActions.loadStrategyFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Create strategy
  on(StrategiesActions.createStrategy, (state) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(StrategiesActions.createStrategySuccess, (state, { strategy }) => ({
    ...state,
    strategies: [strategy, ...state.strategies],
    selectedStrategy: strategy,
    isLoading: false,
    error: null
  })),

  on(StrategiesActions.createStrategyFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Update strategy
  on(StrategiesActions.updateStrategy, (state) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(StrategiesActions.updateStrategySuccess, (state, { strategy }) => ({
    ...state,
    strategies: state.strategies.map(s => s.id === strategy.id ? strategy : s),
    selectedStrategy: strategy,
    isLoading: false,
    error: null,
    lastSavedAt: strategy.updatedAt || state.lastSavedAt,
    lastSaveError: null
  })),

  on(StrategiesActions.updateStrategyFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Update strategy canvas
  on(StrategiesActions.updateStrategyCanvas, (state, { strategyId, canvas, source }) => {
    const existingStrategy =
      state.strategies.find(s => s.id === strategyId) ||
      (state.selectedStrategy && state.selectedStrategy.id === strategyId ? state.selectedStrategy : null);

    const backup = cloneStrategy(existingStrategy);
    let strategies = state.strategies;
    let selectedStrategy = state.selectedStrategy;

    if (existingStrategy) {
      const updated = applyCanvasToStrategy(existingStrategy, canvas);
      strategies = state.strategies.map(s => (s.id === strategyId ? updated : s));
      if (selectedStrategy?.id === strategyId) {
        selectedStrategy = updated;
      }
    }

    return {
      ...state,
      strategies,
      selectedStrategy,
      error: null,
      savingCanvas: true,
      lastSaveError: null,
      lastSaveSource: source ?? null,
      optimisticStrategyBackup: backup
    };
  }),

  on(StrategiesActions.updateStrategyCanvasSuccess, (state, { strategy, strategyId, source }) => {
    const timestamp = strategy.updatedAt || new Date().toISOString();
    const strategyExists = state.strategies.some(s => s.id === strategy.id);
    const strategies = strategyExists
      ? state.strategies.map(s => (s.id === strategy.id ? strategy : s))
      : [...state.strategies, strategy];
    const manualVersions =
      source === 'manual' && strategy.canvas_data
        ? addManualVersionEntry(state.manualVersions, strategyId, strategy.canvas_data, timestamp)
        : state.manualVersions;

    return {
      ...state,
      strategies,
      selectedStrategy: strategy,
      error: null,
      savingCanvas: false,
      lastSaveError: null,
      lastSavedAt: timestamp,
      lastSaveSource: source ?? null,
      optimisticStrategyBackup: null,
      manualVersions
    };
  }),

  on(StrategiesActions.updateStrategyCanvasFailure, (state, { strategyId, error, source }) => {
    const backup = state.optimisticStrategyBackup;
    let strategies = state.strategies;
    let selectedStrategy = state.selectedStrategy;

    if (backup && backup.id === strategyId) {
      strategies = state.strategies.map(s => (s.id === strategyId ? backup : s));
      if (selectedStrategy?.id === strategyId) {
        selectedStrategy = backup;
      }
    }

    return {
      ...state,
      strategies,
      selectedStrategy,
      error,
      savingCanvas: false,
      lastSaveError: error,
      lastSaveSource: source ?? null,
      optimisticStrategyBackup: null
    };
  }),

  on(StrategiesActions.renameManualCanvasVersion, (state, { strategyId, versionId, name, promoted }) => {
    const versions = (state.manualVersions as any)[strategyId];
    if (!versions) {
      return state;
    }

    const updatedVersions = versions.map((version: any) =>
      version.id === versionId ? { ...version, name, promoted: promoted ?? true } : version
    );

    return {
      ...state,
      manualVersions: {
        ...state.manualVersions,
        [strategyId]: updatedVersions
      }
    };
  }),

  // Delete strategy
  on(StrategiesActions.deleteStrategy, (state) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(StrategiesActions.deleteStrategySuccess, (state, { strategyId }) => {
    const { [strategyId]: _removed, ...remainingManualVersions } = state.manualVersions as any;

    return {
      ...state,
      strategies: state.strategies.filter(s => s.id !== strategyId),
      selectedStrategy: state.selectedStrategy?.id === strategyId ? null : state.selectedStrategy,
      isLoading: false,
      error: null,
      manualVersions: remainingManualVersions
    };
  }),

  on(StrategiesActions.deleteStrategyFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Clone strategy
  on(StrategiesActions.cloneStrategy, (state) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(StrategiesActions.cloneStrategySuccess, (state, { strategy }) => ({
    ...state,
    strategies: [strategy, ...state.strategies],
    selectedStrategy: strategy,
    isLoading: false,
    error: null
  })),

  on(StrategiesActions.cloneStrategyFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Set filters
  on(StrategiesActions.setStrategiesFilters, (state, action) => ({
    ...state,
    filters: { ...state.filters, ...action },
    currentPage: 1 // Reset to first page when filters change
  })),

  // Set selected strategy
  on(StrategiesActions.setSelectedStrategy, (state, { strategy }) => ({
    ...state,
    selectedStrategy: strategy
  })),

  // Clear errors
  on(StrategiesActions.clearStrategiesError, (state) => ({
    ...state,
    error: null
  }))
);
