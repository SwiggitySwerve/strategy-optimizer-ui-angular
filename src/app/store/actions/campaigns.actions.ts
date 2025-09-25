import { createAction, props } from '@ngrx/store';
import { Campaign } from '../app.state';

// Load campaigns
export const loadCampaigns = createAction(
  '[Campaigns] Load Campaigns',
  props<{
    page?: number;
    limit?: number;
    status?: string;
    strategyId?: string;
  }>()
);

export const loadCampaignsSuccess = createAction(
  '[Campaigns] Load Campaigns Success',
  props<{ campaigns: Campaign[]; total: number; page: number; activeCount: number }>()
);

export const loadCampaignsFailure = createAction(
  '[Campaigns] Load Campaigns Failure',
  props<{ error: string }>()
);

// Load single campaign
export const loadCampaign = createAction(
  '[Campaigns] Load Campaign',
  props<{ campaignId: string }>()
);

export const loadCampaignSuccess = createAction(
  '[Campaigns] Load Campaign Success',
  props<{ campaign: Campaign }>()
);

export const loadCampaignFailure = createAction(
  '[Campaigns] Load Campaign Failure',
  props<{ error: string }>()
);

// Create campaign
export const createCampaign = createAction(
  '[Campaigns] Create Campaign',
  props<{ campaign: Partial<Campaign> }>()
);

export const createCampaignSuccess = createAction(
  '[Campaigns] Create Campaign Success',
  props<{ campaign: Campaign }>()
);

export const createCampaignFailure = createAction(
  '[Campaigns] Create Campaign Failure',
  props<{ error: string }>()
);

// Update campaign
export const updateCampaign = createAction(
  '[Campaigns] Update Campaign',
  props<{ campaignId: string; updates: Partial<Campaign> }>()
);

export const updateCampaignSuccess = createAction(
  '[Campaigns] Update Campaign Success',
  props<{ campaign: Campaign }>()
);

export const updateCampaignFailure = createAction(
  '[Campaigns] Update Campaign Failure',
  props<{ error: string }>()
);

// Delete campaign
export const deleteCampaign = createAction(
  '[Campaigns] Delete Campaign',
  props<{ campaignId: string }>()
);

export const deleteCampaignSuccess = createAction(
  '[Campaigns] Delete Campaign Success',
  props<{ campaignId: string }>()
);

export const deleteCampaignFailure = createAction(
  '[Campaigns] Delete Campaign Failure',
  props<{ error: string }>()
);

// Cancel campaign
export const cancelCampaign = createAction(
  '[Campaigns] Cancel Campaign',
  props<{ campaignId: string }>()
);

export const cancelCampaignSuccess = createAction(
  '[Campaigns] Cancel Campaign Success',
  props<{ campaignId: string }>()
);

export const cancelCampaignFailure = createAction(
  '[Campaigns] Cancel Campaign Failure',
  props<{ error: string }>()
);

// Start campaign (execute/activate)
export const startCampaign = createAction(
  '[Campaigns] Start Campaign',
  props<{ campaignId: string }>()
);

export const startCampaignSuccess = createAction(
  '[Campaigns] Start Campaign Success',
  props<{ campaignId: string; status: Campaign['status'] }>()
);

export const startCampaignFailure = createAction(
  '[Campaigns] Start Campaign Failure',
  props<{ error: string }>()
);

// Stop campaign
export const stopCampaign = createAction(
  '[Campaigns] Stop Campaign',
  props<{ campaignId: string }>()
);

export const stopCampaignSuccess = createAction(
  '[Campaigns] Stop Campaign Success',
  props<{ campaignId: string; status: Campaign['status'] }>()
);

export const stopCampaignFailure = createAction(
  '[Campaigns] Stop Campaign Failure',
  props<{ error: string }>()
);

// Load campaign results
export const loadCampaignResults = createAction(
  '[Campaigns] Load Campaign Results',
  props<{ campaignId: string }>()
);

export const loadCampaignResultsSuccess = createAction(
  '[Campaigns] Load Campaign Results Success',
  props<{ campaignId: string; results: any[] }>()
);

export const loadCampaignResultsFailure = createAction(
  '[Campaigns] Load Campaign Results Failure',
  props<{ error: string }>()
);

// Filters and selection
export const setCampaignsFilters = createAction(
  '[Campaigns] Set Campaigns Filters',
  props<{
    status?: string;
    strategyId?: string;
  }>()
);

export const setSelectedCampaign = createAction(
  '[Campaigns] Set Selected Campaign',
  props<{ campaign: Campaign | null }>()
);

// Real-time updates
export const campaignProgressUpdate = createAction(
  '[Campaigns] Campaign Progress Update',
  props<{ campaignId: string; progress: number }>()
);

export const campaignStatusUpdate = createAction(
  '[Campaigns] Campaign Status Update',
  props<{ campaignId: string; status: Campaign['status']; results?: any }>()
);

// Clear errors
export const clearCampaignsError = createAction('[Campaigns] Clear Campaigns Error');
