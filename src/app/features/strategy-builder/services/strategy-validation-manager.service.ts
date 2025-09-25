import { Injectable, inject } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, distinctUntilChanged } from 'rxjs/operators';
import { FlowNode, FlowConnection } from '../components/flow-canvas/canvas/flow-types';
import { StrategyOperationsService, ValidationResult } from './strategy-operations.service';
import { InlineStatusService } from '../components/inline-indicators/inline-status.service';

export interface ValidationStatus {
  status: string;
  statusClass: string;
  isValid: boolean;
  score: number;
  errorCount: number;
  warningCount: number;
}

@Injectable({
  providedIn: 'root'
})
export class StrategyValidationManagerService {
  private strategyOperations = inject(StrategyOperationsService);
  private inlineStatus = inject(InlineStatusService);

  private validationStatus$ = new BehaviorSubject<ValidationStatus>({
    status: 'Empty',
    statusClass: 'text-gray-500',
    isValid: false,
    score: 0,
    errorCount: 0,
    warningCount: 0
  });

  private currentValidationResult: ValidationResult | null = null;

  // Public observables
  get validationStatus(): Observable<ValidationStatus> {
    return this.validationStatus$.asObservable();
  }

  get isValid(): Observable<boolean> {
    return this.validationStatus$.pipe(
      map(status => status.isValid),
      distinctUntilChanged()
    );
  }

  get statusText(): Observable<string> {
    return this.validationStatus$.pipe(
      map(status => status.status),
      distinctUntilChanged()
    );
  }

  get statusClass(): Observable<string> {
    return this.validationStatus$.pipe(
      map(status => status.statusClass),
      distinctUntilChanged()
    );
  }

  get currentStatus(): ValidationStatus {
    return this.validationStatus$.value;
  }

  /**
   * Initialize validation manager
   */
  initialize(): void {
    // Subscribe to validation results from strategy operations
    this.strategyOperations.lastValidationResult$
      .subscribe(result => {
        this.setValidationResult(result);
      });
  }

  /**
   * Validate strategy
   */
  validateStrategy(
    strategyId: string | null,
    nodes: FlowNode[],
    connections: FlowConnection[],
    metadata?: Record<string, any>
  ): Observable<ValidationResult> {
    this.updateValidationStatus('Validating…', 'text-blue-600');

    return this.strategyOperations.validateStrategy(strategyId, nodes, connections, metadata)
      .pipe(
        map(result => {
          this.applyValidationResult(result);
          this.showInlineValidationStatus(result);
          return result;
        })
      );
  }

  /**
   * Set validation result
   */
  setValidationResult(result: ValidationResult | null): void {
    this.currentValidationResult = result;
    this.updateValidationStatusFromResult(result);
  }

  /**
   * Apply validation result
   */
  private applyValidationResult(result: ValidationResult): void {
    this.currentValidationResult = result;
    this.updateValidationStatusFromResult(result);
  }

  /**
   * Update validation status from result
   */
  private updateValidationStatusFromResult(result: ValidationResult | null): void {
    if (result) {
      const description = this.describeValidationResult(result);
      this.updateValidationStatus(description.statusText, description.statusClass);
    } else {
      this.updateValidationStatus('Needs validation', 'text-amber-600');
    }
  }

  /**
   * Describe validation result
   */
  private describeValidationResult(result: ValidationResult): { statusText: string; statusClass: string } {
    const scoreText = `Score ${Math.round(result.score)}/100`;

    if (!result.isValid && result.errors.length > 0) {
      const errorText = `${result.errors.length} error${result.errors.length === 1 ? '' : 's'}`;
      return {
        statusText: `${scoreText} • ${errorText}`,
        statusClass: 'text-red-600'
      };
    }

    if (result.warnings.length > 0) {
      const warningText = `${result.warnings.length} warning${result.warnings.length === 1 ? '' : 's'}`;
      const statusClass = result.isValid ? 'text-amber-600' : 'text-red-600';
      return {
        statusText: `${scoreText} • ${warningText}`,
        statusClass
      };
    }

    if (result.isValid) {
      return {
        statusText: scoreText,
        statusClass: 'text-green-600'
      };
    }

    return {
      statusText: scoreText,
      statusClass: 'text-amber-600'
    };
  }

  /**
   * Show inline validation status
   */
  private showInlineValidationStatus(result: ValidationResult): void {
    const summaryParts: string[] = [`Score ${Math.round(result.score)}/100`];

    if (result.warnings.length > 0) {
      summaryParts.push(`${result.warnings.length} warning${result.warnings.length === 1 ? '' : 's'}`);
    }

    const fallbackNotice = result.infos.find(info =>
      info.toLowerCase().includes('remote validation') || info.toLowerCase().includes('server-side validation')
    );

    if (fallbackNotice && !summaryParts.includes(fallbackNotice)) {
      summaryParts.push(fallbackNotice);
    }

    if (!result.isValid) {
      const issues = [...result.errors, ...result.warnings].slice(0, 3);
      const detailLines = [...summaryParts];

      if (issues.length) {
        if (detailLines.length > 0) {
          detailLines.push('');
        }
        detailLines.push(...issues);
      }

      const detail = detailLines.join('\n') || undefined;
      this.inlineStatus.showValidationError(
        `Validation found ${result.errors.length} error${result.errors.length === 1 ? '' : 's'}`,
        detail
      );
      return;
    }

    const detail = summaryParts.join(' • ') || undefined;
    this.inlineStatus.showSuccess('Strategy validation passed', detail);
  }

  /**
   * Update validation status
   */
  private updateValidationStatus(statusText: string, statusClass: string): void {
    const currentStatus = this.currentStatus;
    const newStatus: ValidationStatus = {
      ...currentStatus,
      status: statusText,
      statusClass: statusClass,
      isValid: this.currentValidationResult?.isValid || false,
      score: this.currentValidationResult?.score || 0,
      errorCount: this.currentValidationResult?.errors.length || 0,
      warningCount: this.currentValidationResult?.warnings.length || 0
    };

    this.validationStatus$.next(newStatus);
  }

  /**
   * Update validation status based on canvas state
   */
  updateValidationStatusFromCanvas(nodeCount: number): void {
    if (nodeCount === 0) {
      this.updateValidationStatus('Empty', 'text-gray-500');
    } else if (!this.currentValidationResult) {
      this.updateValidationStatus('Needs validation', 'text-amber-600');
    }
  }

  /**
   * Check if strategy is valid
   */
  isStrategyValid(): boolean {
    if (this.currentValidationResult) {
      return this.currentValidationResult.isValid;
    }
    return false;
  }

  /**
   * Get current validation result
   */
  getCurrentValidationResult(): ValidationResult | null {
    return this.currentValidationResult;
  }

  /**
   * Reset validation
   */
  resetValidation(): void {
    this.strategyOperations.resetValidation();
    this.currentValidationResult = null;
    this.updateValidationStatus('Needs validation', 'text-amber-600');
  }

  /**
   * Get validation summary
   */
  getValidationSummary(): {
    isValid: boolean;
    score: number;
    errorCount: number;
    warningCount: number;
    statusText: string;
    statusClass: string;
  } {
    const currentStatus = this.currentStatus;
    return {
      isValid: currentStatus.isValid,
      score: currentStatus.score,
      errorCount: currentStatus.errorCount,
      warningCount: currentStatus.warningCount,
      statusText: currentStatus.status,
      statusClass: currentStatus.statusClass
    };
  }

  /**
   * Get validation insights
   */
  getValidationInsights(): string[] {
    const result = this.currentValidationResult;
    if (!result) {
      return ['No validation performed yet'];
    }

    const insights: string[] = [];

    if (result.isValid) {
      insights.push('Strategy is valid and ready for execution');
    } else {
      insights.push('Strategy has validation issues that need to be resolved');
    }

    if (result.score < 50) {
      insights.push('Low validation score - consider improving strategy logic');
    } else if (result.score > 80) {
      insights.push('High validation score - strategy looks good');
    }

    if (result.errors.length > 0) {
      insights.push(`${result.errors.length} critical errors must be fixed`);
    }

    if (result.warnings.length > 0) {
      insights.push(`${result.warnings.length} warnings should be reviewed`);
    }

    if (result.infos.length > 0) {
      insights.push(...result.infos.slice(0, 3)); // Show first 3 info messages
    }

    return insights;
  }

  /**
   * Handle validation error
   */
  handleValidationError(error: any): void {
    const errorMessage = error?.message || 'Unable to validate strategy.';
    this.updateValidationStatus('Validation failed', 'text-red-600');
    this.inlineStatus.showError('Strategy validation failed', errorMessage);
  }

  /**
   * Clear validation status
   */
  clearValidationStatus(): void {
    this.currentValidationResult = null;
    this.updateValidationStatus('Needs validation', 'text-amber-600');
  }
}
