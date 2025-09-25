import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface SystemMetrics {
  apiResponseTime: number;
  activeConnections: number;
  memoryUsage: number;
  queueLength: number;
  cpu?: {
    usage: number;
    cores: number;
  };
  memory?: {
    used: number;
    total: number;
    percentage: number;
  };
  disk?: {
    used: number;
    total: number;
    percentage: number;
  };
  network?: {
    upload: number;
    download: number;
  };
}

@Component({
  selector: 'app-system-status',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="system-status">
      <h3>System Status</h3>
      <div class="metrics-grid" *ngIf="systemMetrics">
        <div class="metric-item">
          <div class="metric-label">API Response Time</div>
          <div class="metric-value">{{ systemMetrics.apiResponseTime }}ms</div>
          <div class="metric-bar">
            <div class="bar-fill" [style.width.%]="minValue(systemMetrics.apiResponseTime, 100)"></div>
          </div>
        </div>
        <div class="metric-item">
          <div class="metric-label">Active Connections</div>
          <div class="metric-value">{{ systemMetrics.activeConnections }}</div>
          <div class="metric-bar">
            <div class="bar-fill" [style.width.%]="minValue(systemMetrics.activeConnections / 10, 100)"></div>
          </div>
        </div>
        <div class="metric-item">
          <div class="metric-label">Memory Usage</div>
          <div class="metric-value">{{ systemMetrics.memoryUsage }}%</div>
          <div class="metric-bar">
            <div class="bar-fill" [style.width.%]="systemMetrics.memoryUsage"></div>
          </div>
        </div>
        <div class="metric-item">
          <div class="metric-label">Queue Length</div>
          <div class="metric-value">{{ systemMetrics.queueLength }}</div>
          <div class="metric-bar">
            <div class="bar-fill" [style.width.%]="minValue(systemMetrics.queueLength * 10, 100)"></div>
          </div>
        </div>
      </div>
      <div *ngIf="!systemMetrics" class="loading-state">
        Loading system metrics...
      </div>
    </div>
  `,
  styles: [`
    .system-status {
      background: white;
      border-radius: 8px;
      padding: 1rem;
    }
    .metrics-grid {
      display: grid;
      gap: 1rem;
      margin-top: 1rem;
    }
    .metric-item {
      padding: 0.75rem;
      border: 1px solid #e5e7eb;
      border-radius: 6px;
    }
    .metric-label {
      font-size: 0.875rem;
      color: #6b7280;
      margin-bottom: 0.25rem;
    }
    .metric-value {
      font-size: 1.25rem;
      font-weight: 600;
      color: #111827;
      margin-bottom: 0.5rem;
    }
    .metric-bar {
      height: 6px;
      background: #e5e7eb;
      border-radius: 3px;
      overflow: hidden;
    }
    .bar-fill {
      height: 100%;
      background: #10b981;
      transition: width 0.3s ease;
    }
    .loading-state {
      text-align: center;
      color: #6b7280;
      padding: 2rem;
    }
  `]
})
export class SystemStatusComponent {
  @Input() systemMetrics: SystemMetrics | null = null;

  minValue(a: number, b: number): number {
    return Math.min(a, b);
  }
}