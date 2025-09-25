import { createReducer, on } from '@ngrx/store';
import * as CampaignsActions from '../actions/campaigns.actions';
import { Campaign } from '../app.state';

export interface CampaignsState {
  campaigns: Campaign[];
  selectedCampaign: Campaign | null;
  isLoading: boolean;
  error: string | null;
  total: number;
  currentPage: number;
  pageSize: number;
  filters: {
    status?: string;
    strategyId?: string;
  };
  activeCampaignsCount: number;
}

export const initialCampaignsState: CampaignsState = {
  campaigns: [],
  selectedCampaign: null,
  isLoading: false,
  error: null,
  total: 0,
  currentPage: 1,
  pageSize: 10,
  filters: {},
  activeCampaignsCount: 0
};

export const campaignsReducer = createReducer(
  initialCampaignsState,

  // Load campaigns
  on(CampaignsActions.loadCampaigns, (state) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(CampaignsActions.loadCampaignsSuccess, (state, { campaigns, total, page, activeCount }) => ({
    ...state,
    campaigns,
    total,
    currentPage: page,
    activeCampaignsCount: activeCount,
    isLoading: false,
    error: null
  })),

  on(CampaignsActions.loadCampaignsFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Load single campaign
  on(CampaignsActions.loadCampaign, (state) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(CampaignsActions.loadCampaignSuccess, (state, { campaign }) => ({
    ...state,
    selectedCampaign: campaign,
    isLoading: false,
    error: null
  })),

  on(CampaignsActions.loadCampaignFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Create campaign
  on(CampaignsActions.createCampaign, (state) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(CampaignsActions.createCampaignSuccess, (state, { campaign }) => ({
    ...state,
    campaigns: [campaign, ...state.campaigns],
    selectedCampaign: campaign,
    activeCampaignsCount: campaign.status === 'running' ? state.activeCampaignsCount + 1 : state.activeCampaignsCount,
    isLoading: false,
    error: null
  })),

  on(CampaignsActions.createCampaignFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Update campaign
  on(CampaignsActions.updateCampaign, (state) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(CampaignsActions.updateCampaignSuccess, (state, { campaign }) => ({
    ...state,
    campaigns: state.campaigns.map(c => c.id === campaign.id ? campaign : c),
    selectedCampaign: campaign,
    activeCampaignsCount: campaign.status === 'running' ?
      (state.selectedCampaign?.status === 'running' ? state.activeCampaignsCount : state.activeCampaignsCount + 1) :
      (state.selectedCampaign?.status === 'running' ? state.activeCampaignsCount - 1 : state.activeCampaignsCount),
    isLoading: false,
    error: null
  })),

  on(CampaignsActions.updateCampaignFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Delete campaign
  on(CampaignsActions.deleteCampaign, (state) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(CampaignsActions.deleteCampaignSuccess, (state, { campaignId }) => {
    const deletedCampaign = state.campaigns.find(c => c.id === campaignId);
    return {
      ...state,
      campaigns: state.campaigns.filter(c => c.id !== campaignId),
      selectedCampaign: state.selectedCampaign?.id === campaignId ? null : state.selectedCampaign,
      activeCampaignsCount: deletedCampaign?.status === 'running' ? state.activeCampaignsCount - 1 : state.activeCampaignsCount,
      isLoading: false,
      error: null
    };
  }),

  on(CampaignsActions.deleteCampaignFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Cancel campaign
  on(CampaignsActions.cancelCampaign, (state) => ({
    ...state,
    isLoading: true,
    error: null
  })),

  on(CampaignsActions.cancelCampaignSuccess, (state, { campaignId }) => ({
    ...state,
    campaigns: state.campaigns.map(c =>
      c.id === campaignId ? { ...c, status: 'cancelled' as const } : c
    ),
    selectedCampaign: state.selectedCampaign?.id === campaignId ?
      { ...state.selectedCampaign, status: 'cancelled' as const } : state.selectedCampaign,
    activeCampaignsCount: state.selectedCampaign?.status === 'running' ? state.activeCampaignsCount - 1 : state.activeCampaignsCount,
    isLoading: false,
    error: null
  })),

  on(CampaignsActions.cancelCampaignFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),

  // Set filters
  on(CampaignsActions.setCampaignsFilters, (state, action) => ({
    ...state,
    filters: { ...state.filters, ...action },
    currentPage: 1
  })),

  // Set selected campaign
  on(CampaignsActions.setSelectedCampaign, (state, { campaign }) => ({
    ...state,
    selectedCampaign: campaign
  })),

  // Real-time updates
  on(CampaignsActions.campaignProgressUpdate, (state, { campaignId, progress }) => ({
    ...state,
    campaigns: state.campaigns.map(c =>
      c.id === campaignId ? { ...c, progress } : c
    ),
    selectedCampaign: state.selectedCampaign?.id === campaignId ?
      { ...state.selectedCampaign, progress } : state.selectedCampaign
  })),

  on(CampaignsActions.campaignStatusUpdate, (state, { campaignId, status, results }) => ({
    ...state,
    campaigns: state.campaigns.map(c =>
      c.id === campaignId ? { ...c, status, results } : c
    ),
    selectedCampaign: state.selectedCampaign?.id === campaignId ?
      { ...state.selectedCampaign, status, results } : state.selectedCampaign,
    activeCampaignsCount: status === 'running' ?
      (state.selectedCampaign?.status === 'running' ? state.activeCampaignsCount : state.activeCampaignsCount + 1) :
      (state.selectedCampaign?.status === 'running' ? state.activeCampaignsCount - 1 : state.activeCampaignsCount)
  })),

  // Clear errors
  on(CampaignsActions.clearCampaignsError, (state) => ({
    ...state,
    error: null
  }))
);
