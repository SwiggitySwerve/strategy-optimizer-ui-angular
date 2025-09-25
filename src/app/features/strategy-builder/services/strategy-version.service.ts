import { Injectable } from '@angular/core';
import { FlowNode, FlowConnection } from '../components/flow-canvas/canvas/flow-types';
import { StrategyVersion, StrategyMetadata } from './strategy-state.types';

@Injectable({
  providedIn: 'root'
})
export class StrategyVersionService {

  /**
   * Create a new version of the strategy
   */
  createVersion(
    strategy: StrategyMetadata,
    nodes: FlowNode[],
    connections: FlowConnection[],
    canvasMetadata: Record<string, any> | null,
    changes: string[],
    existingVersions: StrategyVersion[] = []
  ): StrategyVersion {
    const version: StrategyVersion = {
      id: this.generateId(),
      name: `Version ${this.generateVersionNumber(existingVersions)}`,
      strategyId: strategy.id,
      version: this.generateVersionNumber(existingVersions),
      timestamp: new Date().toISOString(),
      author: strategy.author,
      changes,
      nodes: [...nodes],
      connections: [...connections],
      metadata: { ...strategy },
      canvasMetadata: canvasMetadata ? { ...canvasMetadata } : null,
      isCurrent: true
    };

    return version;
  }

  /**
   * Update existing versions to mark new one as current
   */
  updateVersionsWithNewCurrent(versions: StrategyVersion[], newVersion: StrategyVersion): StrategyVersion[] {
    const updatedVersions = versions.map(v => ({ ...v, isCurrent: false }));
    updatedVersions.push(newVersion);
    return updatedVersions;
  }

  /**
   * Load a specific version
   */
  loadVersion(version: StrategyVersion): {
    nodes: FlowNode[];
    connections: FlowConnection[];
    canvasMetadata: Record<string, any> | null;
    lastSavedAt: string;
  } {
    return {
      nodes: [...version.nodes],
      connections: [...version.connections],
      canvasMetadata: version.canvasMetadata ? { ...version.canvasMetadata } : null,
      lastSavedAt: version.timestamp
    };
  }

  /**
   * Get current version from versions array
   */
  getCurrentVersion(versions: StrategyVersion[]): StrategyVersion | null {
    return versions.find(v => v.isCurrent) || null;
  }

  /**
   * Get all versions sorted by timestamp (newest first)
   */
  getVersionsSorted(versions: StrategyVersion[]): StrategyVersion[] {
    return [...versions].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  /**
   * Get version by ID
   */
  getVersionById(versions: StrategyVersion[], versionId: string): StrategyVersion | null {
    return versions.find(v => v.id === versionId) || null;
  }

  /**
   * Delete a version
   */
  deleteVersion(versions: StrategyVersion[], versionId: string): StrategyVersion[] {
    return versions.filter(v => v.id !== versionId);
  }

  /**
   * Rename a version
   */
  renameVersion(versions: StrategyVersion[], versionId: string, newName: string): StrategyVersion[] {
    return versions.map(v => 
      v.id === versionId ? { ...v, name: newName } : v
    );
  }

  /**
   * Get version history for a strategy
   */
  getVersionHistory(versions: StrategyVersion[], strategyId: string): StrategyVersion[] {
    return versions
      .filter(v => v.strategyId === strategyId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  /**
   * Compare two versions
   */
  compareVersions(version1: StrategyVersion, version2: StrategyVersion): {
    nodeChanges: number;
    connectionChanges: number;
    metadataChanges: boolean;
  } {
    const nodeChanges = Math.abs(version1.nodes.length - version2.nodes.length);
    const connectionChanges = Math.abs(version1.connections.length - version2.connections.length);
    const metadataChanges = JSON.stringify(version1.metadata) !== JSON.stringify(version2.metadata);

    return {
      nodeChanges,
      connectionChanges,
      metadataChanges
    };
  }

  /**
   * Get version statistics
   */
  getVersionStatistics(versions: StrategyVersion[]): {
    totalVersions: number;
    currentVersion: StrategyVersion | null;
    oldestVersion: StrategyVersion | null;
    newestVersion: StrategyVersion | null;
    averageNodesPerVersion: number;
    averageConnectionsPerVersion: number;
  } {
    if (versions.length === 0) {
      return {
        totalVersions: 0,
        currentVersion: null,
        oldestVersion: null,
        newestVersion: null,
        averageNodesPerVersion: 0,
        averageConnectionsPerVersion: 0
      };
    }

    const sortedVersions = this.getVersionsSorted(versions);
    const currentVersion = this.getCurrentVersion(versions);
    const oldestVersion = sortedVersions[sortedVersions.length - 1];
    const newestVersion = sortedVersions[0];

    const totalNodes = versions.reduce((sum, v) => sum + v.nodes.length, 0);
    const totalConnections = versions.reduce((sum, v) => sum + v.connections.length, 0);

    return {
      totalVersions: versions.length,
      currentVersion,
      oldestVersion,
      newestVersion,
      averageNodesPerVersion: Math.round(totalNodes / versions.length),
      averageConnectionsPerVersion: Math.round(totalConnections / versions.length)
    };
  }

  /**
   * Generate a unique ID for a version
   */
  private generateId(): string {
    return `version-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Generate version number based on existing versions
   */
  private generateVersionNumber(existingVersions: StrategyVersion[]): string {
    const currentVersions = existingVersions.filter(v => v.isCurrent);
    const latestVersion = currentVersions
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];

    if (!latestVersion) return '1.0.0';

    const [major, minor, patch] = latestVersion.version.split('.').map(Number);
    return `${major}.${minor}.${patch + 1}`;
  }

  /**
   * Validate version data
   */
  validateVersion(version: StrategyVersion): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!version.id || typeof version.id !== 'string') {
      errors.push('Version ID is required and must be a string');
    }

    if (!version.name || typeof version.name !== 'string') {
      errors.push('Version name is required and must be a string');
    }

    if (!version.strategyId || typeof version.strategyId !== 'string') {
      errors.push('Strategy ID is required and must be a string');
    }

    if (!version.version || typeof version.version !== 'string') {
      errors.push('Version number is required and must be a string');
    }

    if (!version.timestamp || typeof version.timestamp !== 'string') {
      errors.push('Timestamp is required and must be a string');
    }

    if (!Array.isArray(version.nodes)) {
      errors.push('Nodes must be an array');
    }

    if (!Array.isArray(version.connections)) {
      errors.push('Connections must be an array');
    }

    if (!version.metadata || typeof version.metadata !== 'object') {
      errors.push('Metadata is required and must be an object');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}
