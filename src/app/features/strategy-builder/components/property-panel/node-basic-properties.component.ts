import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-node-basic-properties',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="form-section">
      <h4>Basic Properties</h4>

      <div class="form-group">
        <label for="label">Label</label>
        <input
          id="label"
          type="text"
          class="form-control"
          [formControl]="getFormControl('label')!"
          placeholder="Enter node label"
        >
        <div class="form-helper" *ngIf="getFormControl('label')?.invalid && getFormControl('label')?.touched">
          Label is required.
        </div>
      </div>

      <div class="form-group">
        <label for="description">Description</label>
        <textarea
          id="description"
          class="form-control"
          rows="2"
          [formControl]="getFormControl('description')!"
          placeholder="Enter node description"
        ></textarea>
      </div>

      <div class="form-group form-group-controls">
        <h4>Controls</h4>
        <div class="control-options">
          <label class="control-option">
            <input type="checkbox" [formControl]="getFormControl('locked')!">
            <span>Lock</span>
          </label>
          <label class="control-option">
            <input type="checkbox" [formControl]="getFormControl('hidden')!">
            <span>Hide</span>
          </label>
          <label class="control-option control-color">
            <span>Color</span>
            <input type="color" [formControl]="getFormControl('customColor')!" class="color-input">
          </label>
        </div>
      </div>

      <div class="form-group">
        <label for="notes">Notes</label>
        <textarea
          id="notes"
          class="form-control"
          rows="3"
          [formControl]="getFormControl('notes')!"
          placeholder="Add design notes or rationale"
        ></textarea>
      </div>
    </div>
  `,
  styles: [`
    .form-section {
      margin-bottom: var(--space-4);
    }

    .form-section h4 {
      margin: 0 0 var(--space-3) 0;
      font-size: var(--font-size-base);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .form-group {
      margin-bottom: var(--space-3);
    }

    .form-group label {
      display: block;
      margin-bottom: var(--space-1-5);
      font-size: var(--font-size-sm);
      font-weight: 500;
      color: var(--theme-text-primary);
    }

    .form-control {
      width: 100%;
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-sm);
      background: var(--input-bg);
      color: var(--input-text);
      font-size: var(--font-size-sm);
      transition: border-color 0.2s ease;
    }

    .form-control:focus {
      outline: none;
      border-color: var(--input-focus-border);
      box-shadow: var(--input-focus-shadow);
    }

    .form-control textarea {
      resize: vertical;
      min-height: 60px;
    }

    .form-helper {
      margin-top: var(--space-1);
      font-size: var(--font-size-xs);
      color: var(--color-error);
    }

    .form-group-controls {
      display: flex;
      align-items: center;
      gap: var(--space-3);
    }

    .control-options {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      flex: 1;
    }

    .control-option {
      display: flex;
      align-items: center;
      gap: var(--space-1-5);
      font-size: var(--font-size-sm);
      color: var(--theme-text-primary);
      cursor: pointer;
    }

    .control-option input[type="checkbox"] {
      margin: 0;
      width: 16px;
      height: 16px;
    }

    .control-color {
      margin-left: auto;
    }

    .color-input {
      width: 32px;
      height: 24px;
      border: none;
      background: transparent;
      cursor: pointer;
      border-radius: var(--radius-sm);
    }

    .color-input::-webkit-color-swatch-wrapper {
      padding: 0;
    }

    .color-input::-webkit-color-swatch {
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-sm);
    }
  `]
})
export class NodeBasicPropertiesComponent {
  @Input() form!: FormGroup;

  getFormControl(controlName: string): FormControl | null {
    return this.form.get(controlName) as FormControl | null;
  }
}
