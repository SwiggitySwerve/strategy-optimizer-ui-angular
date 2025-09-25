import { createAction, props } from '@ngrx/store';
import { ParameterDriftAnalysisResponse, ParameterDriftRequestOptions } from '../../../core/types/results.types';

export const loadParameterDrift = createAction(
  '[Results Drift] Load Parameter Drift',
  props<{ campaignId: string; options?: ParameterDriftRequestOptions }>()
);

export const loadParameterDriftSuccess = createAction(
  '[Results Drift] Load Parameter Drift Success',
  props<{ analysis: ParameterDriftAnalysisResponse }>()
);

export const loadParameterDriftFailure = createAction(
  '[Results Drift] Load Parameter Drift Failure',
  props<{ error: string }>()
);
