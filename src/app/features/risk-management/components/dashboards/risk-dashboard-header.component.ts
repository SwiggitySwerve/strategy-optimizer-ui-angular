import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';

export interface ConnectionStatus {
  connected: boolean;
  status: string;
  color: string;
  label?: string;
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
        <div class="connection-status" *ngIf="config?.showConnectionStatus !== false && connectionStatus">
          <div class="status-indicator" [class]="connectionStatus.color">
            <i class="pi pi-circle-fill"></i>
          </div>
          <span class="status-text">{{ connectionStatus.status }}</span>
        </div>

        <div class="header-actions">
          <p-button
            *ngIf="config?.showRefreshButton !== false"
            label="Refresh"
            icon="pi pi-refresh"
            size="small"
            (onClick)="refresh.emit()"
          ></p-button>

          <p-button
            *ngIf="config?.showExportButton !== false"
            label="Export"
            icon="pi pi-download"
            size="small"
            severity="secondary"
            (onClick)="export.emit()"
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
      padding: 1.5rem;
      background: white;
      border-radius: 8px;
      margin-bottom: 1rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .header-content h1 {
      margin: 0 0 0.5rem 0;
      font-size: 1.5rem;
      font-weight: 600;
      color: #111827;
    }

    .header-subtitle {
      margin: 0;
      color: #6b7280;
      font-size: 0.875rem;
    }

    .header-controls {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .connection-status {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 0.75rem;
      background: #f9fafb;
      border-radius: 6px;
      font-size: 0.875rem;
    }

    .status-indicator {
      display: flex;
      align-items: center;
    }

    .status-indicator.green {
      color: #10b981;
    }

    .status-indicator.yellow {
      color: #f59e0b;
    }

    .status-indicator.red {
      color: #ef4444;
    }

    .status-indicator.gray {
      color: #6b7280;
    }

    .status-text {
      color: #374151;
      font-weight: 500;
    }

    .header-actions {
      display: flex;
      gap: 0.5rem;
    }
  `]
})
export class RiskDashboardHeaderComponent {
  @Input() connectionStatus: ConnectionStatus | null = {
    connected: true,
    status: 'Connected',
    color: 'green'
  };

  @Input() config: HeaderConfig = {
    showTitle: true,
    showConnectionStatus: true,
    showRefreshButton: true,
    showExportButton: true
  };

  @Output() refresh = new EventEmitter<void>();
  @Output() export = new EventEmitter<void>();
}
