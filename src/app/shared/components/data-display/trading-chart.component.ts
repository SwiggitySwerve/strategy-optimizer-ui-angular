import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, OnChanges, SimpleChanges, ViewChild, ElementRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { Color, ScaleType } from '@swimlane/ngx-charts';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { AppState } from '../../../store/app.state';
import { 
  ChartHeaderComponent, 
  ChartContentComponent, 
  ChartStatesComponent,
  ChartHeaderConfig,
  ChartContentConfig,
  ChartState
} from './chart';

export interface ChartDataPoint {
  name: string | Date;
  value: number;
  series?: string;
  extra?: any;
}

export interface ChartSeries {
  name: string;
  series: ChartDataPoint[];
}

export interface ChartConfig {
  type: 'line' | 'area' | 'bar' | 'candlestick' | 'scatter' | 'pie' | 'donut';
  height: number;
  width?: number;
  showLegend?: boolean;
  showGridLines?: boolean;
  showXAxis?: boolean;
  showYAxis?: boolean;
  showXAxisLabel?: boolean;
  showYAxisLabel?: boolean;
  xAxisLabel?: string;
  yAxisLabel?: string;
  gradient?: boolean;
  animations?: boolean;
  timeline?: boolean;
  autoScale?: boolean;
  curve?: any;
}

export interface ChartTheme {
  primary: string;
  secondary: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
}

@Component({
  selector: 'app-trading-chart',
  standalone: true,
  imports: [
    CommonModule, 
    NgxChartsModule,
    ChartHeaderComponent,
    ChartContentComponent,
    ChartStatesComponent
  ],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <div class="trading-chart-container">
      <!-- Chart Header -->
      <app-chart-header
        [config]="headerConfig"
        (chartTypeChange)="onChartTypeChange($event)"
        (timeRangeChange)="onTimeRangeChange($event)"
        (refresh)="refreshChart()"
      ></app-chart-header>

      <!-- Chart Content -->
      <div class="chart-content-wrapper" [style.height.px]="chartConfig.height">
        <!-- Chart States -->
        <app-chart-states
          *ngIf="shouldShowStates()"
          [state]="chartState"
          (retry)="retryChart()"
        ></app-chart-states>

        <!-- Chart Content -->
        <app-chart-content
          *ngIf="!shouldShowStates()"
          [config]="contentConfig"
          (chartSelect)="onChartSelect($event)"
        ></app-chart-content>
      </div>
    </div>
  `,
  styleUrls: ['./trading-chart.component.css']
})
export class TradingChartComponent implements OnInit, OnDestroy, OnChanges {
  @Input() title?: string;
  @Input() subtitle?: string;
  @Input() data: ChartSeries[] = [];
  @Input() chartData: ChartSeries[] = []; // Alias for data
  @Input() chartConfig: ChartConfig = { type: 'line', height: 400 };
  @Input() showControls = true;
  @Input() isLoading = false;
  @Input() error?: string;
  @Input() theme?: ChartTheme;
  @Input() timePeriods: any[] = []; // Time period options
  @Input() showExportButton = false; // Show export button

  @Output() chartSelect = new EventEmitter<any>();
  @Output() chartTypeChange = new EventEmitter<string>();
  @Output() timeRangeChange = new EventEmitter<string>();
  @Output() timePeriodChange = new EventEmitter<string>(); // Time period change event
  @Output() export = new EventEmitter<void>(); // Export event
  @Output() refresh = new EventEmitter<void>();

  @ViewChild('chartContainer', { static: true }) chartContainer!: ElementRef;

  private destroy$ = new Subject<void>();
  private store = inject(Store<AppState>);

  // Chart state management
  selectedChartType = 'line';
  selectedTimeRange = '1m';
  chartWidth = 0;

  // Available options
  readonly chartTypes = ['line', 'area', 'bar', 'candlestick', 'scatter', 'pie', 'donut'];
  readonly timeRanges = ['1d', '1w', '1m', '3m', '6m', '1y', 'all'];

  // Color scheme
  colorScheme: Color = {
    name: 'trading',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']
  };

  ngOnInit(): void {
    this.initializeChart();
    this.setupResizeListener();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['chartConfig'] || changes['data'] || changes['chartData']) {
      // Use chartData if provided, otherwise fall back to data
      if (this.chartData && this.chartData.length > 0) {
        this.data = this.chartData;
      }
      this.updateChartDimensions();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Computed properties for child components
  get headerConfig(): ChartHeaderConfig {
    return {
      title: this.title,
      subtitle: this.subtitle,
      showControls: this.showControls,
      chartTypes: this.chartTypes,
      timeRanges: this.timeRanges,
      selectedChartType: this.selectedChartType,
      selectedTimeRange: this.selectedTimeRange,
      isLoading: this.isLoading
    };
  }

  get contentConfig(): ChartContentConfig {
    return {
      type: this.selectedChartType as any,
      height: this.chartConfig.height,
      width: this.chartWidth,
      data: this.processData(),
      colorScheme: this.colorScheme,
      showLegend: this.chartConfig.showLegend,
      showGridLines: this.chartConfig.showGridLines,
      showXAxis: this.chartConfig.showXAxis,
      showYAxis: this.chartConfig.showYAxis,
      showXAxisLabel: this.chartConfig.showXAxisLabel,
      showYAxisLabel: this.chartConfig.showYAxisLabel,
      xAxisLabel: this.chartConfig.xAxisLabel,
      yAxisLabel: this.chartConfig.yAxisLabel,
      gradient: this.chartConfig.gradient,
      animations: this.chartConfig.animations,
      timeline: this.chartConfig.timeline,
      autoScale: this.chartConfig.autoScale,
      curve: this.chartConfig.curve
    };
  }

  get chartState(): ChartState {
    return {
      isLoading: this.isLoading,
      error: this.error,
      isEmpty: this.data.length === 0 || this.data.every(series => series.series.length === 0),
      loadingText: 'Loading chart data...',
      emptyText: 'No data available for the selected time range',
      errorText: this.error
    };
  }

  // Event handlers
  onChartTypeChange(type: string): void {
    this.selectedChartType = type;
    this.chartTypeChange.emit(type);
  }

  onTimeRangeChange(range: string): void {
    this.selectedTimeRange = range;
    this.timeRangeChange.emit(range);
  }

  onTimePeriodChange(period: string): void {
    this.timePeriodChange.emit(period);
  }

  onExport(): void {
    this.export.emit();
  }

  onChartSelect(event: any): void {
    this.chartSelect.emit(event);
  }

  refreshChart(): void {
    this.refresh.emit();
  }

  retryChart(): void {
    this.refresh.emit();
  }

  // Private methods
  private initializeChart(): void {
    this.updateChartDimensions();
  }

  private updateChartDimensions(): void {
    if (this.chartContainer?.nativeElement) {
      this.chartWidth = this.chartContainer.nativeElement.offsetWidth;
    }
  }

  private setupResizeListener(): void {
    // Simple resize handling - in production, use ResizeObserver
    window.addEventListener('resize', () => {
      setTimeout(() => this.updateChartDimensions(), 100);
    });
  }

  private processData(): any[] {
    if (this.selectedChartType === 'pie' || this.selectedChartType === 'donut') {
      return this.data.map(series => ({
        name: series.name,
        value: series.series.reduce((sum, point) => sum + point.value, 0)
      }));
    }
    return this.data;
  }

  shouldShowStates(): boolean {
    return this.isLoading || !!this.error || this.data.length === 0 || this.data.every(series => series.series.length === 0);
  }
}
