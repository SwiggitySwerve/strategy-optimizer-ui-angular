import { FlowNode, FlowConnection } from '../canvas/flow-types';

export interface CanvasDto {
  nodes?: any[];
  connections?: any[];
  metadata?: Record<string, any>;
}

export interface CanvasData {
  nodes: FlowNode[];
  connections: FlowConnection[];
  metadata?: Record<string, any>;
}

export class CanvasSerializer {
  static fromApi(dto?: CanvasDto | CanvasData | null): CanvasData {
    if (!dto) {
      return { nodes: [], connections: [] };
    }

    const rawNodes = Array.isArray(dto.nodes) ? dto.nodes : (Array.isArray((dto as CanvasData).nodes) ? (dto as CanvasData).nodes : []);
    const nodes = rawNodes
      .map((node: any, index: number) => this.toFlowNode(node, index))
      .filter((node): node is FlowNode => !!node);

    const rawConnections = Array.isArray(dto.connections)
      ? dto.connections
      : (Array.isArray((dto as CanvasData).connections) ? (dto as CanvasData).connections : []);

    const connections = rawConnections
      .map((connection: any, index: number) => this.toFlowConnection(connection, index))
      .filter((connection): connection is FlowConnection => !!connection);

    const metadata = dto && typeof dto.metadata === 'object' && dto.metadata !== null
      ? this.clone(dto.metadata)
      : undefined;

    return {
      nodes,
      connections,
      ...(metadata ? { metadata } : {})
    };
  }

  static normalize(input?: CanvasDto | CanvasData | null): CanvasData {
    return this.fromApi(input);
  }

  static toApi(data?: CanvasData | CanvasDto | null): { nodes: any[]; connections: any[]; metadata?: Record<string, any> } {
    const normalized = this.fromApi(data as any);
    const nodes = normalized.nodes.map(node => ({
      id: node.id,
      type: node.type,
      position: {
        x: node.position?.x ?? 0,
        y: node.position?.y ?? 0
      },
      data: this.clone(node.data || {}),
      label: node.label,
      description: node.description,
      connections: Array.isArray(node.connections) ? [...node.connections] : [],
      inputs: node.inputs ? this.clone(node.inputs) : undefined,
      outputs: node.outputs ? this.clone(node.outputs) : undefined,
      locked: node.locked ?? false,
      hidden: node.hidden ?? false,
      selected: node.selected ?? false,
      customColor: node.customColor,
      notes: node.notes
    }));

    const connections = normalized.connections.map((connection, index) => ({
      id: connection.id || `connection-${index + 1}`,
      source: connection.sourceId,
      target: connection.targetId,
      source_handle: connection.sourceHandle,
      target_handle: connection.targetHandle,
      animated: connection.animated ?? false
    }));

    const metadata = normalized.metadata ? this.clone(normalized.metadata) : undefined;

    return { nodes, connections, metadata };
  }

  private static toFlowNode(node: any, index: number): FlowNode | null {
    if (!node) {
      return null;
    }

    const rawPosition = node.position || { x: node.x, y: node.y };
    const position = {
      x: typeof rawPosition?.x === 'number' ? rawPosition.x : Number(rawPosition?.x ?? 0),
      y: typeof rawPosition?.y === 'number' ? rawPosition.y : Number(rawPosition?.y ?? 0)
    };

    return {
      id: String(node.id ?? `node-${index + 1}`),
      type: node.type || 'data',
      position,
      data: this.clone(node.data || {}),
      connections: Array.isArray(node.connections) ? [...node.connections] : [],
      label: node.label ?? node.name ?? node.data?.label,
      description: node.description,
      inputs: node.inputs ? this.clone(node.inputs) : undefined,
      outputs: node.outputs ? this.clone(node.outputs) : undefined,
      locked: node.locked ?? false,
      hidden: node.hidden ?? false,
      selected: node.selected ?? false,
      customColor: node.customColor,
      notes: node.notes
    };
  }

  private static toFlowConnection(connection: any, index: number): FlowConnection | null {
    if (!connection) {
      return null;
    }

    const sourceId = connection.sourceId || connection.source_id || connection.source;
    const targetId = connection.targetId || connection.target_id || connection.target;

    if (!sourceId || !targetId) {
      return null;
    }

    return {
      id: String(connection.id ?? `connection-${index + 1}`),
      sourceId: String(sourceId),
      targetId: String(targetId),
      sourceHandle: connection.sourceHandle || connection.source_handle,
      targetHandle: connection.targetHandle || connection.target_handle,
      animated: connection.animated ?? false
    };
  }

  private static clone<T>(value: T): T {
    try {
      return value === undefined ? value : JSON.parse(JSON.stringify(value));
    } catch {
      return value;
    }
  }
}
