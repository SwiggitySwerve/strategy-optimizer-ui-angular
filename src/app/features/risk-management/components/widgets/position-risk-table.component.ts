import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';

export interface PositionRisk {
  id: string;
  symbol: string;
  quantity: number;
  currentPosition: number;
  currentPrice: number;
  marketValue: number;
  unrealizedPnL: number;
  var95: number;
  exposure: number;
  volatility: number;
}

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  type?: 'text' | 'number' | 'currency' | 'percentage' | 'date';
}

export interface TableAction {
  label: string;
  icon?: string;
  action: (item: any) => void;
  style?: string;
}

@Component({
  selector: 'app-position-risk-table',
  standalone: true,
  imports: [CommonModule, ButtonModule, CardModule, TableModule],
  template: `
    <p-card class="positions-card">
      <ng-template pTemplate="header">
        <div class="card-header">
          <h3>Position Risk Analysis</h3>
          <p-button
            label="Add Sample"
            icon="pi pi-plus"
            size="small"
            (onClick)="addSample.emit()"
          ></p-button>
        </div>
      </ng-template>

      <p-table
        [value]="positions"
        [columns]="columns"
        [paginator]="true"
        [rows]="10"
        [scrollable]="true"
        emptyMessage="No positions found"
      >
        <ng-template pTemplate="header" let-columns>
          <tr>
            <th *ngFor="let col of columns" [pSortableColumn]="col.sortable ? col.key : ''">
              {{ col.label }}
              <p-sortIcon *ngIf="col.sortable" [field]="col.key"></p-sortIcon>
            </th>
            <th *ngIf="actions.length > 0">Actions</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-rowData let-columns="columns">
          <tr>
            <td *ngFor="let col of columns">
              <span *ngIf="col.type === 'currency'">
                {{ rowData[col.key] | currency:'USD':'symbol':'1.0-0' }}
              </span>
              <span *ngIf="col.type === 'percentage'">
                {{ rowData[col.key] | percent:'1.1-1' }}
              </span>
              <span *ngIf="!col.type || col.type === 'text' || col.type === 'number'">
                {{ rowData[col.key] }}
              </span>
            </td>
            <td *ngIf="actions.length > 0">
              <div class="action-buttons">
                <p-button
                  *ngFor="let action of actions"
                  [label]="action.label"
                  [icon]="action.icon"
                  [severity]="action.style === 'danger' ? 'danger' : 'secondary'"
                  size="small"
                  (onClick)="action.action(rowData)"
                ></p-button>
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </p-card>
  `,
  styles: [`
    .positions-card {
      height: 100%;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .action-buttons {
      display: flex;
      gap: 8px;
    }

    .action-buttons ::ng-deep .p-button {
      padding: 0.25rem 0.5rem;
      font-size: 0.75rem;
    }
  `]
})
export class PositionRiskTableComponent {
  @Input() positions: PositionRisk[] = [];

  @Output() addSample = new EventEmitter<void>();
  @Output() viewPosition = new EventEmitter<string>();
  @Output() editPosition = new EventEmitter<string>();
  @Output() closePosition = new EventEmitter<string>();

  get columns(): TableColumn[] {
    return [
      { key: 'symbol', label: 'Symbol', sortable: true },
      { key: 'quantity', label: 'Quantity', sortable: true, type: 'number' },
      { key: 'currentPrice', label: 'Current Price', sortable: true, type: 'currency' },
      { key: 'marketValue', label: 'Market Value', sortable: true, type: 'currency' },
      { key: 'unrealizedPnL', label: 'Unrealized P&L', sortable: true, type: 'currency' },
      { key: 'var95', label: 'VaR (95%)', sortable: true, type: 'currency' },
      { key: 'exposure', label: 'Exposure', sortable: true, type: 'currency' },
      { key: 'volatility', label: 'Volatility', sortable: true, type: 'percentage' }
    ];
  }

  get actions(): TableAction[] {
    return [
      {
        label: 'View',
        icon: 'pi pi-eye',
        action: (item: PositionRisk) => this.viewPosition.emit(item.symbol)
      },
      {
        label: 'Edit',
        icon: 'pi pi-pencil',
        action: (item: PositionRisk) => this.editPosition.emit(item.symbol)
      },
      {
        label: 'Close',
        icon: 'pi pi-times',
        action: (item: PositionRisk) => this.closePosition.emit(item.symbol),
        style: 'danger'
      }
    ];
  }
}