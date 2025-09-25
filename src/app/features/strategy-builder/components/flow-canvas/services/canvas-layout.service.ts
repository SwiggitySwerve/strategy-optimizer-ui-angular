import { Injectable } from '@angular/core';
import { FlowNode, FlowConnection } from '../canvas/flow-types';

@Injectable({
  providedIn: 'root'
})
export class CanvasLayoutService {
  
  /**
   * Auto-align nodes in a layered layout based on connections
   */
  autoAlignNodes(nodes: FlowNode[], connections: FlowConnection[]): FlowNode[] {
    if (!nodes || nodes.length === 0) {
      return nodes;
    }

    // Build adjacency for simple layered layout (sources -> sinks)
    const nodeById = new Map(nodes.map(n => [n.id, n] as const));
    const inDegree = new Map<string, number>();
    nodes.forEach(n => inDegree.set(n.id, 0));
    connections.forEach(c => inDegree.set(c.target, (inDegree.get(c.target) || 0) + 1));

    const layers: string[][] = [];
    const visited = new Set<string>();

    // Kahn-like layering: start with sources (inDegree 0)
    let frontier = nodes.filter(n => (inDegree.get(n.id) || 0) === 0).map(n => n.id);
    if (frontier.length === 0) frontier = [nodes[0].id];

    while (frontier.length > 0) {
      layers.push(frontier);
      const next: string[] = [];
      frontier.forEach(id => {
        visited.add(id);
        connections
          .filter(c => c.source === id)
          .forEach(c => {
            if (!visited.has(c.target) && !next.includes(c.target)) next.push(c.target);
          });
      });
      frontier = next.filter(id => !visited.has(id));
    }

    // Any remaining unvisited nodes -> last layer
    nodes.forEach(n => { if (!visited.has(n.id)) layers.push([n.id]); });

    // Place nodes in grid
    const startX = 80; const startY = 100; const dx = 260; const dy = 160;
    const updatedNodes = [...nodes];
    
    layers.forEach((layer, li) => {
      layer.forEach((id, idx) => {
        const nodeIndex = updatedNodes.findIndex(n => n.id === id);
        if (nodeIndex !== -1) {
          updatedNodes[nodeIndex] = {
            ...updatedNodes[nodeIndex],
            position: { x: startX + li * dx, y: startY + idx * dy }
          };
        }
      });
    });

    return updatedNodes;
  }

  /**
   * Arrange nodes in a simple grid layout
   */
  arrangeInGrid(nodes: FlowNode[]): FlowNode[] {
    if (!nodes || nodes.length === 0) {
      return nodes;
    }

    const updatedNodes = [...nodes];
    let x = 50; 
    let y = 60; 
    const dx = 240; 
    const dy = 160; 
    let col = 0;

    updatedNodes.forEach((node, idx) => {
      const pos = { x, y };
      col++;
      if (col >= 3) { 
        col = 0; 
        x = 50; 
        y += dy; 
      } else { 
        x += dx; 
      }
      
      updatedNodes[idx] = {
        ...node,
        position: pos
      };
    });

    return updatedNodes;
  }

  /**
   * Check if nodes have valid positions
   */
  hasValidPositions(nodes: FlowNode[]): boolean {
    return nodes.every(n => 
      typeof n.position?.x === 'number' && 
      typeof n.position?.y === 'number'
    );
  }

  /**
   * Get the bounds of all nodes
   */
  getNodesBounds(nodes: FlowNode[]): { x: number; y: number; width: number; height: number } {
    if (nodes.length === 0) {
      return { x: 0, y: 0, width: 100, height: 100 };
    }

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    nodes.forEach(node => {
      const nodeWidth = 180; // Default node width
      const nodeHeight = 100; // Default node height

      minX = Math.min(minX, node.position.x);
      minY = Math.min(minY, node.position.y);
      maxX = Math.max(maxX, node.position.x + nodeWidth);
      maxY = Math.max(maxY, node.position.y + nodeHeight);
    });

    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY
    };
  }

  /**
   * Calculate optimal zoom and pan to fit all nodes in viewport
   */
  calculateFitToScreen(
    nodes: FlowNode[], 
    canvasSize: { width: number; height: number },
    minZoom: number = 0.1,
    maxZoom: number = 3
  ): { zoom: number; panX: number; panY: number } {
    if (nodes.length === 0) {
      return { zoom: 1, panX: 0, panY: 0 };
    }

    const bounds = this.getNodesBounds(nodes);
    const padding = 40;
    const scaleX = (canvasSize.width - padding * 2) / bounds.width;
    const scaleY = (canvasSize.height - padding * 2) / bounds.height;
    const newZoom = Math.min(scaleX, scaleY, maxZoom);

    // Center the nodes
    const centerX = bounds.x + bounds.width / 2;
    const centerY = bounds.y + bounds.height / 2;

    const zoom = Math.max(newZoom, minZoom);
    const panX = canvasSize.width / 2 - centerX * zoom;
    const panY = canvasSize.height / 2 - centerY * zoom;

    return { zoom, panX, panY };
  }

  /**
   * Get the next available position for a new node
   */
  getNextNodePosition(nodes: FlowNode[]): { x: number; y: number } {
    if (nodes.length === 0) {
      return { x: 100, y: 100 };
    }

    // Find the rightmost node and place new node to its right
    const rightmostNode = nodes.reduce((rightmost, node) => 
      node.position.x > rightmost.position.x ? node : rightmost
    );

    return {
      x: rightmostNode.position.x + 250,
      y: rightmostNode.position.y
    };
  }
}
