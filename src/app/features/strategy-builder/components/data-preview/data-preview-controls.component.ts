import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-data-preview-controls',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="data-controls">
      <div class="control-group">
        <label for="auto-refresh">Auto-refresh:</label>
                  <input
          id="auto-refresh"
          type="checkbox"
          [formControl]="$any(controlsForm.get('autoRefresh'))">
      </div>
      <div class="control-group">
        <label for="history">History:</label>
        <select
          id="history"
          class="form-control"
          [formControl]="$any(controlsForm.get('history'))">
          <option value="10">Last 10</option>
          <option value="50">Last 50</option>
          <option value="100">Last 100</option>
          <option value="all">All</option>
        </select>
      </div>
      <button
        type="button"
        class="btn btn-secondary btn-sm"
        (click)="refreshData.emit()">
        🔄 Refresh
      </button>
    </div>
  `,
  styles: [`
    .data-controls {
      display: flex;
      gap: var(--space-4);
      align-items: flex-end;
      padding: var(--space-4);
      background: var(--theme-bg-secondary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      margin-bottom: var(--space-4);
    }

    .control-group {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      min-width: 120px;
    }

    label {
      font-size: var(--font-size-sm);
      font-weight: 500;
      color: var(--theme-text-primary);
    }

    .form-control {
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      background: var(--input-bg);
      color: var(--input-text);
      font-size: var(--font-size-sm);
      outline: none;
      cursor: pointer;
      transition: border-color 0.2s ease;
    }

    .form-control:focus {
      border-color: var(--input-focus-border);
      box-shadow: var(--input-focus-shadow);
    }

    input[type="checkbox"] {
      width: 18px;
      height: 18px;
      cursor: pointer;
      accent-color: var(--theme-accent);
    }

    .btn {
      padding: var(--space-2) var(--space-4);
      border: none;
      border-radius: var(--radius-md);
      font-size: var(--font-size-sm);
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      white-space: nowrap;
    }

    .btn-secondary {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-primary);
      border: 1px solid var(--theme-border-primary);
    }

    .btn-secondary:hover {
      background: var(--theme-bg-primary);
      border-color: var(--theme-border-secondary);
    }

    .btn-sm {
      padding: var(--space-1-5) var(--space-3);
      font-size: var(--font-size-xs);
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .data-controls {
        flex-direction: column;
        align-items: stretch;
        gap: var(--space-3);
        padding: var(--space-3);
      }

      .control-group {
        min-width: auto;
      }

      .btn {
        justify-content: center;
      }
    }

    @media (max-width: 480px) {
      .data-controls {
        gap: var(--space-2);
        padding: var(--space-2);
      }

      .control-group {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
      }

      .btn {
        flex: 1;
        justify-content: center;
      }
    }
  `]
})
export class DataPreviewControlsComponent {
  @Input() autoRefresh = true;
  @Input() history = '50';

  @Output() autoRefreshChange = new EventEmitter<boolean>();
  @Output() historyChange = new EventEmitter<string>();
  @Output() refreshData = new EventEmitter<void>();

  controlsForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.controlsForm = this.fb.group({
      autoRefresh: [this.autoRefresh],
      history: [this.history]
    });

    // Subscribe to form changes
    this.controlsForm.get('autoRefresh')?.valueChanges.subscribe((value: boolean) => {
      this.autoRefreshChange.emit(value);
    });

    this.controlsForm.get('history')?.valueChanges.subscribe((value: string) => {
      this.historyChange.emit(value);
    });
  }

  ngOnChanges(): void {
    // Update form when inputs change
    if (this.controlsForm.get('autoRefresh')?.value !== this.autoRefresh) {
      this.controlsForm.get('autoRefresh')?.setValue(this.autoRefresh);
    }
    if (this.controlsForm.get('history')?.value !== this.history) {
      this.controlsForm.get('history')?.setValue(this.history);
    }
  }
}
