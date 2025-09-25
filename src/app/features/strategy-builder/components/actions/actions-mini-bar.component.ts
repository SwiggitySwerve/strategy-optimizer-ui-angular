import { Component, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { DraggablePanelDirective } from '../flow-canvas/directives/draggable-panel.directive';
import { FlowNode, FlowConnection } from '../flow-canvas/canvas/flow-types';

// Import new modular components
import { ActionsMiniBarHeaderComponent } from './actions-mini-bar-header.component';
import { ActionsPrimaryActionsComponent, ActionStatus } from './actions-primary-actions.component';
import { ActionsProgressSectionComponent } from './actions-progress-section.component';
import { ActionsResultsSummaryComponent, ActionResult } from './actions-results-summary.component';
import { ActionsQuickStatsComponent } from './actions-quick-stats.component';
import { ActionsAutoActionsComponent } from './actions-auto-actions.component';

@Component({
  selector: 'app-actions-mini-bar',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    // New modular components
    ActionsMiniBarHeaderComponent,
    ActionsPrimaryActionsComponent,
    ActionsProgressSectionComponent,
    ActionsResultsSummaryComponent,
    ActionsQuickStatsComponent,
    ActionsAutoActionsComponent
  ],
  template: `
    <div class="actions-mini-bar">
      <!-- Header -->
      <app-actions-mini-bar-header
        [minimized]="minimized"
        (toggle)="toggleMinimized()">
      </app-actions-mini-bar-header>

      <div class="mini-bar-content" [class.minimized]="minimized">
        <!-- Primary Actions Row -->
        <app-actions-primary-actions
          [actionStatuses]="actionStatuses"
          (validate)="onValidateClick()"
          (save)="onSaveClick()"
          (publish)="onPublishClick()"
          (backtest)="onBacktestClick()">
        </app-actions-primary-actions>

        <!-- Progress Bar for Running Actions -->
        <app-actions-progress-section
          [actionStatuses]="actionStatuses">
        </app-actions-progress-section>

        <!-- Action Results Summary -->
        <app-actions-results-summary
          [showResults]="showResults"
          [result]="lastActionResult"
          (close)="hideResults()"
          (actionClick)="onResultActionClick($event)">
        </app-actions-results-summary>

        <!-- Quick Stats -->
        <app-actions-quick-stats
          [minimized]="minimized"
          [nodes]="nodes"
          [connections]="connections"
          [lastSavedAt]="lastSavedAt">
        </app-actions-quick-stats>

        <!-- Auto Actions Toggle -->
        <app-actions-auto-actions
          [minimized]="minimized"
          [autoValidate]="autoValidate"
          [autoSave]="autoSave"
          (autoValidateChange)="onAutoValidateChange($event)"
          (autoSaveChange)="onAutoSaveChange($event)">
        </app-actions-auto-actions>
      </div>
    </div>
  `,
  styles: [`
    .actions-mini-bar {
      position: fixed;
      top: 20px;
      right: 20px;
      width: 320px;
      background: var(--theme-bg-elevated);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-xl);
      z-index: 1000;
      font-size: var(--font-size-sm);
    }

    .mini-bar-content {
      transition: all 0.3s ease;
    }

    .mini-bar-content.minimized {
      max-height: 0;
      overflow: hidden;
      padding: 0;
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .actions-mini-bar {
        width: 280px;
        top: 15px;
        right: 15px;
      }
    }

    @media (max-width: 480px) {
      .actions-mini-bar {
        width: calc(100vw - 30px);
        top: 10px;
        right: 15px;
        max-width: 320px;
      }
    }
  `]
})
export class ActionsMiniBarComponent implements OnDestroy {
  private destroy$ = new Subject<void>();

  // Component state
  @Input() nodes: FlowNode[] = [];
  @Input() connections: FlowConnection[] = [];
  @Input() isValid: boolean = true;
  @Input() hasUnsavedChanges: boolean = false;
  @Input() isPublished: boolean = false;

  // UI state
  minimized: boolean = false;
  autoValidate: boolean = false;
  autoSave: boolean = false;

  // Action management
  actionStatuses: ActionStatus[] = [
    { action: 'validate', status: 'idle' },
    { action: 'save', status: 'idle' },
    { action: 'publish', status: 'idle' },
    { action: 'backtest', status: 'idle' }
  ];

  // Results
  showResults: boolean = false;
  lastActionResult: ActionResult | null = null;
  lastSavedAt: number | null = null;

  // Outputs
  @Output() validate = new EventEmitter<void>();
  @Output() save = new EventEmitter<void>();
  @Output() publish = new EventEmitter<void>();
  @Output() backtest = new EventEmitter<void>();
  @Output() autoValidateChange = new EventEmitter<boolean>();
  @Output() autoSaveChange = new EventEmitter<boolean>();



  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // UI Methods
  toggleMinimized(): void {
    this.minimized = !this.minimized;
  }

  hideResults(): void {
    this.showResults = false;
    this.lastActionResult = null;
  }

  // Action Handlers
  onValidateClick(): void {
    this.updateActionStatus('validate', 'running');
    this.validate.emit();
  }

  onSaveClick(): void {
    this.updateActionStatus('save', 'running');
    this.save.emit();
  }

  onPublishClick(): void {
    this.updateActionStatus('publish', 'running');
    this.publish.emit();
  }

  onBacktestClick(): void {
    this.updateActionStatus('backtest', 'running');
    this.backtest.emit();
  }

  // Auto Action Handlers
  onAutoValidateChange(enabled: boolean): void {
    this.autoValidate = enabled;
    this.autoValidateChange.emit(enabled);
  }

  onAutoSaveChange(enabled: boolean): void {
    this.autoSave = enabled;
    this.autoSaveChange.emit(enabled);
  }

  // Result Handlers
  onResultActionClick(action: any): void {
    // Handle result actions
    console.log('Result action clicked:', action);
  }

  // Helper Methods
  private updateActionStatus(action: string, status: ActionStatus['status'], progress?: number, message?: string): void {
    const actionStatus = this.actionStatuses.find(as => as.action === action);
    if (actionStatus) {
      actionStatus.status = status;
      actionStatus.progress = progress;
      actionStatus.message = message;
      actionStatus.timestamp = Date.now();

      if (status === 'success' || status === 'error') {
        // Update last saved time for save actions
        if (action === 'save' && status === 'success') {
          this.lastSavedAt = Date.now();
        }

        // Show results for completed actions
        this.showResults = true;
        this.lastActionResult = {
          status: status as 'success' | 'error',
          title: `${action.charAt(0).toUpperCase() + action.slice(1)} ${status === 'success' ? 'Completed' : 'Failed'}`,
          details: message || `${action.charAt(0).toUpperCase() + action.slice(1)} ${status === 'success' ? 'completed successfully' : 'failed'}`,
          timestamp: Date.now()
        };
      }
    }
  }
}
