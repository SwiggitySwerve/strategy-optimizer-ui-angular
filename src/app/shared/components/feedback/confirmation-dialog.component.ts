import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirmation-dialog',
  standalone: true,
  imports: [
    CommonModule
  ],
  template: `
    <div *ngIf="show" class="fixed inset-0 bg-trading-gray-500 bg-opacity-75 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div class="px-6 py-4">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <svg *ngIf="type === 'danger'" class="h-6 w-6 text-bear-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.314 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <svg *ngIf="type === 'warning'" class="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.314 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <svg *ngIf="type === 'info'" class="h-6 w-6 text-bull-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div class="ml-3">
              <h3 class="text-lg font-medium text-trading-gray-900">{{ title }}</h3>
            </div>
          </div>
          <div class="mt-3">
            <p class="text-sm text-trading-gray-600">{{ message }}</p>
          </div>
        </div>
        <div class="bg-trading-gray-50 px-6 py-3 flex justify-end space-x-3 rounded-b-lg">
          <button (click)="cancel()" class="btn-secondary">{{ cancelText }}</button>
          <button (click)="confirm()" [class]="confirmButtonClass">{{ confirmText }}</button>
        </div>
      </div>
    </div>
  `,
  styles: [`/* Confirmation dialog component styles */`]
})
export class ConfirmationDialogComponent {
  @Input() show = false;
  @Input() title = 'Confirm Action';
  @Input() message = 'Are you sure you want to proceed?';
  @Input() type: 'info' | 'warning' | 'danger' = 'info';
  @Input() confirmText = 'Confirm';
  @Input() cancelText = 'Cancel';

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  get confirmButtonClass(): string {
    const baseClasses = 'px-4 py-2 rounded-lg font-medium transition-colors duration-200';

    switch (this.type) {
      case 'danger':
        return `${baseClasses} bg-bear-600 text-white hover:bg-bear-700`;
      case 'warning':
        return `${baseClasses} bg-yellow-600 text-white hover:bg-yellow-700`;
      default:
        return `${baseClasses} bg-bull-600 text-white hover:bg-bull-700`;
    }
  }

  confirm(): void {
    this.confirmed.emit();
    this.show = false;
  }

  cancel(): void {
    this.cancelled.emit();
    this.show = false;
  }
}
