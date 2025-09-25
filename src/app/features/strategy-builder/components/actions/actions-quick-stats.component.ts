import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FlowNode, FlowConnection } from '../flow-canvas/canvas/flow-types';

@Component({
  selector: 'app-actions-quick-stats',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="quick-stats" *ngIf="!minimized">
      <div class="stat-item">
        <span class="stat-label">Nodes:</span>
        <span class="stat-value">{{ nodes.length || 0 }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Connections:</span>
        <span class="stat-value">{{ connections.length || 0 }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Last Saved:</span>
        <span class="stat-value">{{ getLastSavedTime() }}</span>
      </div>
    </div>
  `,
  styles: [`
    .quick-stats {
      padding: var(--space-3);
      border-top: 1px solid var(--theme-border-primary);
      background: var(--theme-bg-primary);
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: var(--space-3);
    }

    .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-1);
      padding: var(--space-2);
      background: var(--theme-bg-secondary);
      border-radius: var(--radius-md);
      border: 1px solid var(--theme-border-primary);
      transition: all 0.2s ease;
    }

    .stat-item:hover {
      transform: translateY(-1px);
      box-shadow: var(--shadow-sm);
      border-color: var(--theme-accent);
    }

    .stat-label {
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .stat-value {
      font-size: var(--font-size-lg);
      font-weight: 700;
      color: var(--theme-text-primary);
      font-family: monospace;
    }

    .stat-item:nth-child(1) .stat-value {
      color: var(--theme-info);
    }

    .stat-item:nth-child(2) .stat-value {
      color: var(--theme-success);
    }

    .stat-item:nth-child(3) .stat-value {
      color: var(--theme-warning);
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .quick-stats {
        padding: var(--space-2);
        grid-template-columns: 1fr;
        gap: var(--space-2);
      }

      .stat-item {
        padding: var(--space-1-5);
        gap: var(--space-0-5);
      }

      .stat-label {
        font-size: var(--font-size-xs);
      }

      .stat-value {
        font-size: var(--font-size-base);
      }
    }

    @media (max-width: 480px) {
      .quick-stats {
        grid-template-columns: repeat(2, 1fr);
      }

      .stat-item:nth-child(3) {
        grid-column: 1 / -1;
      }
    }
  `]
})
export class ActionsQuickStatsComponent {
  @Input() minimized: boolean = false;
  @Input() nodes: FlowNode[] = [];
  @Input() connections: FlowConnection[] = [];
  @Input() lastSavedAt: number | null = null;

  getLastSavedTime(): string {
    if (!this.lastSavedAt) return 'Never';

    const now = new Date();
    const saved = new Date(this.lastSavedAt);
    const diff = now.getTime() - saved.getTime();

    if (diff < 60000) { // Less than 1 minute
      return 'Just now';
    } else if (diff < 3600000) { // Less than 1 hour
      return `${Math.floor(diff / 60000)}m ago`;
    } else if (diff < 86400000) { // Less than 1 day
      return `${Math.floor(diff / 3600000)}h ago`;
    } else {
      return saved.toLocaleDateString();
    }
  }
}
