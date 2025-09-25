import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup } from '@angular/forms';

export interface WizardStepData {
  [key: string]: any;
}

export interface WizardStepValidation {
  isValid: boolean;
  errors?: string[];
}

@Component({
  selector: 'app-wizard-step-base',
  standalone: true,
  imports: [CommonModule],
  template: '',
  styles: [`/* Wizard step base component styles */`]
})
export abstract class WizardStepBaseComponent {
  @Input() stepData: WizardStepData = {};
  @Input() isActive = false;
  @Input() isCompleted = false;
  
  @Output() stepDataChange = new EventEmitter<WizardStepData>();
  @Output() stepValidationChange = new EventEmitter<WizardStepValidation>();
  @Output() stepComplete = new EventEmitter<void>();

  // Abstract methods that must be implemented by child components
  abstract validateStep(): WizardStepValidation;
  abstract getStepData(): WizardStepData;
  abstract setStepData(data: WizardStepData): void;
  abstract canProceed(): boolean;

  // Common methods for all wizard steps
  protected updateStepData(data: Partial<WizardStepData>): void {
    this.stepData = { ...this.stepData, ...data };
    this.stepDataChange.emit(this.stepData);
    this.validateAndEmit();
  }

  protected validateAndEmit(): void {
    const validation = this.validateStep();
    this.stepValidationChange.emit(validation);
  }

  protected completeStep(): void {
    if (this.canProceed()) {
      this.stepComplete.emit();
    }
  }

  // Helper method to check if a form is valid
  protected isFormValid(form: FormGroup): boolean {
    return form && form.valid;
  }

  // Helper method to get form errors
  protected getFormErrors(form: FormGroup): string[] {
    if (!form) return [];
    
    const errors: string[] = [];
    Object.keys(form.controls).forEach(key => {
      const control = form.get(key);
      if (control?.errors) {
        Object.keys(control.errors).forEach(errorKey => {
          errors.push(`${key}: ${errorKey}`);
        });
      }
    });
    return errors;
  }
}
