import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest } from 'rxjs';
import { map, distinctUntilChanged } from 'rxjs/operators';
import { FlowNode, FlowConnection } from '../canvas/flow-types';
import { CanvasState, ConnectionStart } from '../types/canvas.types';

@Injectable({
  providedIn: 'root'
})
export class CanvasStateService {
  private state$ = new BehaviorSubject<CanvasState>({
    nodes: [],
    connections: [],
    selectedNode: null,
    selectedConnection: null,
    isConnecting: false,
    connectionStart: null
  });

  // Public observables
  get state(): Observable<CanvasState> {
    return this.state$.asObservable();
  }

  get nodes(): Observable<FlowNode[]> {
    return this.state$.pipe(
      map(state => state.nodes),
      distinctUntilChanged()
    );
  }

  get connections(): Observable<FlowConnection[]> {
    return this.state$.pipe(
      map(state => state.connections),
      distinctUntilChanged()
    );
  }

  get selectedNode(): Observable<FlowNode | null> {
    return this.state$.pipe(
      map(state => state.selectedNode),
      distinctUntilChanged()
    );
  }

  get selectedConnection(): Observable<FlowConnection | null> {
    return this.state$.pipe(
      map(state => state.selectedConnection),
      distinctUntilChanged()
    );
  }

  get isConnecting(): Observable<boolean> {
    return this.state$.pipe(
      map(state => state.isConnecting),
      distinctUntilChanged()
    );
  }

  get connectionStart(): Observable<ConnectionStart | null> {
    return this.state$.pipe(
      map(state => state.connectionStart),
      distinctUntilChanged()
    );
  }

  // Combined observables
  get canvasData(): Observable<{ nodes: FlowNode[]; connections: FlowConnection[] }> {
    return combineLatest([this.nodes, this.connections]).pipe(
      map(([nodes, connections]) => ({ nodes, connections }))
    );
  }

  get currentState(): CanvasState {
    return this.state$.value;
  }

  // State management methods
  setNodes(nodes: FlowNode[]): void {
    const currentState = this.currentState;
    this.state$.next({
      ...currentState,
      nodes: [...nodes]
    });
  }

  setConnections(connections: FlowConnection[]): void {
    const currentState = this.currentState;
    this.state$.next({
      ...currentState,
      connections: [...connections]
    });
  }

  addNode(node: FlowNode): void {
    const currentState = this.currentState;
    this.state$.next({
      ...currentState,
      nodes: [...currentState.nodes, node]
    });
  }

  removeNode(nodeId: string): void {
    const currentState = this.currentState;
    const filteredNodes = currentState.nodes.filter(n => n.id !== nodeId);
    const filteredConnections = currentState.connections.filter(
      c => c.source !== nodeId && c.target !== nodeId
    );
    
    this.state$.next({
      ...currentState,
      nodes: filteredNodes,
      connections: filteredConnections,
      selectedNode: currentState.selectedNode?.id === nodeId ? null : currentState.selectedNode
    });
  }

  updateNode(nodeId: string, updates: Partial<FlowNode>): void {
    const currentState = this.currentState;
    const updatedNodes = currentState.nodes.map(node =>
      node.id === nodeId ? { ...node, ...updates } : node
    );
    
    this.state$.next({
      ...currentState,
      nodes: updatedNodes,
      selectedNode: currentState.selectedNode?.id === nodeId 
        ? { ...currentState.selectedNode, ...updates }
        : currentState.selectedNode
    });
  }

  addConnection(connection: FlowConnection): void {
    const currentState = this.currentState;
    this.state$.next({
      ...currentState,
      connections: [...currentState.connections, connection]
    });
  }

  removeConnection(connectionId: string): void {
    const currentState = this.currentState;
    const filteredConnections = currentState.connections.filter(c => c.id !== connectionId);
    
    this.state$.next({
      ...currentState,
      connections: filteredConnections,
      selectedConnection: currentState.selectedConnection?.id === connectionId 
        ? null 
        : currentState.selectedConnection
    });
  }

  selectNode(node: FlowNode | null): void {
    const currentState = this.currentState;
    const updatedNodes = currentState.nodes.map(n => ({
      ...n,
      selected: n.id === node?.id
    }));
    
    this.state$.next({
      ...currentState,
      nodes: updatedNodes,
      selectedNode: node
    });
  }

  selectConnection(connection: FlowConnection | null): void {
    const currentState = this.currentState;
    this.state$.next({
      ...currentState,
      selectedConnection: connection
    });
  }

  startConnection(node: FlowNode, handle: any): void {
    const currentState = this.currentState;
    this.state$.next({
      ...currentState,
      isConnecting: true,
      connectionStart: { node, handle, type: handle.type }
    });
  }

  completeConnection(): void {
    const currentState = this.currentState;
    this.state$.next({
      ...currentState,
      isConnecting: false,
      connectionStart: null
    });
  }

  resetConnectionState(): void {
    const currentState = this.currentState;
    this.state$.next({
      ...currentState,
      isConnecting: false,
      connectionStart: null
    });
  }

  selectAllNodes(): void {
    const currentState = this.currentState;
    const updatedNodes = currentState.nodes.map(n => ({ ...n, selected: true }));
    
    this.state$.next({
      ...currentState,
      nodes: updatedNodes
    });
  }

  clearSelection(): void {
    const currentState = this.currentState;
    const updatedNodes = currentState.nodes.map(n => ({ ...n, selected: false }));
    
    this.state$.next({
      ...currentState,
      nodes: updatedNodes,
      selectedNode: null,
      selectedConnection: null
    });
  }

  clearCanvas(): void {
    this.state$.next({
      nodes: [],
      connections: [],
      selectedNode: null,
      selectedConnection: null,
      isConnecting: false,
      connectionStart: null
    });
  }

  duplicateNode(node: FlowNode, generateId: () => string): FlowNode {
    return {
      ...node,
      id: generateId(),
      position: {
        x: node.position.x + 50,
        y: node.position.y + 50
      }
    };
  }

  duplicateSelection(generateId: () => string): { nodes: FlowNode[]; connections: FlowConnection[] } {
    const currentState = this.currentState;
    const selectedNode = currentState.selectedNode;
    
    if (!selectedNode) {
      return { nodes: [], connections: [] };
    }

    const newNodes: FlowNode[] = [];
    const newConnections: FlowConnection[] = [];

    const selectedConnections = currentState.connections.filter(c =>
      c.source === selectedNode.id || c.target === selectedNode.id
    );

    // Duplicate the selected node
    const duplicatedNode: FlowNode = {
      ...selectedNode,
      id: generateId(),
      position: { x: selectedNode.position.x + 200, y: selectedNode.position.y + 200 },
      data: JSON.parse(JSON.stringify(selectedNode.data)),
      connections: []
    };
    newNodes.push(duplicatedNode);

    // Duplicate connections to the new node
    selectedConnections.forEach(connection => {
      const newConnection: FlowConnection = {
        ...connection,
        id: generateId(),
        source: duplicatedNode.id,
        target: connection.target === selectedNode.id ? duplicatedNode.id : connection.target,
        sourceHandle: 'output',
        targetHandle: 'input'
      };
      newConnections.push(newConnection);
    });

    return { nodes: newNodes, connections: newConnections };
  }
}
