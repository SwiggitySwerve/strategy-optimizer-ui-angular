import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Strategy } from '../../../store/app.state';
import { StrategyAnalysis } from '../services/strategy-card-analysis.service';

@Component({
  selector: 'app-strategy-card-body',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card-body">
      <p class="strategy-description" *ngIf="strategy.description">
        {{ strategy.description }}
      </p>

      <!-- Strategy Stats -->
      <div class="strategy-stats">
        <div class="stat-item" [class.warning]="analysis.nodeCount === 0">
          <div class="stat-main">
            <i class="pi pi-sitemap"></i>
            <span>{{ analysis.nodeCount }} nodes</span>
          </div>
          <span class="warning-text" *ngIf="analysis.nodeCount === 0">Setup needed</span>
        </div>
        <div class="stat-item" [class.warning]="analysis.connectionCount === 0">
          <div class="stat-main">
            <i class="pi pi-link"></i>
            <span>{{ analysis.connectionCount }} connections</span>
          </div>
          <span class="warning-text" *ngIf="analysis.connectionCount === 0 && analysis.nodeCount > 1">Connect nodes</span>
        </div>
      </div>

      <!-- Completeness Indicator -->
      <div class="completeness-indicator" *ngIf="analysis.isIncomplete">
        <div class="progress-bar">
          <div class="progress-fill" [style.width.%]="analysis.completenessPercentage"></div>
        </div>
        <span class="completeness-text">{{ analysis.completenessPercentage }}% complete</span>
      </div>

      <!-- Strategy Meta -->
      <div class="strategy-meta">
        <span class="created-date" *ngIf="strategy.createdAt">
          Created {{ strategy.createdAt | date:'MMM d' }}
        </span>
        <span class="updated-date" *ngIf="strategy.updatedAt && strategy.updatedAt !== strategy.createdAt">
          Updated {{ strategy.updatedAt | date:'MMM d' }}
        </span>
        <span class="no-date" *ngIf="!strategy.createdAt && !strategy.updatedAt">
          Draft strategy
        </span>
      </div>
    </div>
  `,
  styles: [`
    .card-body {
      padding: var(--space-4);
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      overflow: hidden;
    }

    .strategy-description {
      margin: 0 0 var(--space-3) 0;
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
      line-height: 1.4;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      min-height: 2.8em; /* Reserve space even when empty */
    }

    /* Strategy Stats */
    .strategy-stats {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      margin-bottom: var(--space-2);
    }

    .stat-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2);
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
      min-height: 20px;
    }

    .stat-main {
      display: flex;
      align-items: center;
      gap: var(--space-1-5);
      flex: 1;
    }

    .stat-item.warning {
      color: var(--warning-600);
    }

    .stat-item i {
      font-size: 14px;
      color: var(--theme-text-tertiary);
      min-width: 16px;
    }

    .stat-item.warning i {
      color: var(--warning-500);
    }

    .warning-text {
      font-size: var(--font-size-xs);
      color: var(--warning-600);
      font-weight: var(--font-weight-medium);
      background: var(--warning-100);
      padding: var(--space-0-5) var(--space-1);
      border-radius: var(--radius-sm);
      white-space: nowrap;
    }

    /* Completeness Indicator */
    .completeness-indicator {
      margin-top: auto;
      padding-top: var(--space-2);
    }

    .progress-bar {
      width: 100%;
      height: 4px;
      background: var(--neutral-200);
      border-radius: var(--radius-full);
      overflow: hidden;
      margin-bottom: var(--space-1);
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--warning-500), var(--success-500));
      transition: width var(--transition-base);
    }

    .completeness-text {
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
      font-weight: var(--font-weight-medium);
    }

    .strategy-meta {
      display: flex;
      flex-direction: column;
      gap: var(--space-0-5);
      font-size: var(--font-size-xs);
      color: var(--theme-text-tertiary);
      margin-top: var(--space-2);
      padding-top: var(--space-2);
      border-top: 1px solid var(--theme-border-primary);
    }

    .created-date,
    .updated-date,
    .no-date {
      line-height: 1.3;
      white-space: nowrap;
    }

    .no-date {
      color: var(--warning-600);
      font-style: italic;
    }

    /* Dark Theme */
    [data-theme="dark"] .stat-item.warning {
      color: var(--warning-400);
    }

    [data-theme="dark"] .stat-item.warning i {
      color: var(--warning-400);
    }

    [data-theme="dark"] .warning-text {
      color: var(--warning-300);
      background: var(--warning-900);
    }

    [data-theme="dark"] .progress-bar {
      background: var(--neutral-700);
    }

    [data-theme="dark"] .progress-fill {
      background: linear-gradient(90deg, var(--warning-400), var(--success-400));
    }

    [data-theme="dark"] .no-date {
      color: var(--warning-400);
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .card-body {
        padding: var(--space-3);
      }

      .strategy-stats {
        gap: var(--space-1-5);
      }
    }
  `]
})
export class StrategyCardBodyComponent {
  @Input() strategy!: Strategy;
  @Input() analysis!: StrategyAnalysis;
}
