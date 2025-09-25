import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../../../../core/services/theme.service';
import { EmptyStateComponent, EmptyStateConfig } from '../widgets/empty-state.component';

export interface PerformanceData {
  name: string;
  series: Array<{
    name: string;
    value: number;
  }>;
}

export interface TimeRangeOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-performance-chart',
  standalone: true,
  imports: [CommonModule, EmptyStateComponent],
  template: `
    <div class="performance-chart">
      <h3>{{ title }}</h3>
      <div class="chart-content" *ngIf="hasData; else emptyState">
        <div class="chart-placeholder">
          <div class="chart-icon">
            <i class="pi pi-chart-line"></i>
          </div>
          <p>Performance Chart</p>
          <div class="data-preview">
            <div *ngFor="let series of data.slice(0, 3)" class="data-item">
              <span class="series-name">{{ series.name }}</span>
              <span class="series-count">{{ series.series.length }} points</span>
            </div>
          </div>
        </div>
      </div>

      <ng-template #emptyState>
        <app-empty-state 
          [config]="emptyStateConfig"
          [isDarkMode]="isDarkMode$ | async">
        </app-empty-state>
      </ng-template>
    </div>
  `,
  styles: [`
    .performance-chart {
      background: white;
      border-radius: 8px;
      padding: 1rem;
      height: 300px;
      display: flex;
      flex-direction: column;
    }
    .chart-placeholder {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: #6b7280;
    }
    .chart-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
      color: #3b82f6;
    }
    .data-preview {
      margin-top: 1rem;
      width: 100%;
      max-width: 300px;
    }
    .data-item {
      display: flex;
      justify-content: space-between;
      padding: 0.5rem;
      background: #f9fafb;
      border-radius: 4px;
      margin-bottom: 0.25rem;
      font-size: 0.875rem;
    }
    .series-name {
      font-weight: 500;
      color: #374151;
    }
    .series-count {
      color: #6b7280;
    }

    /* Dark mode support */
    :host-context([data-theme="dark"]) .performance-chart {
      background: #334155;
      color: #f1f5f9;
    }

    :host-context([data-theme="dark"]) .chart-placeholder {
      color: #94a3b8;
    }

    :host-context([data-theme="dark"]) .data-item {
      background: #475569;
    }

    :host-context([data-theme="dark"]) .series-name {
      color: #f1f5f9;
    }

    :host-context([data-theme="dark"]) .series-count {
      color: #94a3b8;
    }
  `]
})

export class PerformanceChartComponent {
  @Input() title = 'Performance';
  @Input() performanceData: PerformanceData[] = [];
  @Input() timeRangeOptions: TimeRangeOption[] = [];
  @Input() selectedTimeRange = '';

  @Output() timeRangeChange = new EventEmitter<string>();
  @Output() exportChart = new EventEmitter<void>();

  @Input() data: PerformanceData[] = []; // Keep for backward compatibility

  private themeService = inject(ThemeService);
  isDarkMode$ = this.themeService.isDarkMode$;

  get hasData(): boolean {
    return this.data && this.data.length > 0 && this.data.some(series => series.series.length > 0);
  }

  get emptyStateConfig(): EmptyStateConfig {
    return {
      icon: 'pi pi-chart-line',
      title: 'No Performance Data',
      description: 'Run some strategies and campaigns to see performance charts here.',
      actionText: 'View Strategies',
      actionIcon: 'pi pi-eye',
      showAction: true
    };
  }

  onTimeRangeChange(range: string): void {
    this.timeRangeChange.emit(range);
  }

  onExportChart(): void {
    this.exportChart.emit();
  }
}