import { FlowNode, FlowConnection, FlowNodeIO } from '../canvas/flow-types';

export interface CanvasDeserializationPayload {
  nodes?: unknown[];
  connections?: unknown[];
  metadata?: Record<string, unknown> | null;
}

export interface CanvasDeserializationResult {
  nodes: FlowNode[];
  connections: FlowConnection[];
  metadata?: Record<string, unknown>;
}

/**
 * CanvasSerializer provides utilities for normalizing canvas payloads that may come from
 * external APIs or legacy exports. The goal is to coerce the data into the canonical
 * FlowNode/FlowConnection shapes used by the Angular builder.
 */
export class CanvasSerializer {
  deserialize(payload: CanvasDeserializationPayload | null | undefined): CanvasDeserializationResult {
    const nodes = Array.isArray(payload?.nodes)
      ? payload!.nodes
          .map(node => this.normalizeNode(node))
          .filter((node): node is FlowNode => node !== null)
      : [];

    const connections = Array.isArray(payload?.connections)
      ? payload!.connections
          .map(connection => this.normalizeConnection(connection))
          .filter((connection): connection is FlowConnection => connection !== null)
      : [];

    const metadata = this.normalizeMetadata(payload?.metadata);

    return { nodes, connections, ...(metadata ? { metadata } : {}) };
  }

  private normalizeNode(raw: unknown): FlowNode | null {
    if (!raw || typeof raw !== 'object') {
      return null;
    }

    const candidate = raw as Record<string, unknown>;
    const id = this.coerceId(candidate['id'] ?? candidate['nodeId'] ?? candidate['uuid']);
    if (!id) {
      return null;
    }

    const rawData = (candidate['data'] && typeof candidate['data'] === 'object')
      ? (candidate['data'] as Record<string, unknown>)
      : {};
    const sanitizedData = this.cloneWithoutFunctions(rawData);

    const positionSource = this.pickPosition(candidate['position'], candidate);
    const position = {
      x: this.coerceNumber(positionSource?.x),
      y: this.coerceNumber(positionSource?.y)
    };

    const type = this.coerceNodeType(
      candidate['type'],
      candidate['nodeType'],
      sanitizedData['nodeType']
    );

    const label = this.coerceLabel(
      candidate['label'],
      sanitizedData['label'],
      candidate['name'],
      sanitizedData['name']
    );

    const description = this.coerceString(candidate['description'], sanitizedData['description']);

    const inputs = this.normalizePins(candidate['inputs'] ?? sanitizedData['inputs'], 'input');
    const outputs = this.normalizePins(candidate['outputs'] ?? sanitizedData['outputs'], 'output');
    const connections = this.normalizeConnectionIds(candidate['connections'] ?? sanitizedData['connections']);

    // Remove arrays we've normalized from the node data payload to avoid duplication.
    if (sanitizedData && typeof sanitizedData === 'object') {
      delete sanitizedData['inputs'];
      delete sanitizedData['outputs'];
      delete sanitizedData['connections'];
    }

    const node: FlowNode = {
      id,
      type,
      position,
      data: sanitizedData,
      connections
    };

    if (label !== undefined) node.label = label;
    if (description !== undefined) node.description = description;
    if (inputs) node.inputs = inputs;
    if (outputs) node.outputs = outputs;

    const selected = this.coerceBoolean(candidate['selected']);
    if (selected !== undefined) node.selected = selected;

    const locked = this.coerceBoolean(candidate['locked'], sanitizedData['locked']);
    if (locked !== undefined) node.locked = locked;

    const hidden = this.coerceBoolean(candidate['hidden'], sanitizedData['hidden']);
    if (hidden !== undefined) node.hidden = hidden;

    const customColor = this.coerceString(candidate['customColor'], sanitizedData['customColor']);
    if (customColor !== undefined) node.customColor = customColor;

    const notes = this.coerceString(candidate['notes'], sanitizedData['notes']);
    if (notes !== undefined) node.notes = notes;

    return node;
  }

  private normalizeConnection(raw: unknown): FlowConnection | null {
    if (!raw || typeof raw !== 'object') {
      return null;
    }

    const candidate = raw as Record<string, unknown>;
    const sourceId = this.coerceId(
      candidate['sourceId'] ??
      candidate['source'] ??
      candidate['from'] ??
      candidate['source_id'] ??
      candidate['fromId']
    );
    const targetId = this.coerceId(
      candidate['targetId'] ??
      candidate['target'] ??
      candidate['to'] ??
      candidate['target_id'] ??
      candidate['toId']
    );

    if (!sourceId || !targetId) {
      return null;
    }

    const sourceHandle = this.coerceOptionalId(
      candidate['sourceHandle'] ??
      candidate['source_handle'] ??
      candidate['sourceHandleId'] ??
      candidate['fromHandle'] ??
      candidate['output']
    );
    const targetHandle = this.coerceOptionalId(
      candidate['targetHandle'] ??
      candidate['target_handle'] ??
      candidate['targetHandleId'] ??
      candidate['toHandle'] ??
      candidate['input']
    );

    const connectionId = this.coerceId(candidate['id'])
      ?? `${sourceId}-${sourceHandle ?? 'output'}-${targetId}-${targetHandle ?? 'input'}`;

    const connection: FlowConnection = {
      id: connectionId,
      source: sourceId,
      target: targetId,
      ...(sourceHandle ? { sourceHandle } : {}),
      ...(targetHandle ? { targetHandle } : {})
    };

    const animated = this.coerceBoolean(candidate['animated']);
    if (animated !== undefined) {
      connection.animated = animated;
    }

    return connection;
  }

  private normalizePins(value: unknown, kind: 'input' | 'output'): FlowNodeIO[] | undefined {
    if (!Array.isArray(value)) {
      return undefined;
    }

    const normalized: FlowNodeIO[] = [];
    for (const entry of value) {
      if (!entry || typeof entry !== 'object') {
        continue;
      }

      const pin = entry as Record<string, unknown>;
      const id = this.coerceId(pin['id'] ?? pin['handleId'] ?? pin['uuid'] ?? pin['name']);
      if (!id) {
        continue;
      }

      const label = this.coerceLabel(pin['label'], pin['name']);
      const dataType = this.coerceString(pin['dataType'], pin['type']);
      const required = this.coerceBoolean(pin['required']);
      const connected = this.coerceBoolean(pin['connected'], pin['isConnected']);

      const normalizedPin: FlowNodeIO = {
        id,
        label: label ?? id,
        type: kind,
      };

      if (dataType !== undefined) normalizedPin.dataType = dataType;
      if (required !== undefined) normalizedPin.required = required;
      if (connected !== undefined) normalizedPin.connected = connected;

      normalized.push(normalizedPin);
    }

    return normalized.length > 0 ? normalized : undefined;
  }

  private normalizeConnectionIds(value: unknown): string[] {
    if (!Array.isArray(value)) {
      return [];
    }

    const seen = new Set<string>();
    for (const entry of value) {
      const id = this.coerceId(entry);
      if (id) {
        seen.add(id);
      }
    }

    return Array.from(seen);
  }

  private normalizeMetadata(value: Record<string, unknown> | null | undefined): Record<string, unknown> | undefined {
    if (!value || typeof value !== 'object') {
      return undefined;
    }

    const sanitized = this.cloneWithoutFunctions(value);
    return Object.keys(sanitized).length > 0 ? sanitized : undefined;
  }

  private pickPosition(position: unknown, fallback: Record<string, unknown>): { x: unknown; y: unknown } {
    if (position && typeof position === 'object') {
      const posRecord = position as Record<string, unknown>;
      return { x: posRecord['x'], y: posRecord['y'] };
    }

    return {
      x: (fallback['x'] !== undefined ? fallback['x'] : fallback['left']),
      y: (fallback['y'] !== undefined ? fallback['y'] : fallback['top'])
    };
  }

  private coerceId(value: unknown): string | null {
    if (value === undefined || value === null) {
      return null;
    }

    if (typeof value === 'string') {
      const trimmed = value.trim();
      return trimmed.length > 0 ? trimmed : null;
    }

    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }

    return null;
  }

  private coerceOptionalId(value: unknown): string | undefined {
    const id = this.coerceId(value);
    return id === null ? undefined : id;
  }

  private coerceNumber(value: unknown): number {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }

    if (typeof value === 'string') {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }

    return 0;
  }

  private coerceBoolean(...values: Array<unknown>): boolean | undefined {
    for (const value of values) {
      if (value === undefined || value === null) {
        continue;
      }
      if (typeof value === 'boolean') {
        return value;
      }
      if (value === 'true' || value === 'false') {
        return value === 'true';
      }
      if (typeof value === 'number') {
        return value !== 0;
      }
    }
    return undefined;
  }

  private coerceString(...values: Array<unknown>): string | undefined {
    for (const value of values) {
      if (typeof value === 'string') {
        const trimmed = value.trim();
        if (trimmed.length > 0) {
          return trimmed;
        }
      }
      if (typeof value === 'number' && Number.isFinite(value)) {
        return String(value);
      }
    }
    return undefined;
  }

  private coerceLabel(...values: Array<unknown>): string | undefined {
    const label = this.coerceString(...values);
    return label;
  }

  private coerceNodeType(...values: Array<unknown>): FlowNode['type'] {
    for (const value of values) {
      if (typeof value === 'string') {
        const trimmed = value.trim();
        if (trimmed.length > 0) {
          return trimmed as FlowNode['type'];
        }
      }
    }
    return 'utility';
  }

  private cloneWithoutFunctions<T>(value: T): T {
    if (Array.isArray(value)) {
      return value.map(item => this.cloneWithoutFunctions(item)) as unknown as T;
    }

    if (value && typeof value === 'object') {
      const result: Record<string, unknown> = {};
      for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
        if (typeof entry === 'function') {
          continue;
        }
        const cloned = this.cloneWithoutFunctions(entry);
        if (cloned !== undefined) {
          result[key] = cloned;
        }
      }
      return result as unknown as T;
    }

    return value;
  }

  /**
   * Normalize canvas data to ensure it has the correct structure
   */
  static normalize(payload: any): any {
    const serializer = new CanvasSerializer();
    return serializer.deserialize(payload);
  }

  static toApi(payload: any): any {
    const serializer = new CanvasSerializer();
    return serializer.deserialize(payload);
  }
}
