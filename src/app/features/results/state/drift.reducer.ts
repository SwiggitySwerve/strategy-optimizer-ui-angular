import { createReducer, on } from '@ngrx/store';
import * as DriftActions from './drift.actions';
import {
  ParameterDriftAlert,
  ParameterDriftSeriesPoint,
  ParameterDriftInterval,
} from '../../../core/types/results.types';

export const resultsDriftFeatureKey = 'resultsDrift';

export interface ResultsDriftState {
  campaignId: string | null;
  bucketInterval: ParameterDriftInterval;
  windowSize: number;
  minSamplesPerBucket: number;
  stddevThreshold: number;
  series: ParameterDriftSeriesPoint[];
  alerts: ParameterDriftAlert[];
  isLoading: boolean;
  error: string | null;
  lastUpdated: string | null;
}

const initialState: ResultsDriftState = {
  campaignId: null,
  bucketInterval: 'day',
  windowSize: 5,
  minSamplesPerBucket: 3,
  stddevThreshold: 2,
  series: [],
  alerts: [],
  isLoading: false,
  error: null,
  lastUpdated: null,
};

export const resultsDriftReducer = createReducer(
  initialState,
  on(DriftActions.loadParameterDrift, (state, { campaignId, options }) => ({
    ...state,
    campaignId,
    isLoading: true,
    error: null,
    bucketInterval: options?.bucketInterval ?? state.bucketInterval,
    windowSize: options?.windowSize ?? state.windowSize,
    minSamplesPerBucket: options?.minSamplesPerBucket ?? state.minSamplesPerBucket,
    stddevThreshold: options?.stddevThreshold ?? state.stddevThreshold,
  })),
  on(DriftActions.loadParameterDriftSuccess, (state, { analysis }) => ({
    ...state,
    isLoading: false,
    error: null,
    bucketInterval: analysis.bucketInterval,
    windowSize: analysis.windowSize,
    minSamplesPerBucket: analysis.minSamplesPerBucket,
    series: analysis.series,
    alerts: analysis.alerts,
    lastUpdated: new Date().toISOString(),
  })),
  on(DriftActions.loadParameterDriftFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  }))
);
