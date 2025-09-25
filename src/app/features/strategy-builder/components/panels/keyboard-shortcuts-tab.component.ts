import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { KeyboardShortcut } from '../modals/keyboard-shortcuts-modal.component';

@Component({
  selector: 'app-keyboard-shortcuts-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="shortcuts-content">
      <!-- Shortcuts Header -->
      <div class="shortcuts-header">
        <h3>Keyboard Shortcuts</h3>
        <div class="search-controls">
          <input
            type="text"
            class="search-input"
            placeholder="Search shortcuts..."
            [(ngModel)]="searchQuery"
            (input)="onSearchInput()"
            (keydown.enter)="$event.preventDefault()">
          <select class="category-select"
                  [(ngModel)]="selectedCategory"
                  (change)="onCategoryChange()">
            <option value="all">All Categories</option>
            <option value="general">General</option>
            <option value="canvas">Canvas</option>
            <option value="nodes">Nodes</option>
            <option value="panels">Panels</option>
            <option value="actions">Actions</option>
          </select>
        </div>
      </div>

      <!-- Shortcuts List -->
      <div class="shortcuts-list">
        <div *ngFor="let shortcut of filteredShortcuts"
             class="shortcut-item"
             [class.highlight]="searchQuery && shortcut.description.toLowerCase().includes(searchQuery.toLowerCase())">
          <div class="shortcut-keys">
            <kbd *ngFor="let key of shortcut.keys" class="key-badge">{{ formatKey(key) }}</kbd>
          </div>
          <div class="shortcut-info">
            <div class="shortcut-description">{{ shortcut.description }}</div>
            <div class="shortcut-context" *ngIf="shortcut.context">{{ shortcut.context }}</div>
          </div>
          <div class="shortcut-category" [class]="getCategoryClass(shortcut.category)">
            {{ getCategoryLabel(shortcut.category) }}
          </div>
        </div>
      </div>

      <!-- Shortcuts Footer -->
      <div class="shortcuts-footer">
        <div class="shortcuts-tip">
          <strong>💡 Tip:</strong> You can customize these shortcuts in Settings
        </div>
        <button type="button" class="btn btn-secondary" (click)="onResetToDefaults()">
          Reset to Defaults
        </button>
      </div>
    </div>
  `,
  styles: [`
    .shortcuts-content {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .shortcuts-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-4);
    }

    .shortcuts-header h3 {
      margin: 0;
      color: var(--theme-text-primary);
      font-size: var(--font-size-lg);
      font-weight: 600;
    }

    .search-controls {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      min-width: 300px;
    }

    .search-input {
      flex: 1;
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      background: var(--input-bg);
      color: var(--input-text);
      font-size: var(--font-size-sm);
      outline: none;
      transition: border-color 0.2s ease;
    }

    .search-input:focus {
      border-color: var(--input-focus-border);
      box-shadow: var(--input-focus-shadow);
    }

    .category-select {
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      background: var(--input-bg);
      color: var(--input-text);
      font-size: var(--font-size-sm);
      outline: none;
      cursor: pointer;
      min-width: 120px;
    }

    .shortcuts-list {
      flex: 1;
      max-height: 300px;
      overflow-y: auto;
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      background: var(--theme-bg-secondary);
    }

    .shortcut-item {
      display: flex;
      align-items: center;
      gap: var(--space-4);
      padding: var(--space-3);
      border-bottom: 1px solid var(--theme-border-secondary);
      transition: background-color 0.2s ease;
    }

    .shortcut-item:hover {
      background: var(--theme-bg-tertiary);
    }

    .shortcut-item:last-child {
      border-bottom: none;
    }

    .shortcut-item.highlight {
      background: rgba(59, 130, 246, 0.1);
      border-left: 3px solid var(--theme-accent);
    }

    .shortcut-keys {
      display: flex;
      gap: var(--space-1);
      flex-shrink: 0;
    }

    .key-badge {
      padding: var(--space-1) var(--space-2);
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-sm);
      font-size: var(--font-size-xs);
      font-weight: 600;
      color: var(--theme-text-primary);
      font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
      min-width: 24px;
      text-align: center;
      box-shadow: var(--shadow-sm);
    }

    .shortcut-info {
      flex: 1;
    }

    .shortcut-description {
      font-weight: 500;
      color: var(--theme-text-primary);
      margin-bottom: var(--space-1);
    }

    .shortcut-context {
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
      font-style: italic;
    }

    .shortcut-category {
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-sm);
      font-size: var(--font-size-xs);
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      flex-shrink: 0;
    }

    /* Category colors */
    .shortcut-category.general {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
    }

    .shortcut-category.canvas {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
    }

    .shortcut-category.nodes {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    .shortcut-category.panels {
      background: rgba(139, 69, 19, 0.1);
      color: #a855f7;
    }

    .shortcut-category.actions {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    .shortcuts-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-4);
      padding-top: var(--space-3);
      border-top: 1px solid var(--theme-border-primary);
    }

    .shortcuts-tip {
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
      flex: 1;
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
    }

    .btn-secondary {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-primary);
      border: 1px solid var(--theme-border-primary);
    }

    .btn-secondary:hover {
      background: var(--theme-bg-primary);
      border-color: var(--theme-border-secondary);
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .shortcuts-header {
        flex-direction: column;
        align-items: stretch;
        gap: var(--space-3);
      }

      .search-controls {
        min-width: auto;
      }

      .shortcut-item {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-2);
      }

      .shortcut-keys {
        align-self: flex-end;
      }

      .shortcuts-footer {
        flex-direction: column;
        align-items: stretch;
        gap: var(--space-2);
      }
    }
  `]
})
export class KeyboardShortcutsTabComponent {
  @Input() searchQuery = '';
  @Input() selectedCategory = 'all';
  @Input() filteredShortcuts: KeyboardShortcut[] = [];

  @Output() searchQueryChange = new EventEmitter<string>();
  @Output() selectedCategoryChange = new EventEmitter<string>();
  @Output() resetToDefaults = new EventEmitter<void>();
  @Output() shortcutAction = new EventEmitter<{ action: string; data?: any }>();

  onSearchInput(): void {
    this.searchQueryChange.emit(this.searchQuery);
  }

  onCategoryChange(): void {
    this.selectedCategoryChange.emit(this.selectedCategory);
  }

  onResetToDefaults(): void {
    this.resetToDefaults.emit();
  }

  formatKey(key: string): string {
    // Format special keys for display
    const keyMap: { [key: string]: string } = {
      'Ctrl': '⌘',
      'Alt': '⌥',
      'Shift': '⇧',
      'Enter': '↵',
      'Delete': '⌫',
      'Space': '␣',
      'ArrowUp': '↑',
      'ArrowDown': '↓',
      'ArrowLeft': '←',
      'ArrowRight': '→'
    };

    return keyMap[key] || key;
  }

  getCategoryLabel(category: string): string {
    const labels: { [key: string]: string } = {
      'general': 'General',
      'canvas': 'Canvas',
      'nodes': 'Nodes',
      'panels': 'Panels',
      'actions': 'Actions'
    };
    return labels[category] || category;
  }

  getCategoryClass(category: string): string {
    return `shortcut-category ${category}`;
  }
}
