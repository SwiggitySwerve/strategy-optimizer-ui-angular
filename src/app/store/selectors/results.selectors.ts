import { createSelector, createFeatureSelector } from '@ngrx/store';
import { ResultsState } from '../reducers/results.reducer';

// Feature selector
export const selectResultsState = createFeatureSelector<ResultsState>('results');

// Basic selectors
export const selectResults = createSelector(
  selectResultsState,
  (state: ResultsState) => state.results
);

export const selectSelectedResult = createSelector(
  selectResultsState,
  (state: ResultsState) => state.selectedResult
);

export const selectIsLoading = createSelector(
  selectResultsState,
  (state: ResultsState) => state.isLoading
);

export const selectError = createSelector(
  selectResultsState,
  (state: ResultsState) => state.error
);

export const selectTotal = createSelector(
  selectResultsState,
  (state: ResultsState) => state.total
);

export const selectCurrentPage = createSelector(
  selectResultsState,
  (state: ResultsState) => state.currentPage
);

export const selectPageSize = createSelector(
  selectResultsState,
  (state: ResultsState) => state.pageSize
);

export const selectFilters = createSelector(
  selectResultsState,
  (state: ResultsState) => state.filters
);

export const selectCampaignId = createSelector(
  selectResultsState,
  (state: ResultsState) => state.campaignId
);

export const selectPromotedSignals = createSelector(
  selectResultsState,
  (state: ResultsState) => state.promotedSignals
);

export const selectPromotedSignalsLoading = createSelector(
  selectResultsState,
  (state: ResultsState) => state.signalsLoading
);

export const selectPromotedSignalsError = createSelector(
  selectResultsState,
  (state: ResultsState) => state.signalsError
);

export const selectPromotedSignalsByTrial = (trialId: string) => createSelector(
  selectPromotedSignals,
  (signals) => signals[trialId]
);

// Derived selectors
export const selectResultsCount = createSelector(
  selectResults,
  (results) => results.length
);

export const selectBestResult = createSelector(
  selectResults,
  (results) => results.length > 0 ? results.reduce((best, current) =>
    (current.performance_metrics?.total_return || 0) > (best.performance_metrics?.total_return || 0) ? current : best
  ) : null
);

export const selectWorstResult = createSelector(
  selectResults,
  (results) => results.length > 0 ? results.reduce((worst, current) =>
    (current.performance_metrics?.total_return || 0) < (worst.performance_metrics?.total_return || 0) ? current : worst
  ) : null
);

export const selectResultsByCampaign = (campaignId: string) => createSelector(
  selectResults,
  (results) => results.filter(r => r.campaign_id === campaignId)
);

export const selectResultById = (id: string) => createSelector(
  selectResults,
  (results) => results.find(r => r.id === id)
);

export const selectResultsStatus = createSelector(
  selectResultsState,
  (state: ResultsState) => ({
    isLoading: state.isLoading,
    hasError: !!state.error,
    total: state.total,
    currentPage: state.currentPage
  })
);

export const selectResultsWithSelection = createSelector(
  selectResults,
  selectSelectedResult,
  (results, selectedResult) => ({
    results,
    selectedResult,
    hasSelection: !!selectedResult
  })
);

// Performance metrics selectors
export const selectAverageMetrics = createSelector(
  selectResults,
  (results) => {
    if (results.length === 0) return null;

    const totals = results.reduce((acc, result) => ({
      totalReturn: acc.totalReturn + (result.performance_metrics?.total_return || 0),
      sharpeRatio: acc.sharpeRatio + (result.performance_metrics?.sharpe_ratio || 0),
      maxDrawdown: acc.maxDrawdown + (result.performance_metrics?.max_drawdown || 0),
      winRate: acc.winRate + (result.performance_metrics?.win_rate || 0),
      totalTrades: acc.totalTrades + (result.performance_metrics?.total_trades || 0),
      profitFactor: acc.profitFactor + (result.performance_metrics?.profit_factor || 0)
    }), {
      totalReturn: 0,
      sharpeRatio: 0,
      maxDrawdown: 0,
      winRate: 0,
      totalTrades: 0,
      profitFactor: 0
    });

    return {
      totalReturn: totals.totalReturn / results.length,
      sharpeRatio: totals.sharpeRatio / results.length,
      maxDrawdown: totals.maxDrawdown / results.length,
      winRate: totals.winRate / results.length,
      totalTrades: totals.totalTrades / results.length,
      profitFactor: totals.profitFactor / results.length
    };
  }
);

// Notification count selector for navigation badge
export const selectResultNotifications = createSelector(
  selectResultsState,
  (state: ResultsState) => 0 // OptimizationResult doesn't have status property, always return 0
);