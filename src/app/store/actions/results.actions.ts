import { createAction, props } from '@ngrx/store';
import { OptimizationResult } from '../app.state';

// Load results
export const loadResults = createAction(
  '[Results] Load Results',
  props<{
    page?: number;
    limit?: number;
    campaignId?: string;
    dateRange?: { start: Date; end: Date };
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }>()
);

export const loadResultsSuccess = createAction(
  '[Results] Load Results Success',
  props<{ results: OptimizationResult[]; total: number; page: number; campaignId?: string }>()
);

export const loadResultsFailure = createAction(
  '[Results] Load Results Failure',
  props<{ error: string }>()
);

// Load single result
export const loadResult = createAction(
  '[Results] Load Result',
  props<{ resultId: string }>()
);

export const loadResultSuccess = createAction(
  '[Results] Load Result Success',
  props<{ result: OptimizationResult }>()
);

export const loadResultFailure = createAction(
  '[Results] Load Result Failure',
  props<{ error: string }>()
);

// Load results for campaign
export const loadCampaignResults = createAction(
  '[Results] Load Campaign Results',
  props<{ campaignId: string; page?: number; limit?: number }>()
);

export const loadCampaignResultsSuccess = createAction(
  '[Results] Load Campaign Results Success',
  props<{ campaignId: string; results: OptimizationResult[]; total: number }>()
);

export const loadCampaignResultsFailure = createAction(
  '[Results] Load Campaign Results Failure',
  props<{ error: string }>()
);

// Export results
export const exportResults = createAction(
  '[Results] Export Results',
  props<{
    campaignId?: string;
    format: 'csv' | 'json' | 'xlsx';
    dateRange?: { start: Date; end: Date };
  }>()
);

export const exportResultsSuccess = createAction(
  '[Results] Export Results Success',
  props<{ downloadUrl: string }>()
);

export const exportResultsFailure = createAction(
  '[Results] Export Results Failure',
  props<{ error: string }>()
);

// Filters and selection
export const setResultsFilters = createAction(
  '[Results] Set Results Filters',
  props<{
    campaignId?: string;
    dateRange?: { start: Date; end: Date };
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }>()
);

export const setSelectedResult = createAction(
  '[Results] Set Selected Result',
  props<{ result: OptimizationResult | null }>()
);

// Real-time updates
export const resultCreated = createAction(
  '[Results] Result Created',
  props<{ result: OptimizationResult }>()
);

export const resultUpdated = createAction(
  '[Results] Result Updated',
  props<{ result: OptimizationResult }>()
);

// Clear data
export const clearResults = createAction('[Results] Clear Results');

// Clear errors
export const clearResultsError = createAction('[Results] Clear Results Error');

// Backtest result actions
export const addBacktestResult = createAction(
  '[Results] Add Backtest Result',
  props<{ result: OptimizationResult }>()
);

// Signal promotion
export const promoteTrialSignals = createAction(
  '[Results] Promote Trial Signals',
  props<{ trialId: string }>()
);

export const promoteTrialSignalsSuccess = createAction(
  '[Results] Promote Trial Signals Success',
  props<{ trialId: string; campaignId: string; summary: any }>()
);

export const promoteTrialSignalsFailure = createAction(
  '[Results] Promote Trial Signals Failure',
  props<{ error: string }>()
);

export const loadPromotedSignals = createAction(
  '[Results] Load Promoted Signals',
  props<{ campaignId: string }>()
);

export const loadPromotedSignalsSuccess = createAction(
  '[Results] Load Promoted Signals Success',
  props<{ campaignId: string; trials: any[] }>()
);

export const loadPromotedSignalsFailure = createAction(
  '[Results] Load Promoted Signals Failure',
  props<{ error: string }>()
);