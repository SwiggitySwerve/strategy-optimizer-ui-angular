import { Component, Input, Output, EventEmitter, ElementRef, ViewChild, AfterViewInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-canvas-viewport',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="canvas-viewport"
      #viewport
      (mousedown)="onMouseDown($event)"
      (mousemove)="onMouseMove($event)"
      (mouseup)="onMouseUp()"
      (mouseleave)="onMouseUp()"
      (wheel)="onWheel($event)">
      <div
        class="canvas-transform"
        [style.transform]="getTransformStyle()">
        <ng-content></ng-content>
      </div>

      <!-- Viewport Controls -->
      <div class="viewport-controls" *ngIf="showControls">
        <button
          type="button"
          class="control-btn"
          (click)="resetView()"
          title="Reset View">
          <i class="pi pi-home"></i>
        </button>

        <button
          type="button"
          class="control-btn"
          (click)="centerContent()"
          title="Center Content">
          <i class="pi pi-bullseye"></i>
        </button>
      </div>

      <!-- Coordinates Display -->
      <div class="coordinates-display" *ngIf="showCoordinates">
        <span class="coord">X: {{ panX | number:'1.0-0' }}</span>
        <span class="coord">Y: {{ panY | number:'1.0-0' }}</span>
        <span class="coord">Z: {{ zoomLevel | number:'1.1-1' }}x</span>
      </div>
    </div>
  `,
  styles: [`
    .canvas-viewport {
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
      cursor: grab;
      background: var(--canvas-bg);
    }

    .canvas-viewport:active {
      cursor: grabbing;
    }

    .canvas-transform {
      transform-origin: 0 0;
      transition: transform 0.1s ease-out;
    }

    .viewport-controls {
      position: absolute;
      top: var(--space-3);
      right: var(--space-3);
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
      z-index: 10;
    }

    .control-btn {
      width: 32px;
      height: 32px;
      border: 1px solid var(--theme-border-secondary);
      background: var(--theme-bg-elevated);
      border-radius: var(--radius-sm);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--theme-text-secondary);
      transition: all 0.2s ease;
      box-shadow: var(--shadow-sm);
    }

    .control-btn:hover {
      border-color: var(--theme-border-primary);
      background: var(--theme-bg-primary);
      color: var(--theme-text-primary);
    }

    .control-btn i {
      font-size: 14px;
    }

    .coordinates-display {
      position: absolute;
      bottom: var(--space-3);
      left: var(--space-3);
      background: var(--theme-bg-elevated);
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-sm);
      padding: var(--space-1-5) var(--space-2);
      display: flex;
      gap: var(--space-2);
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
      z-index: 10;
      box-shadow: var(--shadow-sm);
    }

    .coord {
      font-family: 'Courier New', monospace;
      font-weight: 500;
    }

    /* Pan cursor states */
    .canvas-viewport.panning {
      cursor: grabbing !important;
    }

    .canvas-viewport.panning .canvas-transform {
      transition: none;
    }

    /* Zoom cursor states */
    .canvas-viewport.zooming {
      cursor: ns-resize;
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .viewport-controls {
        top: var(--space-2);
        right: var(--space-2);
      }

      .control-btn {
        width: 28px;
        height: 28px;
      }

      .control-btn i {
        font-size: 12px;
      }

      .coordinates-display {
        bottom: var(--space-2);
        left: var(--space-2);
        padding: var(--space-1) var(--space-1-5);
        gap: var(--space-1);
        font-size: 10px;
      }
    }
  `]
})
export class CanvasViewportComponent implements AfterViewInit {
  @ViewChild('viewport', { static: true }) viewport!: ElementRef;

  @Input() zoomLevel: number = 1;
  @Input() panX: number = 0;
  @Input() panY: number = 0;
  @Input() minZoom: number = 0.1;
  @Input() maxZoom: number = 3;
  @Input() showControls: boolean = true;
  @Input() showCoordinates: boolean = false;

  @Output() zoomChanged = new EventEmitter<number>();
  @Output() panChanged = new EventEmitter<{ x: number; y: number }>();
  @Output() resetViewRequested = new EventEmitter<void>();
  @Output() centerContentRequested = new EventEmitter<void>();

  private isPanning = false;
  private lastMouseX = 0;
  private lastMouseY = 0;
  private viewportElement!: HTMLElement;

  ngAfterViewInit() {
    this.viewportElement = this.viewport.nativeElement;
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    // Handle keyboard shortcuts for viewport
    if (event.ctrlKey || event.metaKey) {
      switch (event.key) {
        case '0':
          event.preventDefault();
          this.resetView();
          break;
        case '=':
        case '+':
          event.preventDefault();
          this.zoomIn();
          break;
        case '-':
          event.preventDefault();
          this.zoomOut();
          break;
      }
    }
  }

  onMouseDown(event: MouseEvent) {
    if (event.button === 0) { // Left mouse button
      this.startPanning(event);
    }
  }

  onMouseMove(event: MouseEvent) {
    if (this.isPanning) {
      this.updatePan(event);
    }
  }

  onMouseUp() {
    this.stopPanning();
  }

  onWheel(event: WheelEvent) {
    event.preventDefault();
    const zoomFactor = event.deltaY > 0 ? 0.9 : 1.1;
    this.applyZoom(zoomFactor, event.clientX, event.clientY);
  }

  private startPanning(event: MouseEvent) {
    this.isPanning = true;
    this.lastMouseX = event.clientX;
    this.lastMouseY = event.clientY;
    this.viewportElement.classList.add('panning');
  }

  private updatePan(event: MouseEvent) {
    const deltaX = event.clientX - this.lastMouseX;
    const deltaY = event.clientY - this.lastMouseY;

    const newPanX = this.panX + deltaX;
    const newPanY = this.panY + deltaY;

    this.panX = newPanX;
    this.panY = newPanY;

    this.lastMouseX = event.clientX;
    this.lastMouseY = event.clientY;

    this.panChanged.emit({ x: this.panX, y: this.panY });
  }

  private stopPanning() {
    this.isPanning = false;
    this.viewportElement.classList.remove('panning');
  }

  private applyZoom(zoomFactor: number, centerX?: number, centerY?: number) {
    const newZoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.zoomLevel * zoomFactor));

    if (newZoom !== this.zoomLevel) {
      // Adjust pan to zoom towards mouse position
      if (centerX !== undefined && centerY !== undefined) {
        const rect = this.viewportElement.getBoundingClientRect();
        const localX = centerX - rect.left;
        const localY = centerY - rect.top;

        const zoomChange = newZoom / this.zoomLevel;
        const newPanX = localX - (localX - this.panX) * zoomChange;
        const newPanY = localY - (localY - this.panY) * zoomChange;

        this.panX = newPanX;
        this.panY = newPanY;
        this.panChanged.emit({ x: this.panX, y: this.panY });
      }

      this.zoomLevel = newZoom;
      this.zoomChanged.emit(this.zoomLevel);
    }
  }

  private zoomIn() {
    this.applyZoom(1.2);
  }

  private zoomOut() {
    this.applyZoom(0.8);
  }

  resetView() {
    this.zoomLevel = 1;
    this.panX = 0;
    this.panY = 0;
    this.zoomChanged.emit(this.zoomLevel);
    this.panChanged.emit({ x: this.panX, y: this.panY });
    this.resetViewRequested.emit();
  }

  centerContent() {
    this.centerContentRequested.emit();
  }

  getTransformStyle(): string {
    return `translate(${this.panX}px, ${this.panY}px) scale(${this.zoomLevel})`;
  }
}
