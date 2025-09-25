import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { WizardStepBaseComponent, WizardStepData, WizardStepValidation } from '../wizard-step-base.component';

export interface CampaignSetupData {
  name: string;
  description: string;
  symbol: string;
  timeframe: string;
}

@Component({
  selector: 'app-campaign-setup-step',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="campaign-setup-step">
      <div class="step-content">
        <h2>Campaign Basics</h2>
        <p>Configure the basic information for your optimization campaign.</p>

        <form [formGroup]="campaignForm" class="step-form">
          <div class="form-section">
            <div class="form-group">
              <label for="name">Campaign Name</label>
              <input
                id="name"
                type="text"
                class="form-control"
                formControlName="name"
                placeholder="e.g., RSI Strategy Optimization"
              >
              <small class="form-help">A descriptive name for your optimization campaign</small>
              <div class="error-message" *ngIf="campaignForm.get('name')?.invalid && campaignForm.get('name')?.touched">
                Campaign name is required
              </div>
            </div>

            <div class="form-group">
              <label for="description">Description (Optional)</label>
              <textarea
                id="description"
                class="form-control"
                rows="3"
                formControlName="description"
                placeholder="Describe the goals of this optimization campaign"
              ></textarea>
            </div>

            <div class="form-group">
              <label for="symbol">Trading Symbol</label>
              <input
                id="symbol"
                type="text"
                class="form-control"
                formControlName="symbol"
                placeholder="e.g., BTC, AAPL, GOOGL"
              >
              <div class="error-message" *ngIf="campaignForm.get('symbol')?.invalid && campaignForm.get('symbol')?.touched">
                Trading symbol is required
              </div>
            </div>

            <div class="form-group">
              <label for="timeframe">Timeframe</label>
              <select id="timeframe" class="form-control" formControlName="timeframe">
                <option value="1m">1 Minute</option>
                <option value="5m">5 Minutes</option>
                <option value="15m">15 Minutes</option>
                <option value="30m">30 Minutes</option>
                <option value="1h">1 Hour</option>
                <option value="4h">4 Hours</option>
                <option value="1d">1 Day</option>
                <option value="1w">1 Week</option>
              </select>
              <div class="error-message" *ngIf="campaignForm.get('timeframe')?.invalid && campaignForm.get('timeframe')?.touched">
                Timeframe is required
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .campaign-setup-step {
      max-width: 800px;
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

    .step-form {
      background: white;
      padding: 24px;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
    }

    .form-section {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .form-group label {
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

    .form-control.invalid {
      border-color: #ef4444;
    }

    .form-help {
      color: #6b7280;
      font-size: 12px;
      margin-top: 4px;
    }

    .error-message {
      color: #ef4444;
      font-size: 12px;
      margin-top: 4px;
    }

    textarea.form-control {
      resize: vertical;
      min-height: 80px;
    }

    select.form-control {
      background: white;
    }
  `]
})
export class CampaignSetupStepComponent extends WizardStepBaseComponent implements OnInit {
  private fb = inject(FormBuilder);
  
  campaignForm!: FormGroup;

  ngOnInit(): void {
    this.initializeForm();
    this.loadStepData();
    this.setupFormSubscriptions();
  }

  private initializeForm(): void {
    this.campaignForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      symbol: ['', [Validators.required, Validators.minLength(1)]],
      timeframe: ['1h', Validators.required]
    });
  }

  private loadStepData(): void {
    if (this.stepData) {
      this.campaignForm.patchValue(this.stepData);
    }
  }

  private setupFormSubscriptions(): void {
    this.campaignForm.valueChanges.subscribe(value => {
      this.updateStepData(value);
    });
  }

  validateStep(): WizardStepValidation {
    const isValid = this.isFormValid(this.campaignForm);
    const errors = this.getFormErrors(this.campaignForm);
    
    return { isValid, errors };
  }

  getStepData(): WizardStepData {
    return this.campaignForm.value;
  }

  setStepData(data: WizardStepData): void {
    if (data) {
      this.campaignForm.patchValue(data);
    }
  }

  canProceed(): boolean {
    return this.campaignForm.valid;
  }
}
