import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import { WizardOrchestratorService, WizardStep } from './wizard-orchestrator.service';

@Component({
  selector: 'app-wizard-navigation',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="wizard-navigation">
      <!-- Progress Steps -->
      <div class="progress-steps">
        <div
          class="progress-step"
          *ngFor="let step of steps; let i = index"
          [class.active]="currentStepIndex === i"
          [class.completed]="step.completed"
          [class.valid]="step.valid"
          [class.accessible]="isStepAccessible(i)"
          (click)="goToStep(i)"
          (keydown.enter)="goToStep(i)"
          (keydown.space)="goToStep(i)"
          tabindex="0"
          role="button"
          [attr.aria-label]="'Go to step: ' + step.title"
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
      
      <!-- Progress Bar -->
      <div class="progress-bar">
        <div
          class="progress-fill"
          [style.width.%]="progressPercentage"
        ></div>
      </div>
    </div>
  `,
  styles: [`
    .wizard-navigation {
      padding: 0 32px 24px 32px;
    }

    .progress-steps {
      display: flex;
      gap: 32px;
      margin-bottom: 16px;
    }

    .progress-step {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      border-radius: 8px;
      background: #f9fafb;
      border: 2px solid #e5e7eb;
      transition: all 0.2s;
      flex: 1;
      min-width: 200px;
      cursor: pointer;
    }

    .progress-step:hover {
      border-color: #3b82f6;
      transform: translateY(-1px);
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    .progress-step.active {
      background: #eff6ff;
      border-color: #3b82f6;
    }

    .progress-step.completed {
      background: #f0fdf4;
      border-color: #10b981;
    }

    .progress-step.valid {
      border-color: #10b981;
    }

    .progress-step.accessible {
      cursor: pointer;
    }

    .progress-step:not(.accessible) {
      cursor: not-allowed;
      opacity: 0.6;
    }

    .step-icon {
      font-size: 20px;
      color: #6b7280;
      width: 24px;
      text-align: center;
    }

    .progress-step.active .step-icon {
      color: #3b82f6;
    }

    .progress-step.completed .step-icon {
      color: #10b981;
    }

    .step-info {
      flex: 1;
    }

    .step-title {
      font-weight: 600;
      color: #374151;
      margin-bottom: 4px;
    }

    .step-description {
      font-size: 12px;
      color: #6b7280;
    }

    .step-number {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: #e5e7eb;
      color: #6b7280;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 600;
    }

    .progress-step.active .step-number {
      background: #3b82f6;
      color: white;
    }

    .progress-step.completed .step-number {
      background: #10b981;
      color: white;
    }

    .progress-bar {
      height: 4px;
      background: #e5e7eb;
      border-radius: 2px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #3b82f6, #10b981);
      transition: width 0.3s ease;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .progress-steps {
        flex-direction: column;
        gap: 16px;
      }

      .progress-step {
        min-width: auto;
      }

      .step-description {
        display: none;
      }
    }
  `]
})
export class WizardNavigationComponent implements OnInit {
  private wizardService = inject(WizardOrchestratorService);

  steps: WizardStep[] = [];
  currentStepIndex = 0;
  progressPercentage = 0;

  ngOnInit(): void {
    this.wizardService.state$.subscribe(state => {
      this.steps = state.steps;
      this.currentStepIndex = state.currentStepIndex;
      this.progressPercentage = this.calculateProgress();
    });
  }

  private calculateProgress(): number {
    const completedSteps = this.steps.filter(step => step.completed).length;
    return (completedSteps / this.steps.length) * 100;
  }

  goToStep(stepIndex: number): void {
    if (this.isStepAccessible(stepIndex)) {
      this.wizardService.goToStep(stepIndex);
    }
  }

  isStepAccessible(stepIndex: number): boolean {
    if (stepIndex === 0) return true;
    if (stepIndex <= this.currentStepIndex) return true;
    
    // Check if previous step is completed
    return stepIndex > 0 && this.steps[stepIndex - 1].completed;
  }
}
