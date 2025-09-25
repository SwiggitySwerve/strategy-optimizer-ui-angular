import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Strategy } from '../../../store/app.state';
import { StrategyAnalysis } from '../services/strategy-card-analysis.service';

@Component({
  selector: 'app-strategy-card-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card-header">
      <div class="strategy-icon" [class]="getStrategyIconClass()">
        <i [class]="getStrategyIcon()"></i>
      </div>
      <div class="strategy-info">
        <div class="strategy-title-row">
          <h4 class="strategy-name">{{ strategy.name }}</h4>
          <!-- Status Badge -->
          <div class="status-badge" [class]="'status-' + strategy.status">
            <i class="status-icon" [class]="getStatusIcon(strategy.status)"></i>
            <span class="status-text">{{ getStatusLabel(strategy.status) }}</span>
          </div>
        </div>
        <span class="strategy-type">{{ getStrategyTypeLabel(strategy.strategy_type || '') }}</span>
      </div>
    </div>
  `,
  styles: [`
    .card-header {
      padding: var(--space-4);
      padding-top: var(--space-4);
      background: var(--theme-bg-elevated);
      border-bottom: 1px solid var(--theme-border-primary);
      display: flex;
      align-items: center;
      gap: var(--space-3);
      min-height: 80px;
    }

    .strategy-icon {
      width: 48px;
      height: 48px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: all var(--transition-base);
    }

    .strategy-icon.complete {
      background: var(--primary-100);
      color: var(--primary-600);
    }

    .strategy-icon.incomplete {
      background: var(--warning-100);
      color: var(--warning-600);
    }

    .strategy-icon.empty {
      background: var(--neutral-100);
      color: var(--neutral-500);
      border: 1px dashed var(--neutral-300);
    }

    .strategy-icon i {
      font-size: 20px;
    }

    .strategy-info {
      flex: 1;
      min-width: 0;
      overflow: hidden;
    }

    .strategy-title-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--space-2);
      margin-bottom: var(--space-1);
    }

    .strategy-name {
      margin: 0;
      font-size: var(--font-size-lg);
      font-weight: 600;
      color: var(--theme-text-primary);
      line-height: 1.2;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      flex: 1;
      min-width: 0;
    }

    .strategy-type {
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
      background: var(--theme-bg-tertiary);
      padding: var(--space-0-5) var(--space-2);
      border-radius: var(--radius-sm);
      display: inline-block;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 120px;
    }

    /* Status Badge */
    .status-badge {
      display: flex;
      align-items: center;
      gap: var(--space-1);
      padding: var(--space-0-5) var(--space-1-5);
      border-radius: var(--radius-full);
      font-size: var(--font-size-xs);
      font-weight: var(--font-weight-medium);
      box-shadow: var(--shadow-sm);
      white-space: nowrap;
      flex-shrink: 0;
    }

    .status-badge.status-draft {
      background: var(--neutral-100);
      color: var(--neutral-700);
      border: 1px solid var(--neutral-300);
    }

    .status-badge.status-active {
      background: var(--success-100);
      color: var(--success-700);
      border: 1px solid var(--success-300);
    }

    .status-badge.status-paused {
      background: var(--warning-100);
      color: var(--warning-700);
      border: 1px solid var(--warning-300);
    }

    .status-badge.status-completed {
      background: var(--primary-100);
      color: var(--primary-700);
      border: 1px solid var(--primary-300);
    }

    .status-icon {
      font-size: 12px;
    }

    /* Dark Theme */
    [data-theme="dark"] .status-badge.status-draft {
      background: var(--neutral-800);
      color: var(--neutral-300);
      border: 1px solid var(--neutral-600);
    }

    [data-theme="dark"] .status-badge.status-active {
      background: var(--success-900);
      color: var(--success-300);
      border: 1px solid var(--success-700);
    }

    [data-theme="dark"] .status-badge.status-paused {
      background: var(--warning-900);
      color: var(--warning-300);
      border: 1px solid var(--warning-700);
    }

    [data-theme="dark"] .status-badge.status-completed {
      background: var(--primary-900);
      color: var(--primary-300);
      border: 1px solid var(--primary-700);
    }

    [data-theme="dark"] .strategy-icon.complete {
      background: var(--primary-900);
      color: var(--primary-400);
    }

    [data-theme="dark"] .strategy-icon.incomplete {
      background: var(--warning-900);
      color: var(--warning-400);
    }

    [data-theme="dark"] .strategy-icon.empty {
      background: var(--neutral-800);
      color: var(--neutral-400);
      border: 1px dashed var(--neutral-600);
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .card-header {
        padding: var(--space-3);
        padding-top: var(--space-5);
      }

      .strategy-icon {
        width: 40px;
        height: 40px;
      }

      .strategy-icon i {
        font-size: 16px;
      }

      .strategy-name {
        font-size: var(--font-size-base);
      }

      .status-badge {
        padding: var(--space-0-5) var(--space-1);
      }

      .status-text {
        display: none;
      }

      .strategy-title-row {
        align-items: center;
        gap: var(--space-1-5);
      }
    }
  `]
})
export class StrategyCardHeaderComponent {
  @Input() strategy!: Strategy;
  @Input() analysis!: StrategyAnalysis;

  getStrategyIcon(): string {
    if (this.analysis.isEmpty) {
      return 'pi pi-plus-circle';
    }
    if (this.analysis.isIncomplete) {
      return 'pi pi-exclamation-triangle';
    }
    return 'pi pi-sitemap';
  }

  getStrategyIconClass(): string {
    if (this.analysis.isEmpty) {
      return 'empty';
    }
    if (this.analysis.isIncomplete) {
      return 'incomplete';
    }
    return 'complete';
  }

  getStrategyTypeLabel(type: string): string {
    switch (type) {
      case 'trend_following': return 'Trend Following';
      case 'mean_reversion': return 'Mean Reversion';
      case 'breakout': return 'Breakout';
      case 'scalping': return 'Scalping';
      case 'swing': return 'Swing';
      case 'arbitrage': return 'Arbitrage';
      default: return type;
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'draft': return 'Draft';
      case 'active': return 'Active';
      case 'paused': return 'Paused';
      case 'completed': return 'Complete';
      default: return status;
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'draft': return 'pi pi-file-edit';
      case 'active': return 'pi pi-play-circle';
      case 'paused': return 'pi pi-pause-circle';
      case 'completed': return 'pi pi-check-circle';
      default: return 'pi pi-question-circle';
    }
  }
}
