import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';

export interface ValidationIssueCounts {
  all: number;
  errors: number;
  warnings: number;
  infos: number;
  unresolved: number;
}

@Component({
  selector: 'app-validation-filters',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="validation-controls">
      <div class="filters-section">
        <div class="filter-group">
          <label for="filter-select" class="filter-label">
            <i class="pi pi-filter"></i>
            Filter
          </label>
          <div class="select-wrapper">
            <select id="filter-select" class="form-select" [formControl]="$any(filterForm.get('filter'))">
              <option value="all">All Issues ({{ issueCounts.all }})</option>
              <option value="errors">Errors ({{ issueCounts.errors }})</option>
              <option value="warnings">Warnings ({{ issueCounts.warnings }})</option>
              <option value="infos">Info ({{ issueCounts.infos }})</option>
              <option value="unresolved">Unresolved ({{ issueCounts.unresolved }})</option>
            </select>
            <i class="pi pi-chevron-down select-arrow"></i>
          </div>
        </div>

        <div class="filter-group">
          <label for="category-select" class="filter-label">
            <i class="pi pi-tags"></i>
            Category
          </label>
          <div class="select-wrapper">
            <select id="category-select" class="form-select" [formControl]="$any(filterForm.get('category'))">
              <option value="all">All Categories</option>
              <option value="connection">Connections</option>
              <option value="configuration">Configuration</option>
              <option value="logic">Logic</option>
              <option value="performance">Performance</option>
              <option value="compatibility">Compatibility</option>
            </select>
            <i class="pi pi-chevron-down select-arrow"></i>
          </div>
        </div>
      </div>

      <div class="actions-section">
        <button type="button" class="btn btn-secondary" (click)="clearResolved.emit()">
          <i class="pi pi-check-circle"></i>
          Clear Resolved
        </button>
      </div>
    </div>
  `,
  styles: [`
    .validation-controls {
      display: flex;
      gap: var(--space-4);
      align-items: flex-end;
      padding: var(--space-4);
      border-bottom: 1px solid var(--theme-border-primary);
      background: var(--theme-bg-secondary);
    }

    .filters-section {
      display: flex;
      gap: var(--space-4);
      flex: 1;
    }

    .filter-group {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      min-width: 160px;
    }

    .filter-label {
      display: flex;
      align-items: center;
      gap: var(--space-1-5);
      font-size: var(--font-size-sm);
      font-weight: 600;
      color: var(--theme-text-primary);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .filter-label i {
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
    }

    .select-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }

    .form-select {
      width: 100%;
      padding: var(--space-2) var(--space-3);
      padding-right: var(--space-8);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      background: var(--theme-bg-primary);
      color: var(--theme-text-primary);
      font-size: var(--font-size-sm);
      font-weight: 500;
      outline: none;
      cursor: pointer;
      transition: all 0.2s ease;
      appearance: none;
      -webkit-appearance: none;
      -moz-appearance: none;
    }

    .form-select:hover {
      border-color: var(--theme-border-secondary);
      background: var(--theme-bg-elevated);
    }

    .form-select:focus {
      border-color: var(--primary-500);
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
      background: var(--theme-bg-elevated);
    }

    .select-arrow {
      position: absolute;
      right: var(--space-2);
      color: var(--theme-text-secondary);
      font-size: var(--font-size-sm);
      pointer-events: none;
      transition: color 0.2s ease;
    }

    .form-select:focus + .select-arrow {
      color: var(--primary-500);
    }

    .actions-section {
      display: flex;
      gap: var(--space-2);
      flex-shrink: 0;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-4);
      border: none;
      border-radius: var(--radius-lg);
      font-size: var(--font-size-sm);
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      box-shadow: var(--shadow-sm);
    }

    .btn:hover {
      transform: translateY(-1px);
      box-shadow: var(--shadow-md);
    }

    .btn:active {
      transform: translateY(0);
    }

    .btn-secondary {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-primary);
      border: 1px solid var(--theme-border-secondary);
    }

    .btn-secondary:hover {
      background: var(--theme-bg-elevated);
      border-color: var(--theme-border-primary);
    }

    .btn i {
      font-size: var(--font-size-sm);
    }

    /* Responsive design */
    @media (max-width: 1024px) {
      .validation-controls {
        flex-direction: column;
        gap: var(--space-3);
        align-items: stretch;
      }

      .filters-section {
        gap: var(--space-3);
      }

      .filter-group {
        min-width: auto;
        flex: 1;
      }
    }

    @media (max-width: 768px) {
      .validation-controls {
        padding: var(--space-3);
      }

      .filters-section {
        flex-direction: column;
        gap: var(--space-2);
      }

      .filter-group {
        min-width: auto;
      }

      .actions-section {
        justify-content: stretch;
      }

      .btn {
        flex: 1;
        justify-content: center;
      }
    }

    @media (max-width: 480px) {
      .validation-controls {
        padding: var(--space-2);
        gap: var(--space-2);
      }

      .filter-label {
        font-size: var(--font-size-xs);
      }

      .form-select {
        padding: var(--space-1-5) var(--space-2);
        padding-right: var(--space-6);
        font-size: var(--font-size-xs);
      }

      .btn {
        padding: var(--space-1-5) var(--space-2);
        font-size: var(--font-size-xs);
      }
    }
  `]
})
export class ValidationFiltersComponent {
  @Input() issueCounts!: ValidationIssueCounts;

  @Output() filterChange = new EventEmitter<string>();
  @Output() categoryChange = new EventEmitter<string>();
  @Output() clearResolved = new EventEmitter<void>();

  filterForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.filterForm = this.fb.group({
      filter: ['all'],
      category: ['all']
    });

    // Listen to form changes
    this.filterForm.get('filter')?.valueChanges.subscribe(value => {
      this.filterChange.emit(value);
    });

    this.filterForm.get('category')?.valueChanges.subscribe(value => {
      this.categoryChange.emit(value);
    });
  }
}
