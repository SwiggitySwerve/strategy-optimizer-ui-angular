import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

import { WizardStepData, WizardStepValidation } from './wizard-step-base.component';
import { CampaignSetupData } from './steps/campaign-setup-step.component';
import { OptimizationParameter } from './steps/strategy-selection-step.component';
import { OptimizationSettingsData } from './steps/optimization-settings-step.component';
import { CampaignSummary } from './steps/review-launch-step.component';

export interface WizardState {
  currentStepIndex: number;
  steps: WizardStep[];
  stepData: { [key: string]: WizardStepData };
  stepValidations: { [key: string]: WizardStepValidation };
}

export interface WizardStep {
  id: string;
  title: string;
  description: string;
  icon: string;
  completed: boolean;
  valid: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class WizardOrchestratorService {
  private wizardState = new BehaviorSubject<WizardState>({
    currentStepIndex: 0,
    steps: [
      {
        id: 'basics',
        title: 'Campaign Basics',
        description: 'Configure basic campaign information',
        icon: 'pi pi-info-circle',
        completed: false,
        valid: false
      },
      {
        id: 'parameters',
        title: 'Parameter Detection',
        description: 'Review and select optimization parameters',
        icon: 'pi pi-search',
        completed: false,
        valid: false
      },
      {
        id: 'optimization',
        title: 'Optimization Settings',
        description: 'Configure optimization objectives and settings',
        icon: 'pi pi-cog',
        completed: false,
        valid: false
      },
      {
        id: 'review',
        title: 'Review & Launch',
        description: 'Review configuration and launch campaign',
        icon: 'pi pi-rocket',
        completed: false,
        valid: false
      }
    ],
    stepData: {},
    stepValidations: {}
  });

  public readonly state$ = this.wizardState.asObservable();

  constructor() {
    this.initializeStepData();
  }

  private initializeStepData(): void {
    const currentState = this.wizardState.value;
    
    // Initialize default data for each step
    currentState.stepData = {
      basics: {
        name: '',
        description: '',
        symbol: '',
        timeframe: '1h'
      },
      parameters: {
        detectedParameters: [],
        selectedParameters: []
      },
      optimization: {
        selectedObjective: 'maximize_profit',
        selectedPreset: 'standard',
        dateRange: {
          start: this.getDefaultStartDate(),
          end: this.getDefaultEndDate()
        }
      },
      review: {}
    };

    this.wizardState.next(currentState);
  }

  private getDefaultStartDate(): string {
    const now = new Date();
    const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
    return threeMonthsAgo.toISOString().split('T')[0];
  }

  private getDefaultEndDate(): string {
    const now = new Date();
    return now.toISOString().split('T')[0];
  }

  // Step Navigation
  nextStep(): boolean {
    const currentState = this.wizardState.value;
    const currentStep = currentState.steps[currentState.currentStepIndex];
    
    if (!currentStep.valid) {
      return false;
    }

    if (currentState.currentStepIndex < currentState.steps.length - 1) {
      // Mark current step as completed
      currentState.steps[currentState.currentStepIndex].completed = true;
      
      // Move to next step
      currentState.currentStepIndex++;
      
      this.wizardState.next(currentState);
      return true;
    }
    
    return false;
  }

  previousStep(): boolean {
    const currentState = this.wizardState.value;
    
    if (currentState.currentStepIndex > 0) {
      currentState.currentStepIndex--;
      this.wizardState.next(currentState);
      return true;
    }
    
    return false;
  }

  goToStep(stepIndex: number): boolean {
    const currentState = this.wizardState.value;
    
    if (stepIndex >= 0 && stepIndex < currentState.steps.length) {
      // Only allow navigation to completed steps or the next available step
      const canNavigate = stepIndex <= currentState.currentStepIndex || 
                         (stepIndex > 0 && currentState.steps[stepIndex - 1].completed);
      
      if (canNavigate) {
        currentState.currentStepIndex = stepIndex;
        this.wizardState.next(currentState);
        return true;
      }
    }
    
    return false;
  }

  // Step Data Management
  updateStepData(stepId: string, data: WizardStepData): void {
    const currentState = this.wizardState.value;
    currentState.stepData[stepId] = { ...currentState.stepData[stepId], ...data };
    this.wizardState.next(currentState);
  }

  getStepData(stepId: string): WizardStepData {
    return this.wizardState.value.stepData[stepId] || {};
  }

  // Step Validation Management
  updateStepValidation(stepId: string, validation: WizardStepValidation): void {
    const currentState = this.wizardState.value;
    currentState.stepValidations[stepId] = validation;
    
    // Update step validity
    const stepIndex = currentState.steps.findIndex(step => step.id === stepId);
    if (stepIndex !== -1) {
      currentState.steps[stepIndex].valid = validation.isValid;
    }
    
    this.wizardState.next(currentState);
  }

  getStepValidation(stepId: string): WizardStepValidation {
    return this.wizardState.value.stepValidations[stepId] || { isValid: false, errors: [] };
  }

  // Campaign Data Aggregation
  getCampaignSummary(): CampaignSummary | null {
    const currentState = this.wizardState.value;
    
    try {
      const basics = currentState.stepData['basics'] as CampaignSetupData;
      const parameters = currentState.stepData['parameters'] as any;
      const optimization = currentState.stepData['optimization'] as OptimizationSettingsData;
      
      if (!basics || !parameters || !optimization) {
        return null;
      }

      // Calculate estimates based on selected parameters
      const selectedParams = parameters.selectedParameters || [];
      const estimatedTrials = Math.pow(5, selectedParams.length);
      const estimatedDuration = this.calculateDuration(estimatedTrials);
      const estimatedCost = this.calculateCost(estimatedTrials);

      return {
        campaignSetup: basics,
        strategySelection: {
          selectedParameters: selectedParams,
          estimatedTrials,
          estimatedDuration
        },
        optimizationSettings: optimization,
        estimatedCost
      };
    } catch (error) {
      console.error('Error creating campaign summary:', error);
      return null;
    }
  }

  private calculateDuration(trials: number): string {
    if (trials <= 100) return '5-15 minutes';
    if (trials <= 500) return '30-60 minutes';
    if (trials <= 2000) return '2-4 hours';
    return '4+ hours';
  }

  private calculateCost(trials: number): { gpuHours: number; totalCost: number } {
    const gpuHours = trials * 0.001; // 0.001 hours per trial
    const totalCost = gpuHours * 2.5; // $2.50 per GPU hour
    return { gpuHours, totalCost };
  }

  // State Persistence
  saveState(): void {
    try {
      const stateToSave = {
        currentStepIndex: this.wizardState.value.currentStepIndex,
        stepData: this.wizardState.value.stepData
      };
      localStorage.setItem('campaign-wizard-state', JSON.stringify(stateToSave));
    } catch (error) {
      console.error('Error saving wizard state:', error);
    }
  }

  loadState(): void {
    try {
      const savedState = localStorage.getItem('campaign-wizard-state');
      if (savedState) {
        const parsedState = JSON.parse(savedState);
        const currentState = this.wizardState.value;
        
        currentState.currentStepIndex = parsedState.currentStepIndex || 0;
        currentState.stepData = { ...currentState.stepData, ...parsedState.stepData };
        
        this.wizardState.next(currentState);
      }
    } catch (error) {
      console.error('Error loading wizard state:', error);
    }
  }

  clearState(): void {
    try {
      localStorage.removeItem('campaign-wizard-state');
      this.initializeStepData();
    } catch (error) {
      console.error('Error clearing wizard state:', error);
    }
  }

  // Utility Methods
  canProceed(): boolean {
    const currentState = this.wizardState.value;
    const currentStep = currentState.steps[currentState.currentStepIndex];
    return currentStep.valid;
  }

  getProgressPercentage(): number {
    const currentState = this.wizardState.value;
    const completedSteps = currentState.steps.filter(step => step.completed).length;
    return (completedSteps / currentState.steps.length) * 100;
  }

  isStepAccessible(stepIndex: number): boolean {
    const currentState = this.wizardState.value;
    
    if (stepIndex === 0) return true;
    if (stepIndex <= currentState.currentStepIndex) return true;
    
    // Check if previous step is completed
    return stepIndex > 0 && currentState.steps[stepIndex - 1].completed;
  }
}
