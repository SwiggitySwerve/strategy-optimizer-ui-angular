import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface SystemMetrics {
  cpu: {
    usage: number;
    cores: number;
    temperature: number;
  };
  memory: {
    usage: number;
    used: number;
    available: number;
  };
  disk: {
    usage: number;
    iops: number;
    latency: number;
  };
  network: {
    bytesIn: number;
    bytesOut: number;
    errors: number;
  };
}

export interface HealthCard {
  type: 'cpu' | 'memory' | 'disk' | 'network';
  icon: string;
  value: string;
  label: string;
  details: string[];
  healthClass: string;
}

export interface SystemHealthConfig {
  showTemperature?: boolean;
  showIOPS?: boolean;
  showNetworkErrors?: boolean;
  showMemoryDetails?: boolean;
}

@Component({
  selector: 'app-system-health-widget',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="health-overview" *ngIf="systemMetrics">
      <div 
        class="health-card" 
        *ngFor="let card of healthCards"
        [class]="card.healthClass">
        <div class="card-icon">
          <i [class]="card.icon"></i>
        </div>
        <div class="card-content">
          <div class="card-value">{{ card.value }}</div>
          <div class="card-label">{{ card.label }}</div>
          <div class="card-details" *ngIf="config.showMemoryDetails || card.type !== 'memory'">
            <span *ngFor="let detail of card.details">{{ detail }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .health-overview {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .health-card {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1.5rem;
      border-radius: 0.75rem;
      border: 2px solid transparent;
      transition: all 0.2s ease;
      background: var(--neutral-50);
    }

    .health-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .card-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 3rem;
      height: 3rem;
      border-radius: 0.5rem;
      background: var(--primary-100);
      color: var(--primary-600);
      font-size: 1.5rem;
    }

    .card-content {
      flex: 1;
    }

    .card-value {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--neutral-900);
      margin-bottom: 0.25rem;
    }

    .card-label {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--neutral-600);
      margin-bottom: 0.5rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .card-details {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .card-details span {
      font-size: 0.75rem;
      color: var(--neutral-500);
    }

    /* Health status classes */
    .health-card.healthy {
      border-color: var(--success-200);
      background: var(--success-50);
    }

    .health-card.healthy .card-icon {
      background: var(--success-100);
      color: var(--success-600);
    }

    .health-card.warning {
      border-color: var(--warning-200);
      background: var(--warning-50);
    }

    .health-card.warning .card-icon {
      background: var(--warning-100);
      color: var(--warning-600);
    }

    .health-card.critical {
      border-color: var(--error-200);
      background: var(--error-50);
    }

    .health-card.critical .card-icon {
      background: var(--error-100);
      color: var(--error-600);
    }

    /* Dark mode */
    :host-context([data-theme="dark"]) .health-card {
      background: var(--neutral-100);
    }

    :host-context([data-theme="dark"]) .card-value {
      color: var(--neutral-100);
    }

    :host-context([data-theme="dark"]) .card-label {
      color: var(--neutral-400);
    }

    :host-context([data-theme="dark"]) .card-details span {
      color: var(--neutral-500);
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .health-overview {
        grid-template-columns: 1fr;
        gap: 1rem;
      }

      .health-card {
        padding: 1rem;
      }

      .card-icon {
        width: 2.5rem;
        height: 2.5rem;
        font-size: 1.25rem;
      }

      .card-value {
        font-size: 1.25rem;
      }
    }
  `]
})
export class SystemHealthWidgetComponent {
  @Input() systemMetrics: SystemMetrics | null = null;
  @Input() config: SystemHealthConfig = {
    showTemperature: true,
    showIOPS: true,
    showNetworkErrors: true,
    showMemoryDetails: true
  };

  @Output() healthCardClick = new EventEmitter<{ type: string; metrics: any }>();

  get healthCards(): HealthCard[] {
    if (!this.systemMetrics) return [];

    return [
      {
        type: 'cpu',
        icon: 'pi pi-microchip',
        value: `${this.systemMetrics.cpu.usage.toFixed(1)}%`,
        label: 'CPU Usage',
        details: [
          `${this.systemMetrics.cpu.cores} Cores`,
          ...(this.config.showTemperature ? [`${this.systemMetrics.cpu.temperature.toFixed(0)}°C`] : [])
        ],
        healthClass: this.getCpuHealthClass()
      },
      {
        type: 'memory',
        icon: 'pi pi-memory',
        value: `${this.systemMetrics.memory.usage.toFixed(1)}%`,
        label: 'Memory Usage',
        details: [
          `${(this.systemMetrics.memory.used / (1024 * 1024 * 1024)).toFixed(0)}GB Used`,
          `${(this.systemMetrics.memory.available / (1024 * 1024 * 1024)).toFixed(0)}GB Free`
        ],
        healthClass: this.getMemoryHealthClass()
      },
      {
        type: 'disk',
        icon: 'pi pi-hdd',
        value: `${this.systemMetrics.disk.usage.toFixed(1)}%`,
        label: 'Disk Usage',
        details: [
          ...(this.config.showIOPS ? [`${(this.systemMetrics.disk.iops / 1000).toFixed(0)}K IOPS`] : []),
          `${this.systemMetrics.disk.latency.toFixed(1)}ms`
        ],
        healthClass: this.getDiskHealthClass()
      },
      {
        type: 'network',
        icon: 'pi pi-wifi',
        value: `${(this.systemMetrics.network.bytesIn / (1024 * 1024)).toFixed(1)} MB/s`,
        label: 'Network In',
        details: [
          `${(this.systemMetrics.network.bytesOut / (1024 * 1024)).toFixed(1)} MB/s Out`,
          ...(this.config.showNetworkErrors ? [`${this.systemMetrics.network.errors} Errors`] : [])
        ],
        healthClass: this.getNetworkHealthClass()
      }
    ];
  }

  private getCpuHealthClass(): string {
    if (!this.systemMetrics) return 'healthy';
    const usage = this.systemMetrics.cpu.usage;
    if (usage > 90) return 'critical';
    if (usage > 75) return 'warning';
    return 'healthy';
  }

  private getMemoryHealthClass(): string {
    if (!this.systemMetrics) return 'healthy';
    const usage = this.systemMetrics.memory.usage;
    if (usage > 95) return 'critical';
    if (usage > 85) return 'warning';
    return 'healthy';
  }

  private getDiskHealthClass(): string {
    if (!this.systemMetrics) return 'healthy';
    const usage = this.systemMetrics.disk.usage;
    if (usage > 95) return 'critical';
    if (usage > 85) return 'warning';
    return 'healthy';
  }

  private getNetworkHealthClass(): string {
    if (!this.systemMetrics) return 'healthy';
    const errors = this.systemMetrics.network.errors;
    if (errors > 100) return 'critical';
    if (errors > 10) return 'warning';
    return 'healthy';
  }
}
