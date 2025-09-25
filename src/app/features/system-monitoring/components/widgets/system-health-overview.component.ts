import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SystemMetrics } from '../../../../core/services/performance-monitor-wrapper.service';

@Component({
  selector: 'app-system-health-overview',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="health-overview" *ngIf="systemMetrics">
      <h2 class="section-title">System Health Overview</h2>

      <div class="health-grid">
        <!-- CPU Health Card -->
        <div class="health-card" [class]="getCpuHealthClass()">
          <div class="card-header">
            <div class="card-icon">
              <i class="pi pi-microchip"></i>
            </div>
            <div class="card-title">
              <h3>CPU</h3>
              <span class="health-indicator" [class]="getCpuHealthClass()">
                {{ getCpuHealthText() }}
              </span>
            </div>
          </div>

          <div class="card-content">
            <div class="metric-value">{{ systemMetrics.cpu.usage | number:'1.1-1' }}%</div>
            <div class="metric-label">Usage</div>

            <div class="metric-details">
              <div class="detail-item">
                <span class="detail-label">Cores:</span>
                <span class="detail-value">{{ systemMetrics.cpu.cores }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Temperature:</span>
                <span class="detail-value">{{ systemMetrics.cpu.temperature | number:'1.0-0' }}°C</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Load:</span>
                <span class="detail-value">{{ systemMetrics.cpu.load[0] | number:'1.1-1' }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Memory Health Card -->
        <div class="health-card" [class]="getMemoryHealthClass()">
          <div class="card-header">
            <div class="card-icon">
              <i class="pi pi-memory"></i>
            </div>
            <div class="card-title">
              <h3>Memory</h3>
              <span class="health-indicator" [class]="getMemoryHealthClass()">
                {{ getMemoryHealthText() }}
              </span>
            </div>
          </div>

          <div class="card-content">
            <div class="metric-value">{{ systemMetrics.memory.usage | number:'1.1-1' }}%</div>
            <div class="metric-label">Usage</div>

            <div class="metric-details">
              <div class="detail-item">
                <span class="detail-label">Used:</span>
                <span class="detail-value">{{ (systemMetrics.memory.used / (1024 * 1024 * 1024)) | number:'1.0-0' }}GB</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Total:</span>
                <span class="detail-value">{{ (systemMetrics.memory.total / (1024 * 1024 * 1024)) | number:'1.0-0' }}GB</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Available:</span>
                <span class="detail-value">{{ (systemMetrics.memory.available / (1024 * 1024 * 1024)) | number:'1.0-0' }}GB</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Disk Health Card -->
        <div class="health-card" [class]="getDiskHealthClass()">
          <div class="card-header">
            <div class="card-icon">
              <i class="pi pi-hdd"></i>
            </div>
            <div class="card-title">
              <h3>Disk</h3>
              <span class="health-indicator" [class]="getDiskHealthClass()">
                {{ getDiskHealthText() }}
              </span>
            </div>
          </div>

          <div class="card-content">
            <div class="metric-value">{{ systemMetrics.disk.usage | number:'1.1-1' }}%</div>
            <div class="metric-label">Usage</div>

            <div class="metric-details">
              <div class="detail-item">
                <span class="detail-label">IOPS:</span>
                <span class="detail-value">{{ (systemMetrics.disk.iops / 1000) | number:'1.0-0' }}K</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Latency:</span>
                <span class="detail-value">{{ systemMetrics.disk.latency | number:'1.1-1' }}ms</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Throughput:</span>
                <span class="detail-value">{{ systemMetrics.disk.iops | number:'1.0-0' }} IOPS</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Network Health Card -->
        <div class="health-card" [class]="getNetworkHealthClass()">
          <div class="card-header">
            <div class="card-icon">
              <i class="pi pi-wifi"></i>
            </div>
            <div class="card-title">
              <h3>Network</h3>
              <span class="health-indicator" [class]="getNetworkHealthClass()">
                {{ getNetworkHealthText() }}
              </span>
            </div>
          </div>

          <div class="card-content">
            <div class="metric-value">{{ (systemMetrics.network.bytesIn / (1024 * 1024)) | number:'1.1-1' }} MB/s</div>
            <div class="metric-label">Traffic In</div>

            <div class="metric-details">
              <div class="detail-item">
                <span class="detail-label">Out:</span>
                <span class="detail-value">{{ (systemMetrics.network.bytesOut / (1024 * 1024)) | number:'1.1-1' }} MB/s</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Packets:</span>
                <span class="detail-value">{{ systemMetrics.network.packetsIn | number }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Errors:</span>
                <span class="detail-value">{{ systemMetrics.network.errors }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .health-overview {
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      padding: var(--space-6);
      box-shadow: var(--shadow-sm);
    }

    .section-title {
      margin: 0 0 var(--space-4) 0;
      font-size: var(--font-size-xl);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .health-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: var(--space-4);
    }

    .health-card {
      background: var(--theme-bg-secondary);
      border: 2px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      padding: var(--space-4);
      transition: all 0.2s ease;
      position: relative;
      overflow: hidden;
    }

    .health-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
    }

    .health-card.healthy {
      border-color: #22c55e;
      background: rgba(34, 197, 94, 0.05);
    }

    .health-card.warning {
      border-color: #f59e0b;
      background: rgba(245, 158, 11, 0.05);
    }

    .health-card.critical {
      border-color: #ef4444;
      background: rgba(239, 68, 68, 0.05);
    }

    .card-header {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      margin-bottom: var(--space-4);
    }

    .card-icon {
      width: 48px;
      height: 48px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: var(--font-size-xl);
      background: var(--theme-bg-primary);
      color: var(--theme-text-primary);
      flex-shrink: 0;
    }

    .health-card.healthy .card-icon {
      background: rgba(34, 197, 94, 0.1);
      color: #22c55e;
    }

    .health-card.warning .card-icon {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    .health-card.critical .card-icon {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    .card-title {
      flex: 1;
    }

    .card-title h3 {
      margin: 0 0 var(--space-1) 0;
      font-size: var(--font-size-lg);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .health-indicator {
      display: inline-block;
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-sm);
      font-size: var(--font-size-xs);
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .health-indicator.healthy {
      background: rgba(34, 197, 94, 0.1);
      color: #22c55e;
    }

    .health-indicator.warning {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    .health-indicator.critical {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    .card-content {
      text-align: center;
    }

    .metric-value {
      font-size: var(--font-size-3xl);
      font-weight: 700;
      color: var(--theme-text-primary);
      margin-bottom: var(--space-1);
      line-height: 1.2;
    }

    .metric-label {
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
      font-weight: 500;
      margin-bottom: var(--space-3);
    }

    .metric-details {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .detail-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--space-1-5) var(--space-2);
      background: var(--theme-bg-primary);
      border-radius: var(--radius-sm);
      font-size: var(--font-size-sm);
    }

    .detail-label {
      color: var(--theme-text-secondary);
      font-weight: 500;
    }

    .detail-value {
      color: var(--theme-text-primary);
      font-weight: 600;
      font-family: monospace;
    }

    /* Responsive adjustments */
    @media (max-width: 1024px) {
      .health-overview {
        padding: var(--space-4);
      }

      .health-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: var(--space-3);
      }

      .section-title {
        font-size: var(--font-size-lg);
      }
    }

    @media (max-width: 768px) {
      .health-overview {
        padding: var(--space-3);
      }

      .health-grid {
        grid-template-columns: 1fr;
        gap: var(--space-3);
      }

      .health-card {
        padding: var(--space-3);
      }

      .card-header {
        gap: var(--space-2);
      }

      .card-icon {
        width: 40px;
        height: 40px;
        font-size: var(--font-size-lg);
      }

      .metric-value {
        font-size: var(--font-size-2xl);
      }

      .metric-details {
        gap: var(--space-1-5);
      }

      .detail-item {
        padding: var(--space-1) var(--space-1-5);
        font-size: var(--font-size-xs);
      }
    }

    @media (max-width: 480px) {
      .health-overview {
        padding: var(--space-2);
      }

      .section-title {
        font-size: var(--font-size-base);
        margin-bottom: var(--space-3);
      }

      .health-card {
        padding: var(--space-2);
      }

      .card-title h3 {
        font-size: var(--font-size-base);
      }

      .metric-value {
        font-size: var(--font-size-xl);
      }

      .health-indicator {
        font-size: var(--font-size-xs);
        padding: var(--space-0-5) var(--space-1-5);
      }
    }
  `]
})
export class SystemHealthOverviewComponent {
  @Input() systemMetrics: SystemMetrics | null = null;

  getCpuHealthClass(): string {
    if (!this.systemMetrics?.cpu) return 'healthy';
    const usage = this.systemMetrics.cpu.usage;
    if (usage > 90) return 'critical';
    if (usage > 75) return 'warning';
    return 'healthy';
  }

  getCpuHealthText(): string {
    const healthClass = this.getCpuHealthClass();
    switch (healthClass) {
      case 'critical': return 'Critical';
      case 'warning': return 'Warning';
      default: return 'Healthy';
    }
  }

  getMemoryHealthClass(): string {
    if (!this.systemMetrics?.memory) return 'healthy';
    const usage = this.systemMetrics.memory.usage;
    if (usage > 90) return 'critical';
    if (usage > 80) return 'warning';
    return 'healthy';
  }

  getMemoryHealthText(): string {
    const healthClass = this.getMemoryHealthClass();
    switch (healthClass) {
      case 'critical': return 'Critical';
      case 'warning': return 'Warning';
      default: return 'Healthy';
    }
  }

  getDiskHealthClass(): string {
    if (!this.systemMetrics?.disk) return 'healthy';
    const usage = this.systemMetrics.disk.usage;
    if (usage > 95) return 'critical';
    if (usage > 85) return 'warning';
    return 'healthy';
  }

  getDiskHealthText(): string {
    const healthClass = this.getDiskHealthClass();
    switch (healthClass) {
      case 'critical': return 'Critical';
      case 'warning': return 'Warning';
      default: return 'Healthy';
    }
  }

  getNetworkHealthClass(): string {
    if (!this.systemMetrics?.network) return 'healthy';
    const errors = this.systemMetrics.network.errors;
    if (errors > 100) return 'critical';
    if (errors > 10) return 'warning';
    return 'healthy';
  }

  getNetworkHealthText(): string {
    const healthClass = this.getNetworkHealthClass();
    switch (healthClass) {
      case 'critical': return 'Critical';
      case 'warning': return 'Warning';
      default: return 'Healthy';
    }
  }
}
