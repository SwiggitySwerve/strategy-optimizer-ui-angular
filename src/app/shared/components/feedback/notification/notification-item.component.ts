import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface NotificationItem {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
  duration?: number;
  autoClose?: boolean;
  timestamp: Date;
  actions?: NotificationAction[];
}

export interface NotificationAction {
  label: string;
  action: () => void;
  style?: 'primary' | 'secondary' | 'danger';
}

@Component({
  selector: 'app-notification-item',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="notification-item"
      [class]="'notification-' + notification.type"
      (mouseenter)="onMouseEnter()"
      (mouseleave)="onMouseLeave()"
    >
      <!-- Notification Icon -->
      <div class="notification-icon">
        <i [class]="getNotificationIcon(notification.type)"></i>
      </div>

      <!-- Notification Content -->
      <div class="notification-content">
        <div class="notification-header">
          <h4 class="notification-title">{{ notification.title }}</h4>
          <button
            class="notification-close"
            (click)="onClose()"
            aria-label="Close notification"
          >
            <i class="pi pi-times"></i>
          </button>
        </div>
        
        <p class="notification-message" *ngIf="notification.message">
          {{ notification.message }}
        </p>

        <!-- Notification Actions -->
        <div class="notification-actions" *ngIf="notification.actions?.length">
          <button
            *ngFor="let action of notification.actions"
            class="notification-action-btn"
            [class]="'btn-' + (action.style || 'secondary')"
            (click)="onActionClick(action)"
          >
            {{ action.label }}
          </button>
        </div>

        <!-- Progress Bar for Auto-close -->
        <div 
          *ngIf="notification.autoClose && notification.duration"
          class="notification-progress"
          [style.animation-duration]="notification.duration + 'ms'"
        ></div>
      </div>
    </div>
  `,
  styleUrls: ['./notification-item.component.css']
})
export class NotificationItemComponent {
  @Input() notification!: NotificationItem;
  @Output() closeNotification = new EventEmitter<string>();
  @Output() actionClick = new EventEmitter<NotificationAction>();
  @Output() mouseEnter = new EventEmitter<void>();
  @Output() mouseLeave = new EventEmitter<void>();

  onClose(): void {
    this.closeNotification.emit(this.notification.id);
  }

  onActionClick(action: NotificationAction): void {
    this.actionClick.emit(action);
  }

  onMouseEnter(): void {
    this.mouseEnter.emit();
  }

  onMouseLeave(): void {
    this.mouseLeave.emit();
  }

  getNotificationIcon(type: string): string {
    const icons = {
      success: 'pi pi-check-circle',
      info: 'pi pi-info-circle',
      warning: 'pi pi-exclamation-triangle',
      error: 'pi pi-times-circle'
    };
    return icons[type as keyof typeof icons] || 'pi pi-info-circle';
  }
}
