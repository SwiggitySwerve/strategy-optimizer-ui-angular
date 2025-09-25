import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { SharedModule } from '../../../../shared/shared.module';

@Component({
  selector: 'app-campaign-basics-step',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SharedModule],
  template: `
    <div class="wizard-step">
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
            </div>

            <div class="form-group">
              <label for="timeframe">Timeframe</label>
              <select id="timeframe" class="form-control" formControlName="timeframe">
                <option value="1m">1 Minute</option>
                <option value="5m">5 Minutes</option>
                <option value="15m">15 Minutes</option>
                <option value="1h">1 Hour</option>
                <option value="4h">4 Hours</option>
                <option value="1d">1 Day</option>
                <option value="1w">1 Week</option>
              </select>
            </div>

            <div class="form-group">
              <label for="startDate">Start Date</label>
              <p-calendar
                formControlName="startDate"

                dateFormat="yy-mm-dd"
                placeholder="Select start date"
                class="form-control"
              ></p-calendar>
            </div>

            <div class="form-group">
              <label for="endDate">End Date</label>
              <p-calendar
                formControlName="endDate"

                dateFormat="yy-mm-dd"
                placeholder="Select end date"
                class="form-control"
              ></p-calendar>
            </div>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .wizard-step {
      max-width: 800px;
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

    .step-form {
      background: var(--surface-card);
      padding: 2rem;
      border-radius: 8px;
      border: 1px solid var(--surface-border);
    }

    .form-section {
      display: grid;
      gap: 1.5rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .form-group label {
      font-weight: 600;
      color: var(--text-color);
      font-size: 0.875rem;
    }

    .form-control {
      padding: 0.75rem;
      border: 1px solid var(--surface-border);
      border-radius: 6px;
      background: var(--surface-section);
      color: var(--text-color);
      font-size: 0.875rem;
      transition: border-color 0.2s ease;
    }

    .form-control:focus {
      outline: none;
      border-color: var(--primary-color);
      box-shadow: 0 0 0 3px rgba(var(--primary-color-rgb), 0.1);
    }

    .form-control::placeholder {
      color: var(--text-color-secondary);
    }

    .form-help {
      color: var(--text-color-secondary);
      font-size: 0.75rem;
      margin-top: 0.25rem;
    }

    .form-control.ng-invalid.ng-touched {
      border-color: var(--error-color);
    }

    @media (max-width: 768px) {
      .wizard-step {
        padding: 1rem;
      }

      .step-form {
        padding: 1.5rem;
      }

      .form-section {
        gap: 1rem;
      }
    }
  `]
})
export class CampaignBasicsStepComponent {
  @Input() campaignForm!: FormGroup;
}