import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-canvas-zoom-controls',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="zoom-controls">
      <button
        type="button"
        class="zoom-btn zoom-out"
        (click)="zoomOut.emit()"
        title="Zoom Out"
        [disabled]="zoomLevel <= minZoom">
        <i class="pi pi-minus"></i>
      </button>

      <div class="zoom-level">
        <span class="zoom-percentage">{{ (zoomLevel * 100) | number:'1.0-0' }}%</span>
      </div>

      <button
        type="button"
        class="zoom-btn zoom-in"
        (click)="zoomIn.emit()"
        title="Zoom In"
        [disabled]="zoomLevel >= maxZoom">
        <i class="pi pi-plus"></i>
      </button>

      <div class="zoom-actions">
        <button
          type="button"
          class="zoom-action-btn"
          (click)="fitToScreen.emit()"
          title="Fit to Screen">
          <i class="pi pi-expand"></i>
        </button>

        <button
          type="button"
          class="zoom-action-btn"
          (click)="resetView.emit()"
          title="Reset View">
          <i class="pi pi-refresh"></i>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .zoom-controls {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2);
      background: var(--theme-bg-elevated);
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-sm);
    }

    .zoom-btn {
      width: 32px;
      height: 32px;
      border: 1px solid var(--theme-border-secondary);
      background: var(--theme-bg-primary);
      border-radius: var(--radius-sm);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--theme-text-secondary);
      transition: all 0.2s ease;
    }

    .zoom-btn:hover:not(:disabled) {
      border-color: var(--theme-border-primary);
      background: var(--theme-bg-secondary);
      color: var(--theme-text-primary);
    }

    .zoom-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .zoom-btn i {
      font-size: 12px;
      font-weight: bold;
    }

    .zoom-level {
      min-width: 60px;
      text-align: center;
      padding: 0 var(--space-2);
    }

    .zoom-percentage {
      font-size: var(--font-size-sm);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .zoom-actions {
      display: flex;
      gap: var(--space-1);
      margin-left: var(--space-2);
      padding-left: var(--space-2);
      border-left: 1px solid var(--theme-border-secondary);
    }

    .zoom-action-btn {
      width: 28px;
      height: 28px;
      border: none;
      background: transparent;
      border-radius: var(--radius-sm);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--theme-text-secondary);
      transition: all 0.2s ease;
    }

    .zoom-action-btn:hover {
      background: var(--theme-bg-secondary);
      color: var(--theme-text-primary);
    }

    .zoom-action-btn i {
      font-size: 11px;
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .zoom-controls {
        gap: var(--space-1);
        padding: var(--space-1-5);
      }

      .zoom-level {
        min-width: 50px;
        padding: 0 var(--space-1);
      }

      .zoom-percentage {
        font-size: var(--font-size-xs);
      }

      .zoom-btn {
        width: 28px;
        height: 28px;
      }

      .zoom-action-btn {
        width: 24px;
        height: 24px;
      }
    }
  `]
})
export class CanvasZoomControlsComponent {
  @Input() zoomLevel: number = 1;
  @Input() minZoom: number = 0.1;
  @Input() maxZoom: number = 3;

  @Output() zoomIn = new EventEmitter<void>();
  @Output() zoomOut = new EventEmitter<void>();
  @Output() fitToScreen = new EventEmitter<void>();
  @Output() resetView = new EventEmitter<void>();
}
