import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface EmptyStateConfig {
  icon: string;
  title: string;
  description: string;
  actionText?: string;
  actionIcon?: string;
  showAction?: boolean;
}

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="empty-state" [class.dark]="isDarkMode">
      <div class="empty-state-content">
        <div class="empty-state-icon">
          <i class="pi" [class]="config.icon"></i>
        </div>
        <h3 class="empty-state-title">{{ config.title }}</h3>
        <p class="empty-state-description">{{ config.description }}</p>
        <button 
          *ngIf="config.showAction && config.actionText"
          class="empty-state-action"
          (click)="onAction()">
          <i *ngIf="config.actionIcon" class="pi" [class]="config.actionIcon"></i>
          {{ config.actionText }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .empty-state {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 200px;
      padding: 48px 24px;
      text-align: center;
      background: #f8fafc;
      border-radius: 12px;
      border: 2px dashed #e2e8f0;
    }

    .empty-state-content {
      max-width: 400px;
    }

    .empty-state-icon {
      font-size: 48px;
      color: #94a3b8;
      margin-bottom: 16px;
    }

    .empty-state-title {
      margin: 0 0 12px 0;
      font-size: 20px;
      font-weight: 600;
      color: #374151;
    }

    .empty-state-description {
      margin: 0 0 24px 0;
      font-size: 16px;
      color: #6b7280;
      line-height: 1.5;
    }

    .empty-state-action {
      background: #3b82f6;
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .empty-state-action:hover {
      background: #2563eb;
      transform: translateY(-1px);
    }

    .empty-state-action:active {
      transform: translateY(0);
    }

    /* Dark mode support */
    .empty-state.dark {
      background: #1e293b;
      border-color: #475569;
    }

    .empty-state.dark .empty-state-icon {
      color: #64748b;
    }

    .empty-state.dark .empty-state-title {
      color: #f1f5f9;
    }

    .empty-state.dark .empty-state-description {
      color: #94a3b8;
    }

    .empty-state.dark .empty-state-action {
      background: #3b82f6;
    }

    .empty-state.dark .empty-state-action:hover {
      background: #2563eb;
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .empty-state {
        min-height: 160px;
        padding: 32px 16px;
      }

      .empty-state-icon {
        font-size: 40px;
        margin-bottom: 12px;
      }

      .empty-state-title {
        font-size: 18px;
      }

      .empty-state-description {
        font-size: 14px;
      }
    }
  `]
})
export class EmptyStateComponent {
  @Input() config!: EmptyStateConfig;
  @Input() isDarkMode = false;

  onAction(): void {
    // Emit action event or handle action
    console.log('Empty state action clicked');
  }
}
