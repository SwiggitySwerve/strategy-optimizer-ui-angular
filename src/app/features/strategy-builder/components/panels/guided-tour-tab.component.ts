import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TourConfig, TourStep } from '../modals/keyboard-shortcuts-modal.component';

@Component({
  selector: 'app-guided-tour-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="tour-content">
      <!-- Tour Header -->
      <div class="tour-header">
        <h3>Guided Tours</h3>
        <div class="tour-controls">
          <select class="tour-select"
                  [(ngModel)]="selectedTour"
                  (change)="onSelectedTourChange()">
            <option value="">Select a tour...</option>
            <option *ngFor="let tour of availableTours" [value]="tour.id">
              {{ tour.name }}
            </option>
          </select>
          <button type="button"
                  class="btn btn-primary"
                  (click)="onStartTour()"
                  [disabled]="!selectedTour">
            Start Tour
          </button>
        </div>
      </div>

      <!-- Tour Preview/Details -->
      <div *ngIf="selectedTour && currentTour" class="tour-preview">
        <div class="tour-info">
          <h4>{{ currentTour.name }}</h4>
          <p>{{ currentTour.description }}</p>
          <div class="tour-meta">
            <span class="tour-time">⏱️ {{ currentTour.estimatedTime }}</span>
            <span class="tour-steps">📋 {{ currentTour.steps.length }} steps</span>
            <span class="tour-level" [class]="getLevelClass(currentTour.targetAudience)">
              {{ currentTour.targetAudience }}
            </span>
          </div>
          <div class="tour-progress" *ngIf="tourProgress > 0">
            <div class="progress-bar">
              <div class="progress-fill" [style.width.%]="tourProgress"></div>
            </div>
            <span class="progress-text">{{ completedSteps }}/{{ currentTour.steps.length }} completed</span>
          </div>
        </div>

        <div class="tour-actions">
          <button type="button" class="btn btn-outline" (click)="onResetTour()">
            🔄 Reset Progress
          </button>
          <button type="button"
                  class="btn btn-primary"
                  (click)="onContinueTour()"
                  *ngIf="tourInProgress">
            Continue Tour
          </button>
        </div>
      </div>

      <!-- Tour List (when no tour selected) -->
      <div class="tour-list" *ngIf="!selectedTour">
        <div *ngFor="let tour of availableTours"
             class="tour-card"
             (click)="onTourSelect(tour.id)"
             (keydown.enter)="onTourSelect(tour.id)"
             (keydown.space)="$event.preventDefault(); onTourSelect(tour.id)"
             tabindex="0"
             role="button"
             [attr.aria-label]="'Start ' + tour.name + ' tour'">
          <div class="tour-card-header">
            <h4>{{ tour.name }}</h4>
            <span class="tour-badge" [class]="getLevelClass(tour.targetAudience)">
              {{ tour.targetAudience }}
            </span>
          </div>
          <p class="tour-description">{{ tour.description }}</p>
          <div class="tour-meta">
            <span>⏱️ {{ tour.estimatedTime }}</span>
            <span>📋 {{ tour.steps.length }} steps</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .tour-content {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .tour-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-4);
    }

    .tour-header h3 {
      margin: 0;
      color: var(--theme-text-primary);
      font-size: var(--font-size-lg);
      font-weight: 600;
    }

    .tour-controls {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      min-width: 300px;
    }

    .tour-select {
      flex: 1;
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      background: var(--input-bg);
      color: var(--input-text);
      font-size: var(--font-size-sm);
      outline: none;
      cursor: pointer;
    }

    .tour-preview {
      background: var(--theme-bg-secondary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      padding: var(--space-4);
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .tour-info h4 {
      margin: 0 0 var(--space-2) 0;
      color: var(--theme-text-primary);
      font-size: var(--font-size-md);
      font-weight: 600;
    }

    .tour-info p {
      margin: 0 0 var(--space-3) 0;
      color: var(--theme-text-secondary);
      line-height: 1.5;
    }

    .tour-meta {
      display: flex;
      gap: var(--space-4);
      margin-bottom: var(--space-3);
    }

    .tour-time,
    .tour-steps {
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
      display: flex;
      align-items: center;
      gap: var(--space-1);
    }

    .tour-level {
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-sm);
      font-size: var(--font-size-xs);
      font-weight: 500;
      text-transform: capitalize;
    }

    /* Level colors */
    .tour-level.beginner {
      background: rgba(34, 197, 94, 0.1);
      color: #22c55e;
    }

    .tour-level.intermediate {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    .tour-level.advanced {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    .tour-progress {
      margin-top: var(--space-2);
    }

    .progress-bar {
      width: 100%;
      height: 8px;
      background: var(--theme-bg-tertiary);
      border-radius: var(--radius-sm);
      overflow: hidden;
      margin-bottom: var(--space-2);
    }

    .progress-fill {
      height: 100%;
      background: var(--theme-accent);
      border-radius: var(--radius-sm);
      transition: width 0.3s ease;
    }

    .progress-text {
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
    }

    .tour-actions {
      display: flex;
      gap: var(--space-3);
      justify-content: flex-end;
    }

    .tour-list {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: var(--space-4);
    }

    .tour-card {
      background: var(--theme-bg-secondary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      padding: var(--space-4);
      cursor: pointer;
      transition: all 0.2s ease;
      position: relative;
    }

    .tour-card:hover {
      border-color: var(--theme-accent);
      box-shadow: var(--shadow-md);
      transform: translateY(-2px);
    }

    .tour-card:focus {
      outline: 2px solid var(--theme-accent);
      outline-offset: 2px;
    }

    .tour-card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: var(--space-2);
    }

    .tour-card-header h4 {
      margin: 0;
      color: var(--theme-text-primary);
      font-size: var(--font-size-md);
      font-weight: 600;
    }

    .tour-badge {
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-sm);
      font-size: var(--font-size-xs);
      font-weight: 500;
      text-transform: capitalize;
    }

    .tour-description {
      margin: 0 0 var(--space-3) 0;
      color: var(--theme-text-secondary);
      line-height: 1.5;
    }

    .tour-meta {
      display: flex;
      gap: var(--space-3);
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
    }

    .btn {
      padding: var(--space-2) var(--space-4);
      border: none;
      border-radius: var(--radius-md);
      font-size: var(--font-size-sm);
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      min-width: 100px;
      justify-content: center;
    }

    .btn-primary {
      background: var(--theme-accent);
      color: var(--theme-accent-text);
    }

    .btn-primary:hover:not(:disabled) {
      background: var(--theme-accent-hover);
      transform: translateY(-1px);
      box-shadow: var(--shadow-md);
    }

    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-outline {
      background: transparent;
      color: var(--theme-text-primary);
      border: 1px solid var(--theme-border-primary);
    }

    .btn-outline:hover {
      background: var(--theme-bg-tertiary);
      border-color: var(--theme-border-secondary);
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .tour-header {
        flex-direction: column;
        align-items: stretch;
        gap: var(--space-3);
      }

      .tour-controls {
        min-width: auto;
      }

      .tour-list {
        grid-template-columns: 1fr;
      }

      .tour-actions {
        flex-direction: column;
      }

      .btn {
        width: 100%;
      }
    }
  `]
})
export class GuidedTourTabComponent {
  @Input() selectedTour = '';
  @Input() currentTour: TourConfig | null = null;
  @Input() tourInProgress = false;
  @Input() completedSteps = 0;
  @Input() tourProgress = 0;
  @Input() availableTours: TourConfig[] = [];

  @Output() selectedTourChange = new EventEmitter<string>();
  @Output() startTour = new EventEmitter<void>();
  @Output() continueTour = new EventEmitter<void>();
  @Output() resetTour = new EventEmitter<void>();
  @Output() tourStep = new EventEmitter<TourStep>();

  onSelectedTourChange(): void {
    this.selectedTourChange.emit(this.selectedTour);
  }

  onStartTour(): void {
    this.startTour.emit();
  }

  onContinueTour(): void {
    this.continueTour.emit();
  }

  onResetTour(): void {
    this.resetTour.emit();
  }

  onTourSelect(tourId: string): void {
    this.selectedTourChange.emit(tourId);
  }

  getLevelClass(level: string): string {
    return `tour-level ${level}`;
  }
}
