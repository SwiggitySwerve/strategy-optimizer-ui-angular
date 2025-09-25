import { Injectable } from '@angular/core';

export type NodeInspectorPlacement = 'floating' | 'docked-left' | 'docked-right';

const STORAGE_KEY = 'strategyBuilder.nodeInspectorPlacement.v1';

@Injectable({ providedIn: 'root' })
export class NodeInspectorChromeService {
  getPlacement(): NodeInspectorPlacement {
    if (typeof window === 'undefined') {
      return 'floating';
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return 'floating';
      }

      if (raw === 'docked-left' || raw === 'docked-right' || raw === 'floating') {
        return raw;
      }

      return 'floating';
    } catch {
      return 'floating';
    }
  }

  setPlacement(placement: NodeInspectorPlacement): void {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, placement);
    } catch {
      // Ignore storage errors (quota/denied)
    }
  }
}
