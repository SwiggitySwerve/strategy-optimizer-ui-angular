import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import { NotificationContainerComponent } from './notification/notification-container.component';
import type { NotificationItem, NotificationAction } from './notification/notification-item.component';

@Component({
  selector: 'app-notification',
  standalone: false,
  template: `
    <app-notification-container></app-notification-container>
  `,
  styles: [`/* Styles handled by child components */`]
})
export class NotificationComponent {
  // Component wrapper for backward compatibility
}

// Re-export the interfaces for backward compatibility
export type { NotificationItem, NotificationAction };