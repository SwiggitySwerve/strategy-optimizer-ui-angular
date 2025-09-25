import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-results-dashboard-header',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  template: `
    <div class="dashboard-header">
      <div class="header-content">
        <h1 class="dashboard-title">Optimization Results Dashboard</h1>
        <p class="dashboard-subtitle">Comprehensive analysis of trading strategy performance</p>
      </div>
      <div class="header-actions">
        <p-button
          label="Export Report"
          icon="pi pi-download"
          styleClass="p-button-secondary"
          (onClick)="onExportReport.emit()">
        </p-button>
        <p-button
          label="Refresh Data"
          icon="pi pi-refresh"
          styleClass="p-button-primary"
          (onClick)="onRefreshData.emit()"
          [loading]="isLoading">
        </p-button>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-6);
      background: var(--theme-bg-primary);
      border-radius: var(--radius-lg);
      border: 1px solid var(--theme-border-primary);
      box-shadow: var(--shadow-sm);
      margin-bottom: var(--space-6);
    }

    .header-content {
      flex: 1;
    }

    .dashboard-title {
      margin: 0 0 var(--space-2) 0;
      font-size: var(--font-size-2xl);
      font-weight: 700;
      color: var(--theme-text-primary);
      line-height: 1.2;
    }

    .dashboard-subtitle {
      margin: 0;
      font-size: var(--font-size-lg);
      color: var(--theme-text-secondary);
      line-height: 1.4;
    }

    .header-actions {
      display: flex;
      gap: var(--space-3);
      align-items: center;
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .dashboard-header {
        flex-direction: column;
        align-items: stretch;
        gap: var(--space-4);
        padding: var(--space-4);
      }

      .header-content {
        text-align: center;
      }

      .dashboard-title {
        font-size: var(--font-size-xl);
      }

      .dashboard-subtitle {
        font-size: var(--font-size-base);
      }

      .header-actions {
        justify-content: center;
        flex-wrap: wrap;
      }
    }

    @media (max-width: 480px) {
      .dashboard-header {
        padding: var(--space-3);
      }

      .dashboard-title {
        font-size: var(--font-size-lg);
      }

      .header-actions {
        flex-direction: column;
        width: 100%;
      }

      :host ::ng-deep .p-button {
        width: 100%;
        justify-content: center;
      }
    }
  `]
})
export class ResultsDashboardHeaderComponent {
  @Input() isLoading = false;

  @Output() onExportReport = new EventEmitter<void>();
  @Output() onRefreshData = new EventEmitter<void>();
}
