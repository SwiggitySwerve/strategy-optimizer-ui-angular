/* Dashboard Header Component - Header section for dashboard */
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { trigger, transition, style, animate } from '@angular/animations';

export interface DashboardHeaderData {
  title: string;
  subtitle: string;
  lastUpdateTime: Date;
  isLiveData: boolean;
  isLoading: boolean;
}

@Component({
  selector: 'app-dashboard-header',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  template: `
    <div class="dashboard-header" [@fadeIn]>
      <div class="header-background"></div>
      <div class="header-content">
        <div class="header-left">
          <h1 class="main-title">
            <i class="pi pi-chart-line title-icon"></i>
            {{ headerData.title }}
          </h1>
          <p class="header-subtitle">{{ headerData.subtitle }}</p>
        </div>
        <div class="header-right">
          <div class="status-indicators">
            <div class="status-item" [class]="headerData.isLiveData ? 'status-live' : ''">
              <div class="status-dot" *ngIf="headerData.isLiveData"></div>
              <span>{{ headerData.isLiveData ? 'Live Data' : 'Offline' }}</span>
            </div>
            <div class="status-item">
              <i class="pi pi-clock"></i>
              <span>Updated: {{ headerData.lastUpdateTime | date:'shortTime' }}</span>
            </div>
          </div>
          <div class="header-actions">
            <p-button
              label="Refresh"
              icon="pi pi-refresh"
              styleClass="p-button-outlined p-button-sm"
              (onClick)="onRefresh()"
              [loading]="headerData.isLoading"
            ></p-button>
            <p-button
              label="Settings"
              icon="pi pi-cog"
              styleClass="p-button-primary p-button-sm"
              (onClick)="onSettings()"
            ></p-button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-header {
      position: relative;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 32px;
      padding: 32px;
      background: white;
      border-radius: 16px;
      box-shadow: 0 8px 25px rgba(0,0,0,0.1);
      overflow: hidden;
    }

    .header-background {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, #3b82f6 0%, #10b981 100%);
      border-radius: 16px;
      opacity: 0.05;
      z-index: -1;
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
    }

    .header-left {
      flex: 1;
      margin-right: 40px;
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 20px;
    }

    .main-title {
      margin: 0 0 8px 0;
      font-size: 32px;
      font-weight: 800;
      color: #1e293b;
      display: flex;
      align-items: center;
    }

    .title-icon {
      margin-right: 12px;
      font-size: 28px;
      color: #3b82f6;
    }

    .header-subtitle {
      font-size: 16px;
      color: #6b7280;
      font-weight: 400;
    }

    .status-indicators {
      display: flex;
      gap: 24px;
      align-items: center;
    }

    .status-item {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #64748b;
      font-size: 14px;
      font-weight: 500;
    }

    .status-item .status-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background-color: #10b981;
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0% { opacity: 1; }
      50% { opacity: 0.5; }
      100% { opacity: 1; }
    }

    .header-actions {
      display: flex;
      gap: 12px;
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .dashboard-header {
        padding: 24px;
        flex-direction: column;
        gap: 20px;
        text-align: center;
      }

      .header-content {
        flex-direction: column;
        gap: 20px;
      }

      .header-left {
        margin-right: 0;
        text-align: center;
      }

      .header-right {
        flex-direction: column;
        gap: 16px;
      }

      .main-title {
        font-size: 24px;
        justify-content: center;
      }

      .status-indicators {
        justify-content: center;
      }
    }
  `],
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('600ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ]
})
export class DashboardHeaderComponent {
  @Input() headerData: DashboardHeaderData = {
    title: 'Trading Strategy Dashboard',
    subtitle: 'Real-time monitoring and optimization insights',
    lastUpdateTime: new Date(),
    isLiveData: true,
    isLoading: false
  };

  @Output() refresh = new EventEmitter<void>();
  @Output() settings = new EventEmitter<void>();

  onRefresh(): void {
    this.refresh.emit();
  }

  onSettings(): void {
    this.settings.emit();
  }
}
