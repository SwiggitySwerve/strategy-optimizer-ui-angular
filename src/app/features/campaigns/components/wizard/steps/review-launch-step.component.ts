import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

import { WizardStepBaseComponent, WizardStepData, WizardStepValidation } from '../wizard-step-base.component';
import { CampaignSetupData } from './campaign-setup-step.component';
import { OptimizationParameter } from './strategy-selection-step.component';
import { OptimizationSettingsData } from './optimization-settings-step.component';

export interface CampaignSummary {
  campaignSetup: CampaignSetupData;
  strategySelection: {
    selectedParameters: OptimizationParameter[];
    estimatedTrials: number;
    estimatedDuration: string;
  };
  optimizationSettings: OptimizationSettingsData;
  estimatedCost: {
    gpuHours: number;
    totalCost: number;
  };
}

@Component({
  selector: 'app-review-launch-step',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './review-launch-step.component.html',
  styleUrls: ['./review-launch-step.component.css']
})
export class ReviewLaunchStepComponent extends WizardStepBaseComponent implements OnInit {
  @Input() campaignSummary?: CampaignSummary;

  ngOnInit(): void {
    this.loadStepData();
  }

  private loadStepData(): void {
    if (this.stepData) {
      this.campaignSummary = this.stepData['campaignSummary'];
    }
  }

  getObjectiveName(objectiveId?: string): string {
    if (!objectiveId) return 'Not selected';
    
    const objectives: { [key: string]: string } = {
      'maximize_profit': 'Maximize Profit',
      'best_risk_adjusted': 'Best Risk-Adjusted Returns',
      'minimize_drawdown': 'Minimize Drawdown',
      'maximize_sharpe': 'Maximize Sharpe Ratio',
      'maximize_win_rate': 'Maximize Win Rate'
    };
    
    return objectives[objectiveId] || objectiveId;
  }

  getPresetName(presetId?: string): string {
    if (!presetId) return 'Not selected';
    
    const presets: { [key: string]: string } = {
      'quick_test': 'Quick Test',
      'standard': 'Standard',
      'thorough': 'Thorough',
      'comprehensive': 'Comprehensive'
    };
    
    return presets[presetId] || presetId;
  }

  validateStep(): WizardStepValidation {
    const isValid = !!this.campaignSummary;
    const errors = isValid ? [] : ['Campaign summary not available'];
    
    return { isValid, errors };
  }

  getStepData(): WizardStepData {
    return {
      campaignSummary: this.campaignSummary
    };
  }

  setStepData(data: WizardStepData): void {
    if (data) {
      this.campaignSummary = data['campaignSummary'];
    }
  }

  canProceed(): boolean {
    return !!this.campaignSummary;
  }
}
