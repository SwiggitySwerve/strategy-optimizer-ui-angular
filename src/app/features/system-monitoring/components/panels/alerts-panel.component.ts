import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { PerformanceAlert } from '../../../../core/services/performance-monitor-wrapper.service';

@Component({
  selector: 'app-alerts-panel',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  template: `
    <div class="alerts-panel" *ngIf="alerts && alerts.length > 0">
      <div class="panel-header">
        <h3>System Alerts</h3>
        <span class="alert-count">{{ alerts.length }}</span>
      </div>

      <div class="alerts-list">
        <div
          *ngFor="let alert of alerts; trackBy: trackByAlertId"
          class="alert-item"
          [class]="getAlertClass(alert.severity)">
          <div class="alert-icon">
            <i class="pi" [class]="getAlertIcon(alert.severity)"></i>
          </div>

          <div class="alert-content">
            <div class="alert-header">
              <h4>{{ alert.message.split(' ')[0] || 'Alert' }}</h4>
              <span class="alert-time">{{ formatTimestamp(alert.timestamp) }}</span>
            </div>

            <p class="alert-message">{{ alert.message }}</p>

            <div class="alert-details" *ngIf="alert.acknowledged !== undefined">
              <div class="detail-item">
                <span class="detail-label">Status:</span>
                <span class="detail-value">{{ alert.acknowledged ? 'Acknowledged' : 'Unacknowledged' }}</span>
              </div>
            </div>

            <div class="alert-actions">
              <p-button
                *ngIf="alert.acknowledged"
                label="Mark as Read"
                icon="pi pi-check"
                styleClass="p-button-text p-button-sm"
                (onClick)="dismissAlert.emit(alert)">
              </p-button>
              <span *ngIf="!alert.acknowledged" class="unread-indicator">Unread</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .alerts-panel {
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      padding: var(--space-6);
      box-shadow: var(--shadow-sm);
    }

    .panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: var(--space-4);
      padding-bottom: var(--space-3);
      border-bottom: 1px solid var(--theme-border-primary);
    }

    .panel-header h3 {
      margin: 0;
      font-size: var(--font-size-lg);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .alert-count {
      background: var(--theme-accent);
      color: var(--theme-accent-text);
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-full);
      font-size: var(--font-size-sm);
      font-weight: 600;
      min-width: 24px;
      text-align: center;
    }

    .alerts-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .alert-item {
      display: flex;
      gap: var(--space-3);
      padding: var(--space-4);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      background: var(--theme-bg-secondary);
      transition: all 0.2s ease;
    }

    .alert-item:hover {
      transform: translateY(-1px);
      box-shadow: var(--shadow-sm);
    }

    .alert-item.critical {
      border-color: #ef4444;
      background: rgba(239, 68, 68, 0.05);
    }

    .alert-item.warning {
      border-color: #f59e0b;
      background: rgba(245, 158, 11, 0.05);
    }

    .alert-item.info {
      border-color: #3b82f6;
      background: rgba(59, 130, 246, 0.05);
    }

    .alert-icon {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: var(--font-size-lg);
      flex-shrink: 0;
    }

    .alert-item.critical .alert-icon {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    .alert-item.warning .alert-icon {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    .alert-item.info .alert-icon {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
    }

    .alert-content {
      flex: 1;
      min-width: 0;
    }

    .alert-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: var(--space-2);
    }

    .alert-header h4 {
      margin: 0;
      font-size: var(--font-size-base);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .alert-time {
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
      font-family: monospace;
    }

    .alert-message {
      margin: 0 0 var(--space-2) 0;
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
      line-height: 1.4;
    }

    .alert-details {
      margin-bottom: var(--space-2);
    }

    .detail-item {
      display: flex;
      gap: var(--space-2);
      font-size: var(--font-size-xs);
      color: var(--theme-text-tertiary);
    }

    .detail-label {
      font-weight: 500;
      color: var(--theme-text-secondary);
    }

    .detail-value {
      font-family: monospace;
      color: var(--theme-text-primary);
    }

    .alert-actions {
      display: flex;
      justify-content: flex-end;
    }

    .unread-indicator {
      font-size: var(--font-size-xs);
      color: var(--theme-accent);
      font-weight: 500;
      background: rgba(59, 130, 246, 0.1);
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-sm);
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .alerts-panel {
        padding: var(--space-4);
      }

      .alert-item {
        flex-direction: column;
        gap: var(--space-2);
        padding: var(--space-3);
      }

      .alert-icon {
        align-self: flex-start;
      }

      .alert-header {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-1);
      }

      .alert-header h4 {
        font-size: var(--font-size-sm);
      }

      .alert-time {
        font-size: var(--font-size-xs);
      }

      .alert-message {
        font-size: var(--font-size-sm);
      }

      .detail-item {
        flex-direction: column;
        gap: var(--space-1);
      }
    }

    @media (max-width: 480px) {
      .alerts-panel {
        padding: var(--space-3);
      }

      .panel-header {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-2);
      }

      .alert-count {
        font-size: var(--font-size-xs);
        padding: var(--space-0-5) var(--space-1-5);
      }
    }
  `]
})
export class AlertsPanelComponent {
  @Input() alerts: PerformanceAlert[] = [];
  @Output() dismissAlert = new EventEmitter<PerformanceAlert>();

  trackByAlertId(index: number, alert: PerformanceAlert): string {
    return alert.id;
  }

  getAlertClass(severity: number): string {
    // Convert severity number (1-10) to string categories
    if (severity >= 8) return 'critical';
    if (severity >= 5) return 'warning';
    return 'info';
  }

  getAlertIcon(severity: number): string {
    // Convert severity number (1-10) to appropriate icon
    if (severity >= 8) return 'pi-exclamation-triangle';
    if (severity >= 5) return 'pi-exclamation-circle';
    return 'pi-info-circle';
  }

  formatTimestamp(timestamp: string): string {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) { // Less than 1 minute
      return 'Just now';
    } else if (diff < 3600000) { // Less than 1 hour
      return `${Math.floor(diff / 60000)}m ago`;
    } else if (diff < 86400000) { // Less than 1 day
      return `${Math.floor(diff / 3600000)}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  }
}
