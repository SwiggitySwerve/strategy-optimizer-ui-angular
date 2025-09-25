import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface ChartHeaderConfig {
  title?: string;
  subtitle?: string;
  showControls: boolean;
  chartTypes: string[];
  timeRanges: string[];
  selectedChartType: string;
  selectedTimeRange: string;
  isLoading: boolean;
}

@Component({
  selector: 'app-chart-header',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="chart-header" *ngIf="config.title || config.showControls">
      <div class="header-left">
        <h3 class="chart-title" *ngIf="config.title">{{ config.title }}</h3>
        <p class="chart-subtitle" *ngIf="config.subtitle">{{ config.subtitle }}</p>
      </div>
      
      <div class="header-right" *ngIf="config.showControls">
        <div class="chart-controls">
          <!-- Chart Type Selector -->
          <select
            class="chart-type-select"
            [(ngModel)]="config.selectedChartType"
            (ngModelChange)="onChartTypeChange($event)"
          >
            <option *ngFor="let type of config.chartTypes" [value]="type">
              {{ getChartTypeLabel(type) }}
            </option>
          </select>
          
          <!-- Time Range Selector -->
          <select
            class="time-range-select"
            [(ngModel)]="config.selectedTimeRange"
            (ngModelChange)="onTimeRangeChange($event)"
          >
            <option *ngFor="let range of config.timeRanges" [value]="range">
              {{ getTimeRangeLabel(range) }}
            </option>
          </select>
          
          <!-- Refresh Button -->
          <button
            class="refresh-btn"
            (click)="onRefresh()"
            [disabled]="config.isLoading"
            title="Refresh chart data"
          >
            <i class="pi pi-refresh" [class.animate-spin]="config.isLoading"></i>
          </button>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./chart-header.component.css']
})
export class ChartHeaderComponent {
  @Input() config!: ChartHeaderConfig;
  @Output() chartTypeChange = new EventEmitter<string>();
  @Output() timeRangeChange = new EventEmitter<string>();
  @Output() refresh = new EventEmitter<void>();

  onChartTypeChange(type: string): void {
    this.chartTypeChange.emit(type);
  }

  onTimeRangeChange(range: string): void {
    this.timeRangeChange.emit(range);
  }

  onRefresh(): void {
    this.refresh.emit();
  }

  getChartTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      'line': 'Line Chart',
      'area': 'Area Chart',
      'bar': 'Bar Chart',
      'candlestick': 'Candlestick',
      'scatter': 'Scatter Plot',
      'pie': 'Pie Chart',
      'donut': 'Donut Chart'
    };
    return labels[type] || type;
  }

  getTimeRangeLabel(range: string): string {
    const labels: Record<string, string> = {
      '1d': '1 Day',
      '1w': '1 Week',
      '1m': '1 Month',
      '3m': '3 Months',
      '6m': '6 Months',
      '1y': '1 Year',
      'all': 'All Time'
    };
    return labels[range] || range;
  }
}
