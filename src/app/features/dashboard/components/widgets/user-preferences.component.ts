import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MessageService } from 'primeng/api';
import { SharedModule } from '../../../../shared/shared.module';

import { AppState } from '../../../../store/app.state';
import * as AuthSelectors from '../../../../store/selectors/auth.selectors';
import * as DashboardActions from '../../../../store/actions/dashboard.actions';

@Component({
  selector: 'app-user-preferences',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule
  ],
  template: `
    <div class="preferences-container">
      <div class="preferences-header">
        <h2>User Preferences</h2>
        <p class="header-subtitle">Customize your trading dashboard experience</p>
      </div>

      <form [formGroup]="preferencesForm" (ngSubmit)="onSubmit()" class="preferences-form">
        <!-- General Settings -->
        <p-card class="settings-section">
          <ng-template pTemplate="header">
            <div class="section-title">
              <i class="pi pi-cog"></i>
              <h3>General Settings</h3>
            </div>
          </ng-template>

          <div class="form-grid">
            <div class="form-field">
              <label for="theme">Theme</label>
              <p-select
                id="theme"
                formControlName="theme"
                optionLabel="label"
                optionValue="value"
                placeholder="Select theme"
                styleClass="w-full"
              ></p-select>
            </div>

            <div class="form-field">
              <label for="language">Language</label>
              <p-select
                id="language"
                formControlName="language"
                optionLabel="label"
                optionValue="value"
                placeholder="Select language"
                styleClass="w-full"
              ></p-select>
            </div>

            <div class="form-field">
              <label for="timezone">Timezone</label>
              <p-select
                id="timezone"
                formControlName="timezone"
                optionLabel="label"
                optionValue="value"
                placeholder="Select timezone"
                styleClass="w-full"
              ></p-select>
            </div>

            <div class="form-field">
              <label for="dateFormat">Date Format</label>
              <p-select
                id="dateFormat"
                formControlName="dateFormat"
                optionLabel="label"
                optionValue="value"
                placeholder="Select date format"
                styleClass="w-full"
              ></p-select>
            </div>
          </div>
        </p-card>

        <!-- Notification Settings -->
        <p-card class="settings-section">
          <ng-template pTemplate="header">
            <div class="section-title">
              <i class="pi pi-bell"></i>
              <h3>Notifications</h3>
            </div>
          </ng-template>

          <div class="form-grid">
            <div class="form-field checkbox-field">
              <p-checkbox
                id="emailNotifications"
                formControlName="emailNotifications"
                label="Email Notifications"
                styleClass="w-full"
              ></p-checkbox>
            </div>

            <div class="form-field checkbox-field">
              <p-checkbox
                id="pushNotifications"
                formControlName="pushNotifications"
                label="Push Notifications"
                styleClass="w-full"
              ></p-checkbox>
            </div>

            <div class="form-field checkbox-field">
              <p-checkbox
                id="strategyAlerts"
                formControlName="strategyAlerts"
                label="Strategy Performance Alerts"
                styleClass="w-full"
              ></p-checkbox>
            </div>

            <div class="form-field checkbox-field">
              <p-checkbox
                id="campaignUpdates"
                formControlName="campaignUpdates"
                label="Campaign Status Updates"
                styleClass="w-full"
              ></p-checkbox>
            </div>

            <div class="form-field">
              <label for="notificationFrequency">Notification Frequency</label>
              <p-select
                id="notificationFrequency"
                formControlName="notificationFrequency"
                optionLabel="label"
                optionValue="value"
                placeholder="Select frequency"
                styleClass="w-full"
              ></p-select>
            </div>
          </div>
        </p-card>

        <!-- Dashboard Settings -->
        <p-card class="settings-section">
          <ng-template pTemplate="header">
            <div class="section-title">
              <i class="pi pi-chart-bar"></i>
              <h3>Dashboard Settings</h3>
            </div>
          </ng-template>

          <div class="form-grid">
            <div class="form-field">
              <label for="defaultTimeRange">Default Time Range</label>
              <p-select
                id="defaultTimeRange"
                formControlName="defaultTimeRange"

                optionLabel="label"
                optionValue="value"
                placeholder="Select time range"
                styleClass="w-full"
              ></p-select>
            </div>

            <div class="form-field">
              <label for="refreshInterval">Auto-refresh Interval</label>
              <p-select
                id="refreshInterval"
                formControlName="refreshInterval"

                optionLabel="label"
                optionValue="value"
                placeholder="Select interval"
                styleClass="w-full"
              ></p-select>
            </div>

            <div class="form-field checkbox-field">
              <p-checkbox
                id="showAnimations"
                formControlName="showAnimations"
                label="Enable Dashboard Animations"
                styleClass="w-full"
              ></p-checkbox>
            </div>

            <div class="form-field">
              <label for="chartType">Default Chart Type</label>
              <p-select
                id="chartType"
                formControlName="chartType"

                optionLabel="label"
                optionValue="value"
                placeholder="Select chart type"
                styleClass="w-full"
              ></p-select>
            </div>
          </div>
        </p-card>

        <!-- Trading Preferences -->
        <p-card class="settings-section">
          <ng-template pTemplate="header">
            <div class="section-title">
              <i class="pi pi-money-bill"></i>
              <h3>Trading Preferences</h3>
            </div>
          </ng-template>

          <div class="form-grid">
            <div class="form-field">
              <label for="defaultCurrency">Default Currency</label>
              <p-select
                id="defaultCurrency"
                formControlName="defaultCurrency"

                optionLabel="label"
                optionValue="value"
                placeholder="Select currency"
                styleClass="w-full"
              ></p-select>
            </div>

            <div class="form-field">
              <label for="riskTolerance">Risk Tolerance</label>
              <p-select
                id="riskTolerance"
                formControlName="riskTolerance"

                optionLabel="label"
                optionValue="value"
                placeholder="Select risk tolerance"
                styleClass="w-full"
              ></p-select>
            </div>

            <div class="form-field">
              <label for="maxPositionSize">Maximum Position Size (%)</label>
              <input
                id="maxPositionSize"
                pInputText
                type="number"
                formControlName="maxPositionSize"
                placeholder="Enter percentage"
                styleClass="w-full"
                min="0"
                max="100"
              />
            </div>

            <div class="form-field">
              <label for="stopLossPercentage">Default Stop Loss (%)</label>
              <input
                id="stopLossPercentage"
                pInputText
                type="number"
                formControlName="stopLossPercentage"
                placeholder="Enter percentage"
                styleClass="w-full"
                min="0"
                max="50"
              />
            </div>
          </div>
        </p-card>

        <!-- Action Buttons -->
        <div class="form-actions">
          <p-button
            label="Cancel"
            icon="pi pi-times"
            styleClass="p-button-secondary"
            type="button"
            (onClick)="onCancel()"
          ></p-button>
          <p-button
            label="Save Preferences"
            icon="pi pi-check"
            styleClass="p-button-primary"
            type="submit"
            [loading]="isSaving"
            [disabled]="preferencesForm.invalid"
          ></p-button>
        </div>
      </form>

      <!-- Success/Error Messages -->
      <p-toast position="top-right"></p-toast>
    </div>
  `,
  styles: [`
    .preferences-container {
      max-width: 1000px;
      margin: 0 auto;
      padding: 24px;
      background: #f8fafc;
      min-height: 100vh;
    }

    .preferences-header {
      margin-bottom: 32px;
      text-align: center;
    }

    .preferences-header h2 {
      margin: 0 0 8px 0;
      font-size: 28px;
      font-weight: 700;
      color: #1e293b;
    }

    .header-subtitle {
      margin: 0;
      color: #64748b;
      font-size: 16px;
    }

    .preferences-form {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .settings-section {
      margin-bottom: 0;
    }

    .section-title {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .section-title i {
      font-size: 20px;
      color: #3b82f6;
    }

    .section-title h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #1e293b;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
      margin-top: 20px;
    }

    .form-field {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .form-field label {
      font-size: 14px;
      font-weight: 500;
      color: #374151;
    }

    .checkbox-field {
      justify-content: flex-start;
      padding-top: 8px;
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding: 24px 0;
      border-top: 1px solid #e5e7eb;
      margin-top: 24px;
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .form-grid {
        grid-template-columns: 1fr;
        gap: 16px;
      }

      .form-actions {
        flex-direction: column;
      }

      .preferences-container {
        padding: 16px;
      }
    }

    /* Form styling */
    :host ::ng-deep .p-card .p-card-body {
      padding: 24px;
    }

    :host ::ng-deep .p-card .p-card-header {
      padding: 20px 24px 0 24px;
    }

    :host ::ng-deep .p-select {
      width: 100%;
    }

    :host ::ng-deep .p-inputtext {
      width: 100%;
    }

    :host ::ng-deep .p-checkbox {
      width: 100%;
    }

    :host ::ng-deep .p-checkbox .p-checkbox-label {
      margin-left: 8px;
    }

    /* Loading state */
    .form-field.ng-invalid.ng-touched .p-select,
    .form-field.ng-invalid.ng-touched input {
      border-color: #ef4444;
    }

    .form-field.ng-invalid.ng-touched label {
      color: #ef4444;
    }
  `]
})
export class UserPreferencesComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  preferencesForm!: FormGroup;
  isSaving = false;

  // Dropdown options
  themeOptions = [
    { label: 'Light Theme', value: 'light' },
    { label: 'Dark Theme', value: 'dark' },
    { label: 'Auto (System)', value: 'auto' }
  ];

  languageOptions = [
    { label: 'English', value: 'en' },
    { label: 'Spanish', value: 'es' },
    { label: 'French', value: 'fr' },
    { label: 'German', value: 'de' }
  ];

  timezoneOptions = [
    { label: 'UTC', value: 'UTC' },
    { label: 'Eastern Time', value: 'America/New_York' },
    { label: 'Pacific Time', value: 'America/Los_Angeles' },
    { label: 'London', value: 'Europe/London' },
    { label: 'Tokyo', value: 'Asia/Tokyo' }
  ];

  dateFormatOptions = [
    { label: 'MM/DD/YYYY', value: 'MM/DD/YYYY' },
    { label: 'DD/MM/YYYY', value: 'DD/MM/YYYY' },
    { label: 'YYYY-MM-DD', value: 'YYYY-MM-DD' }
  ];

  frequencyOptions = [
    { label: 'Real-time', value: 'realtime' },
    { label: 'Hourly', value: 'hourly' },
    { label: 'Daily', value: 'daily' },
    { label: 'Weekly', value: 'weekly' }
  ];

  timeRangeOptions = [
    { label: 'Last 24 Hours', value: '24h' },
    { label: 'Last 7 Days', value: '7d' },
    { label: 'Last 30 Days', value: '30d' },
    { label: 'Last 90 Days', value: '90d' }
  ];

  refreshOptions = [
    { label: '30 seconds', value: 30 },
    { label: '1 minute', value: 60 },
    { label: '5 minutes', value: 300 },
    { label: '15 minutes', value: 900 },
    { label: 'Never', value: 0 }
  ];

  chartTypeOptions = [
    { label: 'Line Chart', value: 'line' },
    { label: 'Bar Chart', value: 'bar' },
    { label: 'Area Chart', value: 'area' },
    { label: 'Candlestick', value: 'candlestick' }
  ];

  currencyOptions = [
    { label: 'USD ($)', value: 'USD' },
    { label: 'EUR (€)', value: 'EUR' },
    { label: 'GBP (£)', value: 'GBP' },
    { label: 'JPY (¥)', value: 'JPY' },
    { label: 'BTC (₿)', value: 'BTC' }
  ];

  riskToleranceOptions = [
    { label: 'Conservative', value: 'conservative' },
    { label: 'Moderate', value: 'moderate' },
    { label: 'Aggressive', value: 'aggressive' },
    { label: 'Very Aggressive', value: 'very_aggressive' }
  ];

  private fb = inject(FormBuilder);
  private store = inject(Store<AppState>);
  private messageService = inject(MessageService);

  ngOnInit(): void {
    this.initializeForm();
    this.loadUserPreferences();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  initializeForm(): void {
    this.preferencesForm = this.fb.group({
      // General Settings
      theme: ['light', Validators.required],
      language: ['en', Validators.required],
      timezone: ['UTC', Validators.required],
      dateFormat: ['MM/DD/YYYY', Validators.required],

      // Notification Settings
      emailNotifications: [true],
      pushNotifications: [false],
      strategyAlerts: [true],
      campaignUpdates: [true],
      notificationFrequency: ['daily', Validators.required],

      // Dashboard Settings
      defaultTimeRange: ['7d', Validators.required],
      refreshInterval: [300, Validators.required],
      showAnimations: [true],
      chartType: ['line', Validators.required],

      // Trading Preferences
      defaultCurrency: ['USD', Validators.required],
      riskTolerance: ['moderate', Validators.required],
      maxPositionSize: [10, [Validators.required, Validators.min(0), Validators.max(100)]],
      stopLossPercentage: [5, [Validators.required, Validators.min(0), Validators.max(50)]]
    });
  }

  loadUserPreferences(): void {
    // Load user preferences from store
    this.store.select(AuthSelectors.selectUser).pipe(
      takeUntil(this.destroy$)
    ).subscribe(user => {
      if (user && user.preferences) {
        this.preferencesForm.patchValue(user.preferences);
      }
    });
  }

  onSubmit(): void {
    if (this.preferencesForm.valid) {
      this.isSaving = true;

      const preferences = this.preferencesForm.value;

      // Dispatch action to save preferences
      this.store.dispatch(DashboardActions.saveUserPreferences({ preferences }));

      // Show success message
      this.messageService.add({
        severity: 'success',
        summary: 'Success',
        detail: 'Your preferences have been saved successfully.'
      });

      this.isSaving = false;
    } else {
      // Show validation error
      this.messageService.add({
        severity: 'error',
        summary: 'Validation Error',
        detail: 'Please check your form for errors.'
      });
    }
  }

  onCancel(): void {
    // Reset form to original values
    this.loadUserPreferences();
    this.messageService.add({
      severity: 'info',
      summary: 'Cancelled',
      detail: 'Changes have been discarded.'
    });
  }
}
