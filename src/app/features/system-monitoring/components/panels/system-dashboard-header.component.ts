import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { SystemMetrics } from '../../../../core/services/performance-monitor-wrapper.service';

// Define SystemStatus interface
export interface SystemStatus {
  health: string;
  label: string;
  color: string;
}

// Define HeaderConfig interface
export interface HeaderConfig {
  showSystemStatus?: boolean;
  showGenerateReport?: boolean;
  showRefreshButton?: boolean;
}

@Component({
  selector: 'app-system-dashboard-header',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  template: `
    <div class="dashboard-header">
      <div class="header-content">
        <div class="header-left">
          <h1 class="main-title">
            <i class="pi pi-desktop"></i>
            System Monitoring Dashboard
          </h1>
          <p class="header-subtitle">Real-time system health and performance monitoring</p>
        </div>
        <div class="header-right">
          <div class="system-status" [class]="'status-' + (systemStatus?.health || getSystemHealth())" *ngIf="config?.showSystemStatus !== false">
            <i class="pi pi-circle-fill"></i>
            <span>{{ systemStatus?.label || (getSystemHealth() | titlecase) }}</span>
          </div>
          <p-button
            *ngIf="config?.showRefreshButton !== false"
            label="Refresh"
            icon="pi pi-refresh"
            styleClass="p-button-secondary"
            (onClick)="onRefreshData.emit()">
          </p-button>
          <p-button
            *ngIf="config?.showGenerateReport !== false"
            label="Generate Report"
            icon="pi pi-file-pdf"
            styleClass="p-button-primary"
            (onClick)="onGenerateReport.emit()">
          </p-button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-header {
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      padding: var(--space-6);
      margin-bottom: var(--space-6);
      box-shadow: var(--shadow-sm);
    }

    .header-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-4);
    }

    .header-left {
      flex: 1;
    }

    .main-title {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      margin: 0 0 var(--space-2) 0;
      font-size: var(--font-size-2xl);
      font-weight: 700;
      color: var(--theme-text-primary);
      line-height: 1.2;
    }

    .main-title i {
      color: var(--theme-accent);
      font-size: var(--font-size-xl);
    }

    .header-subtitle {
      margin: 0;
      font-size: var(--font-size-lg);
      color: var(--theme-text-secondary);
      line-height: 1.4;
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: var(--space-4);
    }

    .system-status {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-4);
      border-radius: var(--radius-full);
      font-size: var(--font-size-sm);
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .system-status.status-healthy {
      background: rgba(34, 197, 94, 0.1);
      color: #22c55e;
    }

    .system-status.status-warning {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    .system-status.status-critical {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    .system-status i {
      font-size: var(--font-size-xs);
    }

    /* Responsive adjustments */
    @media (max-width: 1024px) {
      .dashboard-header {
        padding: var(--space-4);
      }

      .header-content {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-3);
      }

      .header-right {
        width: 100%;
        justify-content: space-between;
      }

      .main-title {
        font-size: var(--font-size-xl);
      }

      .header-subtitle {
        font-size: var(--font-size-base);
      }
    }

    @media (max-width: 768px) {
      .dashboard-header {
        padding: var(--space-3);
        margin-bottom: var(--space-4);
      }

      .main-title {
        font-size: var(--font-size-lg);
      }

      .header-right {
        flex-direction: column;
        gap: var(--space-3);
        align-items: stretch;
      }

      .system-status {
        justify-content: center;
      }
    }

    @media (max-width: 480px) {
      .dashboard-header {
        padding: var(--space-2);
        margin-bottom: var(--space-3);
      }

      .main-title {
        flex-direction: column;
        text-align: center;
        gap: var(--space-2);
      }

      .header-subtitle {
        text-align: center;
      }

      .header-right {
        gap: var(--space-2);
      }

      .system-status {
        padding: var(--space-1-5) var(--space-3);
        font-size: var(--font-size-xs);
      }
    }
  `]
})
export class SystemDashboardHeaderComponent {
  @Input() systemMetrics: SystemMetrics | null = null;
  @Input() systemStatus: SystemStatus | null = null;
  @Input() config: HeaderConfig | null = null;
  @Output() onGenerateReport = new EventEmitter<void>();
  @Output() onRefreshData = new EventEmitter<void>();

  getSystemHealth(): string {
    if (!this.systemMetrics) return 'unknown';

    const cpuHealth = this.getCpuHealth();
    const memoryHealth = this.getMemoryHealth();
    const diskHealth = this.getDiskHealth();

    if (cpuHealth === 'critical' || memoryHealth === 'critical' || diskHealth === 'critical') {
      return 'critical';
    } else if (cpuHealth === 'warning' || memoryHealth === 'warning' || diskHealth === 'warning') {
      return 'warning';
    } else {
      return 'healthy';
    }
  }

  private getCpuHealth(): string {
    if (!this.systemMetrics?.cpu) return 'healthy';
    const usage = this.systemMetrics.cpu.usage;
    if (usage > 90) return 'critical';
    if (usage > 75) return 'warning';
    return 'healthy';
  }

  private getMemoryHealth(): string {
    if (!this.systemMetrics?.memory) return 'healthy';
    const usage = this.systemMetrics.memory.usage;
    if (usage > 90) return 'critical';
    if (usage > 80) return 'warning';
    return 'healthy';
  }

  private getDiskHealth(): string {
    if (!this.systemMetrics?.disk) return 'healthy';
    const usage = this.systemMetrics.disk.usage;
    if (usage > 95) return 'critical';
    if (usage > 85) return 'warning';
    return 'healthy';
  }
}