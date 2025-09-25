import { createSelector, createFeatureSelector } from '@ngrx/store';
import { CampaignsState } from '../reducers/campaigns.reducer';

// Feature selector
export const selectCampaignsState = createFeatureSelector<CampaignsState>('campaigns');

// Basic selectors
export const selectCampaigns = createSelector(
  selectCampaignsState,
  (state: CampaignsState) => state.campaigns
);

export const selectSelectedCampaign = createSelector(
  selectCampaignsState,
  (state: CampaignsState) => state.selectedCampaign
);

export const selectIsLoading = createSelector(
  selectCampaignsState,
  (state: CampaignsState) => state.isLoading
);

export const selectError = createSelector(
  selectCampaignsState,
  (state: CampaignsState) => state.error
);

export const selectTotal = createSelector(
  selectCampaignsState,
  (state: CampaignsState) => state.total
);

export const selectCurrentPage = createSelector(
  selectCampaignsState,
  (state: CampaignsState) => state.currentPage
);

export const selectPageSize = createSelector(
  selectCampaignsState,
  (state: CampaignsState) => state.pageSize
);

export const selectFilters = createSelector(
  selectCampaignsState,
  (state: CampaignsState) => state.filters
);

export const selectActiveCampaignsCount = createSelector(
  selectCampaignsState,
  (state: CampaignsState) => state.activeCampaignsCount
);

// Derived selectors
export const selectRunningCampaigns = createSelector(
  selectCampaigns,
  (campaigns) => campaigns.filter(c => c.status === 'running')
);

export const selectCompletedCampaigns = createSelector(
  selectCampaigns,
  (campaigns) => campaigns.filter(c => c.status === 'completed')
);

export const selectFailedCampaigns = createSelector(
  selectCampaigns,
  (campaigns) => campaigns.filter(c => c.status === 'failed')
);

export const selectCampaignsByStrategy = (strategyId: string) => createSelector(
  selectCampaigns,
  (campaigns) => campaigns.filter(c => c.strategy_id === strategyId)
);

export const selectCampaignById = (id: string) => createSelector(
  selectCampaigns,
  (campaigns) => campaigns.find(c => c.id === id)
);

export const selectCampaignNames = createSelector(
  selectCampaigns,
  (campaigns) => campaigns.map(c => ({ id: c.id, name: c.name }))
);

export const selectCampaignsStatus = createSelector(
  selectCampaignsState,
  (state: CampaignsState) => ({
    isLoading: state.isLoading,
    hasError: !!state.error,
    total: state.total,
    activeCount: state.activeCampaignsCount
  })
);

export const selectCampaignsWithSelection = createSelector(
  selectCampaigns,
  selectSelectedCampaign,
  (campaigns, selectedCampaign) => ({
    campaigns,
    selectedCampaign,
    hasSelection: !!selectedCampaign
  })
);

// Notification count selector for navigation badge
export const selectCampaignNotifications = createSelector(
  selectCampaignsState,
  (state: CampaignsState) => state.campaigns.filter(c => c.status === 'failed' || c.status === 'cancelled').length
);