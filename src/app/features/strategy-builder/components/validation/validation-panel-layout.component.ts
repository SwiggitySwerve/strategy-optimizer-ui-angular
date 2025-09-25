import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DraggablePanelDirective } from '../flow-canvas/directives/draggable-panel.directive';
import { ValidationSummaryComponent } from './validation-summary.component';
import { ValidationFiltersComponent } from './validation-filters.component';
import { ValidationIssuesListComponent } from './validation-issues-list.component';
import { ValidationIssueDetailComponent } from './validation-issue-detail.component';
import { ValidationIssue, ValidationSummary } from './validation-panel.component';

export interface ValidationPanelLayoutState {
  summary: ValidationSummary | null;
  filteredIssues: ValidationIssue[];
  isValidating: boolean;
  validationProgress: number;
  selectedIssue: ValidationIssue | null;
  showIssueDetail: boolean;
}

@Component({
  selector: 'app-validation-panel-layout',
  standalone: true,
  imports: [
    CommonModule,
    DraggablePanelDirective,
    ValidationSummaryComponent,
    ValidationFiltersComponent,
    ValidationIssuesListComponent,
    ValidationIssueDetailComponent
  ],
  template: `
    <div class="validation-panel" appDraggablePanel dragRootSelector=".builder-canvas-area" dragHandleSelector=".panel-header" storageKey="validationPanelPos">
      <!-- Panel Header -->
      <div class="panel-header">
        <h3>Strategy Validation</h3>
        <div class="header-actions">
          <button type="button" class="btn-icon refresh-btn" (click)="validateStrategy.emit()" [disabled]="layoutState.isValidating" title="Re-validate">
            <i class="pi pi-refresh" [class.spin]="layoutState.isValidating"></i>
          </button>
        </div>
      </div>

      <!-- Validation Summary -->
      <app-validation-summary
        [summary]="layoutState.summary"
        [validationProgress]="layoutState.validationProgress">
      </app-validation-summary>

      <!-- Filters and Controls -->
      <app-validation-filters
        [issueCounts]="getIssueCounts()"
        (filterChange)="filterChange.emit($event)"
        (categoryChange)="categoryChange.emit($event)"
        (clearResolved)="clearResolved.emit()">
      </app-validation-filters>

      <!-- Issues List -->
      <app-validation-issues-list
        [issues]="layoutState.filteredIssues"
        (issueSelected)="issueSelected.emit($event)">
      </app-validation-issues-list>

      <!-- Issue Detail Panel -->
      <app-validation-issue-detail
        *ngIf="layoutState.showIssueDetail && layoutState.selectedIssue"
        [issue]="layoutState.selectedIssue"
        (closeDetail)="closeIssueDetail.emit()"
        (nodeFocus)="nodeFocus.emit($event)"
        (connectionFocus)="connectionFocus.emit($event)"
        (issueResolved)="issueResolved.emit($event)"
        (quickFixApplied)="quickFixApplied.emit($event)">
      </app-validation-issue-detail>
    </div>
  `,
  styles: [`
    .validation-panel {
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      display: flex;
      flex-direction: column;
      max-height: 80vh;
      overflow: hidden;
      box-shadow: var(--shadow-lg);
    }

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
      gap: var(--space-2);
    }

    .btn-icon {
      width: 32px;
      height: 32px;
      border: none;
      background: transparent;
      color: var(--theme-text-secondary);
      border-radius: var(--radius-md);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: var(--font-size-lg);
      transition: all 0.2s ease;
    }

    .btn-icon:hover:not(:disabled) {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-primary);
    }

    .btn-icon:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-icon.spin i {
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  `]
})
export class ValidationPanelLayoutComponent {
  @Input() layoutState!: ValidationPanelLayoutState;

  @Output() validateStrategy = new EventEmitter<void>();
  @Output() filterChange = new EventEmitter<string>();
  @Output() categoryChange = new EventEmitter<string>();
  @Output() clearResolved = new EventEmitter<void>();
  @Output() issueSelected = new EventEmitter<ValidationIssue>();
  @Output() closeIssueDetail = new EventEmitter<void>();
  @Output() nodeFocus = new EventEmitter<string>();
  @Output() connectionFocus = new EventEmitter<string>();
  @Output() issueResolved = new EventEmitter<ValidationIssue>();
  @Output() quickFixApplied = new EventEmitter<{ issue: ValidationIssue; fix: any }>();

  getIssueCounts() {
    const issues = this.layoutState.filteredIssues || [];
    return {
      all: issues.length,
      errors: issues.filter(i => i.type === 'error').length,
      warnings: issues.filter(i => i.type === 'warning').length,
      infos: issues.filter(i => i.type === 'info').length,
      unresolved: issues.filter(i => !i.resolved).length
    };
  }
}
