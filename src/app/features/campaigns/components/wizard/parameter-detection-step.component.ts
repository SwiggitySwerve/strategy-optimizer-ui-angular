import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../../shared/shared.module';

export interface OptimizationParameter {
  nodeId: string;
  parameterName: string;
  currentValue: any;
  suggestedRange: [number, number];
  parameterType: 'int' | 'float' | 'categorical';
  importance: 'high' | 'medium' | 'low';
  description: string;
  selected?: boolean;
}

@Component({
  selector: 'app-parameter-detection-step',
  standalone: true,
  imports: [CommonModule, SharedModule],
  template: `
    <div class="wizard-step">
      <div class="step-content">
        <h2>Parameter Detection</h2>
        <p>Review the optimization parameters detected from your strategy and select which ones to include.</p>

        <!-- Parameter Summary -->
        <div class="parameter-summary">
          <div class="summary-cards">
            <div class="summary-card">
              <i class="pi pi-search"></i>
              <div class="summary-content">
                <div class="summary-value">{{ detectedParameters.length }}</div>
                <div class="summary-label">Parameters Found</div>
              </div>
            </div>

            <div class="summary-card">
              <i class="pi pi-check-circle"></i>
              <div class="summary-content">
                <div class="summary-value">{{ selectedParameters.length }}</div>
                <div class="summary-label">Selected</div>
              </div>
            </div>

            <div class="summary-card">
              <i class="pi pi-chart-line"></i>
              <div class="summary-content">
                <div class="summary-value">{{ estimatedTrials }}</div>
                <div class="summary-label">Estimated Trials</div>
              </div>
            </div>

            <div class="summary-card">
              <i class="pi pi-clock"></i>
              <div class="summary-content">
                <div class="summary-value">{{ estimatedDuration }}</div>
                <div class="summary-label">Est. Duration</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Parameter List -->
        <div class="parameter-list" *ngIf="detectedParameters.length > 0; else noParameters">
          <div class="parameter-item" *ngFor="let param of detectedParameters; trackBy: trackByParameter">
            <div class="parameter-header">
              <div class="parameter-name">{{ param.parameterName }}</div>
              <div class="parameter-importance" [class]="'importance-' + param.importance">
                {{ param.importance }}
              </div>
            </div>

            <div class="parameter-details">
              <div class="parameter-description">{{ param.description }}</div>
              <div class="parameter-range">
                <span class="current-value">Current: {{ param.currentValue }}</span>
                <span class="suggested-range">
                  Suggested: {{ param.suggestedRange[0] }} - {{ param.suggestedRange[1] }}
                </span>
              </div>

              <div class="parameter-actions">
                <label class="parameter-toggle">
                  <input
                    type="checkbox"
                    [checked]="param.selected"
                    (change)="toggleParameter.emit(param)"
                  >
                  Include in optimization
                </label>
              </div>
            </div>
          </div>
        </div>

        <ng-template #noParameters>
          <div class="no-parameters">
            <i class="pi pi-info-circle"></i>
            <h3>No Parameters Detected</h3>
            <p>The selected strategy doesn't have any optimizable parameters, or parameter detection failed.</p>
            <p-button
              label="Try Different Strategy"
              icon="pi pi-refresh"
              styleClass="p-button-secondary"
              (onClick)="changeStrategy.emit()"
            ></p-button>
          </div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .wizard-step {
      max-width: 1000px;
      margin: 0 auto;
      padding: 2rem 0;
    }

    .step-content h2 {
      margin: 0 0 0.5rem 0;
      font-size: 1.5rem;
      font-weight: 600;
      color: var(--text-color);
    }

    .step-content > p {
      margin: 0 0 2rem 0;
      color: var(--text-color-secondary);
      font-size: 1rem;
    }

    .parameter-summary {
      margin-bottom: 2rem;
    }

    .summary-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }

    .summary-card {
      background: var(--surface-card);
      padding: 1.5rem;
      border-radius: 8px;
      border: 1px solid var(--surface-border);
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .summary-card i {
      font-size: 2rem;
      color: var(--primary-color);
    }

    .summary-content {
      flex: 1;
    }

    .summary-value {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--text-color);
      margin-bottom: 0.25rem;
    }

    .summary-label {
      font-size: 0.875rem;
      color: var(--text-color-secondary);
    }

    .parameter-list {
      display: grid;
      gap: 1rem;
    }

    .parameter-item {
      background: var(--surface-card);
      border: 1px solid var(--surface-border);
      border-radius: 8px;
      padding: 1.5rem;
      transition: all 0.2s ease;
    }

    .parameter-item:hover {
      border-color: var(--primary-color);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .parameter-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .parameter-name {
      font-weight: 600;
      color: var(--text-color);
      font-size: 1.1rem;
    }

    .parameter-importance {
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .importance-high {
      background: var(--error-50);
      color: var(--error-color);
    }

    .importance-medium {
      background: var(--warning-50);
      color: var(--warning-color);
    }

    .importance-low {
      background: var(--info-50);
      color: var(--info-color);
    }

    .parameter-details {
      display: grid;
      gap: 0.75rem;
    }

    .parameter-description {
      color: var(--text-color-secondary);
      font-size: 0.875rem;
      line-height: 1.4;
    }

    .parameter-range {
      display: flex;
      gap: 1rem;
      font-size: 0.875rem;
    }

    .current-value {
      color: var(--text-color);
      font-weight: 500;
    }

    .suggested-range {
      color: var(--text-color-secondary);
    }

    .parameter-actions {
      margin-top: 0.5rem;
    }

    .parameter-toggle {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      font-size: 0.875rem;
      color: var(--text-color);
    }

    .parameter-toggle input[type="checkbox"] {
      width: 16px;
      height: 16px;
      accent-color: var(--primary-color);
    }

    .no-parameters {
      text-align: center;
      padding: 3rem 2rem;
      background: var(--surface-card);
      border: 1px solid var(--surface-border);
      border-radius: 8px;
      color: var(--text-color-secondary);
    }

    .no-parameters i {
      font-size: 3rem;
      color: var(--primary-color);
      margin-bottom: 1rem;
    }

    .no-parameters h3 {
      margin: 0 0 0.5rem 0;
      color: var(--text-color);
    }

    .no-parameters p {
      margin: 0 0 1.5rem 0;
      font-size: 0.875rem;
    }

    @media (max-width: 768px) {
      .wizard-step {
        padding: 1rem;
      }

      .summary-cards {
        grid-template-columns: 1fr;
      }

      .parameter-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }

      .parameter-range {
        flex-direction: column;
        gap: 0.25rem;
      }
    }
  `]
})
export class ParameterDetectionStepComponent {
  @Input() detectedParameters: OptimizationParameter[] = [];
  @Input() selectedParameters: OptimizationParameter[] = [];
  @Input() estimatedTrials = 0;
  @Input() estimatedDuration = '';

  @Output() toggleParameter = new EventEmitter<OptimizationParameter>();
  @Output() changeStrategy = new EventEmitter<void>();

  trackByParameter(index: number, param: OptimizationParameter): string {
    return param.nodeId + param.parameterName;
  }
}