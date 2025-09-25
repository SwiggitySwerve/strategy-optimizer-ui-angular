import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';

@Component({
  selector: 'app-risk-chart-section',
  standalone: true,
  imports: [CommonModule, ButtonModule, CardModule],
  template: `
    <p-card class="chart-card">
      <ng-template pTemplate="header">
        <h3>Portfolio Risk Chart</h3>
      </ng-template>

      <div class="chart-placeholder">
        <i class="pi pi-chart-line chart-icon"></i>
        <h4>Risk Analysis Chart</h4>
        <p>Portfolio risk visualization will be displayed here</p>
      </div>

      <ng-template pTemplate="footer">
        <p-button
          label="Export Chart"
          icon="pi pi-download"
          severity="secondary"
          (onClick)="export.emit()"
        ></p-button>
      </ng-template>
    </p-card>
  `,
  styles: [`
    .chart-card {
      height: 100%;
    }

    .chart-placeholder {
      text-align: center;
      padding: 48px 24px;
    }

    .chart-icon {
      font-size: 48px;
      color: #9ca3af;
      margin-bottom: 16px;
    }

    .chart-placeholder h4 {
      margin: 0 0 8px 0;
      color: #374151;
    }

    .chart-placeholder p {
      margin: 0;
      color: #6b7280;
    }
  `]
})
export class RiskChartSectionComponent {
  @Input() chartData: any[] = [];
  @Output() export = new EventEmitter<void>();
}