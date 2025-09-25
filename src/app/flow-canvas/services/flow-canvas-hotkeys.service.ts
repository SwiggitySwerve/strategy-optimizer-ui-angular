import { Injectable, OnDestroy } from '@angular/core';

export interface FlowCanvasHotkeyHandlers {
  undo: () => void;
  redo: () => void;
  deleteSelection: () => void;
  duplicateSelection: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  cancelConnection: () => void;
}

@Injectable({ providedIn: 'root' })
export class FlowCanvasHotkeysService implements OnDestroy {
  private handler?: (event: KeyboardEvent) => void;
  private target?: HTMLElement | Document;

  bind(target: HTMLElement | Document, handlers: FlowCanvasHotkeyHandlers): void {
    this.release();

    this.target = target;
    this.handler = (event: KeyboardEvent) => {
      if (event.defaultPrevented) {
        return;
      }

      const meta = event.metaKey || event.ctrlKey;
      const shift = event.shiftKey;

      switch (true) {
        case meta && !shift && event.key.toLowerCase() === 'z':
          event.preventDefault();
          handlers.undo();
          break;
        case meta && (shift && event.key.toLowerCase() === 'z' || event.key.toLowerCase() === 'y'):
          event.preventDefault();
          handlers.redo();
          break;
        case event.key === 'Delete' || event.key === 'Backspace':
          event.preventDefault();
          handlers.deleteSelection();
          break;
        case meta && event.key.toLowerCase() === 'd':
          event.preventDefault();
          handlers.duplicateSelection();
          break;
        case meta && (event.key === '+' || event.key === '='):
          event.preventDefault();
          handlers.zoomIn();
          break;
        case meta && (event.key === '-' || event.key === '_'):
          event.preventDefault();
          handlers.zoomOut();
          break;
        case event.key === 'Escape':
          handlers.cancelConnection();
          break;
      }
    };

    target.addEventListener('keydown', this.handler as EventListener, true);
  }

  release(): void {
    if (this.target && this.handler) {
      this.target.removeEventListener('keydown', this.handler as EventListener, true);
    }
    this.handler = undefined;
    this.target = undefined;
  }

  ngOnDestroy(): void {
    this.release();
  }
}
