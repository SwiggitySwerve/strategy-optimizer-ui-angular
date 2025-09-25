import { FlowConnection, FlowData, FlowNode } from '../../store/app.state';

export type PortDirection = 'input' | 'output';

export interface CanvasPort {
  id: string;
  label: string;
  direction: PortDirection;
  capacity?: number;
  dataType?: string;
  required?: boolean;
  connected?: boolean;
  metadata?: Record<string, any>;
}

export interface CanvasNodePosition {
  x: number;
  y: number;
}

export interface CanvasNode {
  id: string;
  type: string;
  label: string;
  position: CanvasNodePosition;
  data: Record<string, any>;
  inputs: CanvasPort[];
  outputs: CanvasPort[];
  width?: number;
  height?: number;
}

export interface CanvasEdge {
  id: string;
  source: string;
  target: string;
  sourcePort?: string;
  targetPort?: string;
  animated?: boolean;
}

export interface CanvasViewport {
  zoom: number;
  offsetX: number;
  offsetY: number;
}

export interface CanvasSnapshot {
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  metadata?: Record<string, any>;
  label?: string;
}

export interface PortSelection {
  nodeId: string;
  portId?: string;
  direction: PortDirection;
}

export interface CanvasSelection {
  nodeIds: string[];
  edgeIds: string[];
  activePort?: PortSelection | null;
}

export type CanvasChange = CanvasSnapshot;

export function mapFlowNodeToCanvasNode(node: FlowNode): CanvasNode {
  const inputs = extractPorts(node, 'input');
  const outputs = extractPorts(node, 'output');

  return {
    id: node.id,
    type: node.type,
    label: node.label || node.data?.['label'] || node.type,
    position: node.position ?? { x: 0, y: 0 },
    data: node.data ?? {},
    inputs,
    outputs,
    width: (node as any).width ?? node.data?.['width'],
    height: (node as any).height ?? node.data?.['height']
  };
}

export function mapCanvasNodeToFlowNode(node: CanvasNode): FlowNode {
  const inputs = node.inputs.map((port) => mapCanvasPortToFlowPort(port, 'input'));
  const outputs = node.outputs.map((port) => mapCanvasPortToFlowPort(port, 'output'));

  const flowNode: FlowNode = {
    id: node.id,
    type: node.type,
    label: node.label,
    position: node.position,
    data: {
      ...node.data,
      inputs,
      outputs
    },
    inputs,
    outputs
  } as FlowNode;

  return flowNode;
}

export function mapFlowConnectionToCanvasEdge(connection: FlowConnection): CanvasEdge {
  return {
    id: connection.id ?? `${connection.source}-${connection.target}`,
    source: connection.source,
    target: connection.target,
    sourcePort: connection.sourceHandle,
    targetPort: connection.targetHandle,
    animated: connection.animated
  };
}

export function mapCanvasEdgeToFlowConnection(edge: CanvasEdge): FlowConnection {
  return {
    id: edge.id,
    source: edge.source,
    target: edge.target,
    sourceHandle: edge.sourcePort,
    targetHandle: edge.targetPort,
    animated: edge.animated
  };
}

export function mapFlowDataToCanvasSnapshot(flow: FlowData | null | undefined): CanvasSnapshot {
  if (!flow) {
    return { nodes: [], edges: [] };
  }

  const edges = (flow.connections ?? []).map(mapFlowConnectionToCanvasEdge);
  const connectedInputs = new Set<string>();
  const connectedOutputs = new Set<string>();

  for (const edge of edges) {
    const inputKey = buildPortKey(edge.target, edge.targetPort);
    const outputKey = buildPortKey(edge.source, edge.sourcePort);
    if (inputKey) {
      connectedInputs.add(inputKey);
    }
    if (outputKey) {
      connectedOutputs.add(outputKey);
    }
  }

  const nodes = (flow.nodes ?? []).map((flowNode) => {
    const canvasNode = mapFlowNodeToCanvasNode(flowNode);
    return {
      ...canvasNode,
      inputs: canvasNode.inputs.map((port) => {
        const key = buildPortKey(canvasNode.id, port.id);
        const hasConnection = key ? connectedInputs.has(key) : false;
        return {
          ...port,
          connected: hasConnection || port.connected === true
        };
      }),
      outputs: canvasNode.outputs.map((port) => {
        const key = buildPortKey(canvasNode.id, port.id);
        const hasConnection = key ? connectedOutputs.has(key) : false;
        return {
          ...port,
          connected: hasConnection || port.connected === true
        };
      })
    };
  });

  return {
    nodes,
    edges,
    metadata: flow.metadata ?? {}
  };
}

export function mapCanvasSnapshotToFlowData(snapshot: CanvasSnapshot): FlowData {
  const inputConnections = new Set<string>();
  const outputConnections = new Set<string>();

  for (const edge of snapshot.edges) {
    const inputKey = buildPortKey(edge.target, edge.targetPort);
    const outputKey = buildPortKey(edge.source, edge.sourcePort);
    if (inputKey) {
      inputConnections.add(inputKey);
    }
    if (outputKey) {
      outputConnections.add(outputKey);
    }
  }

  const normalizedNodes = snapshot.nodes.map((node) => ({
    ...node,
    inputs: node.inputs.map((port) => {
      const key = buildPortKey(node.id, port.id);
      const connected = key ? inputConnections.has(key) : false;
      return connected !== (port.connected === true)
        ? { ...port, connected }
        : port;
    }),
    outputs: node.outputs.map((port) => {
      const key = buildPortKey(node.id, port.id);
      const connected = key ? outputConnections.has(key) : false;
      return connected !== (port.connected === true)
        ? { ...port, connected }
        : port;
    })
  }));

  const nodes = normalizedNodes.map(mapCanvasNodeToFlowNode);
  const connections = snapshot.edges.map(mapCanvasEdgeToFlowConnection);

  if (connections.length) {
    const map = new Map<string, string[]>();
    for (const connection of connections) {
      const list = map.get(connection.source) ?? [];
      list.push(connection.target);
      map.set(connection.source, list);
    }

    for (const node of nodes) {
      (node as any).connections = map.get(node.id) ?? [];
    }
  }

  return {
    nodes,
    connections,
    metadata: snapshot.metadata ?? {}
  };
}

function extractPorts(node: FlowNode, direction: PortDirection): CanvasPort[] {
  const key = direction === 'input' ? 'inputs' : 'outputs';
  const ports = (node as any)[key] || node.data?.[key] || [];

  return Array.isArray(ports)
    ? ports.map((port: any, index: number) => {
        const id = port?.id ?? `${key}-${index}`;
        const label = port?.label ?? port?.name ?? `${direction === 'input' ? 'In' : 'Out'} ${index + 1}`;
        let capacity = typeof port?.capacity === 'number' ? port.capacity : undefined;
        if (capacity == null) {
          if (typeof port?.maxConnections === 'number') {
            capacity = port.maxConnections;
          } else if (typeof port?.maxConnections === 'string') {
            const parsed = Number(port.maxConnections);
            capacity = Number.isNaN(parsed) ? undefined : parsed;
          }
        }
        if (capacity == null && port?.multiple === true) {
          capacity = -1;
        }
        const dataType = typeof port?.dataType === 'string' ? port.dataType : port?.datatype;
        const required = typeof port?.required === 'boolean' ? port.required : undefined;
        const connected = typeof port?.connected === 'boolean' ? port.connected : undefined;
        const metadata = extractPortMetadata(port);

        return {
          id,
          label,
          direction,
          capacity,
          dataType,
          required,
          connected,
          metadata
        };
      })
    : [];
}

function mapCanvasPortToFlowPort(port: CanvasPort, direction: PortDirection): Record<string, any> {
  const metadataName = typeof port.metadata?.name === 'string' ? port.metadata!.name : undefined;

  const payload: Record<string, any> = {
    id: port.id,
    label: port.label,
    name: metadataName ?? port.label,
    direction,
    type: direction
  };

  if (typeof port.capacity === 'number') {
    payload.capacity = port.capacity;
    if (port.capacity < 0 || port.capacity > 1) {
      payload.multiple = true;
      if (port.capacity >= 0) {
        payload.maxConnections = port.capacity;
      }
    }
  }

  if (port.dataType) {
    payload.dataType = port.dataType;
    payload.datatype = port.dataType;
  }

  if (typeof port.required === 'boolean') {
    payload.required = port.required;
  }

  if (typeof port.connected === 'boolean') {
    payload.connected = port.connected;
  }

  if (port.metadata) {
    payload.metadata = cloneValue(port.metadata);
    for (const [key, value] of Object.entries(port.metadata)) {
      if (value === undefined) {
        continue;
      }
      if (payload[key] === undefined && key !== 'id' && key !== 'label' && key !== 'direction') {
        payload[key] = cloneValue(value);
      }
    }
  }

  return payload;
}

function extractPortMetadata(port: any): Record<string, any> | undefined {
  if (!port) {
    return undefined;
  }

  const baseMetadata: Record<string, any> = port.metadata && typeof port.metadata === 'object' && !Array.isArray(port.metadata)
    ? (cloneValue(port.metadata) as Record<string, any>)
    : {};

  const omitKeys = new Set([
    'id',
    'label',
    'name',
    'direction',
    'type',
    'capacity',
    'maxConnections',
    'multiple',
    'dataType',
    'datatype',
    'required',
    'connected',
    'metadata'
  ]);

  for (const [key, value] of Object.entries(port)) {
    if (omitKeys.has(key) || value === undefined) {
      continue;
    }
    if (Array.isArray(value)) {
      baseMetadata[key] = value.map((entry) => cloneValue(entry));
      continue;
    }
    if (typeof value === 'object' && value !== null) {
      baseMetadata[key] = cloneValue(value);
      continue;
    }
    baseMetadata[key] = value;
  }

  if (!Object.keys(baseMetadata).length) {
    return undefined;
  }

  return baseMetadata;
}

function buildPortKey(nodeId: string | undefined, portId: string | undefined): string | undefined {
  if (!nodeId) {
    return undefined;
  }

  return `${nodeId}:${portId ?? ''}`;
}

function cloneValue<T>(value: T): T {
  if (value === undefined || value === null) {
    return value;
  }

  if (typeof value === 'object') {
    try {
      return JSON.parse(JSON.stringify(value));
    } catch {
      return value;
    }
  }

  return value;
}
