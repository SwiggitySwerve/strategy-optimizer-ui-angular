import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-spinner',
  standalone: false,
  template: `
    <div class="loading-container" [class]="containerClass">
      <div class="loading-spinner" [class]="spinnerClass">
        <div class="spinner-ring"></div>
        <div class="spinner-ring"></div>
        <div class="spinner-ring"></div>
      </div>
      <span *ngIf="message" class="loading-message">{{ message }}</span>
    </div>
  `,
  styles: [`
    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
      gap: 16px;
    }

    .loading-spinner {
      position: relative;
      display: inline-block;
    }

    .spinner-ring {
      position: absolute;
      border: 3px solid transparent;
      border-radius: 50%;
      animation: spin 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite;
    }

    .spinner-ring:nth-child(1) {
      animation-delay: -0.45s;
    }

    .spinner-ring:nth-child(2) {
      animation-delay: -0.3s;
    }

    .spinner-ring:nth-child(3) {
      animation-delay: -0.15s;
    }

    @keyframes spin {
      0% {
        transform: scale(0);
        opacity: 1;
      }
      100% {
        transform: scale(1);
        opacity: 0;
      }
    }

    .loading-spinner.sm .spinner-ring {
      width: 16px;
      height: 16px;
      border-top-color: #3b82f6;
      border-right-color: #10b981;
      border-bottom-color: #f59e0b;
    }

    .loading-spinner.md .spinner-ring {
      width: 32px;
      height: 32px;
      border-top-color: #3b82f6;
      border-right-color: #10b981;
      border-bottom-color: #f59e0b;
    }

    .loading-spinner.lg .spinner-ring {
      width: 48px;
      height: 48px;
      border-top-color: #3b82f6;
      border-right-color: #10b981;
      border-bottom-color: #f59e0b;
    }

    .loading-message {
      font-size: 14px;
      color: #64748b;
      font-weight: 500;
      text-align: center;
    }

    .loading-container.sm .loading-message {
      font-size: 12px;
    }

    .loading-container.lg .loading-message {
      font-size: 16px;
      font-weight: 600;
    }
  `]
})
export class LoadingSpinnerComponent {
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() message?: string;
  @Input() containerClass = '';

  get spinnerClass(): string {
    const sizeClasses = {
      sm: 'w-4 h-4',
      md: 'w-8 h-8',
      lg: 'w-12 h-12'
    };
    return sizeClasses[this.size];
  }
}
