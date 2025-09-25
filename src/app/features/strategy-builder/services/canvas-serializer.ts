import { FlowConnection, FlowNode, FlowNodeIO } from '../components/flow-canvas/canvas/flow-types';

export interface CanvasNormalizationSource {
  nodes?: unknown[] | null;
  connections?: unknown[] | null;
  metadataSources?: Array<Record<string, any> | null | undefined>;
}

export interface CanvasNormalizationResult {
  nodes: FlowNode[];
  connections: FlowConnection[];
  metadata?: Record<string, any>;
}

export class CanvasSerializer {
  static normalize(source: CanvasNormalizationSource): CanvasNormalizationResult {
    const normalizedNodes = Array.isArray(source.nodes)
      ? source.nodes
          .map((node, index) => this.normalizeNode(node, index))
          .filter((node): node is FlowNode => !!node)
      : [];

    const normalizedConnections = Array.isArray(source.connections)
      ? source.connections
          .map((connection, index) => this.normalizeConnection(connection, index))
          .filter((connection): connection is FlowConnection => !!connection)
      : [];

    const metadata = this.mergeMetadata(source.metadataSources || []);

    return metadata
      ? { nodes: normalizedNodes, connections: normalizedConnections, metadata }
      : { nodes: normalizedNodes, connections: normalizedConnections };
  }

  private static normalizeNode(raw: unknown, index: number): FlowNode | null {
    if (!raw || typeof raw !== 'object') {
      return null;
    }

    const candidateId =
      (raw as any).id ??
      (raw as any).node_id ??
      (raw as any).nodeId ??
      (raw as any).uuid ??
      (raw as any).key ??
      index;

    if (candidateId === undefined || candidateId === null || candidateId === '') {
      return null;
    }

    const id = String(candidateId);
    const type = this.normalizeNodeType((raw as any).type ?? (raw as any).category ?? (raw as any).nodeType);
    const position = this.normalizePosition((raw as any).position);

    const node: FlowNode = {
      id,
      type,
      position,
      data: this.cloneData((raw as any).data),
      connections: Array.isArray((raw as any).connections)
        ? (raw as any).connections
            .map((connection: unknown) => String(connection))
            .filter(connection => connection.length > 0)
        : []
    };

    if (typeof (raw as any).label === 'string') {
      node.label = (raw as any).label;
    }

    if (typeof (raw as any).description === 'string') {
      node.description = (raw as any).description;
    }

    if (Array.isArray((raw as any).inputs)) {
      const normalizedInputs = (raw as any).inputs
        .map((input: unknown) => this.normalizePin(input, 'input'))
        .filter((pin): pin is FlowNodeIO => !!pin);

      if (normalizedInputs.length > 0) {
        node.inputs = normalizedInputs;
      }
    }

    if (Array.isArray((raw as any).outputs)) {
      const normalizedOutputs = (raw as any).outputs
        .map((output: unknown) => this.normalizePin(output, 'output'))
        .filter((pin): pin is FlowNodeIO => !!pin);

      if (normalizedOutputs.length > 0) {
        node.outputs = normalizedOutputs;
      }
    }

    if (typeof (raw as any).locked === 'boolean') {
      node.locked = (raw as any).locked;
    }

    if (typeof (raw as any).hidden === 'boolean') {
      node.hidden = (raw as any).hidden;
    }

    if (typeof (raw as any).selected === 'boolean') {
      node.selected = (raw as any).selected;
    }

    if (typeof (raw as any).customColor === 'string') {
      node.customColor = (raw as any).customColor;
    }

    if (typeof (raw as any).notes === 'string') {
      node.notes = (raw as any).notes;
    }

    return node;
  }

  private static normalizeConnection(raw: unknown, index: number): FlowConnection | null {
    if (!raw || typeof raw !== 'object') {
      return null;
    }

    const sourceCandidate =
      (raw as any).sourceId ??
      (raw as any).source ??
      (raw as any).from ??
      (raw as any).source_id;
    const targetCandidate =
      (raw as any).targetId ??
      (raw as any).target ??
      (raw as any).to ??
      (raw as any).target_id;

    if (!sourceCandidate || !targetCandidate) {
      return null;
    }

    const sourceId = String(sourceCandidate);
    const targetId = String(targetCandidate);
    const idCandidate =
      (raw as any).id ??
      (raw as any).connection_id ??
      `${sourceId}-${this.safeHandle((raw as any).sourceHandle ?? (raw as any).source_handle)}-${targetId}-${this.safeHandle(
        (raw as any).targetHandle ?? (raw as any).target_handle
      )}` ??
      `connection-${index}`;

    const connection: FlowConnection = {
      id: String(idCandidate),
      source: sourceId,
      target: targetId
    };

    const sourceHandle =
      (raw as any).sourceHandle ??
      (raw as any).source_handle ??
      (raw as any).fromHandle ??
      (raw as any).from_handle;

    if (sourceHandle !== undefined && sourceHandle !== null && sourceHandle !== '') {
      connection.sourceHandle = String(sourceHandle);
    }

    const targetHandle =
      (raw as any).targetHandle ??
      (raw as any).target_handle ??
      (raw as any).toHandle ??
      (raw as any).to_handle;

    if (targetHandle !== undefined && targetHandle !== null && targetHandle !== '') {
      connection.targetHandle = String(targetHandle);
    }

    if (typeof (raw as any).animated === 'boolean') {
      connection.animated = (raw as any).animated;
    }

    return connection;
  }

  private static normalizePin(raw: unknown, type: 'input' | 'output'): FlowNodeIO | null {
    if (!raw || typeof raw !== 'object') {
      return null;
    }

    const idCandidate =
      (raw as any).id ??
      (raw as any).pinId ??
      (raw as any).handle ??
      (raw as any).name ??
      (raw as any).key;

    if (idCandidate === undefined || idCandidate === null || idCandidate === '') {
      return null;
    }

    const labelCandidate = (raw as any).label ?? (raw as any).name ?? idCandidate;
    const pin: FlowNodeIO = {
      id: String(idCandidate),
      label: String(labelCandidate),
      type
    };

    const dataTypeCandidate = (raw as any).dataType ?? (raw as any).type ?? (raw as any).kind;
    if (dataTypeCandidate !== undefined && dataTypeCandidate !== null && dataTypeCandidate !== '') {
      pin.dataType = String(dataTypeCandidate);
    }

    if (typeof (raw as any).required === 'boolean') {
      pin.required = (raw as any).required;
    }

    if (typeof (raw as any).connected === 'boolean') {
      pin.connected = (raw as any).connected;
    }

    return pin;
  }

  private static normalizeNodeType(type: unknown): FlowNode['type'] {
    const value = typeof type === 'string' ? type.toLowerCase() : '';

    switch (value) {
      case 'data':
      case 'data-sources':
      case 'data_source':
      case 'data-source':
      case 'source':
      case 'price-data':
        return 'data';
      case 'indicator':
      case 'indicators':
      case 'technical':
      case 'technical-indicator':
        return 'indicator';
      case 'condition':
      case 'conditions':
      case 'logic':
      case 'conditional':
        return 'condition';
      case 'action':
      case 'actions':
      case 'trade':
      case 'trading':
      case 'order':
      case 'signal':
        return 'action';
      case 'utility':
      case 'utilities':
      case 'helper':
        return 'utility';
      case 'subgraph':
      case 'sub-graph':
      case 'group':
        return 'subgraph';
      default:
        return 'utility';
    }
  }

  private static normalizePosition(position: unknown): { x: number; y: number } {
    if (position && typeof position === 'object') {
      const x = this.normalizeCoordinate((position as any).x ?? (position as any).left);
      const y = this.normalizeCoordinate((position as any).y ?? (position as any).top);
      return { x, y };
    }

    return { x: 0, y: 0 };
  }

  private static normalizeCoordinate(value: unknown): number {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  private static cloneData(data: unknown): Record<string, any> {
    if (!data || typeof data !== 'object') {
      return {};
    }

    try {
      return JSON.parse(JSON.stringify(data));
    } catch {
      return { ...(data as Record<string, any>) };
    }
  }

  private static mergeMetadata(sources: Array<Record<string, any> | null | undefined>): Record<string, any> | undefined {
    const merged = sources
      .filter((meta): meta is Record<string, any> => !!meta && typeof meta === 'object')
      .reduce((acc, meta) => ({ ...acc, ...this.cloneData(meta) }), {} as Record<string, any>);

    return Object.keys(merged).length > 0 ? merged : undefined;
  }

  private static safeHandle(handle: unknown): string {
    if (handle === undefined || handle === null) {
      return '';
    }

    const value = String(handle);
    return value.length > 0 ? value : '';
  }
}
