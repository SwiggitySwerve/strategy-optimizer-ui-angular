import { Injectable, ElementRef } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { FlowNode } from '../components/flow-canvas/canvas/flow-types';

export interface CanvasViewport {
  x: number;
  y: number;
  zoom: number;
  width: number;
  height: number;
}

export interface SelectionState {
  selectedNodes: Set<string>;
  selectedConnections: Set<string>;
  isMultiSelect: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class CanvasInteractionService {
  private viewport = new BehaviorSubject<CanvasViewport>({
    x: 0,
    y: 0,
    zoom: 1,
    width: 3000,
    height: 2000
  });

  private selection = new BehaviorSubject<SelectionState>({
    selectedNodes: new Set(),
    selectedConnections: new Set(),
    isMultiSelect: false
  });

  private dragState = new BehaviorSubject<{
    isDragging: boolean;
    draggedNode?: FlowNode;
    dragOffset?: { x: number; y: number };
  }>({
    isDragging: false
  });

  viewport$ = this.viewport.asObservable();
  selection$ = this.selection.asObservable();
  dragState$ = this.dragState.asObservable();

  constructor() {}

  // Viewport Management
  getViewport(): CanvasViewport {
    return this.viewport.value;
  }

  setViewport(viewport: Partial<CanvasViewport>): void {
    const current = this.viewport.value;
    this.viewport.next({ ...current, ...viewport });
  }

  zoomIn(factor: number = 1.2): void {
    const current = this.viewport.value;
    const newZoom = Math.min(current.zoom * factor, 3);
    this.setViewport({ zoom: newZoom });
  }

  zoomOut(factor: number = 1.2): void {
    const current = this.viewport.value;
    const newZoom = Math.max(current.zoom / factor, 0.1);
    this.setViewport({ zoom: newZoom });
  }

  zoomToFit(nodes: FlowNode[], canvasElement: ElementRef, svgElement: ElementRef): void {
    if (nodes.length === 0) return;

    const canvasRect = canvasElement.nativeElement.getBoundingClientRect();
    const svgRect = svgElement.nativeElement.getBoundingClientRect();

    // Calculate bounds of all nodes
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    nodes.forEach(node => {
      minX = Math.min(minX, node.position.x);
      minY = Math.min(minY, node.position.y);
      maxX = Math.max(maxX, node.position.x + 180); // Approximate node width
      maxY = Math.max(maxY, node.position.y + 100); // Approximate node height
    });

    const contentWidth = maxX - minX;
    const contentHeight = maxY - minY;
    const canvasWidth = canvasRect.width;
    const canvasHeight = canvasRect.height;

    // Calculate zoom to fit content
    const zoomX = canvasWidth / contentWidth;
    const zoomY = canvasHeight / contentHeight;
    const zoom = Math.min(zoomX, zoomY, 1) * 0.8; // Add some padding

    // Center the content
    const centerX = minX + contentWidth / 2;
    const centerY = minY + contentHeight / 2;
    const panX = (canvasWidth / 2) - (centerX * zoom);
    const panY = (canvasHeight / 2) - (centerY * zoom);

    this.setViewport({ x: panX, y: panY, zoom });
  }

  pan(deltaX: number, deltaY: number): void {
    const current = this.viewport.value;
    this.setViewport({
      x: current.x + deltaX,
      y: current.y + deltaY
    });
  }

  resetView(): void {
    this.setViewport({ x: 0, y: 0, zoom: 1 });
  }

  // Selection Management
  getSelection(): SelectionState {
    return this.selection.value;
  }

  selectNode(nodeId: string, multiSelect: boolean = false): void {
    const current = this.selection.value;
    const newSelection = { ...current };

    if (multiSelect) {
      if (current.selectedNodes.has(nodeId)) {
        newSelection.selectedNodes.delete(nodeId);
      } else {
        newSelection.selectedNodes.add(nodeId);
      }
      newSelection.isMultiSelect = newSelection.selectedNodes.size > 1;
    } else {
      newSelection.selectedNodes = new Set([nodeId]);
      newSelection.selectedConnections = new Set();
      newSelection.isMultiSelect = false;
    }

    this.selection.next(newSelection);
  }

  selectConnection(connectionId: string): void {
    const current = this.selection.value;
    this.selection.next({
      selectedNodes: new Set(),
      selectedConnections: new Set([connectionId]),
      isMultiSelect: false
    });
  }

  selectAll(nodes: FlowNode[]): void {
    const nodeIds = nodes.map(node => node.id);
    this.selection.next({
      selectedNodes: new Set(nodeIds),
      selectedConnections: new Set(),
      isMultiSelect: true
    });
  }

  clearSelection(): void {
    this.selection.next({
      selectedNodes: new Set(),
      selectedConnections: new Set(),
      isMultiSelect: false
    });
  }

  isNodeSelected(nodeId: string): boolean {
    return this.selection.value.selectedNodes.has(nodeId);
  }

  isConnectionSelected(connectionId: string): boolean {
    return this.selection.value.selectedConnections.has(connectionId);
  }

  getSelectedNodeIds(): string[] {
    return Array.from(this.selection.value.selectedNodes);
  }

  getSelectedConnectionIds(): string[] {
    return Array.from(this.selection.value.selectedConnections);
  }

  // Drag and Drop Management
  startDrag(node: FlowNode, offsetX: number, offsetY: number): void {
    this.dragState.next({
      isDragging: true,
      draggedNode: node,
      dragOffset: { x: offsetX, y: offsetY }
    });
  }

  updateDragPosition(x: number, y: number): void {
    const dragState = this.dragState.value;
    if (dragState.isDragging && dragState.draggedNode && dragState.dragOffset) {
      const newPosition = {
        x: x - dragState.dragOffset.x,
        y: y - dragState.dragOffset.y
      };

      // Snap to grid if needed (could be configurable)
      const snappedPosition = this.snapToGrid(newPosition);

      dragState.draggedNode.position = snappedPosition;
    }
  }

  endDrag(): void {
    this.dragState.next({
      isDragging: false
    });
  }

  isDragging(): boolean {
    return this.dragState.value.isDragging;
  }

  getDraggedNode(): FlowNode | undefined {
    return this.dragState.value.draggedNode;
  }

  // Grid and Snapping
  private snapToGrid(position: { x: number; y: number }, gridSize: number = 20): { x: number; y: number } {
    return {
      x: Math.round(position.x / gridSize) * gridSize,
      y: Math.round(position.y / gridSize) * gridSize
    };
  }

  // Node Positioning
  getNextNodePosition(nodes: FlowNode[], spacing: number = 50): { x: number; y: number } {
    if (nodes.length === 0) {
      return { x: 100, y: 100 };
    }

    // Find the rightmost and bottommost positions
    let maxX = 0, maxY = 0;
    nodes.forEach(node => {
      maxX = Math.max(maxX, node.position.x + 180);
      maxY = Math.max(maxY, node.position.y + 100);
    });

    // Position new node to the right of existing nodes
    return {
      x: maxX + spacing,
      y: Math.min(maxY, 100) // Keep reasonable Y position
    };
  }

  // Focus and Navigation
  focusNode(node: FlowNode, canvasElement: ElementRef, svgElement: ElementRef, zoom: number, panX: number, panY: number): void {
    const canvasRect = canvasElement.nativeElement.getBoundingClientRect();
    const nodeScreenX = node.position.x * zoom + panX;
    const nodeScreenY = node.position.y * zoom + panY;

    // Center the node in the viewport
    const targetPanX = canvasRect.width / 2 - nodeScreenX;
    const targetPanY = canvasRect.height / 2 - nodeScreenY;

    this.setViewport({
      x: targetPanX,
      y: targetPanY
    });
  }

  // Utility Methods
  generateId(): string {
    return `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Coordinate Conversion
  screenToCanvas(screenX: number, screenY: number, canvasElement: ElementRef): { x: number; y: number } {
    const canvasRect = canvasElement.nativeElement.getBoundingClientRect();
    const viewport = this.viewport.value;

    return {
      x: (screenX - canvasRect.left - viewport.x) / viewport.zoom,
      y: (screenY - canvasRect.top - viewport.y) / viewport.zoom
    };
  }

  canvasToScreen(canvasX: number, canvasY: number, canvasElement: ElementRef): { x: number; y: number } {
    const canvasRect = canvasElement.nativeElement.getBoundingClientRect();
    const viewport = this.viewport.value;

    return {
      x: canvasX * viewport.zoom + viewport.x + canvasRect.left,
      y: canvasY * viewport.zoom + viewport.y + canvasRect.top
    };
  }

  // Copy/Paste Operations
  copySelectedNodes(nodes: FlowNode[]): FlowNode[] {
    const selectedIds = this.getSelectedNodeIds();
    return nodes
      .filter(node => selectedIds.includes(node.id))
      .map(node => ({
        ...node,
        id: this.generateId(),
        position: {
          x: node.position.x + 50,
          y: node.position.y + 50
        }
      }));
  }

  duplicateSelectedNodes(nodes: FlowNode[]): FlowNode[] {
    const duplicatedNodes = this.copySelectedNodes(nodes);

    // Add duplicated nodes to the selection
    const newNodeIds = duplicatedNodes.map(node => node.id);
    const currentSelection = this.selection.value;
    const updatedSelection = {
      ...currentSelection,
      selectedNodes: new Set([...currentSelection.selectedNodes, ...newNodeIds])
    };
    this.selection.next(updatedSelection);

    return duplicatedNodes;
  }

  // Delete Operations
  deleteSelected(nodes: FlowNode[], connections: any[]): {
    remainingNodes: FlowNode[];
    remainingConnections: any[]
  } {
    const selectedNodeIds = this.getSelectedNodeIds();
    const selectedConnectionIds = this.getSelectedConnectionIds();

    const remainingNodes = nodes.filter(node => !selectedNodeIds.includes(node.id));
    const remainingConnections = connections.filter(conn =>
      !selectedConnectionIds.includes(conn.id) &&
      !selectedNodeIds.includes(conn.source) &&
      !selectedNodeIds.includes(conn.target)
    );

    // Clear selection after deletion
    this.clearSelection();

    return { remainingNodes, remainingConnections };
  }
}
