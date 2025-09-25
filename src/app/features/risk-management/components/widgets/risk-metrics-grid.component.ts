import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

import { NgxChartsModule } from '@swimlane/ngx-charts';
import { SharedModule } from '../../../../shared/shared.module';

export interface RiskMetricsConfig {
  showExportButton?: boolean;
  showControls?: boolean;
  chartHeight?: number;
}

@Component({
  selector: 'app-risk-metrics-grid',
  standalone: true,
  imports: [CommonModule, SharedModule],
  template: `
    <div class="chart-section">
      <div class="section-header">
        <h3>Portfolio Risk Metrics</h3>
        <div class="section-actions">
          <button 
            *ngIf="config.showExportButton"
            class="btn btn-sm btn-outline" 
            (click)="exportRiskReport.emit()"
          >
            <i class="pi pi-download"></i>
            Export
          </button>
        </div>
      </div>
      <div class="chart-container">
        <app-trading-chart
          [chartData]="chartData"
          [title]="'Risk Metrics Over Time'"
          [chartType]="'line'"
          [view]="[700, config.chartHeight || 300]"
        ></app-trading-chart>
      </div>
    </div>
  `,
  styles: [`
    .chart-section {
      background: white;
      border-radius: 12px;
      box-shadow: var(--shadow-sm);
      overflow: hidden;
      margin-bottom: 32px;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      border-bottom: 1px solid var(--neutral-200);
      background: var(--neutral-50);
    }

    .section-header h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: var(--neutral-900);
    }

    .section-actions {
      display: flex;
      gap: 8px;
    }

    .btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px;
      border: 1px solid var(--neutral-300);
      border-radius: 6px;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      transition: all var(--transition-fast);
      background: white;
      color: var(--neutral-700);
    }

    .btn:hover {
      background: var(--neutral-50);
      border-color: var(--neutral-400);
    }

    .btn-outline {
      background: transparent;
      border-color: var(--neutral-300);
    }

    .btn-outline:hover {
      background: var(--neutral-50);
      border-color: var(--neutral-400);
    }

    .chart-container {
      padding: 24px;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .section-header {
        padding: 16px 20px;
      }

      .chart-container {
        padding: 20px;
      }
    }
  `]
})
export class RiskMetricsGridComponent {
  @Input() chartData: any[] = [];
  @Input() config: RiskMetricsConfig = {
    showExportButton: true,
    showControls: true,
    chartHeight: 300
  };

  @Output() exportRiskReport = new EventEmitter<void>();
}
