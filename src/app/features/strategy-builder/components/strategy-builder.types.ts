export interface StrategyInfo {
  name: string;
  description?: string;
}

export interface StrategyStats {
  nodeCount: number;
  connectionCount: number;
  validationStatus: string;
  validationStatusClass: string;
  hasUnsavedChanges: boolean;
  lastSavedAt?: Date | null;
  autoValidate?: boolean;
  autoSave?: boolean;
}
