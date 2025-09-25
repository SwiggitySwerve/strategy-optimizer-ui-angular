import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DraggablePanelDirective } from '../flow-canvas/directives/draggable-panel.directive';
import { KeyboardShortcutsTabComponent } from '../panels/keyboard-shortcuts-tab.component';
import { GuidedTourTabComponent } from '../panels/guided-tour-tab.component';
import { HelpTabComponent } from '../panels/help-tab.component';

export interface KeyboardShortcut {
  id: string;
  category: 'general' | 'canvas' | 'nodes' | 'panels' | 'actions';
  keys: string[];
  description: string;
  action: string;
  context?: string;
  priority: 'high' | 'medium' | 'low';
}

export interface TourStep {
  id: string;
  title: string;
  description: string;
  target: string; // CSS selector
  position: 'top' | 'bottom' | 'left' | 'right' | 'center';
  content: string;
  action?: {
    label: string;
    type: 'click' | 'input' | 'navigate';
    selector?: string;
    value?: string;
  };
  required?: boolean;
  completed?: boolean;
}

export interface TourConfig {
  id: string;
  name: string;
  description: string;
  estimatedTime: string;
  steps: TourStep[];
  prerequisites?: string[];
  targetAudience: 'beginner' | 'intermediate' | 'advanced';
}

export interface KeyboardShortcutsModalState {
  isVisible: boolean;
  activeTab: 'shortcuts' | 'tour' | 'help';
  minimized: boolean;
  searchQuery: string;
  selectedCategory: string;
  filteredShortcuts: KeyboardShortcut[];
  selectedTour: string;
  currentTour: TourConfig | null;
  tourInProgress: boolean;
  currentStepIndex: number;
  currentStep: TourStep | null;
  completedSteps: number;
  tourProgress: number;
}

@Component({
  selector: 'app-keyboard-shortcuts-modal',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    KeyboardShortcutsTabComponent,
    HelpTabComponent
  ],
  template: `
    <!-- Modal Overlay -->
    <div class="keyboard-shortcuts-overlay"
         *ngIf="modalState.isVisible"
         (click)="onCloseModal()"
         (keydown.escape)="onCloseModal()"
         tabindex="-1"
         role="dialog"
         aria-modal="true">

      <!-- Main Modal -->
      <div class="shortcuts-modal"
           appDraggablePanel
           dragRootSelector=".keyboard-shortcuts-overlay"
           dragHandleSelector=".modal-header"
           storageKey="shortcutsModalPos">

        <!-- Modal Header -->
        <div class="modal-header">
          <div class="header-tabs">
            <button type="button"
                    class="tab-btn"
                    [class.active]="modalState.activeTab === 'shortcuts'"
                    (click)="onTabChange('shortcuts')">
              ⌨️ Keyboard Shortcuts
            </button>
            <button type="button"
                    class="tab-btn"
                    [class.active]="modalState.activeTab === 'tour'"
                    (click)="onTabChange('tour')">
              🎯 Guided Tour
            </button>
            <button type="button"
                    class="tab-btn"
                    [class.active]="modalState.activeTab === 'help'"
                    (click)="onTabChange('help')">
              ❓ Help
            </button>
          </div>
          <div class="header-actions">
            <button type="button"
                    class="btn-icon"
                    (click)="onToggleMinimized()"
                    title="Minimize">
              {{ modalState.minimized ? '□' : '−' }}
            </button>
            <button type="button"
                    class="btn-icon"
                    (click)="onCloseModal()"
                    title="Close">
              ✕
            </button>
          </div>
        </div>

        <!-- Modal Content -->
        <div class="modal-content" [class.minimized]="modalState.minimized">

          <!-- Keyboard Shortcuts Tab -->
          <app-keyboard-shortcuts-tab
            *ngIf="modalState.activeTab === 'shortcuts'"
            [searchQuery]="modalState.searchQuery"
            [selectedCategory]="modalState.selectedCategory"
            [filteredShortcuts]="modalState.filteredShortcuts"
            (searchQueryChange)="onSearchQueryChange($event)"
            (selectedCategoryChange)="onSelectedCategoryChange($event)"
            (resetToDefaults)="onResetToDefaults()"
            (shortcutAction)="onShortcutAction($event)">
          </app-keyboard-shortcuts-tab>

          <!-- Guided Tour Tab -->
          <!-- Temporarily commented out due to template syntax issue
          <app-guided-tour-tab
            *ngIf="modalState.activeTab === 'tour'"
            [selectedTour]="modalState.selectedTour"
            [currentTour]="modalState.currentTour"
            [tourInProgress]="modalState.tourInProgress"
            [completedSteps]="modalState.completedSteps"
            [tourProgress]="modalState.tourProgress"
            (selectedTourChange)="onSelectedTourChange($event)"
            (startTour)="onStartTour()"
            (continueTour)="onContinueTour()"
            (resetTour)="onResetTour()"
            (tourStep)="onTourStep({step: $event, completed: false})"
          </app-guided-tour-tab>
          -->

          <!-- Help Tab -->
          <app-help-tab
            *ngIf="modalState.activeTab === 'help'">
          </app-help-tab>

        </div>
      </div>
    </div>
  `,
  styles: [`
    .keyboard-shortcuts-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(0, 0, 0, 0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      backdrop-filter: blur(4px);
    }

    .shortcuts-modal {
      background: var(--theme-bg-primary);
      border-radius: var(--radius-lg);
      border: 1px solid var(--theme-border-primary);
      box-shadow: var(--shadow-lg);
      max-width: 800px;
      max-height: 90vh;
      width: 90vw;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .modal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-4);
      border-bottom: 1px solid var(--theme-border-primary);
      background: var(--theme-bg-secondary);
      border-radius: var(--radius-lg) var(--radius-lg) 0 0;
      cursor: move;
    }

    .header-tabs {
      display: flex;
      gap: var(--space-2);
    }

    .tab-btn {
      padding: var(--space-2) var(--space-4);
      border: none;
      background: transparent;
      color: var(--theme-text-secondary);
      border-radius: var(--radius-md);
      cursor: pointer;
      font-size: var(--font-size-sm);
      font-weight: 500;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }

    .tab-btn:hover {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-primary);
    }

    .tab-btn.active {
      background: var(--theme-accent);
      color: var(--theme-accent-text);
      font-weight: 600;
    }

    .header-actions {
      display: flex;
      gap: var(--space-1);
    }

    .btn-icon {
      width: 32px;
      height: 32px;
      border: none;
      background: transparent;
      color: var(--theme-text-secondary);
      border-radius: var(--radius-md);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: var(--font-size-lg);
      transition: all 0.2s ease;
    }

    .btn-icon:hover {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-primary);
    }

    .modal-content {
      flex: 1;
      overflow-y: auto;
      padding: var(--space-4);
      max-height: 500px;
      transition: max-height 0.3s ease;
    }

    .modal-content.minimized {
      max-height: 0;
      padding: 0 var(--space-4);
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .shortcuts-modal {
        width: 95vw;
        max-height: 95vh;
      }

      .modal-header {
        flex-direction: column;
        gap: var(--space-3);
        align-items: stretch;
      }

      .header-tabs {
        justify-content: center;
      }

      .header-actions {
        align-self: flex-end;
      }

      .tab-btn {
        flex: 1;
        justify-content: center;
        font-size: var(--font-size-xs);
      }
    }
  `]
})
export class KeyboardShortcutsModalComponent {
  @Input() modalState!: KeyboardShortcutsModalState;
  @Input() availableTours: TourConfig[] = [];

  @Output() closePanel = new EventEmitter<void>();
  @Output() shortcutAction = new EventEmitter<{ action: string; data?: any }>();
  @Output() tourStep = new EventEmitter<{ step: TourStep; completed: boolean }>();

  // Tab management
  @Output() tabChange = new EventEmitter<'shortcuts' | 'tour' | 'help'>();
  @Output() toggleMinimized = new EventEmitter<void>();

  // Shortcuts tab events
  @Output() searchQueryChange = new EventEmitter<string>();
  @Output() selectedCategoryChange = new EventEmitter<string>();
  @Output() resetToDefaults = new EventEmitter<void>();

  // Tour tab events
  @Output() selectedTourChange = new EventEmitter<string>();
  @Output() startTour = new EventEmitter<void>();
  @Output() continueTour = new EventEmitter<void>();
  @Output() resetTour = new EventEmitter<void>();



  onCloseModal(): void {
    this.closePanel.emit();
  }

  onTabChange(tab: 'shortcuts' | 'tour' | 'help'): void {
    this.tabChange.emit(tab);
  }

  onToggleMinimized(): void {
    this.toggleMinimized.emit();
  }

  onSearchQueryChange(query: string): void {
    this.searchQueryChange.emit(query);
  }

  onSelectedCategoryChange(category: string): void {
    this.selectedCategoryChange.emit(category);
  }

  onResetToDefaults(): void {
    this.resetToDefaults.emit();
  }

  onShortcutAction(action: { action: string; data?: any }): void {
    this.shortcutAction.emit(action);
  }

  onSelectedTourChange(tourId: string): void {
    this.selectedTourChange.emit(tourId);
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

  onTourStep(step: { step: TourStep; completed: boolean }): void {
    this.tourStep.emit(step);
  }
}
