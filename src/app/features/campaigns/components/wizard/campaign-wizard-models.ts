/* Campaign Wizard Models - Interfaces and types for campaign creation */

// FlowNode interface for strategy flow representation
export interface FlowNode {
  id: string;
  type: 'data' | 'indicator' | 'condition' | 'action' | 'utility' | 'subgraph';
  position: { x: number; y: number };
  data: any;
  connections: string[];
  selected?: boolean;
  label?: string;
  description?: string;
}

// Campaign wizard step interface
export interface WizardStep {
  id: string;
  title: string;
  description: string;
  icon: string;
  completed: boolean;
  valid: boolean;
}

// Optimization parameter detected from strategy
export interface OptimizationParameter {
  nodeId: string;
  parameterName: string;
  currentValue: any;
  suggestedRange: [number, number];
  parameterType: 'int' | 'float' | 'categorical';
  importance: 'high' | 'medium' | 'low';
  description: string;
  selected?: boolean;
}

// Campaign configuration interface
export interface CampaignConfiguration {
  name: string;
  description: string;
  strategyId: string;
  symbol: string;
  timeframe: string;
  optimizationSpace: OptimizationParameter[];
  objective: string;
  maxTrials: number;
  dateRange: {
    start: string;
    end: string;
  };
  validationRules: any[];
  estimatedCost: number;
  estimatedDuration: string;
}

// Campaign step data interfaces
export interface StrategySelectionData {
  strategyId: string;
  strategyName: string;
  strategyDescription: string;
  parameters: OptimizationParameter[];
}

export interface OptimizationConfigData {
  objective: string;
  maxTrials: number;
  optimizationSpace: OptimizationParameter[];
  constraints: any[];
}

export interface DateRangeData {
  startDate: string;
  endDate: string;
  validationPeriod: string;
  backtestPeriod: string;
}

export interface ReviewData {
  campaignName: string;
  campaignDescription: string;
  estimatedCost: number;
  estimatedDuration: string;
  riskLevel: 'low' | 'medium' | 'high';
}

// Form validation interfaces
export interface ValidationError {
  field: string;
  message: string;
  type: 'error' | 'warning' | 'info';
}

export interface FormValidation {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
}

// Campaign creation response
export interface CampaignCreationResponse {
  success: boolean;
  campaignId?: string;
  errors?: string[];
  warnings?: string[];
  estimatedStartTime?: string;
}

// Optimization objective types
export interface OptimizationObjective {
  id: string;
  name: string;
  description: string;
  metric: string;
  direction: 'maximize' | 'minimize';
  weight: number;
  icon: string;
  constraints?: {
    min?: number;
    max?: number;
    target?: number;
  };
}

// Risk management settings
export interface RiskManagementSettings {
  maxDrawdown: number;
  maxPositionSize: number;
  stopLoss: number;
  takeProfit: number;
  riskPerTrade: number;
  correlationLimit: number;
}

// Campaign status tracking
export interface CampaignStatus {
  id: string;
  status: 'draft' | 'queued' | 'running' | 'paused' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  currentTrial: number;
  totalTrials: number;
  startTime?: string;
  estimatedCompletion?: string;
  lastUpdate: string;
  errors?: string[];
  warnings?: string[];
}

// Campaign metrics
export interface CampaignMetrics {
  totalTrials: number;
  completedTrials: number;
  failedTrials: number;
  averageTrialDuration: number;
  bestResult: {
    trialId: string;
    objectiveValue: number;
    parameters: Record<string, any>;
  };
  convergenceRate: number;
  diversityScore: number;
}

// Parameter constraints
export interface ParameterConstraint {
  parameterName: string;
  minValue: number;
  maxValue: number;
  stepSize?: number;
  discreteValues?: any[];
  distribution?: 'uniform' | 'normal' | 'log-normal' | 'exponential';
  distributionParams?: Record<string, number>;
  type: string;
  min: number;
  max: number;
  step: number;
  placeholder: string;
  defaultValue: number;
}

// Campaign template
export interface CampaignTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  defaultSettings: Partial<CampaignConfiguration>;
  tags: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  usageCount: number;
  rating: number;
}

// Campaign comparison
export interface CampaignComparison {
  campaignIds: string[];
  metrics: string[];
  timeRange: {
    start: string;
    end: string;
  };
  includeParameters: boolean;
  includeResults: boolean;
}

// Export formats
export type ExportFormat = 'json' | 'csv' | 'excel' | 'pdf' | 'html';

export interface ExportOptions {
  format: ExportFormat;
  includeCharts: boolean;
  includeTables: boolean;
  includeMetadata: boolean;
  compression: boolean;
}

// Notification preferences
export interface NotificationPreferences {
  email: boolean;
  push: boolean;
  slack: boolean;
  webhook?: string;
  events: {
    campaignStarted: boolean;
    campaignCompleted: boolean;
    trialCompleted: boolean;
    errorOccurred: boolean;
    milestoneReached: boolean;
  };
}

// Campaign sharing
export interface CampaignSharing {
  isPublic: boolean;
  allowCopy: boolean;
  allowModify: boolean;
  collaborators: string[];
  permissions: {
    view: string[];
    edit: string[];
    admin: string[];
  };
}
