import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-dashboard-header',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  template: `
    <div class="dashboard-header">
      <div class="header-content">
        <h1 class="dashboard-title">{{ title }}</h1>
        <p class="dashboard-subtitle">{{ subtitle }}</p>
      </div>
      <div class="header-actions">
        <p-button
          *ngIf="showExportButton"
          label="Export Report"
          icon="pi pi-download"
          styleClass="p-button-secondary"
          (onClick)="export.emit()"
        ></p-button>
        <p-button
          *ngIf="showRefreshButton"
          label="Refresh Data"
          icon="pi pi-refresh"
          styleClass="p-button-primary"
          (onClick)="refresh.emit()"
          [loading]="isLoading"
        ></p-button>
        <ng-content></ng-content>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 32px;
      padding: 32px;
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
    }

    .header-content h1 {
      margin: 0 0 8px 0;
      font-size: 32px;
      font-weight: 700;
      color: #1e293b;
    }

    .header-content p {
      margin: 0;
      font-size: 16px;
      color: #64748b;
    }

    .header-actions {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    /* Dark mode styles */
    .dark .dashboard-header {
      background: #1f2937;
    }

    .dark .header-content h1,
    .dark .header-content p {
      color: #f9fafb;
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .dashboard-header {
        flex-direction: column;
        gap: 16px;
        text-align: center;
      }

      .header-actions {
        width: 100%;
        justify-content: center;
      }

      .header-content h1 {
        font-size: 24px;
      }
    }
  `]
})
export class DashboardHeaderComponent {
  @Input() title = 'Dashboard';
  @Input() subtitle = '';
  @Input() showExportButton = true;
  @Input() showRefreshButton = true;
  @Input() isLoading = false;

  @Output() export = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();
}
