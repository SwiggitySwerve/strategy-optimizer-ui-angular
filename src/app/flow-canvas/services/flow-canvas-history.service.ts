import { Injectable } from '@angular/core';
import { CanvasSnapshot } from '../models/canvas.types';

interface HistoryEntry extends CanvasSnapshot {
  label?: string;
}

@Injectable({ providedIn: 'root' })
export class FlowCanvasHistoryService {
  private past: HistoryEntry[] = [];
  private future: HistoryEntry[] = [];
  private current: HistoryEntry | null = null;

  reset(snapshot: CanvasSnapshot): void {
    this.current = { ...snapshot };
    this.past = [];
    this.future = [];
  }

  push(snapshot: CanvasSnapshot, label?: string): void {
    if (this.current) {
      this.past.push({ ...this.current });
    }

    this.current = { ...snapshot, label };
    this.future = [];
  }

  undo(): CanvasSnapshot | null {
    if (!this.past.length) {
      return null;
    }

    const previous = this.past.pop()!;
    if (this.current) {
      this.future.push({ ...this.current });
    }

    this.current = { ...previous };
    return { ...previous };
  }

  redo(): CanvasSnapshot | null {
    if (!this.future.length) {
      return null;
    }

    const next = this.future.pop()!;
    if (this.current) {
      this.past.push({ ...this.current });
    }

    this.current = { ...next };
    return { ...next };
  }

  canUndo(): boolean {
    return this.past.length > 0;
  }

  canRedo(): boolean {
    return this.future.length > 0;
  }

  getCurrent(): CanvasSnapshot | null {
    return this.current ? { ...this.current } : null;
  }
}
