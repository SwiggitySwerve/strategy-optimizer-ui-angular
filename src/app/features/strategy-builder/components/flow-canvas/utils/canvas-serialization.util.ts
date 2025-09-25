import { FlowNode, FlowConnection } from '../canvas/flow-types';
import { FlowData } from '../../../../../store/app.state';

export interface CanvasSerializationMetadata {
  nodeCount: number;
  connectionCount: number;
  lastModified: string;
  hash: string;
  viewport?: { x: number; y: number };
  zoom?: number;
}

export interface SerializedCanvasPayload {
  canvas: FlowData;
  metadata: CanvasSerializationMetadata;
}

export interface CanvasSerializationOptions {
  existingMetadata?: Record<string, any>;
  viewport?: { x: number; y: number };
  zoom?: number;
}

export function serializeCanvasState(
  nodes: FlowNode[],
  connections: FlowConnection[],
  options: CanvasSerializationOptions = {}
): SerializedCanvasPayload {
  const sanitizedNodes = nodes.map(node => JSON.parse(JSON.stringify(node)));
  const sanitizedConnections = connections.map(connection => JSON.parse(JSON.stringify(connection)));
  const timestamp = new Date().toISOString();
  const hash = generateCanvasHash(sanitizedNodes, sanitizedConnections);

  const metadata: CanvasSerializationMetadata = {
    nodeCount: sanitizedNodes.length,
    connectionCount: sanitizedConnections.length,
    lastModified: timestamp,
    hash,
    ...(options.viewport ? { viewport: options.viewport } : {}),
    ...(options.zoom !== undefined ? { zoom: options.zoom } : {})
  };

  const canvas: FlowData = {
    nodes: sanitizedNodes,
    connections: sanitizedConnections,
    metadata: {
      ...options.existingMetadata,
      ...metadata
    }
  };

  return {
    canvas,
    metadata
  };
}

function generateCanvasHash(nodes: FlowNode[], connections: FlowConnection[]): string {
  const raw = JSON.stringify({ nodes, connections });
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash << 5) - hash + raw.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(16);
}
