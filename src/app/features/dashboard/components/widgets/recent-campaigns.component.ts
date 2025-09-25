import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Campaign } from '../../../../store/app.state';
import { ThemeService } from '../../../../core/services/theme.service';
import { EmptyStateComponent, EmptyStateConfig } from './empty-state.component';

export type { Campaign };

@Component({
  selector: 'app-recent-campaigns',
  standalone: true,
  imports: [CommonModule, EmptyStateComponent],
  template: `
    <div class="recent-campaigns">
      <h3>Recent Campaigns</h3>
      <div class="campaigns-list" *ngIf="campaigns.length > 0; else emptyState">
        <div *ngFor="let campaign of campaigns" class="campaign-item">
          <div class="campaign-info">
            <span class="campaign-name">{{ campaign.name }}</span>
            <span class="campaign-status" [class]="campaign.status">{{ campaign.status }}</span>
          </div>
          <div class="campaign-progress">
            <div class="progress-bar">
              <div class="progress-fill" [style.width.%]="campaign.progress"></div>
            </div>
            <span class="progress-text">{{ campaign.progress }}%</span>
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
    .recent-campaigns {
      background: white;
      border-radius: 8px;
      padding: 1rem;
    }
    .campaigns-list {
      margin-top: 1rem;
    }
    .campaign-item {
      padding: 0.75rem;
      border: 1px solid #e5e7eb;
      border-radius: 6px;
      margin-bottom: 0.5rem;
    }
    .campaign-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
    }
    .campaign-name {
      font-weight: 500;
    }
    .campaign-status {
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      font-size: 0.75rem;
      text-transform: uppercase;
    }
    .campaign-status.completed {
      background: #dcfce7;
      color: #166534;
    }
    .campaign-status.running {
      background: #dbeafe;
      color: #1e40af;
    }
    .campaign-status.pending {
      background: #fef3c7;
      color: #92400e;
    }
    .campaign-progress {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .progress-bar {
      flex: 1;
      height: 6px;
      background: #e5e7eb;
      border-radius: 3px;
      overflow: hidden;
    }
    .progress-fill {
      height: 100%;
      background: #3b82f6;
      transition: width 0.3s ease;
    }
    .progress-text {
      font-size: 0.875rem;
      color: #6b7280;
      min-width: 3rem;
    }
    .empty-state {
      text-align: center;
      color: #6b7280;
      padding: 2rem;
    }

    /* Dark mode support */
    :host-context([data-theme="dark"]) .recent-campaigns {
      background: #334155;
      color: #f1f5f9;
    }

    :host-context([data-theme="dark"]) .campaign-item {
      background: #475569;
      border-color: #64748b;
    }

    :host-context([data-theme="dark"]) .campaign-name {
      color: #f1f5f9;
    }

    :host-context([data-theme="dark"]) .progress-bar {
      background: #64748b;
    }

    :host-context([data-theme="dark"]) .progress-text {
      color: #94a3b8;
    }
  `]
})
export class RecentCampaignsComponent {
  @Input() campaigns: Campaign[] = [];

  private themeService = inject(ThemeService);
  isDarkMode$ = this.themeService.isDarkMode$;

  get emptyStateConfig(): EmptyStateConfig {
    return {
      icon: 'pi pi-play-circle',
      title: 'No Recent Campaigns',
      description: 'Start an optimization campaign to see your strategy performance here.',
      actionText: 'Start Campaign',
      actionIcon: 'pi pi-play',
      showAction: true
    };
  }
}