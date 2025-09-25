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

export interface CampaignConfiguration {
  name: string;
  description: string;
  strategyId: string;
  symbol: string;
  timeframe: string;
  optimizationSpace: OptimizationParameter[];
  objective: string;
  maxTrials: number;
  dateRange: {
    start: string;
    end: string;
  };
  validationRules: any[];
  estimatedCost: number;
  estimatedDuration: string;
}

@Component({
  selector: 'app-review-launch-step',
  standalone: true,
  imports: [CommonModule, SharedModule],
  template: `
    <div class="wizard-step">
      <div class="step-content">
        <h2>Review & Launch</h2>
        <p>Review your campaign configuration and launch the optimization.</p>

        <div class="review-content">
          <!-- Campaign Summary -->
          <div class="review-section">
            <h3>Campaign Summary</h3>
            <div class="summary-grid">
              <div class="summary-item">
                <div class="summary-label">Campaign Name</div>
                <div class="summary-value">{{ campaignConfig?.name }}</div>
              </div>

              <div class="summary-item">
                <div class="summary-label">Strategy</div>
                <div class="summary-value">{{ selectedStrategy?.name || 'Not selected' }}</div>
              </div>

              <div class="summary-item">
                <div class="summary-label">Trading Symbol</div>
                <div class="summary-value">{{ campaignConfig?.symbol }}</div>
              </div>

              <div class="summary-item">
                <div class="summary-label">Timeframe</div>
                <div class="summary-value">{{ campaignConfig?.timeframe }}</div>
              </div>

              <div class="summary-item">
                <div class="summary-label">Date Range</div>
                <div class="summary-value">
                  {{ campaignConfig?.dateRange?.start | date:'shortDate' }} -
                  {{ campaignConfig?.dateRange?.end | date:'shortDate' }}
                </div>
              </div>

              <div class="summary-item">
                <div class="summary-label">Optimization Objective</div>
                <div class="summary-value">{{ getObjectiveDisplayName() }}</div>
              </div>
            </div>
          </div>

          <!-- Parameters Summary -->
          <div class="review-section">
            <h3>Parameters to Optimize ({{ selectedParameters.length }})</h3>
            <div class="parameters-summary" *ngIf="selectedParameters.length > 0; else noParameters">
              <div class="parameter-summary-item" *ngFor="let param of selectedParameters">
                <div class="parameter-info">
                  <div class="parameter-name">{{ param.parameterName }}</div>
                  <div class="parameter-range">
                    Range: {{ param.suggestedRange[0] }} - {{ param.suggestedRange[1] }}
                  </div>
                </div>
                <div class="parameter-importance" [class]="'importance-' + param.importance">
                  {{ param.importance }}
                </div>
              </div>
            </div>
            <ng-template #noParameters>
              <div class="no-parameters-message">
                <i class="pi pi-info-circle"></i>
                <p>No parameters selected for optimization.</p>
              </div>
            </ng-template>
          </div>

          <!-- Cost Estimation -->
          <div class="review-section">
            <h3>Cost Estimation</h3>
            <div class="cost-breakdown">
              <div class="cost-item">
                <span class="cost-label">Max Trials:</span>
                <span class="cost-value">{{ campaignConfig?.maxTrials }}</span>
              </div>

              <div class="cost-item">
                <span class="cost-label">GPU Hours:</span>
                <span class="cost-value">{{ estimatedCost.gpuHours }}h</span>
              </div>

              <div class="cost-item total">
                <span class="cost-label">Estimated Cost:</span>
                <span class="cost-value">{{ estimatedCost.totalCost.toFixed(2) }}</span>
              </div>

              <div class="cost-item">
                <span class="cost-label">Est. Duration:</span>
                <span class="cost-value">{{ campaignConfig?.estimatedDuration }}</span>
              </div>
            </div>
          </div>

          <!-- Launch Actions -->
          <div class="launch-section">
            <div class="launch-warning">
              <i class="pi pi-exclamation-triangle"></i>
              <div class="warning-content">
                <h4>Ready to Launch</h4>
                <p>Once launched, the optimization campaign will begin processing and may incur costs.</p>
              </div>
            </div>

            <div class="launch-actions">
              <p-button
                label="Edit Configuration"
                icon="pi pi-pencil"
                styleClass="p-button-secondary"
                (onClick)="editConfig.emit()"
              ></p-button>

              <p-button
                label="Launch Campaign"
                icon="pi pi-rocket"
                styleClass="p-button-success"
                [loading]="isLaunching"
                [disabled]="!canLaunch"
                (onClick)="launchCampaign.emit()"
              ></p-button>
            </div>
          </div>
        </div>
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

    .review-content {
      display: grid;
      gap: 2rem;
    }

    .review-section {
      background: var(--surface-card);
      padding: 2rem;
      border-radius: 8px;
      border: 1px solid var(--surface-border);
    }

    .review-section h3 {
      margin: 0 0 1.5rem 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--text-color);
    }

    .summary-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1rem;
    }

    .summary-item {
      padding: 1rem;
      background: var(--surface-section);
      border: 1px solid var(--surface-border);
      border-radius: 6px;
    }

    .summary-label {
      font-size: 0.875rem;
      color: var(--text-color-secondary);
      margin-bottom: 0.5rem;
    }

    .summary-value {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-color);
    }

    .parameters-summary {
      display: grid;
      gap: 0.75rem;
    }

    .parameter-summary-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      background: var(--surface-section);
      border: 1px solid var(--surface-border);
      border-radius: 6px;
    }

    .parameter-info {
      flex: 1;
    }

    .parameter-name {
      font-weight: 600;
      color: var(--text-color);
      margin-bottom: 0.25rem;
    }

    .parameter-range {
      font-size: 0.875rem;
      color: var(--text-color-secondary);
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

    .no-parameters-message {
      text-align: center;
      padding: 2rem;
      color: var(--text-color-secondary);
    }

    .no-parameters-message i {
      font-size: 2rem;
      color: var(--primary-color);
      margin-bottom: 1rem;
    }

    .cost-breakdown {
      display: grid;
      gap: 1rem;
    }

    .cost-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 1rem;
      background: var(--surface-section);
      border: 1px solid var(--surface-border);
      border-radius: 6px;
    }

    .cost-item.total {
      background: var(--primary-50);
      border-color: var(--primary-color);
      font-weight: 600;
    }

    .cost-label {
      color: var(--text-color-secondary);
    }

    .cost-value {
      color: var(--text-color);
      font-weight: 600;
    }

    .launch-section {
      background: var(--surface-card);
      padding: 2rem;
      border-radius: 8px;
      border: 1px solid var(--surface-border);
    }

    .launch-warning {
      display: flex;
      align-items: flex-start;
      gap: 1rem;
      padding: 1.5rem;
      background: var(--warning-50);
      border: 1px solid var(--warning-color);
      border-radius: 8px;
      margin-bottom: 2rem;
    }

    .launch-warning i {
      font-size: 1.5rem;
      color: var(--warning-color);
      flex-shrink: 0;
    }

    .warning-content h4 {
      margin: 0 0 0.5rem 0;
      color: var(--text-color);
      font-size: 1.1rem;
    }

    .warning-content p {
      margin: 0;
      color: var(--text-color-secondary);
      font-size: 0.875rem;
      line-height: 1.4;
    }

    .launch-actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
    }

    @media (max-width: 768px) {
      .wizard-step {
        padding: 1rem;
      }

      .review-section {
        padding: 1.5rem;
      }

      .summary-grid {
        grid-template-columns: 1fr;
      }

      .parameter-summary-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }

      .cost-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.25rem;
      }

      .launch-actions {
        flex-direction: column;
      }

      .launch-actions p-button {
        width: 100%;
      }
    }
  `]
})
export class ReviewLaunchStepComponent {
  @Input() campaignConfig: CampaignConfiguration | null = null;
  @Input() selectedStrategy: any = null;
  @Input() selectedParameters: OptimizationParameter[] = [];
  @Input() estimatedCost = { gpuHours: 0, totalCost: 0 };
  @Input() isLaunching = false;
  @Input() canLaunch = true;

  @Output() editConfig = new EventEmitter<void>();
  @Output() launchCampaign = new EventEmitter<void>();

  getObjectiveName(objectiveId: string): string {
    const objectives: Record<string, string> = {
      'maximize_profit': 'Maximize Profit',
      'best_risk_adjusted': 'Best Risk-Adjusted Returns',
      'minimize_drawdown': 'Minimize Drawdown',
      'maximize_sharpe': 'Maximize Sharpe Ratio',
      'maximize_win_rate': 'Maximize Win Rate'
    };
    return objectives[objectiveId] || objectiveId;
  }

  getObjectiveDisplayName(): string {
    if (this.campaignConfig?.objective) {
      return this.getObjectiveName(this.campaignConfig.objective as string);
    }
    return 'Not selected';
  }
}