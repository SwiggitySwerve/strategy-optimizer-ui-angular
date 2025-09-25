import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { KeyboardShortcutsComponent } from '../keyboard-shortcuts.component';

export interface StrategyBuilderModalsState {
  showKeyboardShortcuts: boolean;
  nodes: any[];
  connections: any[];
  isStrategyValid: boolean;
  hasUnsavedChanges: boolean;
  isStrategyPublished: boolean;
}

@Component({
  selector: 'app-strategy-builder-modals',
  standalone: true,
  imports: [
    CommonModule,
    KeyboardShortcutsComponent
  ],
  template: `
    <!-- Keyboard Shortcuts Modal -->
    <app-keyboard-shortcuts
      [isVisible]="modalsState.showKeyboardShortcuts"
      (closePanel)="onCloseKeyboardShortcuts.emit()"
      (shortcutAction)="onShortcutAction.emit($event)"
      (tourStep)="onTourStep.emit($event)">
    </app-keyboard-shortcuts>
  `,
  styles: [`
    :host {
      position: relative;
      z-index: 1000;
    }

    /* Ensure modals appear above everything else */
    app-keyboard-shortcuts {
      position: fixed;
      top: 0;
      left: 0;
      z-index: 9999;
    }


  `]
})
export class StrategyBuilderModalsComponent {
  @Input() modalsState!: StrategyBuilderModalsState;

  @Output() onValidate = new EventEmitter<void>();
  @Output() onSave = new EventEmitter<void>();
  @Output() onPublish = new EventEmitter<void>();
  @Output() onBacktest = new EventEmitter<void>();
  @Output() onCloseKeyboardShortcuts = new EventEmitter<void>();
  @Output() onShortcutAction = new EventEmitter<any>();
  @Output() onTourStep = new EventEmitter<any>();
}
