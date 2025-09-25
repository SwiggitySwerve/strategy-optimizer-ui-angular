import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  KeyboardShortcutsModalComponent,
  KeyboardShortcutsModalState,
  KeyboardShortcut,
  TourStep,
  TourConfig
} from './modals/keyboard-shortcuts-modal.component';

@Component({
  selector: 'app-keyboard-shortcuts',
  standalone: true,
  imports: [CommonModule, KeyboardShortcutsModalComponent],
  template: `
    <app-keyboard-shortcuts-modal
      [modalState]="modalState"
      [availableTours]="availableTours"
      (closePanel)="onCloseModal()"
      (shortcutAction)="onShortcutActionInternal($event)"
      (tourStep)="onTourStepInternal($event)"
      (tabChange)="onTabChange($event)"
      (toggleMinimized)="onToggleMinimized()"
      (searchQueryChange)="onSearchQueryChange($event)"
      (selectedCategoryChange)="onSelectedCategoryChange($event)"
      (resetToDefaults)="onResetToDefaults()"
      (selectedTourChange)="onSelectedTourChange($event)"
      (startTour)="onStartTour()"
      (continueTour)="onContinueTour()"
      (resetTour)="onResetTour()"
    ></app-keyboard-shortcuts-modal>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class KeyboardShortcutsComponent implements OnInit {
  @Input() isVisible = false;
  @Output() closePanel = new EventEmitter<void>();
  @Output() shortcutAction = new EventEmitter<{ action: string; data?: any }>();
  @Output() tourStep = new EventEmitter<{ step: TourStep; completed: boolean }>();

  // Modal state
  modalState: KeyboardShortcutsModalState = {
    isVisible: false,
    activeTab: 'shortcuts',
    minimized: false,
    searchQuery: '',
    selectedCategory: 'all',
    filteredShortcuts: [],
    selectedTour: '',
    currentTour: null,
    tourInProgress: false,
    currentStepIndex: 0,
    currentStep: null,
    completedSteps: 0,
    tourProgress: 0
  };

  // Available tours
  availableTours: TourConfig[] = [
    {
      id: 'welcome',
      name: 'Welcome Tour',
      description: 'Get started with the strategy builder basics',
      estimatedTime: '5 min',
      steps: [],
      targetAudience: 'beginner'
    },
    {
      id: 'advanced',
      name: 'Advanced Features',
      description: 'Explore advanced strategy building features',
      estimatedTime: '10 min',
      steps: [],
      targetAudience: 'advanced'
    }
  ];

  // Keyboard shortcuts data
  private shortcuts: KeyboardShortcut[] = [
    // General shortcuts
    { id: 'save', category: 'general', keys: ['Ctrl', 'S'], description: 'Save strategy', action: 'save', priority: 'high' },
    { id: 'undo', category: 'general', keys: ['Ctrl', 'Z'], description: 'Undo last action', action: 'undo', priority: 'high' },
    { id: 'redo', category: 'general', keys: ['Ctrl', 'Y'], description: 'Redo last undone action', action: 'redo', priority: 'high' },
    { id: 'new', category: 'general', keys: ['Ctrl', 'N'], description: 'Create new strategy', action: 'new', priority: 'medium' },
    { id: 'open', category: 'general', keys: ['Ctrl', 'O'], description: 'Open strategy', action: 'open', priority: 'medium' },
    { id: 'help', category: 'general', keys: ['F1'], description: 'Show help', action: 'help', priority: 'low' },
    { id: 'settings', category: 'general', keys: ['Ctrl', ','], description: 'Open settings', action: 'settings', priority: 'medium' },

    // Canvas shortcuts
    { id: 'zoom-in', category: 'canvas', keys: ['Ctrl', '+'], description: 'Zoom in canvas', action: 'zoom-in', context: 'Canvas view', priority: 'medium' },
    { id: 'zoom-out', category: 'canvas', keys: ['Ctrl', '-'], description: 'Zoom out canvas', action: 'zoom-out', context: 'Canvas view', priority: 'medium' },
    { id: 'zoom-fit', category: 'canvas', keys: ['Ctrl', '0'], description: 'Fit canvas to screen', action: 'zoom-fit', context: 'Canvas view', priority: 'medium' },
    { id: 'pan', category: 'canvas', keys: ['Space'], description: 'Pan canvas (hold)', action: 'pan', context: 'Canvas view', priority: 'medium' },
    { id: 'select-all', category: 'canvas', keys: ['Ctrl', 'A'], description: 'Select all nodes', action: 'select-all', context: 'Canvas view', priority: 'high' },
    { id: 'delete', category: 'canvas', keys: ['Delete'], description: 'Delete selected nodes', action: 'delete', context: 'Canvas view', priority: 'high' },

    // Node shortcuts
    { id: 'duplicate', category: 'nodes', keys: ['Ctrl', 'D'], description: 'Duplicate selected nodes', action: 'duplicate', context: 'Node selected', priority: 'medium' },
    { id: 'copy', category: 'nodes', keys: ['Ctrl', 'C'], description: 'Copy selected nodes', action: 'copy', context: 'Node selected', priority: 'medium' },
    { id: 'paste', category: 'nodes', keys: ['Ctrl', 'V'], description: 'Paste nodes', action: 'paste', context: 'Canvas', priority: 'medium' },
    { id: 'node-properties', category: 'nodes', keys: ['Enter'], description: 'Edit node properties', action: 'node-properties', context: 'Node selected', priority: 'high' },

    // Panel shortcuts
    { id: 'toggle-preview', category: 'panels', keys: ['Ctrl', 'P'], description: 'Toggle data preview panel', action: 'toggle-preview', priority: 'medium' },
    { id: 'toggle-validation', category: 'panels', keys: ['Ctrl', 'V'], description: 'Toggle validation panel', action: 'toggle-validation', priority: 'medium' },
    { id: 'toggle-outline', category: 'panels', keys: ['Ctrl', 'O'], description: 'Toggle outline panel', action: 'toggle-outline', priority: 'medium' },

    // Actions shortcuts
    { id: 'validate', category: 'actions', keys: ['F5'], description: 'Validate strategy', action: 'validate', priority: 'high' },
    { id: 'publish', category: 'actions', keys: ['F6'], description: 'Publish strategy', action: 'publish', priority: 'high' },
    { id: 'backtest', category: 'actions', keys: ['F7'], description: 'Run backtest', action: 'backtest', priority: 'high' }
  ];

  ngOnInit(): void {
    // Sync input visibility with modal state
    this.modalState.isVisible = this.isVisible;

    // Initialize filtered shortcuts
    this.modalState.filteredShortcuts = [...this.shortcuts];

    // Watch for input changes
    // Note: In a real implementation, you might use ngOnChanges or a setter
  }



  // Event handlers
  onCloseModal(): void {
    this.modalState.isVisible = false;
    this.closePanel.emit();
  }

  onShortcutActionInternal(action: { action: string; data?: any }): void {
    this.shortcutAction.emit(action);
  }

  onTourStepInternal(step: { step: TourStep; completed: boolean }): void {
    this.tourStep.emit(step);
  }

  // Tab management
  onTabChange(tab: 'shortcuts' | 'tour' | 'help'): void {
    this.modalState.activeTab = tab;
  }

  onToggleMinimized(): void {
    this.modalState.minimized = !this.modalState.minimized;
  }

  // Shortcuts tab events
  onSearchQueryChange(query: string): void {
    this.modalState.searchQuery = query;
    this.filterShortcuts();
  }

  onSelectedCategoryChange(category: string): void {
    this.modalState.selectedCategory = category;
    this.filterShortcuts();
  }

  onResetToDefaults(): void {
    // Reset shortcuts to defaults
    console.log('Resetting shortcuts to defaults');
  }

  // Tour events
  onSelectedTourChange(tourId: string): void {
    this.modalState.selectedTour = tourId;
    this.modalState.currentTour = this.availableTours.find(t => t.id === tourId) || null;
  }

  onStartTour(): void {
    if (this.modalState.currentTour) {
      this.modalState.tourInProgress = true;
      this.modalState.currentStepIndex = 0;
      this.modalState.currentStep = this.modalState.currentTour.steps[0] || null;
      this.updateTourProgress();
    }
  }

  onContinueTour(): void {
    if (this.modalState.currentTour && this.modalState.currentStepIndex < this.modalState.currentTour.steps.length - 1) {
      this.modalState.currentStepIndex++;
      this.modalState.currentStep = this.modalState.currentTour.steps[this.modalState.currentStepIndex];
      this.updateTourProgress();
    } else {
      this.completeTour();
    }
  }

  onResetTour(): void {
    this.modalState.tourInProgress = false;
    this.modalState.currentStepIndex = 0;
    this.modalState.currentStep = null;
    this.modalState.completedSteps = 0;
    this.modalState.tourProgress = 0;
  }

  // Helper methods
  private filterShortcuts(): void {
    let filtered = [...this.shortcuts];

    // Filter by search query
    if (this.modalState.searchQuery) {
      const query = this.modalState.searchQuery.toLowerCase();
      filtered = filtered.filter(shortcut =>
        shortcut.description.toLowerCase().includes(query) ||
        shortcut.keys.some(key => key.toLowerCase().includes(query))
      );
    }

    // Filter by category
    if (this.modalState.selectedCategory !== 'all') {
      filtered = filtered.filter(shortcut => shortcut.category === this.modalState.selectedCategory);
    }

    // Sort by priority and then alphabetically
    filtered.sort((a, b) => {
      const priorityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      return a.description.localeCompare(b.description);
    });

    this.modalState.filteredShortcuts = filtered;
  }

  private updateTourProgress(): void {
    if (this.modalState.currentTour) {
      this.modalState.completedSteps = this.modalState.currentStepIndex;
      this.modalState.tourProgress = (this.modalState.currentStepIndex / this.modalState.currentTour.steps.length) * 100;
    }
  }

  private completeTour(): void {
    this.modalState.tourInProgress = false;
    this.modalState.completedSteps = this.modalState.currentTour?.steps.length || 0;
    this.modalState.tourProgress = 100;
    // Emit tour completion
    if (this.modalState.currentTour) {
      this.tourStep.emit({
        step: this.modalState.currentStep!,
        completed: true
      });
    }
  }
}
