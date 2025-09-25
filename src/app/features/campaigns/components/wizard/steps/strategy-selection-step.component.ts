import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';

import { WizardStepBaseComponent, WizardStepData, WizardStepValidation } from '../wizard-step-base.component';
import { AppState } from '../../../../../store/app.state';
import * as StrategiesSelectors from '../../../../../store/selectors/strategies.selectors';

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

export interface StrategySelectionData {
  selectedStrategy: any;
  detectedParameters: OptimizationParameter[];
  selectedParameters: OptimizationParameter[];
}

@Component({
  selector: 'app-strategy-selection-step',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="strategy-selection-step">
      <div class="step-content">
        <h2>Optimization Parameters</h2>
        <p>We've automatically detected optimizable parameters from your strategy.</p>

        <div class="parameter-detection">
          <div class="detection-summary">
            <div class="summary-card">
              <i class="pi pi-search"></i>
              <div class="summary-content">
                <div class="summary-value">{{ detectedParameters.length }}</div>
                <div class="summary-label">Parameters Detected</div>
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

          <div class="parameter-list">
            <div class="parameter-item" *ngFor="let param of detectedParameters">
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
                      (change)="toggleParameter(param)"
                    >
                    Include in optimization
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .strategy-selection-step {
      max-width: 1000px;
      margin: 0 auto;
    }

    .step-content h2 {
      margin: 0 0 8px 0;
      font-size: 24px;
      font-weight: 600;
      color: #1e293b;
    }

    .step-content p {
      margin: 0 0 24px 0;
      color: #6b7280;
      font-size: 16px;
    }

    .parameter-detection {
      background: white;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
      overflow: hidden;
    }

    .detection-summary {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      padding: 24px;
      background: #f8fafc;
      border-bottom: 1px solid #e5e7eb;
    }

    .summary-card {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      background: white;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
    }

    .summary-card i {
      font-size: 24px;
      color: #3b82f6;
    }

    .summary-content {
      flex: 1;
    }

    .summary-value {
      font-size: 24px;
      font-weight: 700;
      color: #1e293b;
      line-height: 1;
    }

    .summary-label {
      font-size: 12px;
      color: #6b7280;
      margin-top: 4px;
    }

    .parameter-list {
      padding: 24px;
    }

    .parameter-item {
      padding: 20px;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      margin-bottom: 16px;
      background: white;
    }

    .parameter-item:last-child {
      margin-bottom: 0;
    }

    .parameter-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .parameter-name {
      font-weight: 600;
      color: #1e293b;
      font-size: 16px;
    }

    .parameter-importance {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
      text-transform: uppercase;
    }

    .importance-high {
      background: #fef2f2;
      color: #dc2626;
    }

    .importance-medium {
      background: #fffbeb;
      color: #d97706;
    }

    .importance-low {
      background: #f0fdf4;
      color: #16a34a;
    }

    .parameter-details {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .parameter-description {
      color: #6b7280;
      font-size: 14px;
      line-height: 1.5;
    }

    .parameter-range {
      display: flex;
      gap: 16px;
      font-size: 13px;
    }

    .current-value {
      color: #374151;
      font-weight: 500;
    }

    .suggested-range {
      color: #6b7280;
    }

    .parameter-actions {
      margin-top: 8px;
    }

    .parameter-toggle {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      font-size: 14px;
      color: #374151;
    }

    .parameter-toggle input[type="checkbox"] {
      width: 16px;
      height: 16px;
      accent-color: #3b82f6;
    }
  `]
})
export class StrategySelectionStepComponent extends WizardStepBaseComponent implements OnInit {
  private store = inject(Store<AppState>);

  detectedParameters: OptimizationParameter[] = [];
  selectedParameters: OptimizationParameter[] = [];
  estimatedTrials = 0;
  estimatedDuration = '';

  ngOnInit(): void {
    this.loadStepData();
    this.loadStrategyData();
  }

  private loadStepData(): void {
    if (this.stepData) {
      this.detectedParameters = this.stepData['detectedParameters'] || [];
      this.selectedParameters = this.stepData['selectedParameters'] || [];
    }
  }

  private loadStrategyData(): void {
    // Load strategy data from store - using a placeholder selector for now
    this.store.select(StrategiesSelectors.selectCurrentPage).subscribe(strategy => {
      if (strategy) {
        // Simulate parameter detection for now
        this.detectedParameters = this.simulateParameterDetection(strategy);
        this.updateStepData({
          detectedParameters: this.detectedParameters,
          selectedParameters: this.selectedParameters
        });
      }
    });
  }

  private simulateParameterDetection(strategy: any): OptimizationParameter[] {
    // This would normally come from the strategy analysis
    return [
      {
        nodeId: 'rsi_1',
        parameterName: 'RSI Period',
        currentValue: 14,
        suggestedRange: [7, 21],
        parameterType: 'int',
        importance: 'high',
        description: 'The period used to calculate the RSI indicator',
        selected: true
      },
      {
        nodeId: 'rsi_1',
        parameterName: 'Overbought Level',
        currentValue: 70,
        suggestedRange: [60, 80],
        parameterType: 'int',
        importance: 'medium',
        description: 'RSI level considered overbought',
        selected: true
      },
      {
        nodeId: 'rsi_1',
        parameterName: 'Oversold Level',
        currentValue: 30,
        suggestedRange: [20, 40],
        parameterType: 'int',
        importance: 'medium',
        description: 'RSI level considered oversold',
        selected: false
      }
    ];
  }

  toggleParameter(param: OptimizationParameter): void {
    param.selected = !param.selected;
    
    if (param.selected) {
      this.selectedParameters.push(param);
    } else {
      this.selectedParameters = this.selectedParameters.filter(p => p.nodeId !== param.nodeId || p.parameterName !== param.parameterName);
    }

    this.updateStepData({
      detectedParameters: this.detectedParameters,
      selectedParameters: this.selectedParameters
    });

    this.updateEstimates();
  }

  private updateEstimates(): void {
    // Calculate estimates based on selected parameters
    const paramCount = this.selectedParameters.length;
    this.estimatedTrials = Math.pow(5, paramCount); // 5 values per parameter
    this.estimatedDuration = this.calculateDuration(this.estimatedTrials);
  }

  private calculateDuration(trials: number): string {
    if (trials <= 100) return '5-15 minutes';
    if (trials <= 500) return '30-60 minutes';
    if (trials <= 2000) return '2-4 hours';
    return '4+ hours';
  }

  validateStep(): WizardStepValidation {
    const isValid = this.selectedParameters.length > 0;
    const errors = isValid ? [] : ['Please select at least one parameter to optimize'];
    
    return { isValid, errors };
  }

  getStepData(): WizardStepData {
    return {
      detectedParameters: this.detectedParameters,
      selectedParameters: this.selectedParameters
    };
  }

  setStepData(data: WizardStepData): void {
    if (data) {
      this.detectedParameters = data['detectedParameters'] || [];
      this.selectedParameters = data['selectedParameters'] || [];
      this.updateEstimates();
    }
  }

  canProceed(): boolean {
    return this.selectedParameters.length > 0;
  }
}
