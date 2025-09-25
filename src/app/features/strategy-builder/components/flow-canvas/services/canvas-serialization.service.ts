import { Injectable } from '@angular/core';
import { FlowNode, FlowConnection } from '../canvas/flow-types';
import { CanvasMetadata } from '../types/canvas.types';
import { CanvasSerializer } from '../utils/canvas-serializer';

export interface CanvasSerializationResult {
  nodes: FlowNode[];
  connections: FlowConnection[];
  metadata: CanvasMetadata;
}

@Injectable({
  providedIn: 'root'
})
export class CanvasSerializationService {

  /**
   * Serialize canvas data for storage
   */
  serialize(
    nodes: FlowNode[], 
    connections: FlowConnection[], 
    metadata: CanvasMetadata = {}
  ): CanvasSerializationResult {
    const serializedMetadata = {
      ...metadata,
      lastModified: new Date().toISOString(),
      viewport: metadata.viewport || { x: 0, y: 0 }
    };

    const payload = CanvasSerializer.normalize({
      nodes,
      connections,
      metadata: serializedMetadata
    });

    return {
      nodes: payload.nodes,
      connections: payload.connections,
      metadata: payload.metadata || {}
    };
  }

  /**
   * Deserialize canvas data from storage
   */
  deserialize(data: any): { nodes: FlowNode[]; connections: FlowConnection[]; metadata: CanvasMetadata } {
    return {
      nodes: data.nodes || [],
      connections: data.connections || [],
      metadata: data.metadata || {}
    };
  }

  /**
   * Extract catalog IDs from nodes for template loading
   */
  extractCatalogIds(nodes: any[] | undefined): string[] {
    if (!Array.isArray(nodes)) {
      return [];
    }

    const ids = new Set<string>();
    nodes.forEach(node => {
      const candidates = [
        node?.definitionId,
        node?.definition_id,
        node?.catalogId,
        node?.catalog_id,
        node?.templateId,
        node?.template_id,
        node?.nodeType,
        node?.type
      ];

      candidates.forEach(candidate => {
        if (typeof candidate === 'string' && candidate.trim()) {
          ids.add(candidate.trim());
        }
      });
    });

    return Array.from(ids);
  }

  /**
   * Create a deep copy of canvas data
   */
  deepCopy(nodes: FlowNode[], connections: FlowConnection[]): { nodes: FlowNode[]; connections: FlowConnection[] } {
    return {
      nodes: JSON.parse(JSON.stringify(nodes)),
      connections: JSON.parse(JSON.stringify(connections))
    };
  }

  /**
   * Validate serialized data structure
   */
  validateSerializedData(data: any): boolean {
    if (!data || typeof data !== 'object') {
      return false;
    }

    // Check if nodes is an array
    if (!Array.isArray(data.nodes)) {
      return false;
    }

    // Check if connections is an array
    if (!Array.isArray(data.connections)) {
      return false;
    }

    // Basic validation of node structure
    for (const node of data.nodes) {
      if (!node.id || !node.type || !node.position) {
        return false;
      }
    }

    // Basic validation of connection structure
    for (const connection of data.connections) {
      if (!connection.id || !connection.source || !connection.target) {
        return false;
      }
    }

    return true;
  }

  /**
   * Get canvas data summary for debugging
   */
  getCanvasSummary(nodes: FlowNode[], connections: FlowConnection[]): {
    nodeCount: number;
    connectionCount: number;
    nodeTypes: Record<string, number>;
    hasErrors: boolean;
  } {
    const nodeTypes: Record<string, number> = {};
    let hasErrors = false;

    nodes.forEach(node => {
      nodeTypes[node.type] = (nodeTypes[node.type] || 0) + 1;
      if (node.validationIssues?.some(issue => issue.type === 'error')) {
        hasErrors = true;
      }
    });

    return {
      nodeCount: nodes.length,
      connectionCount: connections.length,
      nodeTypes,
      hasErrors
    };
  }
}
