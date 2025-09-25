import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../../../shared/shared.module';

@Component({
  selector: 'app-strategy-search-bar',
  standalone: true,
  imports: [CommonModule, FormsModule, SharedModule],
  template: `
    <div class="directory-actions">
      <div class="search-section">
        <input
          type="text"
          class="search-input"
          [(ngModel)]="searchQuery"
          (ngModelChange)="onSearchChange($event)"
          placeholder="Search strategies..."
          aria-label="Search strategies"
        />
        <select class="sort-select" [(ngModel)]="sortBy" (ngModelChange)="onSortChange($event)">
          <option value="name">Sort by Name</option>
          <option value="created">Sort by Created</option>
          <option value="updated">Sort by Updated</option>
          <option value="type">Sort by Type</option>
        </select>
      </div>

      <button class="btn btn-primary create-strategy-btn" (click)="createStrategy.emit()">
        <i class="pi pi-plus"></i>
        New Strategy
      </button>
    </div>
  `,
  styles: [`
    .directory-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-4);
      gap: var(--space-4);
    }

    .search-section {
      display: flex;
      gap: var(--space-2);
      flex: 1;
    }

    .search-input {
      flex: 1;
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-sm);
      outline: none;
      background: var(--input-bg);
      color: var(--input-text);
      font-size: var(--font-size-sm);
      transition: border-color 0.2s ease;
    }

    .search-input:focus {
      border-color: var(--input-focus-border);
      box-shadow: var(--input-focus-shadow);
    }

    .sort-select {
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-sm);
      outline: none;
      background: var(--input-bg);
      color: var(--input-text);
      font-size: var(--font-size-sm);
      cursor: pointer;
      min-width: 140px;
      transition: border-color 0.2s ease;
    }

    .sort-select:focus {
      border-color: var(--input-focus-border);
      box-shadow: var(--input-focus-shadow);
    }

    .btn {
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--theme-primary);
      border-radius: var(--radius-sm);
      background: var(--theme-primary);
      color: white;
      cursor: pointer;
      font-size: var(--font-size-sm);
      font-weight: 500;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }

    .btn:hover {
      background: var(--theme-primary-hover);
      border-color: var(--theme-primary-hover);
      transform: translateY(-1px);
    }

    .btn-primary {
      background: var(--theme-primary);
      border-color: var(--theme-primary);
      color: white;
    }

    .create-strategy-btn i {
      font-size: 14px;
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .directory-actions {
        flex-direction: column;
        align-items: stretch;
        gap: var(--space-3);
      }

      .search-section {
        flex-direction: column;
        gap: var(--space-2);
      }

      .sort-select {
        min-width: 100%;
      }

      .create-strategy-btn {
        justify-content: center;
      }
    }
  `]
})
export class StrategySearchBarComponent {
  @Input() searchQuery = '';
  @Input() sortBy = 'name';

  @Output() searchQueryChange = new EventEmitter<string>();
  @Output() sortByChange = new EventEmitter<'name' | 'type' | 'created' | 'updated'>();
  @Output() createStrategy = new EventEmitter<void>();

  onSearchChange(query: string): void {
    this.searchQueryChange.emit(query);
  }

  onSortChange(sort: 'name' | 'type' | 'created' | 'updated'): void {
    this.sortByChange.emit(sort);
  }
}
