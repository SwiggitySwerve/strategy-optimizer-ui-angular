import { createFeatureSelector, createSelector } from '@ngrx/store';
import { resultsDriftFeatureKey, ResultsDriftState } from './drift.reducer';
import { ParameterDriftAlert } from '../../../core/types/results.types';

export const selectResultsDriftState = createFeatureSelector<ResultsDriftState>(resultsDriftFeatureKey);

export const selectParameterDriftSeries = createSelector(
  selectResultsDriftState,
  state => state.series
);

export const selectDriftAlerts = createSelector(
  selectResultsDriftState,
  state => state.alerts
);

export const selectDriftIsLoading = createSelector(
  selectResultsDriftState,
  state => state.isLoading
);

export const selectDriftError = createSelector(
  selectResultsDriftState,
  state => state.error
);

export const selectParameterDriftChartSeries = createSelector(
  selectParameterDriftSeries,
  series => {
    const byParam: Record<string, { name: string; series: Array<{ name: string; value: number }> }> = {};

    series.forEach(point => {
      const label = new Date(point.bucketStart).toLocaleString();
      Object.entries(point.parameterMeans || {}).forEach(([param, value]) => {
        if (!byParam[param]) {
          byParam[param] = { name: param, series: [] };
        }
        byParam[param].series.push({ name: label, value });
      });
    });

    return Object.values(byParam);
  }
);

export const selectScoreVarianceChartSeries = createSelector(
  selectParameterDriftSeries,
  series => [
    {
      name: 'Score Variance',
      series: series.map(point => ({
        name: new Date(point.bucketStart).toLocaleString(),
        value: point.scoreVariance,
      })),
    },
  ]
);

const filterAlertsByType = (alerts: ParameterDriftAlert[], type: ParameterDriftAlert['type']) =>
  alerts.filter(alert => alert.type === type);

export const selectParameterAlerts = createSelector(selectDriftAlerts, alerts => filterAlertsByType(alerts, 'parameter'));

export const selectBehaviorAlerts = createSelector(selectDriftAlerts, alerts => filterAlertsByType(alerts, 'behavior'));

export const selectRegimeAlerts = createSelector(selectDriftAlerts, alerts => filterAlertsByType(alerts, 'regime'));

export const selectDriftLastUpdated = createSelector(
  selectResultsDriftState,
  state => state.lastUpdated
);
