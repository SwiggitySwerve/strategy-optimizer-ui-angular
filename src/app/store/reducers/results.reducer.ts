import { createReducer, on } from '@ngrx/store';
import * as ResultsActions from '../actions/results.actions';
import { OptimizationResult } from '../app.state';

export interface ResultsState {
  results: OptimizationResult[];
  selectedResult: OptimizationResult | null;
  isLoading: boolean;
  error: string | null;
  total: number;
  currentPage: number;
  pageSize: number;
  campaignId?: string;
  promotedSignals: Record<string, any>;
  signalsLoading: boolean;
  signalsError: string | null;
  filters: {
    campaignId?: string;
    dateRange?: { start: Date; end: Date };
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  };
}

export const initialResultsState: ResultsState = {
  results: [],
  selectedResult: null,
  isLoading: false,
  error: null,
  total: 0,
  currentPage: 1,
  pageSize: 10,
  promotedSignals: {},
  signalsLoading: false,
  signalsError: null,
  filters: {}
};

export const resultsReducer = createReducer(
  initialResultsState,

  // Load results
  on(ResultsActions.loadResults, (state) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(ResultsActions.loadResultsSuccess, (state, { results, total, page, campaignId }) => ({
    ...state,
    results,
    total,
    currentPage: page,
    campaignId,
    isLoading: false,
    error: null
  })),

  on(ResultsActions.loadResultsFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Load single result
  on(ResultsActions.loadResult, (state) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(ResultsActions.loadResultSuccess, (state, { result }) => ({
    ...state,
    selectedResult: result,
    isLoading: false,
    error: null
  })),

  on(ResultsActions.loadResultFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Load results for campaign
  on(ResultsActions.loadCampaignResults, (state, { campaignId }) => ({
    ...state,
    campaignId,
    isLoading: true,
    error: null
  })),

  on(ResultsActions.loadCampaignResultsSuccess, (state, { campaignId, results, total }) => ({
    ...state,
    results,
    total,
    currentPage: 1,
    campaignId,
    isLoading: false,
    error: null
  })),

  on(ResultsActions.loadCampaignResultsFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Export results
  on(ResultsActions.exportResults, (state) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(ResultsActions.exportResultsSuccess, (state, { downloadUrl }) => ({
    ...state,
    isLoading: false,
    error: null
    // Note: In a real implementation, you might want to trigger a download here
  })),

  on(ResultsActions.exportResultsFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Signal promotion lifecycle
  on(ResultsActions.promoteTrialSignals, (state) => ({
    ...state,
    signalsLoading: true,
    signalsError: null
  })),

  on(ResultsActions.promoteTrialSignalsSuccess, (state, { trialId, summary }) => ({
    ...state,
    signalsLoading: false,
    promotedSignals: {
      ...state.promotedSignals,
      [trialId]: { ...state.promotedSignals[trialId], ...summary }
    }
  })),

  on(ResultsActions.promoteTrialSignalsFailure, (state, { error }) => ({
    ...state,
    signalsLoading: false,
    signalsError: error
  })),

  on(ResultsActions.loadPromotedSignals, (state) => ({
    ...state,
    signalsLoading: true,
    signalsError: null
  })),

  on(ResultsActions.loadPromotedSignalsSuccess, (state, { trials }) => {
    const nextSignals = { ...state.promotedSignals };
    trials.forEach(trial => {
      if (trial?.trial_id) {
        nextSignals[trial.trial_id] = trial;
      }
    });
    return {
      ...state,
      promotedSignals: nextSignals,
      signalsLoading: false,
      signalsError: null
    };
  }),

  on(ResultsActions.loadPromotedSignalsFailure, (state, { error }) => ({
    ...state,
    signalsLoading: false,
    signalsError: error
  })),

  // Set filters
  on(ResultsActions.setResultsFilters, (state, action) => ({
    ...state,
    filters: { ...state.filters, ...action },
    currentPage: 1
  })),

  // Set selected result
  on(ResultsActions.setSelectedResult, (state, { result }) => ({
    ...state,
    selectedResult: result
  })),

  // Clear results
  on(ResultsActions.clearResults, () => ({
    ...initialResultsState
  })),

  // Clear errors
  on(ResultsActions.clearResultsError, (state) => ({
    ...state,
    error: null,
    signalsError: null
  }))
);
