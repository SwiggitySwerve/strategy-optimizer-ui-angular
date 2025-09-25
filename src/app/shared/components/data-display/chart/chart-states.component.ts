import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ChartState {
  isLoading: boolean;
  error?: string;
  isEmpty: boolean;
  loadingText?: string;
  emptyText?: string;
  errorText?: string;
}

@Component({
  selector: 'app-chart-states',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Loading State -->
    <div *ngIf="state.isLoading" class="chart-loading">
      <div class="loading-spinner"></div>
      <p>{{ state.loadingText || 'Loading chart data...' }}</p>
    </div>

    <!-- Error State -->
    <div *ngIf="state.error && !state.isLoading" class="chart-error">
      <i class="pi pi-exclamation-triangle error-icon"></i>
      <p class="error-message">{{ state.errorText || state.error }}</p>
      <button class="retry-btn" (click)="onRetry()">Retry</button>
    </div>

    <!-- Empty State -->
    <div *ngIf="state.isEmpty && !state.isLoading && !state.error" class="chart-empty">
      <i class="pi pi-chart-line empty-icon"></i>
      <p class="empty-message">{{ state.emptyText || 'No data available' }}</p>
    </div>
  `,
  styleUrls: ['./chart-states.component.css']
})
export class ChartStatesComponent {
  @Input() state!: ChartState;
  @Output() retry = new EventEmitter<void>();

  onRetry(): void {
    this.retry.emit();
  }
}
