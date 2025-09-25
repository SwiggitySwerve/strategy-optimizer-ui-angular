/* Strategy Selection Step Component - First step of campaign wizard */

import { Component, Input, Output, EventEmitter, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { AppState } from '../../../../store/app.state';
import * as StrategiesSelectors from '../../../../store/selectors/strategies.selectors';
import { OptimizationParameter } from './campaign-wizard-models';

@Component({
  selector: 'app-strategy-selection-step',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="strategy-selection-step">
      <div class="step-header">
        <h3 class="step-title">
          <i class="pi pi-sitemap step-icon"></i>
          Select Trading Strategy
        </h3>
        <p class="step-description">
          Choose the trading strategy you want to optimize. The system will automatically detect
          optimizable parameters from your strategy configuration.
        </p>
      </div>

      <div class="step-content">
        <!-- Strategy Selection -->
        <div class="form-section">
          <label for="strategyId" class="form-label">Strategy *</label>
          <select
            id="strategyId"
            [formControl]="getStrategyIdControl()"
            class="form-control"
            (change)="onStrategyChange($event)"
          >
            <option value="">Select a strategy</option>
            <option 
              *ngFor="let strategy of availableStrategies$ | async" 
              [value]="strategy.id"
            >
              {{ strategy.name }}
            </option>
          </select>
          
          <div class="form-help">
            Choose from your saved trading strategies. Only strategies with numeric parameters
            can be optimized.
          </div>
        </div>

        <!-- Selected Strategy Details -->
        <div class="strategy-details" *ngIf="selectedStrategy$ | async as strategy">
          <div class="details-header">
            <h4 class="details-title">Strategy Details</h4>
            <span class="strategy-type">{{ strategy.type || 'Custom' }}</span>
          </div>
          
          <div class="details-content">
            <div class="detail-row">
              <span class="detail-label">Description:</span>
              <span class="detail-value">{{ strategy.description || 'No description available' }}</span>
            </div>
            
            <div class="detail-row">
              <span class="detail-label">Created:</span>
              <span class="detail-value">{{ strategy.createdAt | date:'medium' }}</span>
            </div>
            
            <div class="detail-row">
              <span class="detail-label">Last Modified:</span>
              <span class="detail-value">{{ strategy.updatedAt | date:'medium' }}</span>
            </div>
            
            <div class="detail-row">
              <span class="detail-label">Parameters:</span>
              <span class="detail-value">{{ getParameterCount(strategy) }} optimizable</span>
            </div>
          </div>
        </div>

        <!-- Optimization Parameters Preview -->
        <div class="parameters-preview" *ngIf="optimizationParameters.length > 0">
          <div class="preview-header">
            <h4 class="preview-title">Optimization Parameters</h4>
            <span class="parameter-count">{{ optimizationParameters.length }} parameters detected</span>
          </div>
          
          <div class="parameters-grid">
            <div 
              class="parameter-card" 
              *ngFor="let param of optimizationParameters; trackBy: trackByParameter"
            >
              <div class="parameter-header">
                <div class="parameter-name">{{ param.parameterName }}</div>
                <div class="parameter-importance" [class]="'importance-' + param.importance">
                  {{ param.importance }}
                </div>
              </div>
              
              <div class="parameter-details">
                <div class="parameter-type">{{ param.parameterType }}</div>
                <div class="parameter-range">
                  {{ param.suggestedRange[0] }} - {{ param.suggestedRange[1] }}
                </div>
              </div>
              
              <div class="parameter-description">
                {{ param.description }}
              </div>
              
              <div class="parameter-actions">
                <label class="parameter-toggle">
                  <input 
                    type="checkbox" 
                    [checked]="param.selected"
                    (change)="toggleParameter(param)"
                  >
                  <span class="toggle-label">Include in optimization</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- No Parameters Warning -->
        <div class="no-parameters-warning" *ngIf="(selectedStrategy$ | async) as strategy">
          <div *ngIf="optimizationParameters.length === 0">
          <div class="warning-icon">
            <i class="pi pi-exclamation-triangle"></i>
          </div>
          <div class="warning-content">
            <h4 class="warning-title">No Optimizable Parameters Found</h4>
            <p class="warning-message">
              This strategy doesn't have any numeric parameters that can be optimized.
              Consider adding configurable parameters to your strategy or select a different strategy.
            </p>
          </div>
        </div>

      <!-- Step Actions -->
      <div class="step-actions">
        <button
          type="button"
          class="btn btn-secondary"
          (click)="previous.emit()"
        >
          <i class="pi pi-chevron-left"></i>
          Previous
        </button>
        
        <button
          type="button"
          class="btn btn-primary"
          [disabled]="!canProceed()"
          (click)="next.emit()"
        >
          Next
          <i class="pi pi-chevron-right"></i>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .strategy-selection-step {
      max-width: 800px;
      margin: 0 auto;
    }

    .step-header {
      text-align: center;
      margin-bottom: var(--space-8);
    }

    .step-title {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-3);
      margin-bottom: var(--space-4);
      color: var(--neutral-900);
    }

    .step-icon {
      font-size: var(--font-size-2xl);
      color: var(--primary-600);
    }

    .step-description {
      color: var(--neutral-600);
      font-size: var(--font-size-lg);
      line-height: var(--line-height-relaxed);
    }

    .step-content {
      margin-bottom: var(--space-8);
    }

    .form-section {
      margin-bottom: var(--space-6);
    }

    .form-label {
      display: block;
      margin-bottom: var(--space-2);
      font-weight: var(--font-weight-medium);
      color: var(--neutral-700);
    }

    .form-control {
      width: 100%;
      padding: var(--space-3);
      border: 1px solid var(--neutral-300);
      border-radius: var(--radius-md);
      font-size: var(--font-size-base);
      transition: border-color var(--transition-base);
    }

    .form-control:focus {
      outline: none;
      border-color: var(--primary-500);
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    .form-help {
      margin-top: var(--space-2);
      font-size: var(--font-size-sm);
      color: var(--neutral-500);
    }

    .strategy-details {
      background: var(--neutral-50);
      border: 1px solid var(--neutral-200);
      border-radius: var(--radius-lg);
      padding: var(--space-6);
      margin-bottom: var(--space-6);
    }

    .details-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-4);
    }

    .details-title {
      margin: 0;
      color: var(--neutral-900);
    }

    .strategy-type {
      background: var(--primary-100);
      color: var(--primary-800);
      padding: var(--space-1) var(--space-3);
      border-radius: var(--radius-full);
      font-size: var(--font-size-sm);
      font-weight: var(--font-weight-medium);
    }

    .detail-row {
      display: flex;
      justify-content: space-between;
      padding: var(--space-2) 0;
      border-bottom: 1px solid var(--neutral-200);
    }

    .detail-row:last-child {
      border-bottom: none;
    }

    .detail-label {
      font-weight: var(--font-weight-medium);
      color: var(--neutral-700);
    }

    .detail-value {
      color: var(--neutral-600);
    }

    .parameters-preview {
      margin-bottom: var(--space-6);
    }

    .preview-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-4);
    }

    .preview-title {
      margin: 0;
      color: var(--neutral-900);
    }

    .parameter-count {
      background: var(--success-100);
      color: var(--success-800);
      padding: var(--space-1) var(--space-3);
      border-radius: var(--radius-full);
      font-size: var(--font-size-sm);
      font-weight: var(--font-weight-medium);
    }

    .parameters-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: var(--space-4);
    }

    .parameter-card {
      background: white;
      border: 1px solid var(--neutral-200);
      border-radius: var(--radius-lg);
      padding: var(--space-4);
      transition: all var(--transition-base);
    }

    .parameter-card:hover {
      border-color: var(--primary-300);
      box-shadow: var(--shadow-md);
    }

    .parameter-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-3);
    }

    .parameter-name {
      font-weight: var(--font-weight-semibold);
      color: var(--neutral-900);
    }

    .parameter-importance {
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-full);
      font-size: var(--font-size-xs);
      font-weight: var(--font-weight-medium);
      text-transform: uppercase;
    }

    .importance-high {
      background: var(--danger-100);
      color: var(--danger-800);
    }

    .importance-medium {
      background: var(--warning-100);
      color: var(--warning-800);
    }

    .importance-low {
      background: var(--success-100);
      color: var(--success-800);
    }

    .parameter-details {
      display: flex;
      justify-content: space-between;
      margin-bottom: var(--space-3);
    }

    .parameter-type {
      background: var(--neutral-100);
      color: var(--neutral-700);
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-sm);
      font-size: var(--font-size-xs);
      font-family: monospace;
    }

    .parameter-range {
      color: var(--neutral-600);
      font-size: var(--font-size-sm);
    }

    .parameter-description {
      color: var(--neutral-600);
      font-size: var(--font-size-sm);
      margin-bottom: var(--space-3);
      line-height: var(--line-height-relaxed);
    }

    .parameter-toggle {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      cursor: pointer;
    }

    .toggle-label {
      font-size: var(--font-size-sm);
      color: var(--neutral-700);
    }

    .no-parameters-warning {
      display: flex;
      align-items: flex-start;
      gap: var(--space-4);
      background: var(--warning-50);
      border: 1px solid var(--warning-200);
      border-radius: var(--radius-lg);
      padding: var(--space-6);
    }

    .warning-icon {
      color: var(--warning-600);
      font-size: var(--font-size-2xl);
      flex-shrink: 0;
    }

    .warning-title {
      margin: 0 0 var(--space-2) 0;
      color: var(--warning-800);
    }

    .warning-message {
      margin: 0;
      color: var(--warning-700);
      line-height: var(--line-height-relaxed);
    }

    .step-actions {
      display: flex;
      justify-content: space-between;
      gap: var(--space-4);
    }

    .btn {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-3) var(--space-6);
      border: none;
      border-radius: var(--radius-md);
      font-size: var(--font-size-base);
      font-weight: var(--font-weight-medium);
      cursor: pointer;
      transition: all var(--transition-base);
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-primary {
      background: var(--primary-600);
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: var(--primary-700);
    }

    .btn-secondary {
      background: var(--neutral-100);
      color: var(--neutral-700);
      border: 1px solid var(--neutral-300);
    }

    .btn-secondary:hover:not(:disabled) {
      background: var(--neutral-200);
    }

    @media (max-width: 768px) {
      .parameters-grid {
        grid-template-columns: 1fr;
      }

      .step-actions {
        flex-direction: column;
      }

      .detail-row {
        flex-direction: column;
        gap: var(--space-1);
      }
    }
  `]
})
export class StrategySelectionStepComponent implements OnInit {
  @Input() strategyForm!: FormGroup;
  @Input() optimizationParameters: OptimizationParameter[] = [];
  @Output() next = new EventEmitter<void>();
  @Output() previous = new EventEmitter<void>();

  private store = inject(Store<AppState>);

  // Observables
  availableStrategies$: Observable<any[]>;
  selectedStrategy$: Observable<any>;

  constructor() {
    this.availableStrategies$ = this.store.select(StrategiesSelectors.selectStrategies);
    this.selectedStrategy$ = this.store.select(StrategiesSelectors.selectStrategyById, { id: '' });
  }

  ngOnInit(): void {
    // Update selected strategy when form changes
    this.strategyForm.get('strategyId')?.valueChanges.subscribe(strategyId => {
      if (strategyId) {
        this.selectedStrategy$ = this.store.select(StrategiesSelectors.selectStrategyById, { id: strategyId });
      }
    });
  }

  /**
   * Handle strategy selection change
   */
  onStrategyChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const strategyId = select.value;
    
    if (strategyId) {
      this.strategyForm.patchValue({
        strategyId: strategyId
      });
    }
  }

  /**
   * Toggle parameter inclusion in optimization
   */
  toggleParameter(parameter: OptimizationParameter): void {
    parameter.selected = !parameter.selected;
  }

  /**
   * Get parameter count for display
   */
  getParameterCount(strategy: any): number {
    if (!strategy?.parameters) return 0;
    return Object.values(strategy.parameters).filter(value => typeof value === 'number').length;
  }

  /**
   * Check if can proceed to next step
   */
  canProceed(): boolean {
    const strategyId = this.strategyForm.get('strategyId')?.value;
    return !!strategyId && this.optimizationParameters.length > 0;
  }

  /**
   * Track by function for parameter list
   */
  trackByParameter(index: number, parameter: OptimizationParameter): string {
    return parameter.parameterName;
  }

  /**
   * Get strategy ID form control
   */
  getStrategyIdControl(): FormControl {
    return this.strategyForm.get('strategyId') as FormControl;
  }
}
