import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgxChartsModule, Color, ScaleType } from '@swimlane/ngx-charts';
import { SystemMetrics } from '../../../../core/services/performance-monitor-wrapper.service';

@Component({
  selector: 'app-resource-charts',
  standalone: true,
  imports: [CommonModule, NgxChartsModule],
  template: `
    <div class="resource-charts" *ngIf="systemMetrics">
      <h2 class="section-title">Resource Usage Charts</h2>

      <div class="charts-grid">
        <!-- CPU Usage Chart -->
        <div class="chart-container">
          <h3>CPU Usage Over Time</h3>
          <ngx-charts-line-chart
            [view]="[500, 300]"
            [scheme]="cpuScheme"
            [results]="cpuChartData"
            [gradient]="true"
            [xAxis]="true"
            [yAxis]="true"
            [legend]="true"
            [showXAxisLabel]="true"
            [showYAxisLabel]="true"
            [xAxisLabel]="'Time'"
            [yAxisLabel]="'CPU Usage (%)'"
            [autoScale]="true">
          </ngx-charts-line-chart>
        </div>

        <!-- Memory Usage Chart -->
        <div class="chart-container">
          <h3>Memory Usage Over Time</h3>
          <ngx-charts-area-chart
            [view]="[500, 300]"
            [scheme]="memoryScheme"
            [results]="memoryChartData"
            [gradient]="true"
            [xAxis]="true"
            [yAxis]="true"
            [legend]="true"
            [showXAxisLabel]="true"
            [showYAxisLabel]="true"
            [xAxisLabel]="'Time'"
            [yAxisLabel]="'Memory Usage (%)'"
            [autoScale]="true">
          </ngx-charts-area-chart>
        </div>

        <!-- Disk Usage Chart -->
        <div class="chart-container">
          <h3>Disk Usage Over Time</h3>
          <ngx-charts-line-chart
            [view]="[500, 300]"
            [scheme]="diskScheme"
            [results]="diskChartData"
            [gradient]="false"
            [xAxis]="true"
            [yAxis]="true"
            [legend]="true"
            [showXAxisLabel]="true"
            [showYAxisLabel]="true"
            [xAxisLabel]="'Time'"
            [yAxisLabel]="'Disk Usage (%)'"
            [autoScale]="true">
          </ngx-charts-line-chart>
        </div>

        <!-- Network Traffic Chart -->
        <div class="chart-container">
          <h3>Network Traffic</h3>
          <ngx-charts-bar-vertical
            [view]="[500, 300]"
            [scheme]="networkScheme"
            [results]="networkChartData"
            [xAxis]="true"
            [yAxis]="true"
            [legend]="true"
            [showXAxisLabel]="true"
            [showYAxisLabel]="true"
            [xAxisLabel]="'Time'"
            [yAxisLabel]="'MB/s'">
          </ngx-charts-bar-vertical>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .resource-charts {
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

    .charts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
      gap: var(--space-6);
    }

    .chart-container {
      background: var(--theme-bg-secondary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      padding: var(--space-4);
      box-shadow: var(--shadow-sm);
    }

    .chart-container h3 {
      margin: 0 0 var(--space-4) 0;
      font-size: var(--font-size-lg);
      font-weight: 600;
      color: var(--theme-text-primary);
      text-align: center;
    }

    :host ::ng-deep ngx-charts-line-chart,
    :host ::ng-deep ngx-charts-area-chart,
    :host ::ng-deep ngx-charts-bar-vertical {
      .chart-container {
        background: transparent !important;
      }

      .gridline-path {
        stroke: var(--theme-border-secondary);
      }

      .axis-label,
      .axis-tick text {
        fill: var(--theme-text-secondary);
        font-size: var(--font-size-sm);
      }

      .legend-title,
      .legend-label {
        fill: var(--theme-text-primary);
        font-size: var(--font-size-sm);
      }

      .line {
        stroke-width: 2px;
      }

      .bar {
        stroke-width: 0;
      }
    }

    /* Responsive adjustments */
    @media (max-width: 1200px) {
      .charts-grid {
        grid-template-columns: 1fr;
        gap: var(--space-4);
      }

      .resource-charts {
        padding: var(--space-4);
      }

      .section-title {
        font-size: var(--font-size-lg);
      }
    }

    @media (max-width: 768px) {
      .resource-charts {
        padding: var(--space-3);
      }

      .charts-grid {
        gap: var(--space-3);
      }

      .chart-container {
        padding: var(--space-3);
      }

      .chart-container h3 {
        font-size: var(--font-size-base);
        margin-bottom: var(--space-3);
      }

      :host ::ng-deep ngx-charts-line-chart,
      :host ::ng-deep ngx-charts-area-chart,
      :host ::ng-deep ngx-charts-bar-vertical {
        width: 100% !important;
        height: 250px !important;
      }
    }

    @media (max-width: 480px) {
      .resource-charts {
        padding: var(--space-2);
      }

      .section-title {
        font-size: var(--font-size-base);
        margin-bottom: var(--space-3);
      }

      .charts-grid {
        gap: var(--space-2);
      }

      .chart-container {
        padding: var(--space-2);
      }

      .chart-container h3 {
        font-size: var(--font-size-sm);
        margin-bottom: var(--space-2);
      }

      :host ::ng-deep ngx-charts-line-chart,
      :host ::ng-deep ngx-charts-area-chart,
      :host ::ng-deep ngx-charts-bar-vertical {
        width: 100% !important;
        height: 200px !important;
      }
    }
  `]
})
export class ResourceChartsComponent {
  @Input() systemMetrics: SystemMetrics | null = null;

  // Chart color schemes
  cpuScheme: Color = {
    name: 'cpuScheme',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#10b981', '#3b82f6']
  };

  memoryScheme: Color = {
    name: 'memoryScheme',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#3b82f6', '#8b5cf6']
  };

  diskScheme: Color = {
    name: 'diskScheme',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#f59e0b', '#ef4444']
  };

  networkScheme: Color = {
    name: 'networkScheme',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#22c55e', '#06b6d4']
  };

  // Computed chart data
  get cpuChartData(): any[] {
    if (!this.systemMetrics?.cpu) return [];

    return [{
      name: 'CPU Usage',
      series: [
        { name: 'Current', value: this.systemMetrics.cpu.usage },
        { name: 'Load Average', value: this.systemMetrics.cpu.load[0] || 0 }
      ]
    }];
  }

  get memoryChartData(): any[] {
    if (!this.systemMetrics?.memory) return [];

    return [{
      name: 'Memory Usage',
      series: [
        { name: 'Current', value: this.systemMetrics.memory.usage },
        { name: 'Swap Usage', value: this.systemMetrics.memory.swap ? (this.systemMetrics.memory.swap.used / this.systemMetrics.memory.swap.total) * 100 : 0 }
      ]
    }];
  }

  get diskChartData(): any[] {
    if (!this.systemMetrics?.disk) return [];

    return [{
      name: 'Disk Usage',
      series: [
        { name: 'Current', value: this.systemMetrics.disk.usage },
        { name: 'IOPS', value: this.systemMetrics.disk.iops || 0 }
      ]
    }];
  }

  get networkChartData(): any[] {
    if (!this.systemMetrics?.network) return [];

    return [
      {
        name: 'In',
        value: this.systemMetrics.network.bytesIn / (1024 * 1024)
      },
      {
        name: 'Out',
        value: this.systemMetrics.network.bytesOut / (1024 * 1024)
      }
    ];
  }
}
