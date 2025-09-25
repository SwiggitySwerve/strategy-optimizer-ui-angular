import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';

import { AppState } from '../../../../store/app.state';
import * as CampaignsActions from '../../../../store/actions/campaigns.actions';
import { WizardOrchestratorService } from './wizard-orchestrator.service';
import { WizardNavigationComponent } from './wizard-navigation.component';
import { CampaignSetupStepComponent } from './steps/campaign-setup-step.component';
import { StrategySelectionStepComponent } from './steps/strategy-selection-step.component';
import { OptimizationSettingsStepComponent } from './steps/optimization-settings-step.component';
import { ReviewLaunchStepComponent } from './steps/review-launch-step.component';

@Component({
  selector: 'app-campaign-wizard',
  standalone: true,
  imports: [
    CommonModule,
    WizardNavigationComponent,
    CampaignSetupStepComponent,
    StrategySelectionStepComponent,
    OptimizationSettingsStepComponent,
    ReviewLaunchStepComponent
  ],
  template: `
    <div class="campaign-wizard">
      <!-- Header -->
      <div class="wizard-header">
        <div class="header-content">
          <div class="header-left">
            <h1>Campaign Creation Wizard</h1>
            <p>Create an optimization campaign from your trading strategy</p>
          </div>
          <div class="header-actions">
            <button
              class="btn btn-secondary"
              (click)="cancel()"
            >
              <i class="pi pi-times"></i>
              Cancel
            </button>
          </div>
        </div>

        <!-- Navigation -->
        <app-wizard-navigation></app-wizard-navigation>
      </div>

      <!-- Main Content -->
      <div class="wizard-content">
        <!-- Step 1: Campaign Basics -->
        <app-campaign-setup-step
          *ngIf="currentStepIndex === 0"
          [stepData]="getStepData('basics')"
          [isActive]="currentStepIndex === 0"
          [isCompleted]="isStepCompleted(0)"
          (stepDataChange)="onStepDataChange('basics', $event)"
          (stepValidationChange)="onStepValidationChange('basics', $event)"
        ></app-campaign-setup-step>

        <!-- Step 2: Parameter Detection -->
        <app-strategy-selection-step
          *ngIf="currentStepIndex === 1"
          [stepData]="getStepData('parameters')"
          [isActive]="currentStepIndex === 1"
          [isCompleted]="isStepCompleted(1)"
          (stepDataChange)="onStepDataChange('parameters', $event)"
          (stepValidationChange)="onStepValidationChange('parameters', $event)"
        ></app-strategy-selection-step>

        <!-- Step 3: Optimization Settings -->
        <app-optimization-settings-step
          *ngIf="currentStepIndex === 2"
          [stepData]="getStepData('optimization')"
          [isActive]="currentStepIndex === 2"
          [isCompleted]="isStepCompleted(2)"
          (stepDataChange)="onStepDataChange('optimization', $event)"
          (stepValidationChange)="onStepValidationChange('optimization', $event)"
        ></app-optimization-settings-step>

        <!-- Step 4: Review & Launch -->
        <app-review-launch-step
          *ngIf="currentStepIndex === 3"
          [stepData]="getStepData('review')"
          [isActive]="currentStepIndex === 3"
          [isCompleted]="isStepCompleted(3)"
          [campaignSummary]="getCampaignSummary()"
          (stepDataChange)="onStepDataChange('review', $event)"
          (stepValidationChange)="onStepValidationChange('review', $event)"
        ></app-review-launch-step>
      </div>

      <!-- Footer -->
      <div class="wizard-footer">
        <div class="footer-left">
          <button
            *ngIf="currentStepIndex > 0"
            class="btn btn-secondary"
            (click)="previousStep()"
          >
            <i class="pi pi-chevron-left"></i>
            Previous
          </button>
        </div>

        <div class="footer-center">
          <div class="step-indicator">
            Step {{ currentStepIndex + 1 }} of {{ totalSteps }}
          </div>
        </div>

        <div class="footer-right">
          <button
            *ngIf="currentStepIndex < totalSteps - 1"
            class="btn btn-primary"
            [disabled]="!canProceed()"
            (click)="nextStep()"
          >
            Next
            <i class="pi pi-chevron-right"></i>
          </button>

          <button
            *ngIf="currentStepIndex === totalSteps - 1"
            class="btn btn-success"
            [disabled]="!canProceed()"
            [class.loading]="isLaunching"
            (click)="launchCampaign()"
          >
            <i class="pi pi-rocket"></i>
            Launch Campaign
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .campaign-wizard {
      height: 100vh;
      display: flex;
      flex-direction: column;
      background: #f8fafc;
    }

    .wizard-header {
      background: white;
      border-bottom: 1px solid #e5e7eb;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }

    .header-content {
      padding: 24px 32px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }

    .header-left h1 {
      margin: 0 0 8px 0;
      font-size: 28px;
      font-weight: 700;
      color: #1e293b;
    }

    .header-left p {
      margin: 0;
      color: #6b7280;
      font-size: 16px;
    }

    .wizard-content {
      flex: 1;
      overflow-y: auto;
      padding: 32px;
    }

    .wizard-footer {
      background: white;
      border-top: 1px solid #e5e7eb;
      padding: 24px 32px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .footer-center {
      text-align: center;
    }

    .step-indicator {
      font-size: 14px;
      color: #6b7280;
      font-weight: 500;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 12px 24px;
      border: none;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
      text-decoration: none;
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-primary {
      background: #3b82f6;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: #2563eb;
    }

    .btn-secondary {
      background: #6b7280;
      color: white;
    }

    .btn-secondary:hover:not(:disabled) {
      background: #4b5563;
    }

    .btn-success {
      background: #10b981;
      color: white;
    }

    .btn-success:hover:not(:disabled) {
      background: #059669;
    }

    .btn.loading {
      position: relative;
      color: transparent;
    }

    .btn.loading::after {
      content: '';
      position: absolute;
      width: 16px;
      height: 16px;
      top: 50%;
      left: 50%;
      margin: -8px 0 0 -8px;
      border: 2px solid transparent;
      border-top: 2px solid currentColor;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        gap: 16px;
        align-items: flex-start;
      }

      .wizard-footer {
        flex-direction: column;
        gap: 16px;
        text-align: center;
      }

      .footer-left, .footer-right {
        width: 100%;
        display: flex;
        justify-content: center;
      }
    }
  `]
})
export class CampaignWizardComponent implements OnInit {
  private store = inject(Store<AppState>);
  private router = inject(Router);
  private wizardService = inject(WizardOrchestratorService);

  currentStepIndex = 0;
  totalSteps = 4;
  isLaunching = false;

  ngOnInit(): void {
    this.wizardService.state$.subscribe(state => {
      this.currentStepIndex = state.currentStepIndex;
    });

    // Load any saved state
    this.wizardService.loadState();
  }

  // Step Navigation
  nextStep(): void {
    if (this.wizardService.nextStep()) {
      this.wizardService.saveState();
    }
  }

  previousStep(): void {
    if (this.wizardService.previousStep()) {
      this.wizardService.saveState();
    }
  }

  // Step Data Management
  onStepDataChange(stepId: string, data: any): void {
    this.wizardService.updateStepData(stepId, data);
    this.wizardService.saveState();
  }

  onStepValidationChange(stepId: string, validation: any): void {
    this.wizardService.updateStepValidation(stepId, validation);
    this.wizardService.saveState();
  }

  getStepData(stepId: string): any {
    return this.wizardService.getStepData(stepId);
  }

  isStepCompleted(stepIndex: number): boolean {
    let completed = false;
    this.wizardService.state$.subscribe(state => {
      completed = state.steps[stepIndex]?.completed || false;
    });
    return completed;
  }

  canProceed(): boolean {
    return this.wizardService.canProceed();
  }

  // Campaign Launch
  async launchCampaign(): Promise<void> {
    if (!this.canProceed()) {
      return;
    }

    this.isLaunching = true;

    try {
      const campaignSummary = this.getCampaignSummary();
      if (!campaignSummary) {
        throw new Error('Campaign summary not available');
      }

      // Create campaign configuration
      const campaignConfig = {
        name: campaignSummary.campaignSetup.name,
        description: campaignSummary.campaignSetup.description,
        symbol: campaignSummary.campaignSetup.symbol,
        timeframe: campaignSummary.campaignSetup.timeframe,
        optimizationSpace: campaignSummary.strategySelection.selectedParameters,
        objective: campaignSummary.optimizationSettings.selectedObjective,
        maxTrials: this.getPresetTrials(campaignSummary.optimizationSettings.selectedPreset),
        dateRange: campaignSummary.optimizationSettings.dateRange,
        estimatedCost: campaignSummary.estimatedCost.totalCost,
        estimatedDuration: campaignSummary.strategySelection.estimatedDuration
      };

      // Dispatch action to create campaign
      this.store.dispatch(CampaignsActions.createCampaign({
        campaign: {
          id: '', // Will be generated by the backend
          name: campaignConfig.name,
          description: campaignConfig.description,
          strategy_id: '', // This would come from the current strategy context
          totalStrategies: campaignConfig.maxTrials,
          status: 'pending',
          progress: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      }));

      // Clear wizard state and navigate
      this.wizardService.clearState();
      this.router.navigate(['/campaigns']);

    } catch (error) {
      console.error('Error launching campaign:', error);
    } finally {
      this.isLaunching = false;
    }
  }

  private getPresetTrials(presetId: string): number {
    const presets: { [key: string]: number } = {
      'quick_test': 100,
      'standard': 500,
      'thorough': 2000,
      'comprehensive': 5000
    };
    return presets[presetId] || 500;
  }

  getCampaignSummary(): any {
    return this.wizardService.getCampaignSummary();
  }

  cancel(): void {
    this.wizardService.clearState();
    this.router.navigate(['/strategies']);
  }
}
