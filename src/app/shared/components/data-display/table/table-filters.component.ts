import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
  formatter?: (value: any) => string;
  type?: 'text' | 'number' | 'date' | 'currency' | 'percentage' | 'status' | 'action';
}

export interface TableFilter {
  key: string;
  value: string;
  operator: 'contains' | 'equals' | 'startsWith' | 'endsWith' | 'greaterThan' | 'lessThan';
}

@Component({
  selector: 'app-table-filters',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="column-filters" *ngIf="showFilters && hasFilterableColumns">
      <div class="filter-row">
        <div class="filter-item" *ngFor="let column of filterableColumns; let i = index">
          <label [for]="'operator-' + column.key + '-' + i" class="filter-label">{{ column.label }}</label>
          <div class="filter-controls">
            <select
              id="operator-{{ column.key }}-{{ i }}"
              class="filter-operator"
              [(ngModel)]="getFilter(column.key).operator"
              (ngModelChange)="onFilterChange(column.key)"
            >
              <option value="contains">Contains</option>
              <option value="equals">Equals</option>
              <option value="startsWith">Starts with</option>
              <option value="endsWith">Ends with</option>
              <option value="greaterThan" *ngIf="column.type === 'number' || column.type === 'date'">Greater than</option>
              <option value="lessThan" *ngIf="column.type === 'number' || column.type === 'date'">Less than</option>
            </select>
            
            <input
              id="value-{{ column.key }}-{{ i }}"
              type="text"
              class="filter-input"
              [placeholder]="'Filter ' + column.label"
              [(ngModel)]="getFilter(column.key).value"
              (ngModelChange)="onFilterChange(column.key)"
            >
            
            <button
              class="clear-filter"
              (click)="clearFilter(column.key)"
              aria-label="Clear filter"
              *ngIf="getFilter(column.key).value"
            >
              <i class="pi pi-times"></i>
            </button>
          </div>
        </div>
      </div>
      
      <div class="filter-actions">
        <button
          class="clear-all-filters"
          (click)="clearAllFilters()"
          *ngIf="hasActiveFilters"
        >
          Clear All Filters
        </button>
      </div>
    </div>
  `,
  styleUrls: ['./table-filters.component.css']
})
export class TableFiltersComponent {
  @Input() columns: TableColumn[] = [];
  @Input() showFilters = true;
  @Input() filters: TableFilter[] = [];
  @Output() filtersChange = new EventEmitter<TableFilter[]>();

  get filterableColumns(): TableColumn[] {
    return this.columns.filter(col => col.filterable);
  }

  get hasFilterableColumns(): boolean {
    return this.filterableColumns.length > 0;
  }

  get hasActiveFilters(): boolean {
    return this.filters.some(filter => filter.value && filter.value.trim() !== '');
  }

  getFilter(key: string): TableFilter {
    let filter = this.filters.find(f => f.key === key);
    if (!filter) {
      filter = { key, value: '', operator: 'contains' };
      this.filters.push(filter);
    }
    return filter;
  }

  onFilterChange(key: string): void {
    this.filtersChange.emit([...this.filters]);
  }

  clearFilter(key: string): void {
    const filter = this.filters.find(f => f.key === key);
    if (filter) {
      filter.value = '';
      this.filtersChange.emit([...this.filters]);
    }
  }

  clearAllFilters(): void {
    this.filters.forEach(filter => filter.value = '');
    this.filtersChange.emit([...this.filters]);
  }
}
