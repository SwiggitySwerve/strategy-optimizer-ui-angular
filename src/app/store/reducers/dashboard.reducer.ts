import { createReducer, on } from '@ngrx/store';
import * as DashboardActions from '../actions/dashboard.actions';

export interface DashboardState {
  isLoading: boolean;
  data: any;
  userPreferences: any;
  error: any;
}

export const initialState: DashboardState = {
  isLoading: false,
  data: null,
  userPreferences: {
    theme: 'light',
    language: 'en',
    timezone: 'UTC',
    dateFormat: 'MM/DD/YYYY',
    emailNotifications: true,
    pushNotifications: false,
    strategyAlerts: true,
    campaignUpdates: true,
    notificationFrequency: 'daily',
    defaultTimeRange: '7d',
    refreshInterval: 300,
    showAnimations: true,
    chartType: 'line',
    defaultCurrency: 'USD',
    riskTolerance: 'moderate',
    maxPositionSize: 10,
    stopLossPercentage: 5
  },
  error: null
};

export const dashboardReducer = createReducer(
  initialState,

  // Load Dashboard Data
  on(DashboardActions.loadDashboardData, (state) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(DashboardActions.loadDashboardDataSuccess, (state, { data }) => ({
    ...state,
    isLoading: false,
    data,
    error: null
  })),

  on(DashboardActions.loadDashboardDataFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Save User Preferences
  on(DashboardActions.saveUserPreferences, (state) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(DashboardActions.saveUserPreferencesSuccess, (state, { preferences }) => ({
    ...state,
    isLoading: false,
    userPreferences: { ...state.userPreferences, ...preferences },
    error: null
  })),

  on(DashboardActions.saveUserPreferencesFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Refresh Dashboard
  on(DashboardActions.refreshDashboard, (state) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  // Set Filters
  on(DashboardActions.setDashboardFilters, (state, { filters }) => ({
    ...state,
    data: {
      ...state.data,
      filters: { ...state.data?.filters, ...filters }
    }
  }))
);
