import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';

interface StrategyComparison {
  id: string;
  name: string;
  totalReturn: number;
  sharpeRatio: number;
  maxDrawdown: number;
  winRate: number;
  totalTrades: number;
  profitFactor: number;
  parameters: Record<string, any>;
}

@Component({
  selector: 'app-strategy-comparison-table',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule],
  template: `
    <div class="strategy-comparison-section">
      <div class="section-header">
        <h3>Strategy Comparison</h3>
        <div class="section-actions">
          <p-button
            label="Sort by Return"
            icon="pi pi-sort-amount-down"
            styleClass="p-button-secondary p-button-sm"
            (onClick)="sortByReturn()">
          </p-button>
          <p-button
            label="Sort by Sharpe"
            icon="pi pi-sort-amount-down"
            styleClass="p-button-secondary p-button-sm"
            (onClick)="sortBySharpe()">
          </p-button>
        </div>
      </div>

      <div class="table-container">
        <p-table
          [value]="strategies"
          [paginator]="true"
          [rows]="10"
          [rowsPerPageOptions]="[5, 10, 25]"
          [showCurrentPageReport]="true"
          currentPageReportTemplate="Showing {first} to {last} of {totalRecords} strategies"
          [globalFilterFields]="['name']"
          responsiveLayout="scroll"
          styleClass="p-datatable-striped">

          <ng-template pTemplate="caption">
            <div class="table-caption">
              <span>Compare optimization results across different parameter combinations</span>
            </div>
          </ng-template>

          <ng-template pTemplate="header">
            <tr>
              <th pSortableColumn="name">
                Strategy Name
                <p-sortIcon field="name"></p-sortIcon>
              </th>
              <th pSortableColumn="totalReturn">
                Total Return
                <p-sortIcon field="totalReturn"></p-sortIcon>
              </th>
              <th pSortableColumn="sharpeRatio">
                Sharpe Ratio
                <p-sortIcon field="sharpeRatio"></p-sortIcon>
              </th>
              <th pSortableColumn="maxDrawdown">
                Max Drawdown
                <p-sortIcon field="maxDrawdown"></p-sortIcon>
              </th>
              <th pSortableColumn="winRate">
                Win Rate
                <p-sortIcon field="winRate"></p-sortIcon>
              </th>
              <th pSortableColumn="totalTrades">
                Total Trades
                <p-sortIcon field="totalTrades"></p-sortIcon>
              </th>
              <th pSortableColumn="profitFactor">
                Profit Factor
                <p-sortIcon field="profitFactor"></p-sortIcon>
              </th>
              <th>Actions</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-strategy>
            <tr>
              <td>
                <div class="strategy-name">
                  <strong>{{ strategy.name }}</strong>
                  <div class="strategy-id">{{ strategy.id }}</div>
                </div>
              </td>
              <td [class]="getReturnClass(strategy.totalReturn)">
                <span class="metric-value">{{ formatPercent(strategy.totalReturn) }}</span>
              </td>
              <td [class]="getSharpeClass(strategy.sharpeRatio)">
                <span class="metric-value">{{ strategy.sharpeRatio.toFixed(2) }}</span>
              </td>
              <td [class]="getDrawdownClass(strategy.maxDrawdown)">
                <span class="metric-value">{{ formatPercent(strategy.maxDrawdown) }}</span>
              </td>
              <td [class]="getWinRateClass(strategy.winRate)">
                <span class="metric-value">{{ formatPercent(strategy.winRate) }}</span>
              </td>
              <td>
                <span class="metric-value">{{ strategy.totalTrades }}</span>
              </td>
              <td [class]="getProfitFactorClass(strategy.profitFactor)">
                <span class="metric-value">{{ strategy.profitFactor.toFixed(2) }}</span>
              </td>
              <td>
                <div class="action-buttons">
                  <p-button
                    icon="pi pi-eye"
                    styleClass="p-button-text p-button-sm"
                    pTooltip="View Details"
                    tooltipPosition="top"
                    (onClick)="onStrategySelected.emit(strategy)">
                  </p-button>
                  <p-button
                    icon="pi pi-copy"
                    styleClass="p-button-text p-button-sm"
                    pTooltip="Clone Strategy"
                    tooltipPosition="top"
                    (onClick)="onCloneStrategy.emit(strategy)">
                  </p-button>
                </div>
              </td>
            </tr>
          </ng-template>

          <ng-template pTemplate="emptymessage">
            <tr>
              <td colspan="8" class="empty-message">
                <div class="empty-state">
                  <i class="pi pi-chart-line"></i>
                  <span>No strategy results available</span>
                </div>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>
    </div>
  `,
  styles: [`
    .strategy-comparison-section {
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      padding: var(--space-6);
      box-shadow: var(--shadow-sm);
    }

    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: var(--space-4);
    }

    .section-header h3 {
      margin: 0;
      font-size: var(--font-size-lg);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .section-actions {
      display: flex;
      gap: var(--space-2);
    }

    .table-container {
      overflow-x: auto;
    }

    .table-caption {
      padding: var(--space-3);
      background: var(--theme-bg-secondary);
      border-bottom: 1px solid var(--theme-border-primary);
      color: var(--theme-text-secondary);
      font-size: var(--font-size-sm);
    }

    .strategy-name {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }

    .strategy-name strong {
      color: var(--theme-text-primary);
      font-size: var(--font-size-sm);
    }

    .strategy-id {
      color: var(--theme-text-tertiary);
      font-size: var(--font-size-xs);
      font-family: monospace;
    }

    .metric-value {
      font-weight: 600;
      font-size: var(--font-size-sm);
    }

    .positive {
      color: #22c55e;
    }

    .negative {
      color: #ef4444;
    }

    .neutral {
      color: #6b7280;
    }

    .warning {
      color: #f59e0b;
    }

    .excellent {
      color: #10b981;
    }

    .action-buttons {
      display: flex;
      gap: var(--space-1);
      justify-content: center;
    }

    .empty-message {
      text-align: center;
      padding: var(--space-8);
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-3);
      color: var(--theme-text-secondary);
    }

    .empty-state i {
      font-size: var(--font-size-3xl);
      opacity: 0.5;
    }

    .empty-state span {
      font-size: var(--font-size-lg);
    }

    /* PrimeNG table customizations */
    :host ::ng-deep .p-datatable {
      .p-datatable-thead > tr > th {
        background: var(--theme-bg-secondary);
        color: var(--theme-text-primary);
        font-weight: 600;
        font-size: var(--font-size-sm);
        padding: var(--space-3);
        border-bottom: 1px solid var(--theme-border-primary);
      }

      .p-datatable-tbody > tr > td {
        padding: var(--space-3);
        border-bottom: 1px solid var(--theme-border-secondary);
      }

      .p-datatable-tbody > tr:hover {
        background: var(--theme-bg-tertiary);
      }

      .p-paginator {
        background: var(--theme-bg-secondary);
        color: var(--theme-text-primary);
        border-top: 1px solid var(--theme-border-primary);
      }
    }

    /* Responsive adjustments */
    @media (max-width: 1024px) {
      .strategy-comparison-section {
        padding: var(--space-4);
      }

      .section-header {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-3);
      }

      .section-actions {
        width: 100%;
        justify-content: flex-end;
      }
    }

    @media (max-width: 768px) {
      .strategy-comparison-section {
        padding: var(--space-3);
      }

      .section-header h3 {
        font-size: var(--font-size-base);
      }

      :host ::ng-deep .p-datatable {
        .p-datatable-thead > tr > th,
        .p-datatable-tbody > tr > td {
          padding: var(--space-2);
          font-size: var(--font-size-xs);
        }
      }

      .metric-value {
        font-size: var(--font-size-xs);
      }
    }
  `]
})
export class StrategyComparisonTableComponent {
  @Input() strategies: StrategyComparison[] = [];
  @Output() onStrategySelected = new EventEmitter<StrategyComparison>();
  @Output() onCloneStrategy = new EventEmitter<StrategyComparison>();

  sortByReturn(): void {
    // Implementation for sorting by return
    console.log('Sort by return');
  }

  sortBySharpe(): void {
    // Implementation for sorting by Sharpe ratio
    console.log('Sort by Sharpe');
  }

  getReturnClass(value: number): string {
    if (value > 0.1) return 'positive';
    if (value < -0.05) return 'negative';
    return 'neutral';
  }

  getSharpeClass(value: number): string {
    if (value > 2) return 'excellent';
    if (value > 1) return 'positive';
    if (value < 0) return 'negative';
    return 'neutral';
  }

  getDrawdownClass(value: number): string {
    if (value > -0.1) return 'positive';
    if (value > -0.2) return 'warning';
    return 'negative';
  }

  getWinRateClass(value: number): string {
    if (value > 0.6) return 'excellent';
    if (value > 0.5) return 'positive';
    return 'neutral';
  }

  getProfitFactorClass(value: number): string {
    if (value > 2) return 'excellent';
    if (value > 1.5) return 'positive';
    if (value < 1) return 'negative';
    return 'neutral';
  }

  formatPercent(value: number): string {
    return `${(value * 100).toFixed(2)}%`;
  }
}
