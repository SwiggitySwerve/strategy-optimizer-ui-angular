import { Injectable, inject } from '@angular/core';
import { fromEvent, filter } from 'rxjs';
import { FullscreenManagerService } from '../components/fullscreen/fullscreen-manager.service';

export interface KeyboardShortcut {
  id: string;
  keys: string[];
  description: string;
  action: string;
  category: 'canvas' | 'actions' | 'panels' | 'navigation';
}

@Injectable({
  providedIn: 'root'
})
export class KeyboardShortcutsService {
  private fullscreenManager = inject(FullscreenManagerService);
  
  private shortcuts: KeyboardShortcut[] = [
    { id: 'add-component', keys: ['Space'], description: 'Open component palette', action: 'add-component', category: 'canvas' },
    { id: 'save', keys: ['Ctrl', 's'], description: 'Save strategy', action: 'save', category: 'actions' },
    { id: 'validate', keys: ['F5'], description: 'Validate strategy', action: 'validate', category: 'actions' },
    { id: 'focus-mode', keys: ['F11'], description: 'Toggle focus mode', action: 'focus-mode', category: 'canvas' },
    { id: 'escape-focus', keys: ['Escape'], description: 'Exit focus mode', action: 'escape-focus', category: 'canvas' },
    { id: 'help', keys: ['Ctrl', '/'], description: 'Show keyboard shortcuts', action: 'help', category: 'navigation' }
  ];

  private keydownListener$ = fromEvent<KeyboardEvent>(document, 'keydown');
  private shortcutHandlers = new Map<string, () => void>();

  constructor() {
    this.setupKeyboardListener();
  }

  private setupKeyboardListener(): void {
    this.keydownListener$
      .pipe(filter(event => this.shouldHandleEvent(event)))
      .subscribe(event => {
        const shortcut = this.getMatchingShortcut(event);
        if (!shortcut) {
          return;
        }
        event.preventDefault();
        this.executeShortcut(shortcut);
      });
  }

  private shouldHandleEvent(event: KeyboardEvent): boolean {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      return event.ctrlKey || event.metaKey || event.key === 'F5' || event.key === 'F11';
    }
    return true;
  }

  private getMatchingShortcut(event: KeyboardEvent): KeyboardShortcut | null {
    return this.shortcuts.find(shortcut => this.isKeyMatch(event, shortcut.keys)) || null;
  }

  private isKeyMatch(event: KeyboardEvent, keys: string[]): boolean {
    if (keys.length === 1) {
      const key = keys[0].toLowerCase();
      if (['escape', 'f5', 'f11', 'space'].includes(key)) {
        return event.key.toLowerCase() === key;
      }
      return event.key.toLowerCase() === key;
    }

    const requiresCtrl = keys.includes('Ctrl');
    const ctrlPressed = event.ctrlKey || event.metaKey;
    const mainKey = keys.find(k => !['Ctrl', 'Shift', 'Alt'].includes(k));
    if (!mainKey) return false;

    if (requiresCtrl && !ctrlPressed) return false;
    if (!requiresCtrl && ctrlPressed) return false;

    return event.key.toLowerCase() === mainKey.toLowerCase();
  }

  private executeShortcut(shortcut: KeyboardShortcut): void {
    switch (shortcut.action) {
      case 'focus-mode':
        this.fullscreenManager.toggleFocusMode();
        return;
      case 'escape-focus':
        if (this.fullscreenManager.isFocusMode) {
          this.fullscreenManager.exitFocusMode();
        }
        return;
    }

    const handler = this.shortcutHandlers.get(shortcut.action);
    if (handler) {
      handler();
    }
  }

  registerHandler(action: string, handler: () => void): void {
    this.shortcutHandlers.set(action, handler);
  }

  unregisterHandler(action: string): void {
    this.shortcutHandlers.delete(action);
  }

  getAllShortcuts(): KeyboardShortcut[] {
    return [...this.shortcuts];
  }

  formatShortcutDisplay(keys: string[]): string {
    return keys.join(' + ');
  }

  getShortcutDisplay(action: string): string | null {
    const shortcut = this.shortcuts.find(item => item.action === action);
    return shortcut ? this.formatShortcutDisplay(shortcut.keys) : null;
  }
}