import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { curveLinear } from 'd3-shape';

export interface ChartContentConfig {
  type: 'line' | 'area' | 'bar' | 'candlestick' | 'scatter' | 'pie' | 'donut';
  height: number;
  width: number;
  data: any[];
  colorScheme: any;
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

@Component({
  selector: 'app-chart-content',
  standalone: true,
  imports: [CommonModule, NgxChartsModule],
  template: `
    <div class="chart-content" [style.height.px]="config.height">
      <!-- Line Chart -->
      <ngx-charts-line-chart
        *ngIf="config.type === 'line'"
        [view]="[config.width, config.height]"
        [scheme]="config.colorScheme"
        [results]="config.data"
        [gradient]="config.gradient ?? false"
        [xAxis]="config.showXAxis ?? true"
        [yAxis]="config.showYAxis ?? true"
        [legend]="config.showLegend ?? true"
        [showXAxisLabel]="config.showXAxisLabel ?? true"
        [showYAxisLabel]="config.showYAxisLabel ?? true"
        [xAxisLabel]="config.xAxisLabel ?? ''"
        [yAxisLabel]="config.yAxisLabel ?? ''"
        [autoScale]="config.autoScale ?? false"
        [timeline]="config.timeline ?? false"
        [curve]="getCurve()"
        [animations]="config.animations ?? true"
        (select)="onChartSelect($event)"
      >
      </ngx-charts-line-chart>

      <!-- Area Chart -->
      <ngx-charts-area-chart
        *ngIf="config.type === 'area'"
        [view]="[config.width, config.height]"
        [scheme]="config.colorScheme"
        [results]="config.data"
        [gradient]="config.gradient ?? false"
        [xAxis]="config.showXAxis ?? true"
        [yAxis]="config.showYAxis ?? true"
        [legend]="config.showLegend ?? true"
        [showXAxisLabel]="config.showXAxisLabel ?? true"
        [showYAxisLabel]="config.showYAxisLabel ?? true"
        [xAxisLabel]="config.xAxisLabel ?? ''"
        [yAxisLabel]="config.yAxisLabel ?? ''"
        [autoScale]="config.autoScale ?? false"
        [timeline]="config.timeline ?? false"
        [curve]="getCurve()"
        [animations]="config.animations ?? true"
        (select)="onChartSelect($event)"
      >
      </ngx-charts-area-chart>

      <!-- Bar Chart -->
      <ngx-charts-bar-vertical
        *ngIf="config.type === 'bar'"
        [view]="[config.width, config.height]"
        [scheme]="config.colorScheme"
        [results]="config.data"
        [gradient]="config.gradient ?? false"
        [xAxis]="config.showXAxis ?? true"
        [yAxis]="config.showYAxis ?? true"
        [legend]="config.showLegend ?? true"
        [showXAxisLabel]="config.showXAxisLabel ?? true"
        [showYAxisLabel]="config.showYAxisLabel ?? true"
        [xAxisLabel]="config.xAxisLabel ?? ''"
        [yAxisLabel]="config.yAxisLabel ?? ''"
        [animations]="config.animations ?? true"
        (select)="onChartSelect($event)"
      >
      </ngx-charts-bar-vertical>

      <!-- Scatter Plot -->
      <div *ngIf="config.type === 'scatter'" class="scatter-chart">
        <div class="scatter-placeholder">
          <p>Scatter chart implementation coming soon</p>
        </div>
      </div>

      <!-- Pie Chart -->
      <ngx-charts-pie-chart
        *ngIf="config.type === 'pie'"
        [view]="[config.width, config.height]"
        [scheme]="config.colorScheme"
        [results]="config.data"
        [gradient]="config.gradient ?? false"
        [legend]="config.showLegend ?? true"
        [labels]="true"
        [doughnut]="false"
        [animations]="config.animations ?? true"
        (select)="onChartSelect($event)"
      >
      </ngx-charts-pie-chart>

      <!-- Donut Chart -->
      <ngx-charts-pie-chart
        *ngIf="config.type === 'donut'"
        [view]="[config.width, config.height]"
        [scheme]="config.colorScheme"
        [results]="config.data"
        [gradient]="config.gradient ?? false"
        [legend]="config.showLegend ?? true"
        [labels]="true"
        [doughnut]="true"
        [animations]="config.animations ?? true"
        (select)="onChartSelect($event)"
      >
      </ngx-charts-pie-chart>

      <!-- Candlestick Chart (Custom implementation) -->
      <div *ngIf="config.type === 'candlestick'" class="candlestick-chart">
        <div class="candlestick-placeholder">
          <p>Candlestick chart implementation coming soon</p>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./chart-content.component.css']
})
export class ChartContentComponent {
  @Input() config!: ChartContentConfig;
  @Output() chartSelect = new EventEmitter<any>();

  onChartSelect(event: any): void {
    this.chartSelect.emit(event);
  }

  getCurve(): any {
    return this.config.curve || curveLinear;
  }
}
