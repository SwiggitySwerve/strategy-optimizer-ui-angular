import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';

export interface RiskAlert {
  id: string;
  type: string;
  message: string;
  severity: string;
  acknowledged: boolean;
}

@Component({
  selector: 'app-risk-alerts-section',
  standalone: true,
  imports: [CommonModule, ButtonModule, CardModule],
  template: `
    <p-card class="alerts-card">
      <ng-template pTemplate="header">
        <div class="card-header">
          <h3>Risk Alerts</h3>
          <div class="alert-actions">
            <p-button
              label="Acknowledge All"
              icon="pi pi-check"
              size="small"
              severity="success"
              (onClick)="acknowledgeAll.emit()"
            ></p-button>
          </div>
        </div>
      </ng-template>

      <div class="alerts-list" *ngIf="alerts && alerts.length > 0; else noAlerts">
        <div
          class="alert-item"
          *ngFor="let alert of alerts"
          [class]="alert.severity"
        >
          <div class="alert-content">
            <div class="alert-icon">
              <i class="pi pi-exclamation-triangle"></i>
            </div>
            <div class="alert-details">
              <div class="alert-message">{{ alert.message }}</div>
              <div class="alert-meta">
                <span class="alert-type">{{ alert.type }}</span>
                <span class="alert-severity">{{ alert.severity }}</span>
              </div>
            </div>
          </div>
          <div class="alert-actions">
            <p-button
              *ngIf="!alert.acknowledged"
              label="Acknowledge"
              size="small"
              (onClick)="acknowledge.emit(alert.id)"
            ></p-button>
            <p-button
              label="Clear"
              icon="pi pi-times"
              size="small"
              severity="danger"
              (onClick)="clear.emit(alert.id)"
            ></p-button>
          </div>
        </div>
      </div>

      <ng-template #noAlerts>
        <div class="no-alerts">
          <i class="pi pi-check-circle no-alerts-icon"></i>
          <h4>No Active Alerts</h4>
          <p>All risk parameters are within acceptable limits</p>
        </div>
      </ng-template>
    </p-card>
  `,
  styles: [`
    .alerts-card {
      height: 100%;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .alerts-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .alert-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
      background: #f8fafc;
    }

    .alert-item.low { border-left: 4px solid #10b981; }
    .alert-item.medium { border-left: 4px solid #f59e0b; }
    .alert-item.high { border-left: 4px solid #ef4444; }

    .alert-content {
      display: flex;
      align-items: center;
      gap: 12px;
      flex: 1;
    }

    .alert-icon {
      font-size: 20px;
      color: #ef4444;
    }

    .alert-details {
      flex: 1;
    }

    .alert-message {
      font-weight: 600;
      color: #374151;
      margin-bottom: 4px;
    }

    .alert-meta {
      display: flex;
      gap: 12px;
      font-size: 12px;
      color: #6b7280;
    }

    .alert-actions {
      display: flex;
      gap: 8px;
    }

    .no-alerts {
      text-align: center;
      padding: 48px 24px;
    }

    .no-alerts-icon {
      font-size: 48px;
      color: #10b981;
      margin-bottom: 16px;
    }

    .no-alerts h4 {
      margin: 0 0 8px 0;
      color: #374151;
    }

    .no-alerts p {
      margin: 0;
      color: #6b7280;
    }
  `]
})
export class RiskAlertsSectionComponent {
  @Input() alerts: RiskAlert[] = [];
  @Output() acknowledge = new EventEmitter<string>();
  @Output() acknowledgeAll = new EventEmitter<void>();
  @Output() clear = new EventEmitter<string>();
}