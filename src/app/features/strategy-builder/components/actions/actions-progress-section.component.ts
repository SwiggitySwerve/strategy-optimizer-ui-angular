import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActionStatus } from './actions-primary-actions.component';

@Component({
  selector: 'app-actions-progress-section',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="progress-section" *ngIf="hasRunningAction()">
      <div class="progress-header">
        <span class="progress-title">{{ getRunningActionTitle() }}</span>
        <span class="progress-percent">{{ getRunningActionProgress() }}%</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" [style.width.%]="getRunningActionProgress()"></div>
      </div>
      <div class="progress-message" *ngIf="getRunningActionMessage()">
        {{ getRunningActionMessage() }}
      </div>
    </div>
  `,
  styles: [`
    .progress-section {
      padding: var(--space-3);
      border-top: 1px solid var(--theme-border-primary);
      background: var(--theme-bg-secondary);
    }

    .progress-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-2);
    }

    .progress-title {
      font-size: var(--font-size-sm);
      font-weight: 600;
      color: var(--theme-text-primary);
      text-transform: capitalize;
    }

    .progress-percent {
      font-size: var(--font-size-sm);
      font-weight: 500;
      color: var(--theme-accent);
    }

    .progress-bar {
      width: 100%;
      height: 8px;
      background: var(--theme-border-primary);
      border-radius: 4px;
      overflow: hidden;
      margin-bottom: var(--space-2);
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--theme-accent) 0%, var(--theme-success) 100%);
      border-radius: 4px;
      transition: width 0.3s ease;
      position: relative;
    }

    .progress-fill::after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(255, 255, 255, 0.3) 50%,
        transparent 100%
      );
      animation: shimmer 2s infinite;
    }

    @keyframes shimmer {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }

    .progress-message {
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
      line-height: 1.4;
      padding: var(--space-1) 0;
      border-top: 1px solid var(--theme-border-primary);
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .progress-section {
        padding: var(--space-2);
      }

      .progress-header {
        margin-bottom: var(--space-1-5);
      }

      .progress-title,
      .progress-percent {
        font-size: var(--font-size-xs);
      }

      .progress-bar {
        height: 6px;
        margin-bottom: var(--space-1-5);
      }

      .progress-message {
        font-size: var(--font-size-xs);
        padding: var(--space-1) 0;
      }
    }

    @media (max-width: 480px) {
      .progress-section {
        padding: var(--space-1-5);
      }
    }
  `]
})
export class ActionsProgressSectionComponent {
  @Input() actionStatuses: ActionStatus[] = [];

  hasRunningAction(): boolean {
    return this.actionStatuses.some(status => status.status === 'running');
  }

  getRunningActionTitle(): string {
    const runningAction = this.actionStatuses.find(status => status.status === 'running');
    return runningAction ? runningAction.action : '';
  }

  getRunningActionProgress(): number {
    const runningAction = this.actionStatuses.find(status => status.status === 'running');
    return runningAction?.progress || 0;
  }

  getRunningActionMessage(): string {
    const runningAction = this.actionStatuses.find(status => status.status === 'running');
    return runningAction?.message || '';
  }
}
