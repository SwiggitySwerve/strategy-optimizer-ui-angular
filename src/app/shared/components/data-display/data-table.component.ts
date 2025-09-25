import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

import { AppState } from '../../../store/app.state';
import * as UiActions from '../../../store/actions/ui.actions';
import { 
  TableHeaderComponent, 
  TableFiltersComponent,
  TableHeaderConfig,
  TableAction,
  TableColumn,
  TableFilter
} from './table';

// Re-export types for external use
export { TableAction, TableColumn, TableFilter, TableHeaderConfig };

export interface TableSort {
  key: string;
  direction: 'asc' | 'desc';
}

export interface TablePagination {
  page: number;
  pageSize: number;
  total: number;
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    TableHeaderComponent,
    TableFiltersComponent
  ],
  template: `
    <div class="data-table-container">
      <!-- Table Header -->
      <app-table-header
        [config]="headerConfig"
        (globalSearchChange)="onGlobalSearchChange($event)"
        (clearSearch)="onClearGlobalSearch()"
        (tableAction)="onTableAction($event)"
      ></app-table-header>

      <!-- Column Filters -->
      <app-table-filters
        [columns]="columns"
        [showFilters]="showColumnFilters"
        [filters]="filters"
        (filtersChange)="onFiltersChange($event)"
      ></app-table-filters>

      <!-- Table Content -->
      <div class="table-content">
        <!-- Table -->
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th 
                  *ngFor="let column of columns"
                  [style.width]="column.width"
                  [class.sortable]="column.sortable"
                  (click)="onSort(column)"
                >
                  <div class="th-content">
                    <span class="th-label">{{ column.label }}</span>
                    <i 
                      *ngIf="column.sortable"
                      class="sort-icon"
                      [class]="getSortIcon(column.key)"
                    ></i>
                  </div>
                </th>
                <th *ngIf="rowActions?.length" class="actions-column">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr 
                *ngFor="let row of paginatedData; trackBy: trackByRow"
                class="table-row"
                [class.selected]="isRowSelected(row)"
              >
                <td 
                  *ngFor="let column of columns"
                  [class]="'td-' + (column.align || 'left')"
                >
                  <div class="cell-content">
                    <span 
                      *ngIf="column.formatter"
                      [innerHTML]="column.formatter(row[column.key])"
                    ></span>
                    <span *ngIf="!column.formatter">{{ row[column.key] }}</span>
                  </div>
                </td>
                <td *ngIf="rowActions?.length" class="actions-cell">
                  <div class="row-actions">
                    <button
                      *ngFor="let action of getVisibleActions(row)"
                      class="row-action-btn"
                      [class]="'btn-' + (action.style || 'secondary')"
                      [disabled]="action.disabled?.(row)"
                      (click)="onRowAction(action, row)"
                    >
                      <i [class]="action.icon"></i>
                      <span class="action-label">{{ action.label }}</span>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="table-pagination" *ngIf="showPagination">
          <div class="pagination-info">
            <span>
              Showing {{ (pagination.page - 1) * pagination.pageSize + 1 }} to 
              {{ Math.min(pagination.page * pagination.pageSize, pagination.total) }} of 
              {{ pagination.total }} entries
            </span>
          </div>
          
          <div class="pagination-controls">
            <button
              class="pagination-btn"
              [disabled]="pagination.page === 1"
              (click)="onPageChange(pagination.page - 1)"
            >
              Previous
            </button>
            
            <div class="page-numbers">
              <button
                *ngFor="let page of getPageNumbers()"
                class="page-btn"
                [class.active]="page === pagination.page"
                (click)="onPageChange(page)"
              >
                {{ page }}
              </button>
            </div>
            
            <button
              class="pagination-btn"
              [disabled]="pagination.page >= getTotalPages()"
              (click)="onPageChange(pagination.page + 1)"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./data-table.component.css']
})
export class DataTableComponent implements OnInit, OnDestroy {
  @Input() title?: string;
  @Input() subtitle?: string;
  @Input() columns: TableColumn[] = [];
  @Input() data: any[] = [];
  @Input() showGlobalSearch = true;
  @Input() showColumnFilters = true;
  @Input() showPagination = true;
  @Input() pageSizeOptions = [10, 25, 50, 100];
  @Input() defaultPageSize = 25;
  @Input() rowActions: TableAction[] = [];
  @Input() tableActions: TableAction[] = [];
  @Input() actions: TableAction[] = []; // Alias for rowActions
  @Input() selectable = false;
  @Input() selectedRows: any[] = [];
  @Input() emptyMessage = 'No data available'; // Empty state message

  @Output() rowSelect = new EventEmitter<any>();
  @Output() rowAction = new EventEmitter<{ action: TableAction; row: any }>();
  @Output() tableAction = new EventEmitter<TableAction>();
  @Output() sortChange = new EventEmitter<TableSort>();
  @Output() filtersChange = new EventEmitter<TableFilter[]>();
  @Output() paginationChange = new EventEmitter<TablePagination>();

  private destroy$ = new Subject<void>();
  private store = inject(Store<AppState>);

  // State
  globalSearchTerm = '';
  filters: TableFilter[] = [];
  sort: TableSort = { key: '', direction: 'asc' };
  pagination: TablePagination = {
    page: 1,
    pageSize: this.defaultPageSize,
    total: 0
  };

  // Computed properties
  get headerConfig(): TableHeaderConfig {
    return {
      title: this.title,
      subtitle: this.subtitle,
      showGlobalSearch: this.showGlobalSearch,
      globalSearchTerm: this.globalSearchTerm,
      tableActions: this.tableActions
    };
  }

  get filteredData(): any[] {
    let result = [...this.data];

    // Apply global search
    if (this.globalSearchTerm) {
      const searchTerm = this.globalSearchTerm.toLowerCase();
      result = result.filter(row =>
        Object.values(row).some(value =>
          String(value).toLowerCase().includes(searchTerm)
        )
      );
    }

    // Apply column filters
    if (this.filters.length > 0) {
      result = result.filter(row =>
        this.filters.every(filter => {
          if (!filter.value) return true;
          
          const cellValue = row[filter.key];
          const filterValue = filter.value.toLowerCase();
          
          switch (filter.operator) {
            case 'contains':
              return String(cellValue).toLowerCase().includes(filterValue);
            case 'equals':
              return String(cellValue).toLowerCase() === filterValue;
            case 'startsWith':
              return String(cellValue).toLowerCase().startsWith(filterValue);
            case 'endsWith':
              return String(cellValue).toLowerCase().endsWith(filterValue);
            case 'greaterThan':
              return Number(cellValue) > Number(filterValue);
            case 'lessThan':
              return Number(cellValue) < Number(filterValue);
            default:
              return true;
          }
        })
      );
    }

    // Apply sorting
    if (this.sort.key) {
      result.sort((a, b) => {
        const aVal = a[this.sort.key];
        const bVal = b[this.sort.key];
        
        if (aVal < bVal) return this.sort.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return this.sort.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }

  get paginatedData(): any[] {
    const start = (this.pagination.page - 1) * this.pagination.pageSize;
    const end = start + this.pagination.pageSize;
    return this.filteredData.slice(start, end);
  }

  ngOnInit(): void {
    // Use actions if provided, otherwise fall back to rowActions
    if (this.actions && this.actions.length > 0) {
      this.rowActions = this.actions;
    }
    this.updatePagination();
    this.setupGlobalSearch();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Event handlers
  onGlobalSearchChange(term: string): void {
    this.globalSearchTerm = term;
    this.pagination.page = 1;
    this.updatePagination();
  }

  onClearGlobalSearch(): void {
    this.globalSearchTerm = '';
    this.pagination.page = 1;
    this.updatePagination();
  }

  onFiltersChange(filters: TableFilter[]): void {
    this.filters = filters;
    this.pagination.page = 1;
    this.updatePagination();
    this.filtersChange.emit(filters);
  }

  onSort(column: TableColumn): void {
    if (!column.sortable) return;

    if (this.sort.key === column.key) {
      this.sort.direction = this.sort.direction === 'asc' ? 'desc' : 'asc';
    } else {
      this.sort.key = column.key;
      this.sort.direction = 'asc';
    }

    this.sortChange.emit({ ...this.sort });
    this.updatePagination();
  }

  onPageChange(page: number): void {
    this.pagination.page = page;
    this.updatePagination();
    this.paginationChange.emit({ ...this.pagination });
  }

  onTableAction(action: TableAction): void {
    this.tableAction.emit(action);
  }

  onRowAction(action: TableAction, row: any): void {
    this.rowAction.emit({ action, row });
  }

  // Utility methods
  private setupGlobalSearch(): void {
    // Debounced global search could be implemented here
  }

  private updatePagination(): void {
    this.pagination.total = this.filteredData.length;
    this.pagination.page = Math.min(this.pagination.page, this.getTotalPages());
  }

  getTotalPages(): number {
    return Math.ceil(this.pagination.total / this.pagination.pageSize);
  }

  getPageNumbers(): number[] {
    const totalPages = this.getTotalPages();
    const currentPage = this.pagination.page;
    const pages: number[] = [];

    // Simple pagination - show current page and neighbors
    for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i++) {
      pages.push(i);
    }

    return pages;
  }

  getSortIcon(key: string): string {
    if (this.sort.key !== key) return 'pi pi-sort';
    return this.sort.direction === 'asc' ? 'pi pi-sort-up' : 'pi pi-sort-down';
  }

  getVisibleActions(row: any): TableAction[] {
    return this.rowActions.filter(action => action.visible?.(row) !== false);
  }

  isRowSelected(row: any): boolean {
    return this.selectable && this.selectedRows.includes(row);
  }

  trackByRow(index: number, row: any): any {
    return row.id || index;
  }

  // Expose Math for template
  Math = Math;
}
