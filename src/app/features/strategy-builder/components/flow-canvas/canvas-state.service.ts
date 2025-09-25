import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { FlowNode, FlowConnection } from './canvas/flow-types';
import { NodeTemplate } from './templates/node-templates';
import { NodeFactoryService } from './services/node-factory.service';

export interface CanvasState {
  nodes: FlowNode[];
  connections: FlowConnection[];
  selectedNode: FlowNode | null;
  selectedConnection: FlowConnection | null;
  zoomLevel: number;
  isGridVisible: boolean;
  isSnapEnabled: boolean;
  isAutoAlign: boolean;
  isConnecting: boolean;
  connectionStart: { nodeId: string; handle: string } | null;
}

@Injectable({
  providedIn: 'root'
})
export class CanvasStateService {
  private stateSubject = new BehaviorSubject<CanvasState>({
    nodes: [],
    connections: [],
    selectedNode: null,
    selectedConnection: null,
    zoomLevel: 100,
    isGridVisible: true,
    isSnapEnabled: true,
    isAutoAlign: true,
    isConnecting: false,
    connectionStart: null
  });

  public state$ = this.stateSubject.asObservable();

  // Node templates
  private nodeTemplates: NodeTemplate[] = [];
  private nodeFactory = inject(NodeFactoryService);

  constructor() {
    this.nodeFactory.templates$.subscribe(templates => {
      this.nodeTemplates = templates;
    });
  }

  // Getters
  getState(): CanvasState {
    return this.stateSubject.value;
  }

  getNodes(): FlowNode[] {
    return this.stateSubject.value.nodes;
  }

  getConnections(): FlowConnection[] {
    return this.stateSubject.value.connections;
  }

  getNodeTemplates(): NodeTemplate[] {
    return this.nodeTemplates;
  }

  // State updates
  updateState(updates: Partial<CanvasState>): void {
    const currentState = this.stateSubject.value;
    const newState = { ...currentState, ...updates };
    this.stateSubject.next(newState);
  }

  // Node operations
  addNode(type: FlowNode['type']): void {
    const node = this.nodeFactory.createNodeFromType(type, this.getNextNodePosition(), {
      id: this.generateId()
    });

    const currentState = this.stateSubject.value;
    const newNodes = [...currentState.nodes, node];
    this.updateState({ nodes: newNodes });
  }

  addNodeFromTemplate(template: NodeTemplate): void {
    const node = this.nodeFactory.createNodeFromTemplate(template, this.getNextNodePosition(), {
      id: this.generateId()
    });

    const currentState = this.stateSubject.value;
    const newNodes = [...currentState.nodes, node];
    this.updateState({ nodes: newNodes });
  }

  selectNode(node: FlowNode): void {
    const currentState = this.stateSubject.value;
    const updatedNodes = currentState.nodes.map(n => ({
      ...n,
      selected: n.id === node.id
    }));
    
    this.updateState({
      nodes: updatedNodes,
      selectedNode: node
    });
  }

  deleteSelectedNode(): void {
    const currentState = this.stateSubject.value;
    if (!currentState.selectedNode) return;

    // Remove connections to/from this node
    const updatedConnections = currentState.connections.filter(
      c => c.source !== currentState.selectedNode!.id && c.target !== currentState.selectedNode!.id
    );

    // Remove the node
    const updatedNodes = currentState.nodes.filter(n => n.id !== currentState.selectedNode!.id);
    
    this.updateState({
      nodes: updatedNodes,
      connections: updatedConnections,
      selectedNode: null
    });
  }

  // Connection operations
  startConnection(nodeId: string, handleType: 'input' | 'output'): void {
    this.updateState({
      isConnecting: true,
      connectionStart: { nodeId, handle: handleType }
    });
  }

  completeConnection(targetNodeId: string, handleType: 'input' | 'output'): void {
    const currentState = this.stateSubject.value;
    if (!currentState.isConnecting || !currentState.connectionStart) return;

    const sourceNodeId = currentState.connectionStart.nodeId;
    if (sourceNodeId === targetNodeId) return;

    // Validate connection direction
    if (currentState.connectionStart.handle === handleType) return;

    const sourceId = currentState.connectionStart.handle === 'output' ? sourceNodeId : targetNodeId;
    const targetId = currentState.connectionStart.handle === 'output' ? targetNodeId : sourceNodeId;

    // Check if connection already exists
    const existingConnection = currentState.connections.find(
      c => c.source === sourceId && c.target === targetId
    );
    if (existingConnection) return;

    const connection: FlowConnection = {
      id: this.generateId(),
      source: sourceId,
      target: targetId,
      sourceHandle: 'output',
      targetHandle: 'input'
    };

    const updatedConnections = [...currentState.connections, connection];
    this.updateState({
      connections: updatedConnections,
      isConnecting: false,
      connectionStart: null
    });
  }

  deleteConnection(connection: FlowConnection): void {
    const currentState = this.stateSubject.value;
    const updatedConnections = currentState.connections.filter(c => c.id !== connection.id);
    this.updateState({ connections: updatedConnections });
  }

  // View operations
  toggleGrid(): void {
    const currentState = this.stateSubject.value;
    this.updateState({ isGridVisible: !currentState.isGridVisible });
  }

  toggleSnap(): void {
    const currentState = this.stateSubject.value;
    this.updateState({ isSnapEnabled: !currentState.isSnapEnabled });
  }

  toggleAutoAlign(): void {
    const currentState = this.stateSubject.value;
    this.updateState({ isAutoAlign: !currentState.isAutoAlign });
  }

  setZoomLevel(level: number): void {
    this.updateState({ zoomLevel: level });
  }

  // Utility methods
  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private getNextNodePosition(): { x: number; y: number } {
    const currentState = this.stateSubject.value;
    if (currentState.nodes.length === 0) {
      return { x: 200, y: 150 };
    }

    const lastNode = currentState.nodes[currentState.nodes.length - 1];
    return {
      x: lastNode.position.x + 200,
      y: lastNode.position.y + Math.sin(currentState.nodes.length) * 100
    };
  }

  // default node data now provided via shared templates module

  // Canvas data management
  saveCanvas(): { nodes: FlowNode[], connections: FlowConnection[] } {
    const currentState = this.stateSubject.value;
    return {
      nodes: currentState.nodes,
      connections: currentState.connections
    };
  }

  loadCanvasData(data: { nodes: FlowNode[], connections: FlowConnection[] }): void {
    const updatedNodes = data.nodes.map(node => ({
      ...node,
      selected: false
    }));
    
    this.updateState({
      nodes: updatedNodes,
      connections: data.connections || [],
      selectedNode: null,
      selectedConnection: null
    });
  }

  clearCanvas(): void {
    this.updateState({
      nodes: [],
      connections: [],
      selectedNode: null,
      selectedConnection: null
    });
  }
}
