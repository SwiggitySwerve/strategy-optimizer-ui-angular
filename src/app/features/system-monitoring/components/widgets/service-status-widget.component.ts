import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

export interface ServiceStatus {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'degraded' | 'maintenance';
  uptime: number;
  responseTime: number;
  lastCheck: Date;
  version: string;
  endpoint: string;
}

export interface ServiceStatusConfig {
  showUptime?: boolean;
  showResponseTime?: boolean;
  showVersion?: boolean;
  showEndpoint?: boolean;
  showActions?: boolean;
}

@Component({
  selector: 'app-service-status-widget',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  template: `
    <div class="service-status-widget">
      <div class="widget-header">
        <h3>Service Status</h3>
        <div class="header-actions">
          <p-button 
            icon="pi pi-refresh" 
            styleClass="p-button-text p-button-sm"
            pTooltip="Refresh Status"
            (onClick)="refreshStatus.emit()">
          </p-button>
        </div>
      </div>

      <div class="services-grid" *ngIf="services.length > 0">
        <div 
          class="service-card" 
          *ngFor="let service of services"
          [class]="'status-' + service.status">
          <div class="service-header">
            <div class="service-info">
              <div class="service-name">{{ service.name }}</div>
              <div class="service-status">
                <i class="pi pi-circle-fill"></i>
                <span>{{ service.status | titlecase }}</span>
              </div>
            </div>
            <div class="service-actions" *ngIf="config.showActions">
              <p-button 
                icon="pi pi-external-link" 
                styleClass="p-button-text p-button-sm"
                pTooltip="View Service"
                (onClick)="viewService.emit(service)">
              </p-button>
            </div>
          </div>

          <div class="service-details">
            <div class="detail-row" *ngIf="config.showUptime">
              <span class="label">Uptime:</span>
              <span class="value">{{ formatUptime(service.uptime) }}</span>
            </div>
            <div class="detail-row" *ngIf="config.showResponseTime">
              <span class="label">Response:</span>
              <span class="value" [class]="getResponseTimeClass(service.responseTime)">
                {{ service.responseTime }}ms
              </span>
            </div>
            <div class="detail-row" *ngIf="config.showVersion">
              <span class="label">Version:</span>
              <span class="value">{{ service.version }}</span>
            </div>
            <div class="detail-row" *ngIf="config.showEndpoint">
              <span class="label">Endpoint:</span>
              <span class="value endpoint">{{ service.endpoint }}</span>
            </div>
            <div class="detail-row">
              <span class="label">Last Check:</span>
              <span class="value">{{ service.lastCheck | date:'short' }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="no-services" *ngIf="services.length === 0">
        <i class="pi pi-info-circle"></i>
        <p>No services configured</p>
      </div>
    </div>
  `,
  styles: [`
    .service-status-widget {
      background: var(--neutral-50);
      border: 1px solid var(--neutral-200);
      border-radius: 0.75rem;
      padding: 1.5rem;
      margin-bottom: 2rem;
    }

    .widget-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }

    .widget-header h3 {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--neutral-800);
    }

    .header-actions {
      display: flex;
      gap: 0.5rem;
    }

    .services-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: 1rem;
    }

    .service-card {
      background: white;
      border: 1px solid var(--neutral-200);
      border-radius: 0.5rem;
      padding: 1rem;
      transition: all 0.2s ease;
    }

    .service-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .service-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }

    .service-info {
      flex: 1;
    }

    .service-name {
      font-weight: 600;
      color: var(--neutral-800);
      margin-bottom: 0.25rem;
    }

    .service-status {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
      font-weight: 500;
    }

    .service-status i {
      font-size: 0.75rem;
    }

    .service-actions {
      display: flex;
      gap: 0.25rem;
    }

    .service-details {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .detail-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.875rem;
    }

    .label {
      color: var(--neutral-600);
      font-weight: 500;
    }

    .value {
      color: var(--neutral-800);
      font-weight: 600;
    }

    .endpoint {
      font-family: monospace;
      font-size: 0.75rem;
      max-width: 200px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    /* Status classes */
    .service-card.status-online {
      border-color: var(--success-200);
      background: var(--success-50);
    }

    .service-card.status-online .service-status {
      color: var(--success-700);
    }

    .service-card.status-online .service-status i {
      color: var(--success-600);
    }

    .service-card.status-offline {
      border-color: var(--error-200);
      background: var(--error-50);
    }

    .service-card.status-offline .service-status {
      color: var(--error-700);
    }

    .service-card.status-offline .service-status i {
      color: var(--error-600);
    }

    .service-card.status-degraded {
      border-color: var(--warning-200);
      background: var(--warning-50);
    }

    .service-card.status-degraded .service-status {
      color: var(--warning-700);
    }

    .service-card.status-degraded .service-status i {
      color: var(--warning-600);
    }

    .service-card.status-maintenance {
      border-color: var(--info-200);
      background: var(--info-50);
    }

    .service-card.status-maintenance .service-status {
      color: var(--info-700);
    }

    .service-card.status-maintenance .service-status i {
      color: var(--info-600);
    }

    /* Response time classes */
    .value.excellent {
      color: var(--success-600);
    }

    .value.good {
      color: var(--success-500);
    }

    .value.warning {
      color: var(--warning-600);
    }

    .value.critical {
      color: var(--error-600);
    }

    .no-services {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
      padding: 2rem;
      color: var(--neutral-500);
      text-align: center;
    }

    .no-services i {
      font-size: 2rem;
      color: var(--neutral-400);
    }

    .no-services p {
      margin: 0;
      font-size: 1rem;
    }

    /* Dark mode */
    :host-context([data-theme="dark"]) .service-status-widget {
      background: var(--neutral-100);
      border-color: var(--neutral-300);
    }

    :host-context([data-theme="dark"]) .service-card {
      background: var(--neutral-200);
      border-color: var(--neutral-400);
    }

    :host-context([data-theme="dark"]) .service-name {
      color: var(--neutral-200);
    }

    :host-context([data-theme="dark"]) .value {
      color: var(--neutral-100);
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .services-grid {
        grid-template-columns: 1fr;
      }

      .service-card {
        padding: 0.75rem;
      }

      .widget-header h3 {
        font-size: 1.125rem;
      }
    }
  `]
})
export class ServiceStatusWidgetComponent {
  @Input() services: ServiceStatus[] = [];
  @Input() config: ServiceStatusConfig = {
    showUptime: true,
    showResponseTime: true,
    showVersion: true,
    showEndpoint: true,
    showActions: true
  };

  @Output() refreshStatus = new EventEmitter<void>();
  @Output() viewService = new EventEmitter<ServiceStatus>();

  formatUptime(uptime: number): string {
    const days = Math.floor(uptime / (24 * 60 * 60 * 1000));
    const hours = Math.floor((uptime % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    const minutes = Math.floor((uptime % (60 * 60 * 1000)) / (60 * 1000));

    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  }

  getResponseTimeClass(responseTime: number): string {
    if (responseTime < 100) return 'excellent';
    if (responseTime < 200) return 'good';
    if (responseTime < 500) return 'warning';
    return 'critical';
  }
}
