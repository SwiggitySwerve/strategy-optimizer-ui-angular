import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CanvasViewport } from '../models/canvas.types';

interface ZoomOptions {
  min?: number;
  max?: number;
  step?: number;
}

const DEFAULT_VIEWPORT: CanvasViewport = {
  zoom: 1,
  offsetX: 0,
  offsetY: 0
};

@Injectable({ providedIn: 'root' })
export class ViewportControlService {
  private readonly options: Required<ZoomOptions> = {
    min: 0.2,
    max: 3,
    step: 0.2
  };

  private viewport$ = new BehaviorSubject<CanvasViewport>(DEFAULT_VIEWPORT);

  readonly state$ = this.viewport$.asObservable();

  getSnapshot(): CanvasViewport {
    return this.viewport$.value;
  }

  reset(initial?: Partial<CanvasViewport>): void {
    if (initial) {
      this.viewport$.next({
        ...DEFAULT_VIEWPORT,
        ...initial
      });
      return;
    }

    this.viewport$.next({ ...DEFAULT_VIEWPORT });
  }

  setViewport(viewport: Partial<CanvasViewport>): void {
    this.viewport$.next({
      ...this.viewport$.value,
      ...viewport
    });
  }

  zoomIn(center?: { x: number; y: number }): void {
    this.zoomByFactor(1 + this.options.step, center);
  }

  zoomOut(center?: { x: number; y: number }): void {
    this.zoomByFactor(1 - this.options.step, center);
  }

  zoomByFactor(factor: number, center?: { x: number; y: number }): void {
    const viewport = this.viewport$.value;
    const nextZoom = clamp(viewport.zoom * factor, this.options.min, this.options.max);

    if (!center) {
      this.viewport$.next({ ...viewport, zoom: nextZoom });
      return;
    }

    const scale = nextZoom / viewport.zoom;
    const offsetX = center.x - (center.x - viewport.offsetX) * scale;
    const offsetY = center.y - (center.y - viewport.offsetY) * scale;

    this.viewport$.next({
      zoom: nextZoom,
      offsetX,
      offsetY
    });
  }

  panBy(deltaX: number, deltaY: number): void {
    const viewport = this.viewport$.value;
    this.viewport$.next({
      ...viewport,
      offsetX: viewport.offsetX + deltaX,
      offsetY: viewport.offsetY + deltaY
    });
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
