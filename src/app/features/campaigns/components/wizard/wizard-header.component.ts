import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../../shared/shared.module';

export interface WizardStep {
  id: string;
  title: string;
  description: string;
  icon: string;
  completed: boolean;
  valid: boolean;
}

@Component({
  selector: 'app-wizard-header',
  standalone: true,
  imports: [CommonModule, SharedModule],
  template: `
    <div class="wizard-header">
      <div class="header-content">
        <div class="header-left">
          <h1>Campaign Creation Wizard</h1>
          <p>Create an optimization campaign from your trading strategy</p>
        </div>
        <div class="header-actions">
          <p-button
            label="Cancel"
            icon="pi pi-times"
            styleClass="p-button-secondary"
            (onClick)="cancelWizard.emit()"
          ></p-button>
        </div>
      </div>

      <!-- Progress Steps -->
      <div class="wizard-progress">
        <div class="progress-steps">
          <div
            class="progress-step"
            *ngFor="let step of wizardSteps; let i = index"
            [class.active]="currentStepIndex === i"
            [class.completed]="step.completed"
            [class.valid]="step.valid"
          >
            <div class="step-icon">
              <i [class]="step.icon"></i>
            </div>
            <div class="step-info">
              <div class="step-title">{{ step.title }}</div>
              <div class="step-description">{{ step.description }}</div>
            </div>
            <div class="step-number">{{ i + 1 }}</div>
          </div>
        </div>
        <div class="progress-bar">
          <div
            class="progress-fill"
            [style.width.%]="progressPercentage"
          ></div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .wizard-header {
      background: var(--surface-section);
      border-bottom: 1px solid var(--surface-border);
      padding: 2rem 0;
    }

    .header-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .header-left h1 {
      margin: 0 0 0.5rem 0;
      font-size: 2rem;
      font-weight: 600;
      color: var(--text-color);
    }

    .header-left p {
      margin: 0;
      color: var(--text-color-secondary);
      font-size: 1.1rem;
    }

    .wizard-progress {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 2rem;
    }

    .progress-steps {
      display: flex;
      justify-content: space-between;
      margin-bottom: 2rem;
      position: relative;
    }

    .progress-step {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      flex: 1;
      position: relative;
      padding: 1rem;
      border-radius: 8px;
      transition: all 0.3s ease;
      background: var(--surface-card);
      border: 2px solid var(--surface-border);
    }

    .progress-step.active {
      background: var(--primary-50);
      border-color: var(--primary-color);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .progress-step.completed {
      background: var(--success-50);
      border-color: var(--success-color);
    }

    .progress-step.valid {
      border-color: var(--success-color);
    }

    .progress-step:not(:last-child)::after {
      content: '';
      position: absolute;
      top: 50%;
      right: -25%;
      width: 50%;
      height: 2px;
      background: var(--surface-border);
      z-index: 1;
    }

    .progress-step.completed:not(:last-child)::after {
      background: var(--success-color);
    }

    .step-icon {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 1rem;
      background: var(--surface-section);
      border: 2px solid var(--surface-border);
      transition: all 0.3s ease;
    }

    .progress-step.active .step-icon {
      background: var(--primary-color);
      border-color: var(--primary-color);
      color: white;
    }

    .progress-step.completed .step-icon {
      background: var(--success-color);
      border-color: var(--success-color);
      color: white;
    }

    .step-info {
      flex: 1;
    }

    .step-title {
      font-weight: 600;
      color: var(--text-color);
      margin-bottom: 0.25rem;
    }

    .step-description {
      font-size: 0.875rem;
      color: var(--text-color-secondary);
      line-height: 1.4;
    }

    .step-number {
      position: absolute;
      top: -8px;
      right: -8px;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: var(--surface-border);
      color: var(--text-color-secondary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .progress-step.active .step-number {
      background: var(--primary-color);
      color: white;
    }

    .progress-step.completed .step-number {
      background: var(--success-color);
      color: white;
    }

    .progress-bar {
      height: 4px;
      background: var(--surface-border);
      border-radius: 2px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: var(--primary-color);
      border-radius: 2px;
      transition: width 0.3s ease;
    }

    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        gap: 1rem;
        text-align: center;
      }

      .progress-steps {
        flex-direction: column;
        gap: 1rem;
      }

      .progress-step:not(:last-child)::after {
        display: none;
      }

      .step-number {
        position: static;
        margin-top: 0.5rem;
      }
    }
  `]
})
export class WizardHeaderComponent {
  @Input() wizardSteps: WizardStep[] = [];
  @Input() currentStepIndex = 0;
  @Input() progressPercentage = 0;

  @Output() cancelWizard = new EventEmitter<void>();
}
