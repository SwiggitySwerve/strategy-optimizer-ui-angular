/* Backtest Results Component - Results display and analysis */
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { Color, ScaleType } from '@swimlane/ngx-charts';

export interface BacktestResult {
  id: string;
  strategyName: string;
  startDate: string;
  endDate: string;
  initialCapital: number;
  finalCapital: number;
  totalReturn: number;
  sharpeRatio: number;
  maxDrawdown: number;
  winRate: number;
  totalTrades: number;
  status: 'completed' | 'running' | 'failed';
  completedAt?: string;
  equityCurve: Array<{ timestamp: string; equity: number }>;
  drawdownCurve: Array<{ timestamp: string; drawdown: number }>;
}

export interface PerformanceMetric {
  label: string;
  value: number;
  format: string;
  class: string;
}

@Component({
  selector: 'app-backtest-results',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    CardModule,
    TableModule,
    TagModule,
    NgxChartsModule
  ],
  template: `
    <div class="backtest-results">
      <!-- Results Header -->
      <div class="results-header">
        <h3>Backtest Results</h3>
        <div class="header-actions">
          <p-button
            label="Export All"
            icon="pi pi-download"
            styleClass="p-button-secondary p-button-sm"
            (onClick)="exportAllResults()"
          ></p-button>
        </div>
      </div>

      <!-- Performance Metrics -->
      <div class="metrics-grid" *ngIf="performanceMetrics.length > 0">
        <div class="metric-card" *ngFor="let metric of performanceMetrics">
          <div class="metric-value" [class]="metric.class">
            {{ metric.value | number:metric.format }}
          </div>
          <div class="metric-label">{{ metric.label }}</div>
        </div>
      </div>

      <!-- Results Table -->
      <p-card>
        <ng-template pTemplate="header">
          <div class="table-header">
            <h4>Completed Backtests</h4>
            <p class="table-subtitle">Detailed performance analysis of your strategy backtests</p>
          </div>
        </ng-template>

        <ng-template pTemplate="content">
          <p-table
            [value]="completedBacktests"
            [loading]="isLoading"
            [paginator]="true"
            [rows]="10"
            [showCurrentPageReport]="true"
            currentPageReportTemplate="Showing {first} to {last} of {totalRecords} entries"
            [rowsPerPageOptions]="[10, 25, 50]"
            styleClass="p-datatable-sm"
          >
            <!-- Strategy Name -->
            <ng-template pTemplate="header">
              <tr>
                <th>Strategy</th>
                <th>Period</th>
                <th>Return</th>
                <th>Sharpe</th>
                <th>Drawdown</th>
                <th>Win Rate</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </ng-template>

            <ng-template pTemplate="body" let-backtest>
              <tr>
                <td>
                  <div class="strategy-info">
                    <strong>{{ backtest.strategyName }}</strong>
                  </div>
                </td>
                <td>
                  <div class="date-range">
                    <div>{{ backtest.startDate | date:'MMM dd' }}</div>
                    <div class="date-separator">-</div>
                    <div>{{ backtest.endDate | date:'MMM dd, yyyy' }}</div>
                  </div>
                </td>
                <td>
                  <span class="return-value" [class]="getReturnClass(backtest.totalReturn)">
                    {{ backtest.totalReturn | number:'1.2-2' }}%
                  </span>
                </td>
                <td>
                  <span class="metric-value" [class]="getMetricClass(backtest.sharpeRatio)">
                    {{ backtest.sharpeRatio | number:'1.2-2' }}
                  </span>
                </td>
                <td>
                  <span class="metric-value negative">
                    {{ backtest.maxDrawdown | number:'1.2-2' }}%
                  </span>
                </td>
                <td>
                  <span class="metric-value" [class]="getMetricClass(backtest.winRate)">
                    {{ backtest.winRate | number:'1.1-1' }}%
                  </span>
                </td>
                <td>
                  <p-tag
                    [value]="backtest.status"
                    [severity]="getStatusSeverity(backtest.status)"
                  ></p-tag>
                </td>
                <td>
                  <div class="action-buttons">
                    <p-button
                      icon="pi pi-eye"
                      styleClass="p-button-text p-button-sm"
                      (onClick)="viewDetails(backtest)"
                      pTooltip="View Details"
                    ></p-button>
                    <p-button
                      icon="pi pi-download"
                      styleClass="p-button-text p-button-sm"
                      (onClick)="exportResult(backtest)"
                      pTooltip="Export Results"
                    ></p-button>
                  </div>
                </td>
              </tr>
            </ng-template>

            <ng-template pTemplate="emptymessage">
              <tr>
                <td colspan="8" class="text-center py-8">
                  <div class="empty-state">
                    <i class="pi pi-chart-line text-4xl text-gray-400 mb-4"></i>
                    <h4 class="text-lg font-medium text-gray-900 mb-2">No Results Yet</h4>
                    <p class="text-gray-600">Run your first backtest to see results here</p>
                  </div>
                </td>
              </tr>
            </ng-template>
          </p-table>
        </ng-template>
      </p-card>

      <!-- Results Summary -->
      <div class="results-summary" *ngIf="completedBacktests.length > 0">
        <div class="summary-card">
          <h4>Summary Statistics</h4>
          <div class="summary-stats">
            <div class="summary-stat">
              <span class="stat-label">Total Backtests:</span>
              <span class="stat-value">{{ completedBacktests.length }}</span>
            </div>
            <div class="summary-stat">
              <span class="stat-label">Average Return:</span>
              <span class="stat-value" [class]="getReturnClass(averageReturn)">
                {{ averageReturn | number:'1.2-2' }}%
              </span>
            </div>
            <div class="summary-stat">
              <span class="stat-label">Best Performance:</span>
              <span class="stat-value positive">
                {{ bestReturn | number:'1.2-2' }}%
              </span>
            </div>
            <div class="summary-stat">
              <span class="stat-label">Worst Performance:</span>
              <span class="stat-value negative">
                {{ worstReturn | number:'1.2-2' }}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .backtest-results {
      margin-bottom: 24px;
    }

    .results-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .results-header h3 {
      margin: 0;
      color: #1e293b;
      font-size: 1.25rem;
      font-weight: 600;
    }

    .header-actions {
      display: flex;
      gap: 12px;
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }

    .metric-card {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      text-align: center;
      border: 1px solid #e5e7eb;
    }

    .metric-value {
      font-size: 1.5rem;
      font-weight: 700;
      margin-bottom: 8px;
    }

    .metric-value.positive {
      color: #059669;
    }

    .metric-value.negative {
      color: #dc2626;
    }

    .metric-value.neutral {
      color: #6b7280;
    }

    .metric-label {
      color: #6b7280;
      font-size: 0.875rem;
      font-weight: 500;
    }

    .table-header {
      padding: 16px 24px;
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      border-radius: 8px 8px 0 0;
    }

    .table-header h4 {
      margin: 0 0 4px 0;
      color: #1e293b;
      font-size: 1.125rem;
      font-weight: 600;
    }

    .table-subtitle {
      margin: 0;
      color: #6b7280;
      font-size: 0.875rem;
    }

    .strategy-info {
      font-weight: 500;
    }

    .date-range {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.875rem;
    }

    .date-separator {
      color: #9ca3af;
    }

    .return-value {
      font-weight: 600;
    }

    .return-value.positive {
      color: #059669;
    }

    .return-value.negative {
      color: #dc2626;
    }

    .metric-value {
      font-weight: 500;
    }

    .metric-value.positive {
      color: #059669;
    }

    .metric-value.negative {
      color: #dc2626;
    }

    .metric-value.neutral {
      color: #6b7280;
    }

    .action-buttons {
      display: flex;
      gap: 8px;
    }

    .empty-state {
      text-align: center;
      padding: 40px 20px;
    }

    .results-summary {
      margin-top: 24px;
    }

    .summary-card {
      background: white;
      padding: 24px;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      border: 1px solid #e5e7eb;
    }

    .summary-card h4 {
      margin: 0 0 16px 0;
      color: #1e293b;
      font-size: 1.125rem;
      font-weight: 600;
    }

    .summary-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }

    .summary-stat {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid #f3f4f6;
    }

    .summary-stat:last-child {
      border-bottom: none;
    }

    .stat-label {
      color: #6b7280;
      font-size: 0.875rem;
    }

    .stat-value {
      font-weight: 600;
      font-size: 0.875rem;
    }

    .stat-value.positive {
      color: #059669;
    }

    .stat-value.negative {
      color: #dc2626;
    }

    @media (max-width: 768px) {
      .results-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 16px;
      }

      .metrics-grid {
        grid-template-columns: 1fr;
      }

      .summary-stats {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class BacktestResultsComponent {
  @Input() completedBacktests: BacktestResult[] = [];
  @Input() performanceMetrics: PerformanceMetric[] = [];
  @Input() isLoading = false;

  @Output() viewDetailsEvent = new EventEmitter<BacktestResult>();
  @Output() exportResultEvent = new EventEmitter<BacktestResult>();
  @Output() exportAllResultsEvent = new EventEmitter<void>();

  get averageReturn(): number {
    if (this.completedBacktests.length === 0) return 0;
    const total = this.completedBacktests.reduce((sum, b) => sum + b.totalReturn, 0);
    return total / this.completedBacktests.length;
  }

  get bestReturn(): number {
    if (this.completedBacktests.length === 0) return 0;
    return Math.max(...this.completedBacktests.map(b => b.totalReturn));
  }

  get worstReturn(): number {
    if (this.completedBacktests.length === 0) return 0;
    return Math.min(...this.completedBacktests.map(b => b.totalReturn));
  }

  getReturnClass(returnValue: number): string {
    if (returnValue > 0) return 'positive';
    if (returnValue < 0) return 'negative';
    return 'neutral';
  }

  getMetricClass(value: number): string {
    if (value > 0) return 'positive';
    if (value < 0) return 'negative';
    return 'neutral';
  }

  getStatusSeverity(status: string): 'secondary' | 'success' | 'info' | 'warning' | 'danger' | 'contrast' {
    switch (status) {
      case 'completed':
        return 'success';
      case 'running':
        return 'warning';
      case 'failed':
        return 'danger';
      default:
        return 'info';
    }
  }

  viewDetails(backtest: BacktestResult): void {
    this.viewDetailsEvent.emit(backtest);
  }

  exportResult(backtest: BacktestResult): void {
    this.exportResultEvent.emit(backtest);
  }

  exportAllResults(): void {
    this.exportAllResultsEvent.emit();
  }
}
