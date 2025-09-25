/* Backtest Configuration Component - Configuration form for backtesting */
import { Component, Input, Output, EventEmitter, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';

export interface BacktestConfig {
  strategyId: string;
  startDate: string;
  endDate: string;
  initialCapital: number;
  commission: number;
  slippage: number;
  dataSource: string;
  includeDividends: boolean;
  includeSplits: boolean;
  customParameters?: Record<string, any>;
}

export interface Strategy {
  id: string;
  name: string;
  description?: string;
  type: string;
}

@Component({
  selector: 'app-backtest-configuration',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ButtonModule,
    CardModule,
    DropdownModule,
    InputTextModule
  ],
  template: `
    <div class="backtest-configuration">
      <p-card>
        <ng-template pTemplate="header">
          <div class="panel-header">
            <h3>Backtest Configuration</h3>
            <p-button
              icon="pi"
              [icon]="configExpanded ? 'pi pi-chevron-up' : 'pi pi-chevron-down'"
              styleClass="p-button-text p-button-sm"
              (onClick)="toggleConfig()"
            ></p-button>
          </div>
        </ng-template>

        <ng-template pTemplate="content">
          <div class="panel-content" [class.expanded]="configExpanded">
            <form [formGroup]="configForm" (ngSubmit)="onSubmit()" class="config-form">
              <div class="form-row">
                <!-- Strategy Selection -->
                <div class="form-group">
                  <label for="strategyId">Strategy</label>
                  <p-select
                    id="strategyId"
                    formControlName="strategyId"

                    optionLabel="name"
                    optionValue="id"
                    placeholder="Select a strategy"
                    styleClass="w-full"
                  ></p-select>
                </div>

                <!-- Date Range -->
                <div class="form-group">
                  <label for="startDate">Start Date</label>
                  <input
                    type="date"
                    id="startDate"
                    formControlName="startDate"
                    class="form-control w-full"
                  >
                </div>

                <div class="form-group">
                  <label for="endDate">End Date</label>
                  <input
                    type="date"
                    id="endDate"
                    formControlName="endDate"
                    class="form-control w-full"
                  >
                </div>
              </div>

              <div class="form-row">
                <!-- Capital and Costs -->
                <div class="form-group">
                  <label for="initialCapital">Initial Capital ($)</label>
                  <input
                    type="number"
                    id="initialCapital"
                    formControlName="initialCapital"
                    min="1000"
                    step="1000"
                    class="form-control w-full"
                  >
                </div>

                <div class="form-group">
                  <label for="commission">Commission (%)</label>
                  <input
                    type="number"
                    id="commission"
                    formControlName="commission"
                    min="0"
                    max="1"
                    step="0.001"
                    class="form-control w-full"
                  >
                </div>

                <div class="form-group">
                  <label for="slippage">Slippage (%)</label>
                  <input
                    type="number"
                    id="slippage"
                    formControlName="slippage"
                    min="0"
                    max="1"
                    step="0.0001"
                    class="form-control w-full"
                  >
                </div>
              </div>

              <div class="form-row">
                <!-- Data Source and Options -->
                <div class="form-group">
                  <label for="dataSource">Data Source</label>
                  <p-select
                    id="dataSource"
                    formControlName="dataSource"

                    placeholder="Select data source"
                    styleClass="w-full"
                  ></p-select>
                </div>

                <div class="form-group checkbox-group">
                  <input
                    type="checkbox"
                    id="includeDividends"
                    formControlName="includeDividends"
                    class="form-checkbox"
                  >
                  <label for="includeDividends" class="checkbox-label">Include Dividends</label>
                </div>

                <div class="form-group checkbox-group">
                  <input
                    type="checkbox"
                    id="includeSplits"
                    formControlName="includeSplits"
                    class="form-checkbox"
                  >
                  <label for="includeSplits" class="checkbox-label">Include Splits</label>
                </div>
              </div>

              <!-- Preset Buttons -->
              <div class="preset-buttons">
                <p-button
                  label="Conservative"
                  styleClass="p-button-outlined p-button-sm"
                  (onClick)="loadPreset('conservative')"
                ></p-button>
                <p-button
                  label="Aggressive"
                  styleClass="p-button-outlined p-button-sm"
                  (onClick)="loadPreset('aggressive')"
                ></p-button>
                <p-button
                  label="Reset"
                  styleClass="p-button-text p-button-sm"
                  (onClick)="resetForm()"
                ></p-button>
              </div>

              <!-- Action Buttons -->
              <div class="action-buttons">
                <p-button
                  type="submit"
                  label="Start Backtest"
                  icon="pi pi-play"
                  styleClass="p-button-success"
                  [disabled]="!configForm.valid || isSubmitting"
                ></p-button>
                <p-button
                  type="button"
                  label="Cancel"
                  styleClass="p-button-secondary"
                  (onClick)="onCancel()"
                ></p-button>
              </div>
            </form>
          </div>
        </ng-template>
      </p-card>
    </div>
  `,
  styles: [`
    .backtest-configuration {
      margin-bottom: 24px;
    }

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px;
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      border-radius: 8px 8px 0 0;
    }

    .panel-header h3 {
      margin: 0;
      color: #1e293b;
      font-size: 1.125rem;
      font-weight: 600;
    }

    .panel-content {
      max-height: 0;
      overflow: hidden;
      transition: max-height 0.3s ease-out;
    }

    .panel-content.expanded {
      max-height: 1000px;
      transition: max-height 0.3s ease-in;
    }

    .config-form {
      padding: 24px;
    }

    .form-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 20px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
    }

    .form-group label {
      margin-bottom: 8px;
      font-weight: 500;
      color: #374151;
      font-size: 0.875rem;
    }

    .checkbox-group {
      flex-direction: row;
      align-items: center;
      justify-content: flex-start;
      margin-top: 24px;
    }

    .preset-buttons {
      display: flex;
      gap: 12px;
      margin: 24px 0;
      padding: 16px 0;
      border-top: 1px solid #e5e7eb;
    }

    .action-buttons {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      margin-top: 24px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
    }

    .w-full {
      width: 100%;
    }

    .form-control {
      width: 100%;
      padding: 8px 12px;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      font-size: 0.875rem;
      transition: border-color 0.2s ease;
    }

    .form-control:focus {
      outline: none;
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    .form-checkbox {
      margin-right: 8px;
      width: 16px;
      height: 16px;
    }

    .checkbox-label {
      margin: 0;
      font-size: 0.875rem;
      color: #374151;
    }

    @media (max-width: 768px) {
      .form-row {
        grid-template-columns: 1fr;
      }
      
      .preset-buttons,
      .action-buttons {
        flex-direction: column;
      }
    }
  `]
})
export class BacktestConfigurationComponent implements OnInit {
  @Input() availableStrategies: Strategy[] = [];
  @Input() isSubmitting = false;
  @Output() configSubmit = new EventEmitter<BacktestConfig>();
  @Output() configCancel = new EventEmitter<void>();

  configForm!: FormGroup;
  configExpanded = true;

  dataSourceOptions = [
    { label: 'Historical Data', value: 'historical' },
    { label: 'Live Market Data', value: 'live' },
    { label: 'Simulated Data', value: 'simulated' }
  ];

  private fb = inject(FormBuilder);

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    this.configForm = this.fb.group({
      strategyId: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      initialCapital: [100000, [Validators.required, Validators.min(1000)]],
      commission: [0.001, [Validators.required, Validators.min(0), Validators.max(1)]],
      slippage: [0.0005, [Validators.required, Validators.min(0), Validators.max(1)]],
      dataSource: ['historical', Validators.required],
      includeDividends: [true],
      includeSplits: [true]
    });
  }

  onSubmit(): void {
    if (this.configForm.valid) {
      this.configSubmit.emit(this.configForm.value);
    }
  }

  onCancel(): void {
    this.configCancel.emit();
  }

  toggleConfig(): void {
    this.configExpanded = !this.configExpanded;
  }

  loadPreset(preset: 'conservative' | 'aggressive'): void {
    const presets = {
      conservative: {
        initialCapital: 100000,
        commission: 0.001,
        slippage: 0.0005,
        dataSource: 'historical'
      },
      aggressive: {
        initialCapital: 50000,
        commission: 0.002,
        slippage: 0.001,
        dataSource: 'historical'
      }
    };

    const selectedPreset = presets[preset];
    this.configForm.patchValue(selectedPreset);
  }

  resetForm(): void {
    this.configForm.reset();
    this.loadPreset('conservative');
  }
}
