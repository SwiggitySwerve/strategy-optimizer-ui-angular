import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DraggablePanelDirective } from '../flow-canvas/directives/draggable-panel.directive';

@Component({
  selector: 'app-actions-mini-bar-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mini-bar-header" appDraggablePanel dragRootSelector=".builder-canvas-area" dragHandleSelector=".mini-bar-header" storageKey="actionsMiniBarPos">
      <h4>Quick Actions</h4>
      <div class="mini-bar-controls">
        <button type="button" class="btn-icon toggle-btn" (click)="toggle.emit()" title="Toggle">
          {{ minimized ? '▲' : '▼' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .mini-bar-header {
      padding: var(--space-3);
      border-bottom: 1px solid var(--theme-border-primary);
      background: var(--theme-bg-secondary);
      display: flex;
      justify-content: space-between;
      align-items: center;
      cursor: move;
      border-radius: var(--radius-lg) var(--radius-lg) 0 0;
    }

    .mini-bar-header h4 {
      margin: 0;
      font-size: var(--font-size-base);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .mini-bar-controls {
      display: flex;
      gap: var(--space-2);
    }

    .btn-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-sm);
      background: transparent;
      color: var(--theme-text-secondary);
      font-size: var(--font-size-sm);
      cursor: pointer;
      transition: all 0.2s ease;
      text-decoration: none;
    }

    .btn-icon:hover {
      background: var(--theme-bg-primary);
      border-color: var(--theme-accent);
      color: var(--theme-accent);
    }

    .toggle-btn {
      font-weight: bold;
      transform: rotate(0deg);
      transition: transform 0.3s ease;
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .mini-bar-header {
        padding: var(--space-2);
      }

      .mini-bar-header h4 {
        font-size: var(--font-size-sm);
      }

      .btn-icon {
        width: 24px;
        height: 24px;
        font-size: var(--font-size-xs);
      }
    }
  `]
})
export class ActionsMiniBarHeaderComponent {
  @Input() minimized: boolean = false;
  @Output() toggle = new EventEmitter<void>();
}
