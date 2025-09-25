import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';

export interface StrategyComparison {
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
  selector: 'app-strategy-comparison',
  standalone: true,
  imports: [CommonModule, FormsModule, TableModule],
  template: `
    <div class="strategy-comparison">
      <div class="comparison-controls">
        <div class="control-group">
          <label for="sortBy">Sort by:</label>
          <select id="sortBy" class="sort-select" [(ngModel)]="sortBy" (ngModelChange)="onSortChange()">
            <option value="totalReturn">Total Return</option>
            <option value="sharpeRatio">Sharpe Ratio</option>
            <option value="winRate">Win Rate</option>
            <option value="profitFactor">Profit Factor</option>
          </select>
        </div>
        <div class="control-group">
          <label for="topCount">Top:</label>
          <select id="topCount" class="sort-select" [(ngModel)]="topCount" (ngModelChange)="onSortChange()">
            <option [value]="5">5 Strategies</option>
            <option [value]="10">10 Strategies</option>
            <option [value]="25">25 Strategies</option>
            <option [value]="50">50 Strategies</option>
          </select>
        </div>
      </div>

      <div class="comparison-table">
        <p-table
          [value]="sortedStrategies"
          [paginator]="true"
          [rows]="10"
          [loading]="isLoading"
          sortMode="multiple"
          class="strategies-table"
          [responsiveLayout]="'scroll'">
          <ng-template pTemplate="header">
            <tr>
              <th pSortableColumn="name">Strategy Name
                <p-sortIcon field="name"></p-sortIcon>
              </th>
              <th pSortableColumn="totalReturn" class="text-right">Total Return
                <p-sortIcon field="totalReturn"></p-sortIcon>
              </th>
              <th pSortableColumn="sharpeRatio" class="text-right">Sharpe Ratio
                <p-sortIcon field="sharpeRatio"></p-sortIcon>
              </th>
              <th pSortableColumn="maxDrawdown" class="text-right">Max Drawdown
                <p-sortIcon field="maxDrawdown"></p-sortIcon>
              </th>
              <th pSortableColumn="winRate" class="text-right">Win Rate
                <p-sortIcon field="winRate"></p-sortIcon>
              </th>
              <th pSortableColumn="totalTrades" class="text-right">Total Trades
                <p-sortIcon field="totalTrades"></p-sortIcon>
              </th>
              <th pSortableColumn="profitFactor" class="text-right">Profit Factor
                <p-sortIcon field="profitFactor"></p-sortIcon>
              </th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-strategy>
            <tr>
              <td>
                <div class="strategy-name">
                  <strong>{{ strategy.name }}</strong>
                  <small class="strategy-id">{{ strategy.id }}</small>
                </div>
              </td>
              <td class="text-right">
                <span class="metric-value" [class]="getReturnClass(strategy.totalReturn)">
                  {{ strategy.totalReturn | number:'1.2-2' }}%
                </span>
              </td>
              <td class="text-right">
                <span class="metric-value">{{ strategy.sharpeRatio | number:'1.3-3' }}</span>
              </td>
              <td class="text-right">
                <span class="metric-value negative">{{ strategy.maxDrawdown | number:'1.2-2' }}%</span>
              </td>
              <td class="text-right">
                <span class="metric-value">{{ strategy.winRate | number:'1.1-1' }}%</span>
              </td>
              <td class="text-right">
                <span class="metric-value">{{ strategy.totalTrades }}</span>
              </td>
              <td class="text-right">
                <span class="metric-value" [class]="getProfitFactorClass(strategy.profitFactor)">
                  {{ strategy.profitFactor | number:'1.2-2' }}
                </span>
              </td>
            </tr>
          </ng-template>
          <ng-template pTemplate="emptymessage">
            <tr>
              <td colspan="7" class="text-center">
                No strategies found for comparison.
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>
    </div>
  `,
  styles: [`
    .strategy-comparison {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .comparison-controls {
      display: flex;
      gap: 24px;
      padding: 20px;
      background: #f8fafc;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
    }

    .control-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .control-group label {
      font-size: 14px;
      font-weight: 500;
      color: #374151;
    }

    .sort-select {
      padding: 8px 12px;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      background: white;
      font-size: 14px;
      min-width: 150px;
    }

    .comparison-table {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
    }

    .strategies-table {
      font-size: 14px;
      width: 100%;
    }

    .strategy-name {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .strategy-id {
      color: #6b7280;
      font-size: 12px;
    }

    .text-right {
      text-align: right;
    }

    .text-center {
      text-align: center;
      padding: 40px;
      color: #6b7280;
    }

    .metric-value {
      font-weight: 600;
      color: #1e293b;
    }

    .metric-value.positive {
      color: #10b981;
    }

    .metric-value.negative {
      color: #ef4444;
    }

    /* Dark mode styles */
    .dark .comparison-controls {
      background: #1f2937;
      border-color: #374151;
    }

    .dark .comparison-table {
      background: #1f2937;
    }

    .dark .control-group label {
      color: #e5e7eb;
    }

    .dark .sort-select {
      background: #374151;
      border-color: #4b5563;
      color: #f9fafb;
    }

    .dark .metric-value {
      color: #f9fafb;
    }

    .dark .metric-value.positive {
      color: #4ade80;
    }

    .dark .metric-value.negative {
      color: #f87171;
    }

    .dark .text-center {
      color: #9ca3af;
    }

    .dark .strategy-id {
      color: #9ca3af;
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .comparison-controls {
        flex-direction: column;
        gap: 16px;
      }

      .sort-select {
        min-width: 100%;
      }

      .strategies-table {
        font-size: 12px;
      }

      .strategy-name {
        min-width: 120px;
      }
    }

    /* PrimeNG table overrides */
    :host ::ng-deep .p-datatable .p-datatable-tbody > tr:hover {
      background-color: #f8fafc;
    }

    :host ::ng-deep .p-datatable .p-sortable-column .p-sortable-column-icon {
      color: #6b7280;
    }

    :host ::ng-deep .p-paginator {
      padding: 16px;
      background: #f9fafb;
      border: none;
    }

    /* Dark mode PrimeNG overrides */
    .dark :host ::ng-deep .p-datatable .p-datatable-tbody > tr:hover {
      background-color: #374151;
    }

    .dark :host ::ng-deep .p-datatable .p-sortable-column .p-sortable-column-icon {
      color: #9ca3af;
    }

    .dark :host ::ng-deep .p-paginator {
      background: #374151;
    }
  `]
})
export class StrategyComparisonComponent implements OnChanges {
  @Input() strategies: StrategyComparison[] = [];
  @Input() isLoading = false;
  @Input() sortBy: string = 'totalReturn';
  @Input() topCount: number = 10;

  @Output() sortChange = new EventEmitter<{ sortBy: string; topCount: number }>();

  sortedStrategies: StrategyComparison[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['strategies'] || changes['sortBy'] || changes['topCount']) {
      this.sortStrategies();
    }
  }

  sortStrategies(): void {
    this.sortedStrategies = [...this.strategies]
      .sort((a, b) => {
        const aValue = a[this.sortBy as keyof StrategyComparison] as number;
        const bValue = b[this.sortBy as keyof StrategyComparison] as number;

        if (this.sortBy === 'maxDrawdown') {
          // For drawdown, lower is better
          return aValue - bValue;
        }
        return bValue - aValue; // Higher is better for all other metrics
      })
      .slice(0, this.topCount);
  }

  onSortChange(): void {
    this.sortStrategies();
    this.sortChange.emit({
      sortBy: this.sortBy,
      topCount: this.topCount
    });
  }

  getReturnClass(returnValue: number): string {
    return returnValue >= 0 ? 'positive' : 'negative';
  }

  getProfitFactorClass(profitFactor: number): string {
    return profitFactor >= 1.5 ? 'positive' : profitFactor >= 1.0 ? 'neutral' : 'negative';
  }
}
