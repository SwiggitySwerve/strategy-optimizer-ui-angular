import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import * as DriftActions from './drift.actions';
import { ResultsService } from '../../../core/services/results.service';

@Injectable()
export class ResultsDriftEffects {
  private actions$ = inject(Actions);
  private resultsService = inject(ResultsService);

  loadDrift$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DriftActions.loadParameterDrift),
      switchMap(({ campaignId, options }) =>
        this.resultsService.getParameterDrift(campaignId, options).pipe(
          map(analysis => DriftActions.loadParameterDriftSuccess({ analysis })),
          catchError(error =>
            of(
              DriftActions.loadParameterDriftFailure({
                error: error?.message || 'Unable to load parameter drift analysis',
              })
            )
          )
        )
      )
    )
  );
}
