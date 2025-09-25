import { ActionReducerMap } from '@ngrx/store';
import { routerReducer } from '@ngrx/router-store';
import { AppState } from './app.state';

// Individual reducers
import { authReducer, AuthState } from './reducers/auth.reducer';
import { strategiesReducer, StrategiesState } from './reducers/strategies.reducer';
import { campaignsReducer, CampaignsState } from './reducers/campaigns.reducer';
import { resultsReducer, ResultsState } from './reducers/results.reducer';
import { uiReducer, UiState } from './reducers/ui.reducer';
import { dashboardReducer, DashboardState } from './reducers/dashboard.reducer';
import { catalogReducer } from './reducers/catalog.reducer';

export const appReducer: ActionReducerMap<AppState> = {
  router: routerReducer,
  auth: authReducer,
  strategies: strategiesReducer as any,
  campaigns: campaignsReducer,
  results: resultsReducer as any,
  ui: uiReducer,
  dashboard: dashboardReducer,
  catalog: catalogReducer
};
