import { createSelector } from '@ngrx/store';
import { AppState } from '../app.state';
import { DashboardState } from '../reducers/dashboard.reducer';

// Select the dashboard state
export const selectDashboardState = (state: AppState) => state.dashboard;

// Loading state
export const selectDashboardLoading = createSelector(
  selectDashboardState,
  (state: DashboardState) => state.isLoading
);

// Dashboard data
export const selectDashboardData = createSelector(
  selectDashboardState,
  (state: DashboardState) => state.data
);

// User preferences
export const selectUserPreferences = createSelector(
  selectDashboardState,
  (state: DashboardState) => state.userPreferences
);

// Error state
export const selectDashboardError = createSelector(
  selectDashboardState,
  (state: DashboardState) => state.error
);

// Specific preference selectors
export const selectTheme = createSelector(
  selectUserPreferences,
  (preferences) => preferences?.theme || 'light'
);

export const selectLanguage = createSelector(
  selectUserPreferences,
  (preferences) => preferences?.language || 'en'
);

export const selectTimezone = createSelector(
  selectUserPreferences,
  (preferences) => preferences?.timezone || 'UTC'
);

export const selectDateFormat = createSelector(
  selectUserPreferences,
  (preferences) => preferences?.dateFormat || 'MM/DD/YYYY'
);

export const selectNotificationSettings = createSelector(
  selectUserPreferences,
  (preferences) => ({
    email: preferences?.emailNotifications || false,
    push: preferences?.pushNotifications || false,
    strategyAlerts: preferences?.strategyAlerts || false,
    campaignUpdates: preferences?.campaignUpdates || false,
    frequency: preferences?.notificationFrequency || 'daily'
  })
);

export const selectDashboardSettings = createSelector(
  selectUserPreferences,
  (preferences) => ({
    defaultTimeRange: preferences?.defaultTimeRange || '7d',
    refreshInterval: preferences?.refreshInterval || 300,
    showAnimations: preferences?.showAnimations !== false,
    chartType: preferences?.chartType || 'line'
  })
);

export const selectTradingPreferences = createSelector(
  selectUserPreferences,
  (preferences) => ({
    defaultCurrency: preferences?.defaultCurrency || 'USD',
    riskTolerance: preferences?.riskTolerance || 'moderate',
    maxPositionSize: preferences?.maxPositionSize || 10,
    stopLossPercentage: preferences?.stopLossPercentage || 5
  })
);
