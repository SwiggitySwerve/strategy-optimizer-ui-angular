/* Campaign Wizard Service - Business logic for campaign creation */

import { Injectable, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable, BehaviorSubject, combineLatest } from 'rxjs';
import { map, take, switchMap } from 'rxjs/operators';

import { AppState } from '../../../../store/app.state';
import * as StrategiesActions from '../../../../store/actions/strategies.actions';
import * as StrategiesSelectors from '../../../../store/selectors/strategies.selectors';
import * as CampaignsActions from '../../../../store/actions/campaigns.actions';
import {
  WizardStep,
  OptimizationParameter,
  CampaignConfiguration,
  StrategySelectionData,
  OptimizationConfigData,
  DateRangeData,
  ReviewData,
  FormValidation,
  ValidationError,
  CampaignCreationResponse,
  OptimizationObjective,
  RiskManagementSettings,
  ParameterConstraint
} from './campaign-wizard-models';

@Injectable({
  providedIn: 'root'
})
export class CampaignWizardService {
  private store = inject(Store<AppState>);
  private fb = inject(FormBuilder);

  // Observable subjects for wizard state
  private currentStepSubject = new BehaviorSubject<number>(0);
  private wizardStepsSubject = new BehaviorSubject<WizardStep[]>([]);
  private validationSubject = new BehaviorSubject<FormValidation>({
    isValid: false,
    errors: [],
    warnings: []
  });

  // Public observables
  currentStep$ = this.currentStepSubject.asObservable();
  wizardSteps$ = this.wizardStepsSubject.asObservable();
  validation$ = this.validationSubject.asObservable();

  constructor() {
    this.initializeWizardSteps();
  }

  /**
   * Initialize wizard steps with default configuration
   */
  private initializeWizardSteps(): void {
    const steps: WizardStep[] = [
      {
        id: 'strategy-selection',
        title: 'Strategy Selection',
        description: 'Choose the trading strategy to optimize',
        icon: 'pi pi-sitemap',
        completed: false,
        valid: false
      },
      {
        id: 'optimization-config',
        title: 'Optimization Setup',
        description: 'Configure optimization parameters and objectives',
        icon: 'pi pi-cog',
        completed: false,
        valid: false
      },
      {
        id: 'date-range',
        title: 'Date Range',
        description: 'Set backtesting and validation periods',
        icon: 'pi pi-calendar',
        completed: false,
        valid: false
      },
      {
        id: 'review',
        title: 'Review & Launch',
        description: 'Review campaign settings and launch optimization',
        icon: 'pi pi-check-circle',
        completed: false,
        valid: false
      }
    ];

    this.wizardStepsSubject.next(steps);
  }

  /**
   * Create campaign wizard form groups
   */
  createWizardForms(): {
    strategyForm: FormGroup;
    optimizationForm: FormGroup;
    dateRangeForm: FormGroup;
    reviewForm: FormGroup;
  } {
    const strategyForm = this.fb.group({
      strategyId: ['', Validators.required],
      strategyName: [''],
      strategyDescription: ['']
    });

    const optimizationForm = this.fb.group({
      objective: ['', Validators.required],
      maxTrials: [100, [Validators.required, Validators.min(10), Validators.max(10000)]],
      optimizationSpace: [[]],
      constraints: [[]],
      riskSettings: this.fb.group({
        maxDrawdown: [0.1, [Validators.min(0), Validators.max(1)]],
        maxPositionSize: [0.05, [Validators.min(0), Validators.max(1)]],
        stopLoss: [0.02, [Validators.min(0), Validators.max(1)]],
        takeProfit: [0.04, [Validators.min(0), Validators.max(1)]]
      })
    });

    const dateRangeForm = this.fb.group({
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      validationPeriod: ['30d'],
      backtestPeriod: ['90d']
    });

    const reviewForm = this.fb.group({
      campaignName: ['', [Validators.required, Validators.minLength(3)]],
      campaignDescription: ['', Validators.maxLength(500)],
      estimatedCost: [0],
      estimatedDuration: [''],
      riskLevel: ['medium']
    });

    return {
      strategyForm,
      optimizationForm,
      dateRangeForm,
      reviewForm
    };
  }

  /**
   * Navigate to next wizard step
   */
  nextStep(): void {
    const currentStep = this.currentStepSubject.value;
    const steps = this.wizardStepsSubject.value;
    
    if (currentStep < steps.length - 1) {
      this.currentStepSubject.next(currentStep + 1);
      this.updateStepProgress();
    }
  }

  /**
   * Navigate to previous wizard step
   */
  previousStep(): void {
    const currentStep = this.currentStepSubject.value;
    
    if (currentStep > 0) {
      this.currentStepSubject.next(currentStep - 1);
      this.updateStepProgress();
    }
  }

  /**
   * Navigate to specific step
   */
  goToStep(stepIndex: number): void {
    const steps = this.wizardStepsSubject.value;
    
    if (stepIndex >= 0 && stepIndex < steps.length) {
      this.currentStepSubject.next(stepIndex);
      this.updateStepProgress();
    }
  }

  /**
   * Update step completion and validation status
   */
  updateStepProgress(): void {
    const currentStep = this.currentStepSubject.value;
    const steps = this.wizardStepsSubject.value;
    
    // Mark previous steps as completed
    steps.forEach((step, index) => {
      if (index < currentStep) {
        step.completed = true;
        step.valid = true;
      }
    });

    this.wizardStepsSubject.next([...steps]);
  }

  /**
   * Validate current step
   */
  validateCurrentStep(formData: any): FormValidation {
    const currentStep = this.currentStepSubject.value;
    const steps = this.wizardStepsSubject.value;
    const errors: ValidationError[] = [];
    const warnings: ValidationError[] = [];

    switch (currentStep) {
      case 0: // Strategy Selection
        if (!formData.strategyId) {
          errors.push({
            field: 'strategyId',
            message: 'Please select a strategy',
            type: 'error'
          });
        }
        break;

      case 1: // Optimization Config
        if (!formData.objective) {
          errors.push({
            field: 'objective',
            message: 'Please select an optimization objective',
            type: 'error'
          });
        }
        if (formData.maxTrials < 10) {
          warnings.push({
            field: 'maxTrials',
            message: 'Low trial count may not provide optimal results',
            type: 'warning'
          });
        }
        break;

      case 2: // Date Range
        if (!formData.startDate || !formData.endDate) {
          errors.push({
            field: 'dateRange',
            message: 'Please select start and end dates',
            type: 'error'
          });
        }
        if (new Date(formData.startDate) >= new Date(formData.endDate)) {
          errors.push({
            field: 'dateRange',
            message: 'End date must be after start date',
            type: 'error'
          });
        }
        break;

      case 3: // Review
        if (!formData.campaignName) {
          errors.push({
            field: 'campaignName',
            message: 'Please enter a campaign name',
            type: 'error'
          });
        }
        break;
    }

    const validation: FormValidation = {
      isValid: errors.length === 0,
      errors,
      warnings
    };

    this.validationSubject.next(validation);
    this.updateStepValidation(currentStep, validation.isValid);

    return validation;
  }

  /**
   * Update step validation status
   */
  private updateStepValidation(stepIndex: number, isValid: boolean): void {
    const steps = this.wizardStepsSubject.value;
    
    if (steps[stepIndex]) {
      steps[stepIndex].valid = isValid;
      this.wizardStepsSubject.next([...steps]);
    }
  }

  /**
   * Get available strategies for selection
   */
  getAvailableStrategies(): Observable<any[]> {
    return this.store.select(StrategiesSelectors.selectStrategies);
  }

  /**
   * Get strategy details by ID
   */
  getStrategyById(strategyId: string): Observable<any> {
    return this.store.select(StrategiesSelectors.selectStrategyById, { id: strategyId });
  }

  /**
   * Extract optimization parameters from strategy
   */
  extractOptimizationParameters(strategy: any): OptimizationParameter[] {
    const parameters: OptimizationParameter[] = [];
    
    if (strategy?.parameters) {
      Object.entries(strategy.parameters).forEach(([key, value]: [string, any]) => {
        if (typeof value === 'number') {
          parameters.push({
            nodeId: strategy.id,
            parameterName: key,
            currentValue: value,
            suggestedRange: [value * 0.5, value * 1.5],
            parameterType: Number.isInteger(value) ? 'int' : 'float',
            importance: 'medium',
            description: `Parameter: ${key}`,
            selected: true
          });
        }
      });
    }

    return parameters;
  }

  /**
   * Calculate estimated campaign cost
   */
  calculateEstimatedCost(config: Partial<CampaignConfiguration>): number {
    const baseCost = 0.01; // Base cost per trial
    const maxTrials = config.maxTrials || 100;
    const estimatedCost = baseCost * maxTrials;
    
    return Math.round(estimatedCost * 100) / 100;
  }

  /**
   * Calculate estimated campaign duration
   */
  calculateEstimatedDuration(config: Partial<CampaignConfiguration>): string {
    const maxTrials = config.maxTrials || 100;
    const avgTrialTime = 2; // Average minutes per trial
    const totalMinutes = maxTrials * avgTrialTime;
    
    if (totalMinutes < 60) {
      return `${totalMinutes}m`;
    } else if (totalMinutes < 1440) {
      const hours = Math.ceil(totalMinutes / 60);
      return `${hours}h`;
    } else {
      const days = Math.ceil(totalMinutes / 1440);
      return `${days}d`;
    }
  }

  /**
   * Create campaign configuration
   */
  createCampaignConfiguration(formData: any): CampaignConfiguration {
    const config: CampaignConfiguration = {
      name: formData.review?.campaignName || 'New Campaign',
      description: formData.review?.campaignDescription || '',
      strategyId: formData.strategy?.strategyId || '',
      symbol: 'BTC/USD', // Default, should be configurable
      timeframe: '1h', // Default, should be configurable
      optimizationSpace: formData.optimization?.optimizationSpace || [],
      objective: formData.optimization?.objective || 'sharpe_ratio',
      maxTrials: formData.optimization?.maxTrials || 100,
      dateRange: {
        start: formData.dateRange?.startDate || '',
        end: formData.dateRange?.endDate || ''
      },
      validationRules: formData.optimization?.constraints || [],
      estimatedCost: this.calculateEstimatedCost(formData.optimization),
      estimatedDuration: this.calculateEstimatedDuration(formData.optimization)
    };

    return config;
  }

  /**
   * Launch optimization campaign
   */
  launchCampaign(config: CampaignConfiguration): Observable<CampaignCreationResponse> {
    // Dispatch action to create campaign
    this.store.dispatch(CampaignsActions.createCampaign({ campaign: config }));
    
    // Return mock response for now
    return new Observable(observer => {
      setTimeout(() => {
        observer.next({
          success: true,
          campaignId: 'camp_' + Date.now(),
          estimatedStartTime: new Date(Date.now() + 60000).toISOString()
        });
        observer.complete();
      }, 1000);
    });
  }

  /**
   * Get optimization objectives
   */
  getOptimizationObjectives(): OptimizationObjective[] {
    return [
      {
        id: 'sharpe_ratio',
        name: 'Sharpe Ratio',
        description: 'Risk-adjusted return metric',
        metric: 'sharpe_ratio',
        direction: 'maximize',
        weight: 1.0,
        icon: 'pi pi-chart-line'
      },
      {
        id: 'total_return',
        name: 'Total Return',
        description: 'Absolute return percentage',
        metric: 'total_return',
        direction: 'maximize',
        weight: 0.8,
        icon: 'pi pi-arrow-up'
      },
      {
        id: 'max_drawdown',
        name: 'Maximum Drawdown',
        description: 'Largest peak-to-trough decline',
        metric: 'max_drawdown',
        direction: 'minimize',
        weight: 0.9,
        icon: 'pi pi-arrow-down'
      },
      {
        id: 'win_rate',
        name: 'Win Rate',
        description: 'Percentage of profitable trades',
        metric: 'win_rate',
        direction: 'maximize',
        weight: 0.7,
        icon: 'pi pi-percentage'
      }
    ];
  }

  /**
   * Get default risk management settings
   */
  getDefaultRiskSettings(): RiskManagementSettings {
    return {
      maxDrawdown: 0.1,
      maxPositionSize: 0.05,
      stopLoss: 0.02,
      takeProfit: 0.04,
      riskPerTrade: 0.01,
      correlationLimit: 0.7
    };
  }

  /**
   * Reset wizard to initial state
   */
  resetWizard(): void {
    this.currentStepSubject.next(0);
    this.initializeWizardSteps();
    this.validationSubject.next({
      isValid: false,
      errors: [],
      warnings: []
    });
  }

  /**
   * Check if wizard can proceed to next step
   */
  canProceedToNext(): Observable<boolean> {
    return this.validation$.pipe(
      map(validation => validation.isValid)
    );
  }

  /**
   * Check if wizard can go to previous step
   */
  canGoToPrevious(): Observable<boolean> {
    return this.currentStep$.pipe(
      map(step => step > 0)
    );
  }

  /**
   * Check if wizard is on last step
   */
  isOnLastStep(): Observable<boolean> {
    return combineLatest([this.currentStep$, this.wizardSteps$]).pipe(
      map(([currentStep, steps]) => currentStep === steps.length - 1)
    );
  }

  /**
   * Get current step information
   */
  getCurrentStepInfo(): Observable<WizardStep | null> {
    return combineLatest([this.currentStep$, this.wizardSteps$]).pipe(
      map(([currentStep, steps]) => steps[currentStep] || null)
    );
  }
}
