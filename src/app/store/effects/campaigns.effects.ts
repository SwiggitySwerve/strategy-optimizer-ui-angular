import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, catchError, tap } from 'rxjs/operators';

import * as CampaignsActions from '../actions/campaigns.actions';
import { ApiService } from '../../core/services/api.service';
import { ErrorHandlerService } from '../../core/services/error-handler.service';

@Injectable()
export class CampaignsEffects {
  private actions$ = inject(Actions);
  private apiService = inject(ApiService);
  private errorHandler = inject(ErrorHandlerService);

  constructor() {}

  // Load campaigns
  loadCampaigns$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CampaignsActions.loadCampaigns),
      mergeMap(({ page = 1, limit = 10, status }) =>
        this.apiService.getCampaigns({ page, limit, status }).pipe(
          map((campaigns: any[]) => {
            const activeCount = campaigns.filter(c => c.status === 'running').length;
            return CampaignsActions.loadCampaignsSuccess({
              campaigns,
              total: campaigns.length,
              page,
              activeCount
            });
          }),
          catchError(error =>
            of(CampaignsActions.loadCampaignsFailure({
              error: this.extractErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  // Load single campaign
  loadCampaign$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CampaignsActions.loadCampaign),
      mergeMap(({ campaignId }) =>
        this.apiService.getCampaign(campaignId).pipe(
          map(campaign => CampaignsActions.loadCampaignSuccess({ campaign })),
          catchError(error =>
            of(CampaignsActions.loadCampaignFailure({
              error: this.extractErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  // Create campaign
  createCampaign$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CampaignsActions.createCampaign),
      mergeMap(({ campaign }) =>
        this.apiService.createCampaign(campaign).pipe(
          map(createdCampaign => CampaignsActions.createCampaignSuccess({ campaign: createdCampaign })),
          catchError(error =>
            of(CampaignsActions.createCampaignFailure({
              error: this.extractErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  // Update campaign
  updateCampaign$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CampaignsActions.updateCampaign),
      mergeMap(({ campaignId, updates }) =>
        this.apiService.updateCampaign(campaignId, updates).pipe(
          map(updatedCampaign => CampaignsActions.updateCampaignSuccess({ campaign: updatedCampaign })),
          catchError(error =>
            of(CampaignsActions.updateCampaignFailure({
              error: this.extractErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  // Delete campaign
  deleteCampaign$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CampaignsActions.deleteCampaign),
      mergeMap(({ campaignId }) =>
        this.apiService.deleteCampaign(campaignId).pipe(
          map(() => CampaignsActions.deleteCampaignSuccess({ campaignId })),
          catchError(error =>
            of(CampaignsActions.deleteCampaignFailure({
              error: this.extractErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  // Cancel campaign
  cancelCampaign$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CampaignsActions.cancelCampaign),
      mergeMap(({ campaignId }) =>
        this.apiService.performCampaignAction(campaignId, 'cancel').pipe(
          map(() => CampaignsActions.cancelCampaignSuccess({ campaignId })),
          catchError(error =>
            of(CampaignsActions.cancelCampaignFailure({
              error: this.extractErrorMessage(error)
            }))
          )
        )
      )
    )
  );

  // Handle failures with notifications
  handleFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        CampaignsActions.loadCampaignsFailure,
        CampaignsActions.loadCampaignFailure,
        CampaignsActions.createCampaignFailure,
        CampaignsActions.updateCampaignFailure,
        CampaignsActions.deleteCampaignFailure,
        CampaignsActions.cancelCampaignFailure
      ),
      tap(({ error }) => {
        this.errorHandler.handleError(error, { context: 'campaigns' });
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
    return 'An error occurred while managing campaigns';
  }
}
