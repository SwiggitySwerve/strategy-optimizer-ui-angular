import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CurrentVersionInfo } from './versions-panel.component';

@Component({
  selector: 'app-current-version-info',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="current-version-info" *ngIf="currentVersion">
      <div class="section">
        <div class="section-header">
          <h4>Current Version</h4>
          <span class="version-badge current">v{{ currentVersion.version }}</span>
        </div>
        <div class="version-details">
          <div class="info-row">
            <span class="label">Last Modified:</span>
            <span class="value">{{ currentVersion.metadata.lastModified | date:'short' }}</span>
          </div>
          <div class="info-row">
            <span class="label">Author:</span>
            <span class="value">{{ currentVersion.author }}</span>
          </div>
          <div class="info-row">
            <span class="label">Nodes:</span>
            <span class="value">{{ currentVersion.metadata.nodeCount }}</span>
          </div>
          <div class="info-row">
            <span class="label">Connections:</span>
            <span class="value">{{ currentVersion.metadata.connectionCount }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .current-version-info {
      background: var(--theme-bg-tertiary);
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-md);
      overflow: hidden;
    }

    .section {
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-md);
    }

    .section-header {
      padding: var(--space-4);
      background: var(--theme-bg-secondary);
      border-bottom: 1px solid var(--theme-border-secondary);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .section-header h4 {
      margin: 0;
      font-size: var(--font-size-base);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .version-badge {
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-lg);
      font-size: var(--font-size-xs);
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .version-badge.current {
      background: var(--theme-success);
      color: white;
    }

    .version-details {
      padding: var(--space-4);
    }

    .info-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--space-2) 0;
      border-bottom: 1px solid var(--theme-border-tertiary);
    }

    .info-row:last-child {
      border-bottom: none;
    }

    .label {
      font-size: var(--font-size-sm);
      font-weight: 500;
      color: var(--theme-text-secondary);
    }

    .value {
      font-size: var(--font-size-sm);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .info-row {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-1);
      }

      .section-header {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-2);
      }
    }
  `]
})
export class CurrentVersionInfoComponent {
  @Input() currentVersion: CurrentVersionInfo | null = null;
}
