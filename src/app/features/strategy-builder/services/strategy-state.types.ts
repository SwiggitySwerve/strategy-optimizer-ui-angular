import { FlowNode, FlowConnection } from '../components/flow-canvas/canvas/flow-types';

export interface StrategyMetadata {
  id: string;
  name: string;
  description: string;
  tags: string[];
  category: string;
  author: string;
  version: string;
  createdAt: string;
  updatedAt: string;
  lastValidatedAt?: string;
  isValid: boolean;
  validationScore: number;
  thumbnail?: string;
  permissions: {
    isPublic: boolean;
    allowedUsers: string[];
    canEdit: boolean;
    canDelete: boolean;
  };
  statistics: {
    nodeCount: number;
    connectionCount: number;
    complexityScore: number;
    estimatedExecutionTime: number;
  };
  canvas_data?: any;
  flow_data?: any;
  canvas_metadata?: Record<string, any>;
}

export interface StrategyTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  nodes: FlowNode[];
  connections: FlowConnection[];
  thumbnail: string;
  tags: string[];
  author: string;
  rating: number;
  usageCount: number;
  isOfficial: boolean;
}

export interface StrategyVersion {
  id: string;
  name: string;
  strategyId: string;
  version: string;
  timestamp: string;
  author: string;
  changes: string[];
  nodes: FlowNode[];
  connections: FlowConnection[];
  metadata: StrategyMetadata;
  canvasMetadata: Record<string, any> | null;
  isCurrent: boolean;
}

export interface StrategyState {
  currentStrategy: StrategyMetadata | null;
  nodes: FlowNode[];
  connections: FlowConnection[];
  canvasMetadata: Record<string, any> | null;
  isDirty: boolean;
  isSaving: boolean;
  isValidating: boolean;
  validationErrors: string[];
  lastSavedAt: string | null;
  versions: StrategyVersion[];
}

export interface StrategyStatistics {
  nodeCount: number;
  connectionCount: number;
  complexityScore: number;
  estimatedExecutionTime: number;
}

export interface StrategyPermissions {
  isPublic: boolean;
  allowedUsers: string[];
  canEdit: boolean;
  canDelete: boolean;
}

export interface StrategyExportData {
  metadata: StrategyMetadata;
  nodes: FlowNode[];
  connections: FlowConnection[];
  canvasMetadata: Record<string, any> | null;
  versions: StrategyVersion[];
  exportedAt: string;
}

export interface StrategyImportResult {
  strategy: StrategyMetadata;
  nodes: FlowNode[];
  connections: FlowConnection[];
  metadata?: Record<string, unknown>;
}
