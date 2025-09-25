import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ValidationPanelLayoutComponent, ValidationPanelLayoutState } from './validation-panel-layout.component';
import { FlowNode, FlowConnection } from '../flow-canvas/canvas/flow-types';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StrategyOperationsService, ValidationResult } from '../../services/strategy-operations.service';

export interface ValidationIssue {
  id: string;
  type: 'error' | 'warning' | 'info';
  title: string;
  message: string;
  nodeId?: string;
  connectionId?: string;
  category: 'connection' | 'configuration' | 'logic' | 'performance' | 'compatibility';
  severity: 'critical' | 'high' | 'medium' | 'low';
  tips?: string[];
  quickFix?: {
    label: string;
    action: string;
    data?: any;
  };
  timestamp: number;
  resolved?: boolean;
  expanded?: boolean;
}

export interface ValidationSummary {
  totalIssues: number;
  errors: number;
  warnings: number;
  infos: number;
  criticalIssues: number;
  resolvedIssues: number;
  isValid: boolean;
  lastValidated: number;
  score?: number;
}

export type ValidationFilter = 'all' | 'errors' | 'warnings' | 'infos' | 'unresolved';

@Component({
  selector: 'app-validation-panel',
  standalone: true,
  imports: [CommonModule, ValidationPanelLayoutComponent],
  template: `
    <app-validation-panel-layout
      [layoutState]="layoutState"
      (validateStrategy)="validateStrategy()"
      (filterChange)="onFilterChange($event)"
      (categoryChange)="onCategoryChange($event)"
      (clearResolved)="onClearResolved()"
      (issueSelected)="onIssueSelected($event)"
      (closeIssueDetail)="onCloseIssueDetail()"
      (nodeFocus)="nodeFocus.emit($event)"
      (connectionFocus)="connectionFocus.emit($event)"
      (issueResolved)="issueResolved.emit($event)"
      (quickFixApplied)="quickFixApplied.emit($event)">
    </app-validation-panel-layout>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class ValidationPanelComponent implements OnInit, OnChanges, OnDestroy {
  @Input() nodes: FlowNode[] = [];
  @Input() connections: FlowConnection[] = [];
  @Input() selectedNode: FlowNode | null = null;

  @Output() nodeFocus = new EventEmitter<string>();
  @Output() connectionFocus = new EventEmitter<string>();
  @Output() issueResolved = new EventEmitter<ValidationIssue>();
  @Output() quickFixApplied = new EventEmitter<{ issue: ValidationIssue; fix: any }>();
  @Output() validateRequested = new EventEmitter<void>();

  // Component state
  issues: ValidationIssue[] = [];
  summary: ValidationSummary | null = null;
  isValidating = false;
  validationProgress = 0;
  selectedIssue: ValidationIssue | null = null;
  showIssueDetail = false;

  private strategyOperations = inject(StrategyOperationsService);
  private destroy$ = new Subject<void>();

  // Layout state for the layout component
  get layoutState(): ValidationPanelLayoutState {
    return {
      summary: this.summary,
      filteredIssues: this.getFilteredIssues(),
      isValidating: this.isValidating,
      validationProgress: this.validationProgress,
      selectedIssue: this.selectedIssue,
      showIssueDetail: this.showIssueDetail
    };
  }

  ngOnInit(): void {
    this.strategyOperations.lastValidationResult$
      .pipe(takeUntil(this.destroy$))
      .subscribe(result => {
        this.isValidating = false;
        this.validationProgress = result ? 100 : 0;
        this.applyValidationResult(result);
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['nodes'] || changes['connections']) {
      this.summary = null;
      this.issues = [];
    }
  }

  validateStrategy(): void {
    this.isValidating = true;
    this.validationProgress = 0;
    this.validateRequested.emit();
  }

  private updateSummary(): void {
    const errors = this.issues.filter(i => i.type === 'error').length;
    const warnings = this.issues.filter(i => i.type === 'warning').length;
    const infos = this.issues.filter(i => i.type === 'info').length;
    const resolved = this.issues.filter(i => i.resolved).length;

    this.summary = {
      totalIssues: this.issues.length,
      errors,
      warnings,
      infos,
      criticalIssues: this.issues.filter(i => i.severity === 'critical').length,
      resolvedIssues: resolved,
      isValid: errors === 0,
      lastValidated: Date.now(),
      score: this.lastResultScore
    };
  }

  private getFilteredIssues(): ValidationIssue[] {
    // For now, return all issues. In a real implementation, this would filter based on current filter state
    return this.issues;
  }

  // Event handlers
  onFilterChange(filter: string): void {
    console.log('Filter changed:', filter);
    // Implement filtering logic here
  }

  onCategoryChange(category: string): void {
    console.log('Category changed:', category);
    // Implement category filtering logic here
  }

  onClearResolved(): void {
    this.issues = this.issues.filter(issue => !issue.resolved);
    this.updateSummary();
  }

  onIssueSelected(issue: ValidationIssue): void {
    this.selectedIssue = issue;
    this.showIssueDetail = true;
  }

  onCloseIssueDetail(): void {
    this.showIssueDetail = false;
    this.selectedIssue = null;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private get lastResultScore(): number | undefined {
    return this.summary?.score;
  }

  private applyValidationResult(result: ValidationResult | null): void {
    if (!result) {
      this.issues = [];
      this.summary = null;
      return;
    }

    const timestamp = Date.now();

    const errorIssues = result.errors.map((message, index) => this.createIssue('error', message, index, timestamp));
    const warningIssues = result.warnings.map((message, index) => this.createIssue('warning', message, index, timestamp));
    const infoIssues = result.infos.map((message, index) => this.createIssue('info', message, index, timestamp));

    this.issues = [...errorIssues, ...warningIssues, ...infoIssues];
    this.updateSummaryWithResult(result);
  }

  private createIssue(
    type: 'error' | 'warning' | 'info',
    message: string,
    index: number,
    timestamp: number
  ): ValidationIssue {
    const baseId = `${type}-${timestamp}-${index}`;
    const severity = type === 'error' ? 'critical' : type === 'warning' ? 'medium' : 'low';
    const category = type === 'error' ? 'logic' : type === 'warning' ? 'configuration' : 'performance';

    return {
      id: baseId,
      type,
      title: message,
      message,
      category,
      severity,
      timestamp,
      resolved: false
    };
  }

  private updateSummaryWithResult(result: ValidationResult): void {
    const resolved = this.issues.filter(i => i.resolved).length;

    this.summary = {
      totalIssues: this.issues.length,
      errors: result.errors.length,
      warnings: result.warnings.length,
      infos: result.infos.length,
      criticalIssues: result.errors.length,
      resolvedIssues: resolved,
      isValid: result.isValid,
      lastValidated: Date.now(),
      score: result.score
    };
  }
}
