import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

export interface RiskAlert {
  id: string;
  type: string;
  message: string;
  severity: string;
  acknowledged?: boolean;
}

@Component({
  selector: 'app-risk-alerts',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  template: `
    <div class="risk-alerts">
      <h3>Risk Alerts</h3>
      <div class="alerts-list">
        <div *ngFor="let alert of (riskAlerts.length > 0 ? riskAlerts : alerts)" class="alert-item" [class]="alert.type">
          <div class="alert-content">
            <div class="alert-icon">
              <i [class]="getAlertIcon(alert.type)"></i>
            </div>
            <div class="alert-details">
              <span class="alert-message">{{ alert.message }}</span>
              <span class="alert-severity">{{ alert.severity }}</span>
            </div>
          </div>
          <div class="alert-actions">
            <p-button
              label="Acknowledge"
              size="small"
              (onClick)="acknowledgeAlert.emit(alert.id)"
            ></p-button>
          </div>
        </div>
        <div *ngIf="alerts.length === 0" class="empty-state">
          No risk alerts at this time
        </div>
      </div>
    </div>
  `,
  styles: [`
    .risk-alerts {
      background: white;
      border-radius: 8px;
      padding: 1rem;
    }
    .alerts-list {
      margin-top: 1rem;
    }
    .alert-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      border-radius: 6px;
      margin-bottom: 0.5rem;
      border-left: 4px solid;
    }
    .alert-item.critical {
      background: #fef2f2;
      border-left-color: #ef4444;
    }
    .alert-item.warning {
      background: #fefce8;
      border-left-color: #f59e0b;
    }
    .alert-item.info {
      background: #eff6ff;
      border-left-color: #3b82f6;
    }
    .alert-content {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex: 1;
    }
    .alert-icon {
      font-size: 1.25rem;
    }
    .alert-details {
      flex: 1;
    }
    .alert-message {
      display: block;
      font-weight: 500;
      color: #111827;
    }
    .alert-severity {
      display: block;
      font-size: 0.875rem;
      color: #6b7280;
      text-transform: uppercase;
      margin-top: 0.25rem;
    }
    .alert-actions {
      margin-left: 1rem;
    }
    .empty-state {
      text-align: center;
      color: #6b7280;
      padding: 2rem;
    }
  `]
})
export class RiskAlertsComponent {
  @Input() alerts: RiskAlert[] = [];
  @Input() riskAlerts: RiskAlert[] = [];
  @Input() config: any = {};
  @Output() acknowledgeAlert = new EventEmitter<string>();

  getAlertIcon(type: string): string {
    switch (type) {
      case 'critical':
        return 'pi pi-exclamation-triangle';
      case 'warning':
        return 'pi pi-exclamation-circle';
      case 'info':
        return 'pi pi-info-circle';
      default:
        return 'pi pi-bell';
    }
  }
}
