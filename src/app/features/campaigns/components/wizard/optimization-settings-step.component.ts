import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../../shared/shared.module';

export interface OptimizationObjective {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface CampaignPreset {
  id: string;
  name: string;
  trials: number;
  description: string;
}

@Component({
  selector: 'app-optimization-settings-step',
  standalone: true,
  imports: [CommonModule, SharedModule],
  template: `
    <div class="wizard-step">
      <div class="step-content">
        <h2>Optimization Settings</h2>
        <p>Configure how you want to optimize your strategy parameters.</p>

        <div class="optimization-settings">
          <!-- Optimization Objective -->
          <div class="settings-section">
            <h3>Optimization Objective</h3>
            <div class="objective-options">
              <div
                class="objective-card"
                *ngFor="let objective of optimizationObjectives"
                [class.selected]="selectedObjective === objective.id"
                (click)="selectObjective.emit(objective.id)"
                (keydown.enter)="selectObjective.emit(objective.id)"
                (keydown.space)="selectObjective.emit(objective.id)"
                tabindex="0"
                role="button"
                [attr.aria-label]="'Select ' + objective.name + ' objective'"
              >
                <div class="objective-icon">
                  <i [class]="objective.icon"></i>
                </div>
                <div class="objective-content">
                  <h4>{{ objective.name }}</h4>
                  <p>{{ objective.description }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Campaign Size -->
          <div class="settings-section">
            <h3>Campaign Size</h3>
            <div class="campaign-presets">
              <div
                class="preset-card"
                *ngFor="let preset of campaignPresets"
                [class.selected]="selectedPreset === preset.id"
                (click)="selectPreset.emit(preset.id)"
                (keydown.enter)="selectPreset.emit(preset.id)"
                (keydown.space)="selectPreset.emit(preset.id)"
                tabindex="0"
                role="button"
                [attr.aria-label]="'Select ' + preset.name + ' preset'"
              >
                <h4>{{ preset.name }}</h4>
                <div class="preset-details">
                  <div class="preset-trials">{{ preset.trials }} trials</div>
                  <div class="preset-description">{{ preset.description }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Advanced Settings -->
          <div class="settings-section">
            <h3>Advanced Settings</h3>
            <div class="advanced-options">
              <div class="option-group">
                <label class="option-toggle">
                  <input
                    type="checkbox"
                    [checked]="enableEarlyStopping"
                    (change)="onEarlyStoppingChange($event)"
                  >
                  Enable Early Stopping
                  <small>Stop optimization early if no improvement is detected</small>
                </label>
              </div>

              <div class="option-group">
                <label class="option-toggle">
                  <input
                    type="checkbox"
                    [checked]="enableParallelProcessing"
                    (change)="onParallelProcessingChange($event)"
                  >
                  Enable Parallel Processing
                  <small>Run multiple trials simultaneously for faster results</small>
                </label>
              </div>

              <div class="option-group">
                <label class="option-toggle">
                  <input
                    type="checkbox"
                    [checked]="generateReports"
                    (change)="onReportsChange($event)"
                  >
                  Generate Detailed Reports
                  <small>Create comprehensive analysis reports after optimization</small>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .wizard-step {
      max-width: 1000px;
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

    .optimization-settings {
      display: grid;
      gap: 2rem;
    }

    .settings-section {
      background: var(--surface-card);
      padding: 2rem;
      border-radius: 8px;
      border: 1px solid var(--surface-border);
    }

    .settings-section h3 {
      margin: 0 0 1.5rem 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--text-color);
    }

    .objective-options {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1rem;
    }

    .objective-card {
      background: var(--surface-section);
      border: 2px solid var(--surface-border);
      border-radius: 8px;
      padding: 1.5rem;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      align-items: flex-start;
      gap: 1rem;
    }

    .objective-card:hover {
      border-color: var(--primary-color);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .objective-card.selected {
      background: var(--primary-50);
      border-color: var(--primary-color);
      box-shadow: 0 4px 12px rgba(var(--primary-color-rgb), 0.2);
    }

    .objective-icon {
      width: 48px;
      height: 48px;
      border-radius: 8px;
      background: var(--primary-color);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .objective-card.selected .objective-icon {
      background: var(--primary-color);
    }

    .objective-content h4 {
      margin: 0 0 0.5rem 0;
      font-size: 1.1rem;
      font-weight: 600;
      color: var(--text-color);
    }

    .objective-content p {
      margin: 0;
      font-size: 0.875rem;
      color: var(--text-color-secondary);
      line-height: 1.4;
    }

    .campaign-presets {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1rem;
    }

    .preset-card {
      background: var(--surface-section);
      border: 2px solid var(--surface-border);
      border-radius: 8px;
      padding: 1.5rem;
      cursor: pointer;
      transition: all 0.2s ease;
      text-align: center;
    }

    .preset-card:hover {
      border-color: var(--primary-color);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .preset-card.selected {
      background: var(--primary-50);
      border-color: var(--primary-color);
      box-shadow: 0 4px 12px rgba(var(--primary-color-rgb), 0.2);
    }

    .preset-card h4 {
      margin: 0 0 1rem 0;
      font-size: 1.1rem;
      font-weight: 600;
      color: var(--text-color);
    }

    .preset-details {
      text-align: left;
    }

    .preset-trials {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--primary-color);
      margin-bottom: 0.5rem;
    }

    .preset-description {
      font-size: 0.875rem;
      color: var(--text-color-secondary);
      line-height: 1.4;
    }

    .advanced-options {
      display: grid;
      gap: 1rem;
    }

    .option-group {
      padding: 1rem;
      background: var(--surface-section);
      border: 1px solid var(--surface-border);
      border-radius: 6px;
    }

    .option-toggle {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      cursor: pointer;
    }

    .option-toggle input[type="checkbox"] {
      width: 18px;
      height: 18px;
      accent-color: var(--primary-color);
    }

    .option-toggle small {
      color: var(--text-color-secondary);
      font-size: 0.75rem;
      margin-left: 26px;
    }

    @media (max-width: 768px) {
      .wizard-step {
        padding: 1rem;
      }

      .settings-section {
        padding: 1.5rem;
      }

      .objective-options {
        grid-template-columns: 1fr;
      }

      .campaign-presets {
        grid-template-columns: 1fr;
      }

      .objective-card {
        flex-direction: column;
        text-align: center;
      }
    }
  `]
})
export class OptimizationSettingsStepComponent {
  @Input() optimizationObjectives: OptimizationObjective[] = [];
  @Input() campaignPresets: CampaignPreset[] = [];
  @Input() selectedObjective = '';
  @Input() selectedPreset = '';
  @Input() enableEarlyStopping = true;
  @Input() enableParallelProcessing = true;
  @Input() generateReports = true;

  @Output() selectObjective = new EventEmitter<string>();
  @Output() selectPreset = new EventEmitter<string>();
  @Output() toggleEarlyStopping = new EventEmitter<boolean>();
  @Output() toggleParallelProcessing = new EventEmitter<boolean>();
  @Output() toggleReports = new EventEmitter<boolean>();

  onEarlyStoppingChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.toggleEarlyStopping.emit(target.checked);
  }

  onParallelProcessingChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.toggleParallelProcessing.emit(target.checked);
  }

  onReportsChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.toggleReports.emit(target.checked);
  }
}