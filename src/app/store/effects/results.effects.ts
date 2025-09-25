import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, catchError, tap, filter } from 'rxjs/operators';

import * as ResultsActions from '../actions/results.actions';
import { ApiService } from '../../core/services/api.service';
import { ErrorHandlerService } from '../../core/services/error-handler.service';

@Injectable()
export class ResultsEffects {
  private actions$ = inject(Actions);
  private apiService = inject(ApiService);
  private errorHandler = inject(ErrorHandlerService);

  constructor() {}

  // Load results
  loadResults$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ResultsActions.loadResults),
      mergeMap(({ page = 1, limit = 10, campaignId, dateRange, sortBy, sortOrder }) =>
        (campaignId
          ? this.apiService.getCampaignResults(campaignId)
          : this.apiService.getResultsCampaigns({ page, limit })
        ).pipe(
          map((response: any) => {
            const results = Array.isArray(response) ? response : response.data || [];
            const total = Array.isArray(response) ? results.length : response.total || results.length;
            return ResultsActions.loadResultsSuccess({ results, total, page, campaignId });
          }),
          catchError(error =>
            of(ResultsActions.loadResultsFailure({
              error: this.extractErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  // Load single result - Note: This method may not be available in the current API
  loadResult$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ResultsActions.loadResult),
      mergeMap(({ resultId }) =>
        // For now, we'll use a mock result since individual result fetching may not be implemented
        of({
          id: resultId,
          strategy_id: 'mock-strategy',
          campaign_id: 'mock-campaign',
          performance_metrics: {
            total_return: 0,
            sharpe_ratio: 0,
            max_drawdown: 0,
            win_rate: 0,
            total_trades: 0,
            profit_factor: 0
          },
          created_at: new Date().toISOString()
        }).pipe(
          map((result: any) => ResultsActions.loadResultSuccess({ result })),
          catchError(error =>
            of(ResultsActions.loadResultFailure({
              error: this.extractErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  // Load campaign results
  loadCampaignResults$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ResultsActions.loadCampaignResults),
      mergeMap(({ campaignId, page = 1, limit = 10 }) =>
        this.apiService.getCampaignResults(campaignId).pipe(
          map((response: any) => {
            const results = response.top_trials || response.data || [];
            const total = results.length;
            return ResultsActions.loadCampaignResultsSuccess({ campaignId, results, total });
          }),
          catchError(error =>
            of(ResultsActions.loadCampaignResultsFailure({
              error: this.extractErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  loadCampaignResultsSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ResultsActions.loadCampaignResultsSuccess),
      map(({ campaignId }) => ResultsActions.loadPromotedSignals({ campaignId }))
    )
  );

  loadPromotedSignals$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ResultsActions.loadPromotedSignals),
      mergeMap(({ campaignId }) =>
        this.apiService.getCampaignPromotedSignals(campaignId).pipe(
          map((response: any) => ResultsActions.loadPromotedSignalsSuccess({
            campaignId,
            trials: response?.trials || []
          })),
          catchError(error =>
            of(ResultsActions.loadPromotedSignalsFailure({
              error: this.extractErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  promoteTrialSignals$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ResultsActions.promoteTrialSignals),
      mergeMap(({ trialId }) =>
        this.apiService.promoteTrialSignals(trialId).pipe(
          map((response: any) => ResultsActions.promoteTrialSignalsSuccess({
            trialId,
            campaignId: response?.campaign_id || '',
            summary: response
          })),
          catchError(error =>
            of(ResultsActions.promoteTrialSignalsFailure({
              error: this.extractErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  promoteTrialSignalsSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ResultsActions.promoteTrialSignalsSuccess),
      map(({ campaignId }) => campaignId),
      filter((campaignId): campaignId is string => !!campaignId),
      map((campaignId) => ResultsActions.loadPromotedSignals({ campaignId }))
    )
  );

  // Export results
  exportResults$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ResultsActions.exportResults),
      mergeMap(({ campaignId, format, dateRange }) =>
        this.apiService.exportCampaignResults(campaignId || '', {
          format: format as 'csv' | 'json' | 'xlsx',
          include_trade_logs: false,
          date_range: dateRange ? {
            start_date: dateRange.start.toISOString(),
            end_date: dateRange.end.toISOString()
          } : undefined
        }).pipe(
          map((response: any) => ResultsActions.exportResultsSuccess({
            downloadUrl: response.download_url || '#'
          })),
          catchError(error =>
            of(ResultsActions.exportResultsFailure({
              error: this.extractErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  // Export success - handle download
  exportResultsSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ResultsActions.exportResultsSuccess),
      tap(({ downloadUrl }) => {
        // In a real implementation, you might trigger a download here
        window.open(downloadUrl, '_blank');
      })
    ),
    { dispatch: false }
  );

  // Handle failures with notifications
  handleFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        ResultsActions.loadResultsFailure,
        ResultsActions.loadResultFailure,
        ResultsActions.loadCampaignResultsFailure,
        ResultsActions.exportResultsFailure,
        ResultsActions.loadPromotedSignalsFailure,
        ResultsActions.promoteTrialSignalsFailure
      ),
      tap(({ error }) => {
        this.errorHandler.handleError(error, { context: 'results' });
      })
    ),
    { dispatch: false }
  );

  private extractErrorMessage(error: any): string {
    if (typeof error === 'string') {
      return error;
    }
    if (error?.message) {
      return error.message;
    }
    if (error?.error?.message) {
      return error.error.message;
    }
    return 'An error occurred while managing results';
  }
}
