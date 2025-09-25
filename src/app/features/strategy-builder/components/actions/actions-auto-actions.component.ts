import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-actions-auto-actions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="auto-actions" *ngIf="!minimized">
      <label class="checkbox-label">
        <input
          type="checkbox"
          [(ngModel)]="autoValidate"
          (change)="autoValidateChange.emit($event.target.checked)"
        >
        <span class="checkmark"></span>
        Auto-validate
      </label>
      <label class="checkbox-label">
        <input
          type="checkbox"
          [(ngModel)]="autoSave"
          (change)="autoSaveChange.emit($event.target.checked)"
        >
        <span class="checkmark"></span>
        Auto-save
      </label>
    </div>
  `,
  styles: [`
    .auto-actions {
      padding: var(--space-3);
      border-top: 1px solid var(--theme-border-primary);
      background: var(--theme-bg-secondary);
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      font-size: var(--font-size-sm);
      color: var(--theme-text-primary);
      cursor: pointer;
      padding: var(--space-1);
      border-radius: var(--radius-sm);
      transition: all 0.2s ease;
      position: relative;
    }

    .checkbox-label:hover {
      background: var(--theme-bg-primary);
    }

    .checkbox-label input[type="checkbox"] {
      position: absolute;
      opacity: 0;
      cursor: pointer;
      height: 0;
      width: 0;
    }

    .checkmark {
      height: 18px;
      width: 18px;
      background-color: var(--theme-bg-primary);
      border: 2px solid var(--theme-border-primary);
      border-radius: var(--radius-sm);
      position: relative;
      transition: all 0.2s ease;
      flex-shrink: 0;
    }

    .checkbox-label:hover .checkmark {
      border-color: var(--theme-accent);
    }

    .checkbox-label input:checked ~ .checkmark {
      background-color: var(--theme-accent);
      border-color: var(--theme-accent);
    }

    .checkmark:after {
      content: "";
      position: absolute;
      display: none;
      left: 5px;
      top: 2px;
      width: 4px;
      height: 8px;
      border: solid white;
      border-width: 0 2px 2px 0;
      transform: rotate(45deg);
    }

    .checkbox-label input:checked ~ .checkmark:after {
      display: block;
    }

    /* Specific styling for different toggles */
    .checkbox-label:nth-child(1) .checkmark {
      border-color: var(--theme-success);
    }

    .checkbox-label:nth-child(1):hover .checkmark {
      border-color: var(--theme-success);
    }

    .checkbox-label:nth-child(1) input:checked ~ .checkmark {
      background-color: var(--theme-success);
      border-color: var(--theme-success);
    }

    .checkbox-label:nth-child(2) .checkmark {
      border-color: var(--theme-primary);
    }

    .checkbox-label:nth-child(2):hover .checkmark {
      border-color: var(--theme-primary);
    }

    .checkbox-label:nth-child(2) input:checked ~ .checkmark {
      background-color: var(--theme-primary);
      border-color: var(--theme-primary);
    }

    /* Animation for checkmark */
    .checkmark:after {
      animation: checkmark 0.2s ease-in-out;
    }

    @keyframes checkmark {
      0% {
        opacity: 0;
        transform: rotate(45deg) scale(0.5);
      }
      50% {
        opacity: 0.5;
        transform: rotate(45deg) scale(1.1);
      }
      100% {
        opacity: 1;
        transform: rotate(45deg) scale(1);
      }
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .auto-actions {
        padding: var(--space-2);
        gap: var(--space-1-5);
      }

      .checkbox-label {
        font-size: var(--font-size-xs);
        padding: var(--space-0-5);
      }

      .checkmark {
        height: 16px;
        width: 16px;
      }

      .checkmark:after {
        left: 4px;
        top: 1px;
        width: 3px;
        height: 7px;
      }
    }

    @media (max-width: 480px) {
      .auto-actions {
        flex-direction: column;
        gap: var(--space-1);
      }
    }
  `]
})
export class ActionsAutoActionsComponent {
  @Input() minimized: boolean = false;
  @Input() autoValidate: boolean = false;
  @Input() autoSave: boolean = false;
  @Output() autoValidateChange = new EventEmitter<boolean>();
  @Output() autoSaveChange = new EventEmitter<boolean>();
}
