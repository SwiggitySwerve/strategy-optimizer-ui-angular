import { FlowNode, FlowConnection } from '../canvas/flow-types';

// Re-export types for external use
export { FlowNode, FlowConnection };

export interface CanvasViewport {
  zoom: number;
  panX: number;
  panY: number;
  minZoom: number;
  maxZoom: number;
}

export interface CanvasSize {
  width: number;
  height: number;
}

export interface CanvasBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CanvasConfig {
  showGrid: boolean;
  showMinimap: boolean;
  canvasSize: CanvasSize;
  isConnecting: boolean;
  refreshTrigger: number;
}

export interface CanvasMetadata {
  zoom?: number;
  lastModified?: string;
  viewport?: { x: number; y: number };
  [key: string]: any;
}

export interface CanvasState {
  nodes: FlowNode[];
  connections: FlowConnection[];
  selectedNode: FlowNode | null;
  selectedConnection: FlowConnection | null;
  isConnecting: boolean;
  connectionStart: ConnectionStart | null;
}

export interface ConnectionStart {
  node: FlowNode;
  handle: any;
  type: 'input' | 'output';
}

export interface CanvasPreferences {
  isGridVisible: boolean;
  isSnapEnabled: boolean;
  zoomLevel: number;
}

export interface CanvasResizeEvent {
  width: number;
  height: number;
  rect: DOMRectReadOnly;
}
