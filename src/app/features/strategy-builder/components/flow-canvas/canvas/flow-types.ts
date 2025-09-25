// Import StrategyValidationDiagnostic from shared models
import { StrategyValidationDiagnostic } from '../../../../../shared/models/strategy';

export interface FlowNode {
  id: string;
  type: 'data' | 'indicator' | 'condition' | 'action' | 'utility' | 'subgraph';
  position: { x: number; y: number };
  data: any;
  connections: string[];
  selected?: boolean;
  label?: string;
  description?: string;
  inputs?: FlowNodeIO[];
  outputs?: FlowNodeIO[];
  locked?: boolean;
  hidden?: boolean;
  customColor?: string;
  notes?: string;
  validationIssues?: StrategyValidationDiagnostic[];
}

export interface FlowNodeIO {
  id: string;
  label: string;
  type: 'input' | 'output';
  dataType?: string;
  required?: boolean;
  connected?: boolean;
  diagnostics?: StrategyValidationDiagnostic[];
}

export interface FlowConnection {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  animated?: boolean;
}

export interface CanvasContentConfig {
  showGrid?: boolean;
  showMinimap?: boolean;
  canvasSize?: { width: number; height: number };
  isConnecting?: boolean;
  refreshTrigger?: number; // Used to trigger connection path updates during drag
}
