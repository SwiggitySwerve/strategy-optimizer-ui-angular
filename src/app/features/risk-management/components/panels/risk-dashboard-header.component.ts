import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';

export interface ConnectionStatus {
  connected: boolean;
  status: string;
  color: string;
}

export interface HeaderConfig {
  showTitle?: boolean;
  showConnectionStatus?: boolean;
  showRefreshButton?: boolean;
  showExportButton?: boolean;
}

@Component({
  selector: 'app-risk-dashboard-header',
  standalone: true,
  imports: [CommonModule, ButtonModule, CardModule],
  template: `
    <div class="risk-dashboard-header">
      <div class="header-content" *ngIf="config?.showTitle !== false">
        <h1>Risk Management Dashboard</h1>
        <p class="header-subtitle">Monitor and manage portfolio risk in real-time</p>
      </div>

      <div class="header-controls">
        <div class="connection-status" *ngIf="config?.showConnectionStatus !== false">
          <div class="status-indicator" [class]="connectionStatus?.color || 'disconnected'">
            <i class="pi pi-circle-fill"></i>
          </div>
          <span class="status-text">{{ connectionStatus?.status || 'Disconnected' }}</span>
        </div>

        <div class="header-actions">
          <p-button
            *ngIf="config?.showRefreshButton !== false"
            label="Refresh"
            icon="pi pi-refresh"
            (onClick)="refresh.emit()"
            severity="secondary"
          ></p-button>

          <p-button
            *ngIf="config?.showExportButton !== false"
            label="Export Report"
            icon="pi pi-download"
            (onClick)="exportReport.emit()"
            severity="info"
          ></p-button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .risk-dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 24px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      margin-bottom: 24px;
    }

    .header-content h1 {
      margin: 0 0 8px 0;
      font-size: 28px;
      font-weight: 700;
      color: #1e293b;
    }

    .header-subtitle {
      margin: 0;
      font-size: 14px;
      color: #6b7280;
    }

    .header-controls {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .connection-status {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      border-radius: 20px;
      background: #f8fafc;
    }

    .status-indicator {
      font-size: 8px;
    }

    .status-indicator.connected {
      color: #10b981;
    }

    .status-indicator.warning {
      color: #f59e0b;
    }

    .status-indicator.disconnected {
      color: #ef4444;
    }

    .status-text {
      font-size: 12px;
      font-weight: 600;
      color: #374151;
    }

    .header-actions {
      display: flex;
      gap: 12px;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .risk-dashboard-header {
        flex-direction: column;
        gap: 16px;
        text-align: center;
      }

      .header-content h1 {
        font-size: 24px;
      }

      .header-controls {
        flex-direction: column;
        gap: 12px;
      }

      .connection-status {
        align-self: center;
      }

      .header-actions {
        align-self: center;
      }
    }
  `]
})
export class RiskDashboardHeaderComponent {
  @Input() connectionStatus: ConnectionStatus | null = null;
  @Input() config: HeaderConfig | null = {
    showTitle: true,
    showConnectionStatus: true,
    showRefreshButton: true,
    showExportButton: true
  };

  @Output() refresh = new EventEmitter<void>();
  @Output() exportReport = new EventEmitter<void>();
}