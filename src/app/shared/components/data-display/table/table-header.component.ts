import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface TableHeaderConfig {
  title?: string;
  subtitle?: string;
  showGlobalSearch: boolean;
  globalSearchTerm: string;
  tableActions: any[];
}

export interface TableAction {
  label: string;
  icon: string;
  action: (row: any) => void;
  style?: 'primary' | 'secondary' | 'danger';
  disabled?: (row: any) => boolean;
  visible?: (row: any) => boolean;
}

@Component({
  selector: 'app-table-header',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="table-header">
      <div class="header-left">
        <h3 class="table-title" *ngIf="config.title">{{ config.title }}</h3>
        <p class="table-subtitle" *ngIf="config.subtitle">{{ config.subtitle }}</p>
      </div>
      
      <div class="header-right">
        <!-- Global Search -->
        <div class="global-search" *ngIf="config.showGlobalSearch">
          <div class="search-input-wrapper">
            <i class="pi pi-search search-icon"></i>
            <input
              type="text"
              class="search-input"
              placeholder="Search all columns..."
              [(ngModel)]="config.globalSearchTerm"
              (ngModelChange)="onGlobalSearchChange($event)"
            >
            <button
              *ngIf="config.globalSearchTerm"
              class="clear-search"
              (click)="onClearSearch()"
              aria-label="Clear search"
            >
              <i class="pi pi-times"></i>
            </button>
          </div>
        </div>

        <!-- Table Actions -->
        <div class="table-actions" *ngIf="config.tableActions?.length">
          <button
            *ngFor="let action of config.tableActions"
            class="action-btn"
            [class]="'btn-' + (action.style || 'secondary')"
            (click)="onTableAction(action)"
          >
            <i [class]="action.icon"></i>
            <span class="action-label">{{ action.label }}</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./table-header.component.css']
})
export class TableHeaderComponent {
  @Input() config!: TableHeaderConfig;
  @Output() globalSearchChange = new EventEmitter<string>();
  @Output() clearSearch = new EventEmitter<void>();
  @Output() tableAction = new EventEmitter<TableAction>();

  onGlobalSearchChange(term: string): void {
    this.globalSearchChange.emit(term);
  }

  onClearSearch(): void {
    this.clearSearch.emit();
  }

  onTableAction(action: TableAction): void {
    this.tableAction.emit(action);
  }
}
