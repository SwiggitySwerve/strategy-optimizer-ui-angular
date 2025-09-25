import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { CanvasViewport, CanvasBounds, CanvasSize } from '../types/canvas.types';
import { FlowNode } from '../canvas/flow-types';
import { CanvasPreferencesService } from './canvas-preferences.service';

@Injectable({
  providedIn: 'root'
})
export class CanvasViewportService {
  private prefs = inject(CanvasPreferencesService);
  
  private viewport$ = new BehaviorSubject<CanvasViewport>({
    zoom: 1,
    panX: 0,
    panY: 0,
    minZoom: 0.1,
    maxZoom: 3
  });

  get viewport(): Observable<CanvasViewport> {
    return this.viewport$.asObservable();
  }

  get currentViewport(): CanvasViewport {
    return this.viewport$.value;
  }

  constructor() {
    // Load preferences
    const pref = this.prefs.getPreferences();
    this.updateViewport({
      zoom: pref.zoomLevel,
      panX: 0,
      panY: 0,
      minZoom: 0.1,
      maxZoom: 3
    });
  }

  zoomIn(): void {
    const current = this.currentViewport;
    const newZoom = Math.min(current.zoom * 1.2, current.maxZoom);
    this.updateViewport({ ...current, zoom: newZoom });
    this.prefs.setPreferences({ zoomLevel: newZoom });
  }

  zoomOut(): void {
    const current = this.currentViewport;
    const newZoom = Math.max(current.zoom * 0.8, current.minZoom);
    this.updateViewport({ ...current, zoom: newZoom });
    this.prefs.setPreferences({ zoomLevel: newZoom });
  }

  resetView(): void {
    this.updateViewport({
      zoom: 1,
      panX: 0,
      panY: 0,
      minZoom: 0.1,
      maxZoom: 3
    });
    this.prefs.setPreferences({ zoomLevel: 1 });
  }

  fitToScreen(nodes: FlowNode[], canvasSize: CanvasSize): void {
    if (nodes.length === 0) {
      this.resetView();
      return;
    }

    const bounds = this.calculateNodesBounds(nodes);
    const padding = 40;
    const scaleX = (canvasSize.width - padding * 2) / bounds.width;
    const scaleY = (canvasSize.height - padding * 2) / bounds.height;
    const newZoom = Math.min(scaleX, scaleY, this.currentViewport.maxZoom);

    // Center the nodes
    const centerX = bounds.x + bounds.width / 2;
    const centerY = bounds.y + bounds.height / 2;

    const zoom = Math.max(newZoom, this.currentViewport.minZoom);
    const panX = canvasSize.width / 2 - centerX * zoom;
    const panY = canvasSize.height / 2 - centerY * zoom;

    this.updateViewport({
      ...this.currentViewport,
      zoom,
      panX,
      panY
    });
    this.prefs.setPreferences({ zoomLevel: zoom });
  }

  private calculateNodesBounds(nodes: FlowNode[]): CanvasBounds {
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

  private updateViewport(viewport: CanvasViewport): void {
    this.viewport$.next(viewport);
  }

  ensureNodeVisible(node: FlowNode, canvasSize: CanvasSize): { panX: number; panY: number } {
    const nodeWidth = 180;
    const nodeHeight = 100;

    // Calculate node bounds in viewport coordinates
    const nodeLeft = node.position.x;
    const nodeTop = node.position.y;
    const nodeRight = nodeLeft + nodeWidth;
    const nodeBottom = nodeTop + nodeHeight;

    // Get current viewport bounds
    const current = this.currentViewport;
    const viewportLeft = current.panX;
    const viewportTop = current.panY;
    const viewportRight = current.panX + canvasSize.width / current.zoom;
    const viewportBottom = current.panY + canvasSize.height / current.zoom;

    // Check if node is partially or fully outside viewport
    const isOutsideViewport =
      nodeRight < viewportLeft ||
      nodeLeft > viewportRight ||
      nodeBottom < viewportTop ||
      nodeTop > viewportBottom;

    if (isOutsideViewport) {
      // Calculate pan position to center the node
      const centerX = nodeLeft + nodeWidth / 2;
      const centerY = nodeTop + nodeHeight / 2;

      const newPanX = Math.max(0, centerX - canvasSize.width / (2 * current.zoom));
      const newPanY = Math.max(0, centerY - canvasSize.height / (2 * current.zoom));

      this.updateViewport({
        ...current,
        panX: newPanX,
        panY: newPanY
      });

      return { panX: newPanX, panY: newPanY };
    }

    return { panX: current.panX, panY: current.panY };
  }
}
