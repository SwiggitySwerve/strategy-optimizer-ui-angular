import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface RiskAlert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  category: string;
  message: string;
  severity: number;
  timestamp: Date;
  acknowledged: boolean;
  suggestedActions: string[];
}

export interface RiskAlertsConfig {
  showAcknowledgeAll?: boolean;
  showClearButton?: boolean;
  maxHeight?: string;
}

@Component({
  selector: 'app-risk-alerts',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="alerts-section">
      <div class="section-header">
        <h3>Risk Alerts</h3>
        <div class="section-actions">
          <button 
            *ngIf="config.showAcknowledgeAll"
            class="btn btn-sm btn-outline" 
            (click)="acknowledgeAllAlerts.emit()"
          >
            <i class="pi pi-check"></i>
            Acknowledge All
          </button>
        </div>
      </div>
      <div class="alerts-list" [style.max-height]="config.maxHeight || '400px'">
        <div
          *ngFor="let alert of riskAlerts"
          class="alert-item"
          [class]="'alert-' + alert.type"
          [class.acknowledged]="alert.acknowledged"
        >
          <div class="alert-header">
            <div class="alert-type">
              <i [class]="getAlertIcon(alert.type)"></i>
              <span class="alert-category">{{ alert.category | titlecase }}</span>
            </div>
            <div class="alert-actions">
              <button
                *ngIf="!alert.acknowledged"
                class="btn btn-sm btn-outline"
                (click)="acknowledgeAlert.emit(alert.id)"
              >
                <i class="pi pi-check"></i>
              </button>
              <button
                *ngIf="config.showClearButton"
                class="btn btn-sm btn-outline"
                (click)="clearAlert.emit(alert.id)"
              >
                <i class="pi pi-times"></i>
              </button>
            </div>
          </div>
          <div class="alert-message">{{ alert.message }}</div>
          <div class="alert-meta">
            <span class="alert-time">{{ alert.timestamp | date:'short' }}</span>
            <span class="alert-severity">Severity: {{ alert.severity }}/10</span>
          </div>
          <div class="alert-suggestions" *ngIf="alert.suggestedActions.length > 0">
            <strong>Suggested Actions:</strong>
            <ul>
              <li *ngFor="let action of alert.suggestedActions">{{ action }}</li>
            </ul>
          </div>
        </div>

        <div *ngIf="riskAlerts.length === 0" class="no-alerts">
          <i class="pi pi-check-circle"></i>
          <p>No active risk alerts</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .alerts-section {
      background: white;
      border-radius: 12px;
      box-shadow: var(--shadow-sm);
      overflow: hidden;
      margin-bottom: 32px;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      border-bottom: 1px solid var(--neutral-200);
      background: var(--neutral-50);
    }

    .section-header h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: var(--neutral-900);
    }

    .section-actions {
      display: flex;
      gap: 8px;
    }

    .btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px;
      border: 1px solid var(--neutral-300);
      border-radius: 6px;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      transition: all var(--transition-fast);
      background: white;
      color: var(--neutral-700);
    }

    .btn:hover {
      background: var(--neutral-50);
      border-color: var(--neutral-400);
    }

    .btn-outline {
      background: transparent;
      border-color: var(--neutral-300);
    }

    .btn-outline:hover {
      background: var(--neutral-50);
      border-color: var(--neutral-400);
    }

    .alerts-list {
      padding: 24px;
      overflow-y: auto;
    }

    .alert-item {
      padding: 16px;
      border-radius: 8px;
      margin-bottom: 16px;
      border-left: 4px solid;
      transition: all var(--transition-fast);
    }

    .alert-item:hover {
      transform: translateX(4px);
    }

    .alert-item.alert-critical {
      background: var(--danger-50);
      border-left-color: var(--danger-500);
    }

    .alert-item.alert-warning {
      background: var(--warning-50);
      border-left-color: var(--warning-500);
    }

    .alert-item.alert-info {
      background: var(--primary-50);
      border-left-color: var(--primary-500);
    }

    .alert-item.acknowledged {
      opacity: 0.6;
    }

    .alert-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }

    .alert-type {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
    }

    .alert-category {
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .alert-actions {
      display: flex;
      gap: 8px;
    }

    .alert-message {
      margin-bottom: 12px;
      line-height: 1.5;
      color: var(--neutral-800);
    }

    .alert-meta {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: var(--neutral-600);
      margin-bottom: 12px;
    }

    .alert-suggestions {
      font-size: 14px;
      color: var(--neutral-700);
    }

    .alert-suggestions ul {
      margin: 8px 0 0 0;
      padding-left: 20px;
    }

    .no-alerts {
      text-align: center;
      padding: 40px 20px;
      color: var(--neutral-500);
    }

    .no-alerts i {
      font-size: 48px;
      margin-bottom: 16px;
      color: var(--success-500);
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .section-header {
        padding: 16px 20px;
      }

      .alerts-list {
        padding: 20px;
      }

      .alert-item {
        padding: 12px;
      }
    }
  `]
})
export class RiskAlertsComponent {
  @Input() riskAlerts: RiskAlert[] = [];
  @Input() config: RiskAlertsConfig = {
    showAcknowledgeAll: true,
    showClearButton: true,
    maxHeight: '400px'
  };

  @Output() acknowledgeAlert = new EventEmitter<string>();
  @Output() clearAlert = new EventEmitter<string>();
  @Output() acknowledgeAllAlerts = new EventEmitter<void>();

  getAlertIcon(type: string): string {
    const icons = {
      critical: 'pi pi-exclamation-triangle',
      warning: 'pi pi-exclamation-circle',
      info: 'pi pi-info-circle'
    };
    return icons[type as keyof typeof icons] || 'pi pi-info-circle';
  }
}
