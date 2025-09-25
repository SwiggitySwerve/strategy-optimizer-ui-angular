import { Injectable } from '@angular/core';
import { FlowNode, FlowConnection } from '../components/flow-canvas/canvas/flow-types';
import { StrategyMetadata, StrategyVersion, StrategyExportData, StrategyImportResult } from './strategy-state.types';
import { CanvasSerializer } from '../components/flow-canvas/utils/canvas-serializer';

@Injectable({
  providedIn: 'root'
})
export class StrategySerializationService {

  /**
   * Export strategy to JSON string
   */
  exportStrategy(
    strategy: StrategyMetadata,
    nodes: FlowNode[],
    connections: FlowConnection[],
    canvasMetadata: Record<string, any> | null,
    versions: StrategyVersion[]
  ): string {
    const exportData: StrategyExportData = {
      metadata: strategy,
      nodes,
      connections,
      canvasMetadata,
      versions,
      exportedAt: new Date().toISOString()
    };

    return JSON.stringify(exportData, null, 2);
  }

  /**
   * Import strategy from JSON string
   */
  importStrategy(jsonData: string): StrategyImportResult {
    try {
      const importData = JSON.parse(jsonData);

      if (!importData.metadata || typeof importData.metadata !== 'object') {
        throw new Error('Invalid strategy format: missing or invalid metadata');
      }

      if (!Array.isArray(importData.nodes) || !Array.isArray(importData.connections)) {
        throw new Error('Invalid strategy format: missing or invalid nodes/connections');
      }

      const strategy: StrategyMetadata = {
        ...importData.metadata,
        id: this.generateId(), // Generate new ID to avoid conflicts
        updatedAt: new Date().toISOString()
      };

      const canvasMetadata =
        importData.canvasMetadata ??
        importData.canvas_metadata ??
        importData.canvas?.metadata ??
        importData.canvasData?.metadata ??
        importData.canvas_data?.metadata;

      const { nodes, connections, metadata } = this.deserializeCanvasData({
        nodes: importData.nodes,
        connections: importData.connections,
        metadata: canvasMetadata
      });

      const result: StrategyImportResult = { 
        strategy, 
        nodes, 
        connections 
      };

      if (metadata) {
        result.metadata = metadata;
      }

      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to import strategy: ${message}`);
    }
  }

  /**
   * Validate exported strategy data
   */
  validateExportData(data: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!data || typeof data !== 'object') {
      errors.push('Data must be an object');
      return { isValid: false, errors };
    }

    // Check required fields
    if (!data.metadata || typeof data.metadata !== 'object') {
      errors.push('Missing or invalid metadata');
    }

    if (!Array.isArray(data.nodes)) {
      errors.push('Missing or invalid nodes array');
    }

    if (!Array.isArray(data.connections)) {
      errors.push('Missing or invalid connections array');
    }

    if (!data.exportedAt || typeof data.exportedAt !== 'string') {
      errors.push('Missing or invalid exportedAt timestamp');
    }

    // Validate metadata structure
    if (data.metadata) {
      const requiredMetadataFields = ['id', 'name', 'version', 'createdAt', 'updatedAt'];
      requiredMetadataFields.forEach(field => {
        if (!data.metadata[field]) {
          errors.push(`Missing required metadata field: ${field}`);
        }
      });
    }

    // Validate nodes structure
    if (Array.isArray(data.nodes)) {
      data.nodes.forEach((node: any, index: number) => {
        if (!node.id || !node.type || !node.position) {
          errors.push(`Invalid node at index ${index}: missing required fields`);
        }
      });
    }

    // Validate connections structure
    if (Array.isArray(data.connections)) {
      data.connections.forEach((connection: any, index: number) => {
        if (!connection.id || !connection.source || !connection.target) {
          errors.push(`Invalid connection at index ${index}: missing required fields`);
        }
      });
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Serialize canvas data for storage
   */
  serializeCanvasData(
    nodes: FlowNode[],
    connections: FlowConnection[],
    metadata: Record<string, any> | null = null
  ): any {
    return CanvasSerializer.normalize({
      nodes,
      connections,
      metadata: metadata || undefined
    });
  }

  /**
   * Deserialize canvas data from storage
   */
  deserializeCanvasData(data: any): {
    nodes: FlowNode[];
    connections: FlowConnection[];
    metadata?: Record<string, any>;
  } {
    return {
      nodes: data.nodes || [],
      connections: data.connections || [],
      metadata: data.metadata
    };
  }

  /**
   * Create a deep copy of strategy data
   */
  deepCopyStrategy(
    strategy: StrategyMetadata,
    nodes: FlowNode[],
    connections: FlowConnection[],
    canvasMetadata: Record<string, any> | null
  ): {
    strategy: StrategyMetadata;
    nodes: FlowNode[];
    connections: FlowConnection[];
    canvasMetadata: Record<string, any> | null;
  } {
    return {
      strategy: JSON.parse(JSON.stringify(strategy)),
      nodes: JSON.parse(JSON.stringify(nodes)),
      connections: JSON.parse(JSON.stringify(connections)),
      canvasMetadata: canvasMetadata ? JSON.parse(JSON.stringify(canvasMetadata)) : null
    };
  }

  /**
   * Extract strategy summary for preview
   */
  extractStrategySummary(
    strategy: StrategyMetadata,
    nodes: FlowNode[],
    connections: FlowConnection[]
  ): {
    name: string;
    description: string;
    nodeCount: number;
    connectionCount: number;
    complexityScore: number;
    lastModified: string;
    tags: string[];
  } {
    return {
      name: strategy.name,
      description: strategy.description,
      nodeCount: nodes.length,
      connectionCount: connections.length,
      complexityScore: strategy.statistics.complexityScore,
      lastModified: strategy.updatedAt,
      tags: strategy.tags
    };
  }

  /**
   * Convert strategy to API format
   */
  toApiFormat(
    strategy: StrategyMetadata,
    nodes: FlowNode[],
    connections: FlowConnection[],
    canvasMetadata: Record<string, any> | null
  ): any {
    const normalizedCanvas = this.serializeCanvasData(nodes, connections, canvasMetadata);
    const canvasPayload = CanvasSerializer.toApi(normalizedCanvas);

    return {
      ...strategy,
      canvas_data: {
        nodes: canvasPayload.nodes,
        connections: canvasPayload.connections
      },
      canvas_metadata: canvasPayload.metadata && Object.keys(canvasPayload.metadata).length > 0 
        ? canvasPayload.metadata 
        : undefined
    };
  }

  /**
   * Convert from API format
   */
  fromApiFormat(apiStrategy: any): {
    strategy: StrategyMetadata;
    nodes: FlowNode[];
    connections: FlowConnection[];
    canvasMetadata: Record<string, any> | null;
  } {
    const strategy: StrategyMetadata = {
      id: apiStrategy.id,
      name: apiStrategy.name,
      description: apiStrategy.description || '',
      tags: apiStrategy.tags || [],
      category: apiStrategy.category || 'custom',
      author: apiStrategy.author || 'Anonymous',
      version: String(apiStrategy.version || '1.0.0'),
      createdAt: new Date(apiStrategy.created_at || apiStrategy.createdAt || Date.now()).toISOString(),
      updatedAt: new Date(apiStrategy.updated_at || apiStrategy.updatedAt || Date.now()).toISOString(),
      lastValidatedAt: apiStrategy.lastValidatedAt ? new Date(apiStrategy.lastValidatedAt).toISOString() : undefined,
      isValid: apiStrategy.isValid || false,
      validationScore: apiStrategy.validationScore || 0,
      thumbnail: apiStrategy.thumbnail,
      permissions: {
        isPublic: apiStrategy.isPublic || false,
        allowedUsers: apiStrategy.allowedUsers || [],
        canEdit: apiStrategy.canEdit !== false,
        canDelete: apiStrategy.canDelete !== false
      },
      statistics: {
        nodeCount: apiStrategy.nodeCount || 0,
        connectionCount: apiStrategy.connectionCount || 0,
        complexityScore: apiStrategy.complexityScore || 0,
        estimatedExecutionTime: apiStrategy.estimatedExecutionTime || 0
      }
    };

    const canvasData = apiStrategy.canvas_data || apiStrategy.canvasData || {};
    const canvasMetadata = apiStrategy.canvas_metadata || apiStrategy.canvasMetadata || null;

    return {
      strategy,
      nodes: canvasData.nodes || [],
      connections: canvasData.connections || [],
      canvasMetadata
    };
  }

  /**
   * Generate a unique ID
   */
  private generateId(): string {
    return `strategy-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
