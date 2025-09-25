export type ValidationSeverity = 'error' | 'warning';

export interface CanvasValidationResult {
  isValid: boolean;
  diagnostics: StrategyValidationDiagnostic[];
  errors: StrategyValidationDiagnostic[];
  warnings: StrategyValidationDiagnostic[];
  info: StrategyValidationDiagnostic[];
  summary: {
    totalIssues: number;
    errors: number;
    warnings: number;
    info: number;
  };
}

export interface StrategyValidationDiagnostic {
  id: string;
  type: 'error' | 'warning' | 'info';
  message: string;
  nodeId?: string;
  connectionId?: string;
  property?: string;
  suggestion?: string;
  handleId?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'syntax' | 'logic' | 'performance' | 'security' | 'best-practice';
  timestamp: Date;
}