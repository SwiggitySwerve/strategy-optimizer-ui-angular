// Global Application State Interface
export interface AppState {
  // Auth State
  auth: any;

  // Router State
  router: any;

  // UI State
  ui: UiState;

  // Feature States
  dashboard: DashboardState;
  strategies: StrategiesState;
  campaigns: CampaignsState;
  results: ResultsState;
  catalog: CatalogState;
}

// Additional Types
export interface User {
  id: string;
  username?: string;
  name?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: 'admin' | 'user' | 'viewer';
  roles?: string[];
  permissions?: string[];
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  preferences?: any;
}

export interface OptimizationResult {
  id: string;
  strategyId?: string;
  strategy_id?: string;
  campaignId?: string;
  campaign_id?: string;
  timestamp: string;
  performance_metrics?: {
    sharpe_ratio?: number;
    max_drawdown?: number;
    total_return?: number;
    win_rate?: number;
    profit_factor?: number;
    total_trades?: number;
  };
  metrics?: {
    sharpeRatio: number;
    maxDrawdown: number;
    totalReturn: number;
    winRate: number;
    profitFactor: number;
  };
  parameters: Record<string, any>;
  status: 'success' | 'failed' | 'processing';
}

// Canvas Data Interfaces
export interface CanvasMetadata {
  zoom?: number;
  viewport?: { x: number; y: number; width?: number; height?: number };
  lastModified?: string;
  [key: string]: any;
}

export interface ManualCanvasVersion {
  id: string;
  name: string;
  createdAt: string;
  promoted: boolean;
  canvas: FlowData;
  source: 'manual';
}

export interface FlowNode {
  id: string;
  type: 'data' | 'indicator' | 'condition' | 'action' | 'utility' | 'subgraph';
  position: { x: number; y: number };
  data: Record<string, any>;
  label?: string;
  description?: string;
  connections?: string[];
  inputs?: Array<Record<string, any>>;
  outputs?: Array<Record<string, any>>;
  locked?: boolean;
  hidden?: boolean;
  selected?: boolean;
  customColor?: string;
  notes?: string;
}

export interface CanvasNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: Record<string, any>;
  label?: string;
  description?: string;
  connections?: string[];
  inputs?: Array<Record<string, any>>;
  outputs?: Array<Record<string, any>>;
  locked?: boolean;
  hidden?: boolean;
  selected?: boolean;
  customColor?: string;
  notes?: string;
}

export interface CanvasConnection {
  id: string;
  sourceId: string;
  targetId: string;
  sourceHandle?: string;
  targetHandle?: string;
  animated?: boolean;
}

export interface FlowConnection {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  animated?: boolean;
}

export interface FlowData {
  nodes: FlowNode[];
  connections: FlowConnection[];
  metadata?: CanvasMetadata;
}

export interface CanvasData {
  nodes: CanvasNode[];
  connections: CanvasConnection[];
  metadata?: CanvasMetadata;
}

export interface CatalogPortDescriptor {
  id: string;
  label: string;
  direction: 'input' | 'output';
  dataType?: string;
  required?: boolean;
  multiple?: boolean;
  metadata?: Record<string, any>;
}

export interface CatalogNodeDescriptor {
  id: string;
  type: string;
  category?: string;
  label: string;
  description?: string;
  icon?: string;
  component?: string;
  defaultConfig?: Record<string, any> | null;
  tags?: string[];
  version?: string;
  metadata?: Record<string, any>;
  inputs?: CatalogPortDescriptor[];
  outputs?: CatalogPortDescriptor[];
  ports?: CatalogPortDescriptor[];
}

export interface CatalogFunctionDescriptor {
  id: string;
  name: string;
  description?: string;
  category?: string;
  inputs?: CatalogPortDescriptor[];
  outputs?: CatalogPortDescriptor[];
  parameters?: Record<string, any>;
  metadata?: Record<string, any>;
}

export interface CatalogState {
  nodes: Record<string, CatalogNodeDescriptor>;
  functions: Record<string, CatalogFunctionDescriptor>;
  isLoading: boolean;
  loadedAt?: number;
  error: string | null;
  source?: 'api' | 'cache';
}

// API Response Interfaces
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  statusCode: number;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// UI State
export interface UiState {
  loading: boolean;
  sidebarCollapsed: boolean;
  theme: 'light' | 'dark';
  notifications: Notification[];
  activeModal: string | null;
  breadcrumbs: Breadcrumb[];
  globalLoading?: boolean;
  loadingMessage?: string;
  modalData?: any;
  language?: string;
  layout?: {
    showDataPins: boolean;
    gridSize: number;
    zoomLevel: number;
    miniMapOpen: boolean;
    legendOpen: boolean;
  };
  errors?: any[];
  favoriteTemplateLabels?: string[];
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  autoHide?: boolean;
  autoClose?: boolean;
  duration?: number;
  context?: string;
  actions?: Array<{
    label: string;
    action: () => void;
    style?: string;
  }>;
}

export interface Breadcrumb {
  label: string;
  url?: string;
  icon?: string;
}

// Dashboard State
export interface DashboardState {
  isLoading: boolean;
  data: any;
  userPreferences: any;
  error: any;
}

export interface DashboardMetrics {
  totalStrategies: number;
  activeStrategies: number;
  totalPnL: number;
  dailyPnL: number;
  winRate: number;
  totalTrades: number;
  systemHealth: 'good' | 'warning' | 'error';
}

export interface ChartData {
  name: string;
  series: Array<{
    name: string;
    value: number;
  }>;
}

export interface SystemAlert {
  id: string;
  type: 'info' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: string;
  acknowledged: boolean;
}

// Strategies State
export interface StrategiesState {
  strategies: Strategy[];
  currentStrategy: Strategy | null;
  selectedStrategy: Strategy | null;
  loading: boolean;
  isLoading: boolean;
  error: string | null;
  total: number;
  page: number;
  currentPage: number;
  pageSize: number;
  manualVersions: ManualCanvasVersion[];
  hasUnsavedChanges: boolean;
  filters: {
    status?: string;
    search?: string;
    tags?: string[];
  };
  savingCanvas: boolean;
  lastSaveError: string | null;
  lastSavedAt: string | null;
  lastSaveSource: 'manual' | 'auto' | null;
  optimisticStrategyBackup: Strategy | null;
}

export interface Strategy {
  id: string;
  name: string;
  description: string;
  status: 'draft' | 'active' | 'paused' | 'completed' | 'archived';
  strategy_type?: string;
  performance: StrategyPerformance;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  flow_data?: FlowData;
  canvas_data?: FlowData;
  parameters?: Record<string, any>;
  version?: string;
}

export interface StrategyPerformance {
  totalPnL: number;
  winRate: number;
  totalTrades: number;
  maxDrawdown: number;
  sharpeRatio: number;
  startDate: string;
  endDate: string;
}

export interface StrategyFilters {
  status?: string;
  tags?: string[];
  dateRange?: {
    start: string;
    end: string;
  };
  performance?: {
    minPnL?: number;
    maxDrawdown?: number;
  };
}

// Campaigns State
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

export interface Campaign {
  id: string;
  name: string;
  description: string;
  status: 'draft' | 'running' | 'completed' | 'paused' | 'cancelled' | 'failed' | 'pending';
  strategyId?: string;
  strategy_id?: string;
  startDate: string;
  endDate?: string;
  progress: number;
  results: CampaignResults;
  createdAt: string;
  updatedAt: string;
  totalStrategies?: number;
}

export interface CampaignResults {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  totalPnL: number;
  maxDrawdown: number;
  sharpeRatio: number;
}

export interface CampaignFilters {
  status?: string;
  strategyId?: string;
  dateRange?: {
    start: string;
    end: string;
  };
}

// Results State
export interface ResultsState {
  results: OptimizationResult[];
  selectedResult: OptimizationResult | null;
  isLoading: boolean;
  error: string | null;
  total: number;
  currentPage: number;
  pageSize: number;
  campaignId?: string;
  filters: {
    campaignId?: string;
    dateRange?: { start: Date; end: Date };
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  };
}

export interface Result {
  id: string;
  campaignId: string;
  strategyId: string;
  timestamp: string;
  trade: Trade;
  performance: TradePerformance;
}

export interface Trade {
  id: string;
  symbol: string;
  side: 'buy' | 'sell';
  quantity: number;
  price: number;
  timestamp: string;
  orderType: string;
}

export interface TradePerformance {
  entryPrice: number;
  exitPrice?: number;
  pnl?: number;
  pnlPercentage?: number;
  duration?: number;
  status: 'open' | 'closed';
}

export interface ResultFilters {
  symbol?: string;
  side?: string;
  status?: string;
  dateRange?: {
    start: string;
    end: string;
  };
  pnlRange?: {
    min: number;
    max: number;
  };
}

// Common State
export interface PaginationState {
  page: number;
  pageSize: number;
  total: number;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
}

// Initial State
export const initialAppState: AppState = {
  auth: null,
  router: null,
  ui: {
    loading: false,
    sidebarCollapsed: false,
    theme: 'light',
    notifications: [],
    activeModal: null,
    breadcrumbs: []
  },
  dashboard: {
    isLoading: false,
    data: null,
    userPreferences: {
      theme: 'light',
      language: 'en',
      timezone: 'UTC',
      dateFormat: 'MM/DD/YYYY',
      emailNotifications: true,
      pushNotifications: false
    },
    error: null
  },
  strategies: {
    strategies: [],
    selectedStrategy: null,
    currentStrategy: null,
    loading: false,
    isLoading: false,
    error: null,
    total: 0,
    page: 1,
    currentPage: 1,
    pageSize: 10,
    manualVersions: [],
    hasUnsavedChanges: false,
    filters: {},
    savingCanvas: false,
    lastSaveError: null,
    lastSavedAt: null,
    lastSaveSource: null,
    optimisticStrategyBackup: null
  },
  campaigns: {
    campaigns: [],
    selectedCampaign: null,
    isLoading: false,
    error: null,
    total: 0,
    currentPage: 1,
    pageSize: 10,
    filters: {},
    activeCampaignsCount: 0
  },
  catalog: {
    nodes: {},
    functions: {},
    isLoading: false,
    error: null,
    loadedAt: undefined,
    source: undefined
  },
  results: {
    results: [],
    selectedResult: null,
    isLoading: false,
    error: null,
    total: 0,
    currentPage: 1,
    pageSize: 10,
    filters: {}
  }
};
