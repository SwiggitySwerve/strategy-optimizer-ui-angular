import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { DataViewMode } from './data-preview-panel.component';

@Component({
  selector: 'app-data-preview-panel-header',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="panel-header">
      <h3>Data Preview</h3>
      <div class="header-actions">
        <select class="form-control view-mode-select" [formControl]="$any(viewModeForm.get('viewMode'))">
          <option value="table">📊 Table</option>
          <option value="chart">📈 Chart</option>
          <option value="timeline">⏱️ Timeline</option>
          <option value="raw">🔧 Raw</option>
        </select>
      </div>
    </div>
  `,
  styles: [`
    .panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-4);
      border-bottom: 1px solid var(--theme-border-primary);
      background: var(--theme-bg-secondary);
      border-radius: var(--radius-lg) var(--radius-lg) 0 0;
      cursor: move;
    }

    .panel-header h3 {
      margin: 0;
      color: var(--theme-text-primary);
      font-size: var(--font-size-lg);
      font-weight: 600;
    }

    .header-actions {
      display: flex;
      gap: var(--space-3);
      align-items: center;
    }

    .view-mode-select {
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      background: var(--input-bg);
      color: var(--input-text);
      font-size: var(--font-size-sm);
      outline: none;
      cursor: pointer;
      min-width: 140px;
    }

    .view-mode-select:focus {
      border-color: var(--input-focus-border);
      box-shadow: var(--input-focus-shadow);
    }

    /* Responsive adjustments */
    @media (max-width: 480px) {
      .panel-header {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-3);
        padding: var(--space-3);
      }

      .header-actions {
        width: 100%;
      }

      .view-mode-select {
        flex: 1;
        min-width: auto;
      }
    }
  `]
})
export class DataPreviewPanelHeaderComponent {
  @Input() viewMode: DataViewMode = 'table';
  @Output() viewModeChange = new EventEmitter<DataViewMode>();

  viewModeForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.viewModeForm = this.fb.group({
      viewMode: [this.viewMode]
    });

    // Subscribe to view mode changes
    this.viewModeForm.get('viewMode')?.valueChanges.subscribe((mode: DataViewMode) => {
      this.viewModeChange.emit(mode);
    });
  }

  ngOnChanges(): void {
    // Update form when input changes
    if (this.viewModeForm.get('viewMode')?.value !== this.viewMode) {
      this.viewModeForm.get('viewMode')?.setValue(this.viewMode);
    }
  }
}
