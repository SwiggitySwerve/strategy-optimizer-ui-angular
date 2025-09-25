import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Strategy } from '../../../../store/app.state';
import { ThemeService } from '../../../../core/services/theme.service';
import { EmptyStateComponent, EmptyStateConfig } from './empty-state.component';

export type { Strategy };

@Component({
  selector: 'app-active-strategies',
  standalone: true,
  imports: [CommonModule, EmptyStateComponent],
  template: `
    <div class="active-strategies">
      <h3>Active Strategies</h3>
      <div class="strategies-list" *ngIf="strategies.length > 0; else emptyState">
        <div *ngFor="let strategy of strategies" class="strategy-item"
             (click)="onExecuteStrategy(strategy)"
             (keydown)="onStrategyKeyDown($event, strategy)"
             tabindex="0"
             role="button">
          <div class="strategy-info">
            <span class="strategy-name">{{ strategy.name }}</span>
            <span class="strategy-status" [class]="strategy.status">{{ strategy.status }}</span>
          </div>
          <div class="strategy-metrics">
            <span class="metric">PnL: {{ strategy.performance.totalPnL | currency }}</span>
          </div>
          <div class="strategy-actions">
            <button (click)="onEditStrategy(strategy); $event.stopPropagation()" class="btn-edit">
              Edit
            </button>
          </div>
        </div>
      </div>

      <ng-template #emptyState>
        <app-empty-state 
          [config]="emptyStateConfig"
          [isDarkMode]="isDarkMode$ | async">
        </app-empty-state>
      </ng-template>
    </div>
  `,
  styles: [`
    .active-strategies {
      background: white;
      border-radius: 8px;
      padding: 1rem;
    }
    .strategies-list {
      margin-top: 1rem;
    }
    .strategy-item {
      display: flex;
      align-items: center;
      padding: 0.75rem;
      border: 1px solid #e5e7eb;
      border-radius: 6px;
      margin-bottom: 0.5rem;
      cursor: pointer;
    }
    .strategy-item:hover {
      background: #f9fafb;
    }
    .strategy-info {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .strategy-name {
      font-weight: 500;
    }
    .strategy-status {
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      font-size: 0.75rem;
      text-transform: uppercase;
    }
    .strategy-status.active {
      background: #dcfce7;
      color: #166534;
    }
    .strategy-status.paused {
      background: #fef3c7;
      color: #92400e;
    }
    .strategy-metrics {
      color: #6b7280;
      font-size: 0.875rem;
      flex: 1;
    }
    .strategy-actions {
      margin-left: 1rem;
    }
    .btn-edit {
      padding: 0.25rem 0.5rem;
      background: #3b82f6;
      color: white;
      border: none;
      border-radius: 4px;
      font-size: 0.75rem;
      cursor: pointer;
    }
    .btn-edit:hover {
      background: #2563eb;
    }
    .empty-state {
      text-align: center;
      color: #6b7280;
      padding: 2rem;
    }

    /* Dark mode support */
    :host-context([data-theme="dark"]) .active-strategies {
      background: #334155;
      color: #f1f5f9;
    }

    :host-context([data-theme="dark"]) .strategy-item {
      background: #475569;
      border-color: #64748b;
    }

    :host-context([data-theme="dark"]) .strategy-item:hover {
      background: #4a5568;
    }

    :host-context([data-theme="dark"]) .strategy-name {
      color: #f1f5f9;
    }

    :host-context([data-theme="dark"]) .strategy-metrics {
      color: #94a3b8;
    }

    :host-context([data-theme="dark"]) .btn-edit {
      background: #3b82f6;
    }

    :host-context([data-theme="dark"]) .btn-edit:hover {
      background: #2563eb;
    }
  `]
})
export class ActiveStrategiesComponent {
  @Input() strategies: Strategy[] = [];

  @Output() executeStrategy = new EventEmitter<string>();
  @Output() editStrategy = new EventEmitter<string>();

  private themeService = inject(ThemeService);
  isDarkMode$ = this.themeService.isDarkMode$;

  get emptyStateConfig(): EmptyStateConfig {
    return {
      icon: 'pi pi-sitemap',
      title: 'No Active Strategies',
      description: 'Create your first trading strategy to get started with automated trading.',
      actionText: 'Create Strategy',
      actionIcon: 'pi pi-plus',
      showAction: true
    };
  }

  onExecuteStrategy(strategy: Strategy): void {
    this.executeStrategy.emit(strategy.id);
  }

  onStrategyKeyDown(event: KeyboardEvent, strategy: Strategy): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.onExecuteStrategy(strategy);
    }
  }

  onEditStrategy(strategy: Strategy): void {
    this.editStrategy.emit(strategy.id);
  }
}