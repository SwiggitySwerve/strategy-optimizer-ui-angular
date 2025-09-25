import { createAction, props } from '@ngrx/store';

// Types for dashboard actions
export interface DashboardData {
  metrics: {
    totalStrategies: number;
    activeCampaigns: number;
    totalReturn: number;
    sharpeRatio: number;
  };
  recentStrategies: Array<{
    id: string;
    name: string;
    status: string;
    performance: number;
    risk: number;
  }>;
  recentCampaigns: Array<{
    id: string;
    name: string;
    status: string;
    progress: number;
    bestResult: number;
    totalStrategies: number;
  }>;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  language: string;
  riskLevel: 'conservative' | 'moderate' | 'aggressive' | 'very_aggressive';
  notifications: boolean;
  autoRefresh: boolean;
  [key: string]: string | number | boolean;
}

export interface DashboardFilters {
  dateRange?: {
    start: Date;
    end: Date;
  };
  status?: string;
  strategyType?: string;
  [key: string]: unknown;
}

// Dashboard actions
export const loadDashboardData = createAction('[Dashboard] Load Dashboard Data');

export const loadDashboardDataSuccess = createAction(
  '[Dashboard] Load Dashboard Data Success',
  props<{ data: DashboardData }>()
);

export const loadDashboardDataFailure = createAction(
  '[Dashboard] Load Dashboard Data Failure',
  props<{ error: string }>()
);

export const saveUserPreferences = createAction(
  '[Dashboard] Save User Preferences',
  props<{ preferences: UserPreferences }>()
);

export const saveUserPreferencesSuccess = createAction(
  '[Dashboard] Save User Preferences Success',
  props<{ preferences: UserPreferences }>()
);

export const saveUserPreferencesFailure = createAction(
  '[Dashboard] Save User Preferences Failure',
  props<{ error: string }>()
);

export const refreshDashboard = createAction('[Dashboard] Refresh Dashboard');

export const setDashboardFilters = createAction(
  '[Dashboard] Set Dashboard Filters',
  props<{ filters: DashboardFilters }>()
);

// Export all actions for easy importing
export const DashboardActions = {
  loadDashboardData,
  loadDashboardDataSuccess,
  loadDashboardDataFailure,
  saveUserPreferences,
  saveUserPreferencesSuccess,
  saveUserPreferencesFailure,
  refreshDashboard,
  setDashboardFilters
};
