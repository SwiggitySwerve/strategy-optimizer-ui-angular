import { Injectable, ElementRef } from '@angular/core';
import { CdkDragEnd } from '@angular/cdk/drag-drop';

export interface FlowNode {
  id: string;
  type: 'data' | 'indicator' | 'condition' | 'action' | 'utility' | 'subgraph';
  position: { x: number; y: number };
  data: any;
  connections: string[];
  selected?: boolean;
  label?: string;
  description?: string;
}

export interface FlowConnection {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  animated?: boolean;
}

export interface CanvasBounds {
  left: number;
  top: number;
  width: number;
  height: number;
}

@Injectable({
  providedIn: 'root'
})
export class CanvasInteractionService {
  
  setupCanvasInteractions(
    svg: ElementRef<SVGElement>, 
    canvasWrapper: ElementRef,
    isConnecting: boolean
  ): void {
    // Add pan functionality
    let isPanning = false;
    let startX = 0;
    let startY = 0;

    const svgElement = svg.nativeElement;

    svgElement.addEventListener('mousedown', (e) => {
      if (e.target === svgElement && !isConnecting) {
        isPanning = true;
        startX = e.clientX - canvasWrapper.nativeElement.scrollLeft;
        startY = e.clientY - canvasWrapper.nativeElement.scrollTop;
        svgElement.style.cursor = 'grabbing';
      }
    });

    document.addEventListener('mousemove', (e) => {
      if (isPanning) {
        canvasWrapper.nativeElement.scrollLeft = e.clientX - startX;
        canvasWrapper.nativeElement.scrollTop = e.clientY - startY;
      }
    });

    document.addEventListener('mouseup', () => {
      isPanning = false;
      svgElement.style.cursor = 'grab';
    });
  }

  setupKeyboardShortcuts(
    onDelete: () => void,
    onEscape: () => void,
    onSelectAll: () => void,
    onSave: () => void
  ): () => void {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Delete' || event.key === 'Backspace') {
        onDelete();
        event.preventDefault();
      } else if (event.key === 'Escape') {
        onEscape();
      } else if (event.ctrlKey && event.key === 'a') {
        event.preventDefault();
        onSelectAll();
      } else if (event.ctrlKey && event.key === 's') {
        event.preventDefault();
        onSave();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    // Return cleanup function
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }

  applyZoom(svg: ElementRef<SVGElement>, zoomLevel: number): void {
    const svgElement = svg.nativeElement;
    svgElement.style.transform = `scale(${zoomLevel / 100})`;
    svgElement.style.transformOrigin = 'top left';
  }

  fitToScreen(
    nodes: FlowNode[],
    canvasWrapper: ElementRef,
    svg: ElementRef<SVGElement>
  ): { zoomLevel: number; scrollX: number; scrollY: number } {
    if (nodes.length === 0) {
      return { zoomLevel: 100, scrollX: 500, scrollY: 500 };
    }

    const bounds = this.getCanvasBounds(nodes);
    const containerRect = canvasWrapper.nativeElement.getBoundingClientRect();
    const padding = 50;

    const scaleX = (containerRect.width - padding * 2) / (bounds.width || 800);
    const scaleY = (containerRect.height - padding * 2) / (bounds.height || 600);
    const scale = Math.min(scaleX, scaleY, 1);

    const zoomLevel = Math.max(25, Math.min(200, scale * 100));

    // Center the content
    const centerX = bounds.left + bounds.width / 2;
    const centerY = bounds.top + bounds.height / 2;
    const offsetX = centerX - containerRect.width / 2;
    const offsetY = centerY - containerRect.height / 2;

    return { zoomLevel, scrollX: offsetX, scrollY: offsetY };
  }

  getCanvasBounds(nodes: FlowNode[]): CanvasBounds {
    if (nodes.length === 0) {
      return { left: 0, top: 0, width: 800, height: 600 };
    }

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    nodes.forEach(node => {
      const width = this.getNodeWidth(node);
      const height = this.getNodeHeight(node);

      minX = Math.min(minX, node.position.x);
      minY = Math.min(minY, node.position.y);
      maxX = Math.max(maxX, node.position.x + width);
      maxY = Math.max(maxY, node.position.y + height);
    });

    return {
      left: minX,
      top: minY,
      width: maxX - minX,
      height: maxY - minY
    };
  }

  getNextNodePosition(nodes: FlowNode[]): { x: number; y: number } {
    if (nodes.length === 0) {
      return { x: 150, y: 100 }; // Position closer to viewport center
    }

    // Find a good position for the new node
    const lastNode = nodes[nodes.length - 1];
    return {
      x: lastNode.position.x + 220,
      y: lastNode.position.y + Math.sin(nodes.length) * 50 // Smaller variation
    };
  }

  getNodeWidth(node: FlowNode): number {
    return 180;
  }

  getNodeHeight(node: FlowNode): number {
    return 100; // Approximate height with input/output rows
  }

  getConnectionPath(connection: FlowConnection, nodes: FlowNode[]): string {
    const sourceNode = nodes.find(n => n.id === connection.source);
    const targetNode = nodes.find(n => n.id === connection.target);

    if (!sourceNode || !targetNode) return '';

    const sourceX = sourceNode.position.x + this.getNodeWidth(sourceNode);
    const sourceY = sourceNode.position.y + this.getNodeHeight(sourceNode) / 2;
    const targetX = targetNode.position.x;
    const targetY = targetNode.position.y + this.getNodeHeight(targetNode) / 2;

    // Create curved path with better control points
    const dx = targetX - sourceX;
    const dy = targetY - sourceY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const controlPointOffset = Math.min(Math.abs(dx) * 0.5, distance * 0.3);

    return `M ${sourceX} ${sourceY} C ${sourceX + controlPointOffset} ${sourceY} ${targetX - controlPointOffset} ${targetY} ${targetX} ${targetY}`;
  }

  generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  handleNodeDragEnd(event: CdkDragEnd, node: FlowNode): void {
    const transform = event.source.getFreeDragPosition();
    // Update node position based on drag transform
    const newX = node.position.x + transform.x;
    const newY = node.position.y + transform.y;

    // Constrain node within canvas bounds (with some padding)
    const padding = 20;
    const canvasWidth = 2000;
    const canvasHeight = 1500;
    const nodeWidth = 180;
    const nodeHeight = 100; // Approximate node height

    const constrainedX = Math.max(padding, Math.min(canvasWidth - nodeWidth - padding, newX));
    const constrainedY = Math.max(padding, Math.min(canvasHeight - nodeHeight - padding, newY));

    // Snap to 10px grid for cleaner alignment
    node.position.x = Math.round(constrainedX / 10) * 10;
    node.position.y = Math.round(constrainedY / 10) * 10;

    // Reset drag transform
    event.source.reset();
  }

  validateConnection(
    sourceNode: FlowNode,
    targetNode: FlowNode,
    sourceHandle: string | undefined,
    targetHandle: string | undefined,
    connections: FlowConnection[]
  ): boolean {
    if (sourceNode.id === targetNode.id) return false;
    if (sourceHandle === targetHandle) return false; // Same handle type

    // Check if connection already exists
    const existingConnection = connections.find(
      c => c.source === sourceNode.id && c.target === targetNode.id &&
           c.sourceHandle === sourceHandle && c.targetHandle === targetHandle
    );

    return !existingConnection;
  }

  createConnection(
    sourceNode: FlowNode,
    targetNode: FlowNode,
    sourceHandle: string | undefined,
    targetHandle: string | undefined
  ): FlowConnection {
    return {
      id: this.generateId(),
      source: sourceNode.id,
      target: targetNode.id,
      sourceHandle,
      targetHandle
    };
  }

  getDefaultNodeData(type: FlowNode['type']): any {
    switch (type) {
      case 'data':
        return { symbol: 'BTC', timeframe: '1h', source: 'market' };
      case 'indicator':
        return { name: '', parameters: {} };
      case 'condition':
        return { operator: '>', leftValue: '', rightValue: '' };
      case 'action':
        return { type: 'buy', quantity: 1, price: 'market' };
      case 'utility':
        return { operation: '', inputs: [] };
      case 'subgraph':
        return { name: '', nodes: [], connections: [] };
      default:
        return {};
    }
  }

  exportCanvas(svg: ElementRef<SVGElement>): void {
    const svgElement = svg.nativeElement;
    const svgData = svgElement.outerHTML;
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'flow_canvas.svg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}
