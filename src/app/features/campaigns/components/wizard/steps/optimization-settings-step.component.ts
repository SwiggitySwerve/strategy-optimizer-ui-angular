import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { WizardStepBaseComponent, WizardStepData, WizardStepValidation } from '../wizard-step-base.component';

export interface OptimizationObjective {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface CampaignPreset {
  id: string;
  name: string;
  trials: number;
  duration: string;
  description: string;
}

export interface OptimizationSettingsData {
  selectedObjective: string;
  selectedPreset: string;
  dateRange: {
    start: string;
    end: string;
  };
}

@Component({
  selector: 'app-optimization-settings-step',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="optimization-settings-step">
      <div class="step-content">
        <h2>Optimization Settings</h2>
        <p>Configure how you want to optimize your strategy parameters.</p>

        <div class="optimization-settings">
          <div class="settings-section">
            <h3>Optimization Objective</h3>
            <div class="objective-options">
              <div
                class="objective-card"
                *ngFor="let objective of optimizationObjectives"
                [class.selected]="selectedObjective === objective.id"
                (click)="selectObjective(objective.id)"
                (keydown.enter)="selectObjective(objective.id)"
                (keydown.space)="selectObjective(objective.id)"
                tabindex="0"
                role="button"
                [attr.aria-label]="'Select ' + objective.name + ' objective'"
              >
                <div class="objective-icon">
                  <i [class]="objective.icon"></i>
                </div>
                <div class="objective-content">
                  <h4>{{ objective.name }}</h4>
                  <p>{{ objective.description }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="settings-section">
            <h3>Campaign Size</h3>
            <div class="campaign-presets">
              <div
                class="preset-card"
                *ngFor="let preset of campaignPresets"
                [class.selected]="selectedPreset === preset.id"
                (click)="selectPreset(preset.id)"
                (keydown.enter)="selectPreset(preset.id)"
                (keydown.space)="selectPreset(preset.id)"
                tabindex="0"
                role="button"
                [attr.aria-label]="'Select ' + preset.name + ' preset'"
              >
                <h4>{{ preset.name }}</h4>
                <div class="preset-details">
                  <div class="preset-trials">{{ preset.trials }} trials</div>
                  <div class="preset-duration">{{ preset.duration }}</div>
                </div>
                <p>{{ preset.description }}</p>
              </div>
            </div>
          </div>

          <div class="settings-section">
            <h3>Date Range</h3>
            <div class="date-range-selector">
              <div class="date-inputs">
                <div class="date-input">
                  <label for="start-date">Start Date</label>
                  <input
                    id="start-date"
                    type="date"
                    class="form-control"
                    [value]="dateRange.start"
                    (change)="updateStartDate($event)"
                  >
                </div>
                <div class="date-input">
                  <label for="end-date">End Date</label>
                  <input
                    id="end-date"
                    type="date"
                    class="form-control"
                    [value]="dateRange.end"
                    (change)="updateEndDate($event)"
                  >
                </div>
              </div>
              <div class="date-help">
                <i class="pi pi-info-circle"></i>
                <span>Select the date range for backtesting your strategy</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .optimization-settings-step {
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

    .optimization-settings {
      display: flex;
      flex-direction: column;
      gap: 32px;
    }

    .settings-section {
      background: white;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
      padding: 24px;
    }

    .settings-section h3 {
      margin: 0 0 20px 0;
      font-size: 18px;
      font-weight: 600;
      color: #1e293b;
    }

    .objective-options {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 16px;
    }

    .objective-card {
      padding: 20px;
      border: 2px solid #e5e7eb;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s;
      background: white;
    }

    .objective-card:hover {
      border-color: #3b82f6;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }

    .objective-card.selected {
      border-color: #3b82f6;
      background: #eff6ff;
    }

    .objective-icon {
      font-size: 24px;
      color: #3b82f6;
      margin-bottom: 12px;
    }

    .objective-content h4 {
      margin: 0 0 8px 0;
      font-size: 16px;
      font-weight: 600;
      color: #1e293b;
    }

    .objective-content p {
      margin: 0;
      font-size: 14px;
      color: #6b7280;
    }

    .campaign-presets {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }

    .preset-card {
      padding: 20px;
      border: 2px solid #e5e7eb;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s;
      background: white;
      text-align: center;
    }

    .preset-card:hover {
      border-color: #3b82f6;
      transform: translateY(-2px);
    }

    .preset-card.selected {
      border-color: #3b82f6;
      background: #eff6ff;
    }

    .preset-card h4 {
      margin: 0 0 12px 0;
      font-size: 16px;
      font-weight: 600;
      color: #1e293b;
    }

    .preset-details {
      display: flex;
      justify-content: center;
      gap: 12px;
      margin-bottom: 12px;
    }

    .preset-trials, .preset-duration {
      font-size: 12px;
      color: #6b7280;
      font-weight: 500;
    }

    .preset-card p {
      margin: 0;
      font-size: 13px;
      color: #6b7280;
    }

    .date-range-selector {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .date-inputs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .date-input {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .date-input label {
      font-weight: 500;
      color: #374151;
      font-size: 14px;
    }

    .form-control {
      padding: 12px 16px;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      font-size: 14px;
      transition: border-color 0.2s;
    }

    .form-control:focus {
      outline: none;
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    .date-help {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #6b7280;
      font-size: 14px;
    }

    .date-help i {
      color: #3b82f6;
    }
  `]
})
export class OptimizationSettingsStepComponent extends WizardStepBaseComponent implements OnInit {
  selectedObjective = 'maximize_profit';
  selectedPreset = 'standard';
  dateRange = {
    start: '',
    end: ''
  };

  optimizationObjectives: OptimizationObjective[] = [
    {
      id: 'maximize_profit',
      name: 'Maximize Profit',
      description: 'Find parameters that generate the highest total returns',
      icon: 'pi pi-chart-line'
    },
    {
      id: 'best_risk_adjusted',
      name: 'Best Risk-Adjusted Returns',
      description: 'Balance returns against volatility for consistent performance',
      icon: 'pi pi-shield'
    },
    {
      id: 'minimize_drawdown',
      name: 'Minimize Drawdown',
      description: 'Find parameters that minimize maximum losses',
      icon: 'pi pi-arrow-down'
    },
    {
      id: 'maximize_sharpe',
      name: 'Maximize Sharpe Ratio',
      description: 'Optimize for the best risk-adjusted return metric',
      icon: 'pi pi-gauge'
    },
    {
      id: 'maximize_win_rate',
      name: 'Maximize Win Rate',
      description: 'Find parameters with the highest percentage of winning trades',
      icon: 'pi pi-check-circle'
    }
  ];

  campaignPresets: CampaignPreset[] = [
    {
      id: 'quick_test',
      name: 'Quick Test',
      trials: 100,
      duration: '5-15 minutes',
      description: 'Fast testing with basic parameter ranges'
    },
    {
      id: 'standard',
      name: 'Standard',
      trials: 500,
      duration: '30-60 minutes',
      description: 'Balanced optimization for most strategies'
    },
    {
      id: 'thorough',
      name: 'Thorough',
      trials: 2000,
      duration: '2-4 hours',
      description: 'Comprehensive optimization with wide parameter ranges'
    },
    {
      id: 'comprehensive',
      name: 'Comprehensive',
      trials: 5000,
      duration: '4-8 hours',
      description: 'Exhaustive optimization for production strategies'
    }
  ];

  ngOnInit(): void {
    this.loadStepData();
    this.initializeDefaultDates();
  }

  private loadStepData(): void {
    if (this.stepData) {
      this.selectedObjective = this.stepData['selectedObjective'] || 'maximize_profit';
      this.selectedPreset = this.stepData['selectedPreset'] || 'standard';
      this.dateRange = this.stepData['dateRange'] || { start: '', end: '' };
    }
  }

  private initializeDefaultDates(): void {
    if (!this.dateRange.start) {
      const now = new Date();
      const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
      this.dateRange.start = threeMonthsAgo.toISOString().split('T')[0];
      this.dateRange.end = now.toISOString().split('T')[0];
    }
  }

  selectObjective(objectiveId: string): void {
    this.selectedObjective = objectiveId;
    this.updateStepData({
      selectedObjective: this.selectedObjective,
      selectedPreset: this.selectedPreset,
      dateRange: this.dateRange
    });
  }

  selectPreset(presetId: string): void {
    this.selectedPreset = presetId;
    this.updateStepData({
      selectedObjective: this.selectedObjective,
      selectedPreset: this.selectedPreset,
      dateRange: this.dateRange
    });
  }

  updateStartDate(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.dateRange.start = target.value;
    this.updateStepData({
      selectedObjective: this.selectedObjective,
      selectedPreset: this.selectedPreset,
      dateRange: this.dateRange
    });
  }

  updateEndDate(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.dateRange.end = target.value;
    this.updateStepData({
      selectedObjective: this.selectedObjective,
      selectedPreset: this.selectedPreset,
      dateRange: this.dateRange
    });
  }

  validateStep(): WizardStepValidation {
    const isValid = !!(this.selectedObjective && this.selectedPreset && this.dateRange.start && this.dateRange.end);
    const errors = isValid ? [] : ['Please complete all optimization settings'];
    
    return { isValid, errors };
  }

  getStepData(): WizardStepData {
    return {
      selectedObjective: this.selectedObjective,
      selectedPreset: this.selectedPreset,
      dateRange: this.dateRange
    };
  }

  setStepData(data: WizardStepData): void {
    if (data) {
      this.selectedObjective = data['selectedObjective'] || 'maximize_profit';
      this.selectedPreset = data['selectedPreset'] || 'standard';
      this.dateRange = data['dateRange'] || { start: '', end: '' };
    }
  }

  canProceed(): boolean {
    return !!(this.selectedObjective && this.selectedPreset && this.dateRange.start && this.dateRange.end);
  }
}
