import { Injectable } from '@angular/core';

export interface CanvasPreferences {
  isGridVisible: boolean;
  isSnapEnabled: boolean;
  paletteOpen: boolean;
  zoomLevel: number;
}

const PREFS_KEY = 'flowCanvasPrefs.v1';

@Injectable({ providedIn: 'root' })
export class CanvasPreferencesService {
  getPreferences(): CanvasPreferences {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return this.getDefaultPreferences();
      const data = JSON.parse(raw);
      return {
        isGridVisible: this.coerceBoolean(data.isGridVisible, true),
        isSnapEnabled: this.coerceBoolean(data.isSnapEnabled, true),
        paletteOpen: this.coerceBoolean(data.paletteOpen, true),
        zoomLevel: this.coerceNumber(data.zoomLevel, 100)
      };
    } catch {
      return this.getDefaultPreferences();
    }
  }

  setPreferences(partial: Partial<CanvasPreferences>): void {
    const current = this.getPreferences();
    const next: CanvasPreferences = { ...current, ...partial };
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors (quota/denied)
    }
  }

  private getDefaultPreferences(): CanvasPreferences {
    return {
      isGridVisible: true,
      isSnapEnabled: true,
      paletteOpen: true,
      zoomLevel: 100
    };
  }

  private coerceBoolean(value: unknown, fallback: boolean): boolean {
    return typeof value === 'boolean' ? value : fallback;
  }

  private coerceNumber(value: unknown, fallback: number): number {
    return typeof value === 'number' && !isNaN(value) ? value : fallback;
  }
}


