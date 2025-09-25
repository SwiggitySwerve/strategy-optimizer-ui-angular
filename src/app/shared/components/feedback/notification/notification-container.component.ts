import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-notification-container',
  standalone: false,
  template: `
    <div class="notification-container">
      <!-- Placeholder for notifications -->
      <div class="notification-placeholder">
        <small>No notifications</small>
      </div>
    </div>
  `,
  styles: [`
    .notification-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 1000;
      max-width: 400px;
    }

    .notification-placeholder {
      background: #f3f4f6;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 12px;
      text-align: center;
      color: #6b7280;
      font-size: 12px;
    }
  `]
})
export class NotificationContainerComponent {
  constructor() {}
}