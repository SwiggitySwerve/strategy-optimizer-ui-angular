import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest } from 'rxjs';
import { distinctUntilChanged, map, shareReplay } from 'rxjs/operators';

import { FullscreenManagerService } from '../../fullscreen/fullscreen-manager.service';
import { ResponsiveLayoutService, ChromeOverlayState, enforceChromeOverlayPolicy } from '../../../services/responsive-layout.service';

export interface CanvasChromeViewState extends ChromeOverlayState {
  focusMode: boolean;
}

const STORAGE_KEY = 'strategyBuilder.chrome.v1';

const DEFAULT_ARRANGEMENT: ChromeOverlayState = {
  catalogOpen: false,
  outlineOpen: false,
  versionsOpen: false,
  footerOpen: false
};

@Injectable({ providedIn: 'root' })
export class CanvasChromeService {
  private readonly fullscreen = inject(FullscreenManagerService);
  private readonly responsive = inject(ResponsiveLayoutService);

  private readonly arrangement$ = new BehaviorSubject<ChromeOverlayState>(this.loadArrangement());
  private readonly focusMode$ = new BehaviorSubject<boolean>(false);

  private readonly viewState$: Observable<CanvasChromeViewState> = combineLatest([
    this.arrangement$,
    this.focusMode$,
    this.responsive.currentScreen$
  ]).pipe(
    map(([arrangement, focusMode, screen]) => {
      const effective = focusMode
        ? DEFAULT_ARRANGEMENT
        : arrangement;
      const enforced = enforceChromeOverlayPolicy(screen, effective);
      return {
        ...enforced,
        focusMode
      };
    }),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  readonly focusModeChanges$ = this.focusMode$.pipe(distinctUntilChanged());
  readonly chromeState$ = this.viewState$;

  readonly catalogOpen$ = this.viewState$.pipe(map(state => state.catalogOpen), distinctUntilChanged());
  readonly outlineOpen$ = this.viewState$.pipe(map(state => state.outlineOpen), distinctUntilChanged());
  readonly versionsOpen$ = this.viewState$.pipe(map(state => state.versionsOpen), distinctUntilChanged());
  readonly footerOpen$ = this.viewState$.pipe(map(state => state.footerOpen), distinctUntilChanged());

  constructor() {
    this.fullscreen.isFocusMode$
      .pipe(distinctUntilChanged())
      .subscribe(isFocus => {
        if (isFocus !== this.focusMode$.value) {
          this.focusMode$.next(isFocus);
        }
      });
  }

  toggleCatalog(): void {
    this.updateArrangement(state => ({
      ...state,
      catalogOpen: !state.catalogOpen
    }));
    if (this.focusMode$.value && this.arrangement$.value.catalogOpen) {
      this.exitFocusMode();
    }
  }

  toggleOutline(): void {
    this.updateArrangement(state => ({
      ...state,
      outlineOpen: !state.outlineOpen
    }));
    if (this.focusMode$.value && this.arrangement$.value.outlineOpen) {
      this.exitFocusMode();
    }
  }

  toggleVersions(): void {
    this.updateArrangement(state => ({
      ...state,
      versionsOpen: !state.versionsOpen
    }));
    if (this.focusMode$.value && this.arrangement$.value.versionsOpen) {
      this.exitFocusMode();
    }
  }

  toggleFooter(): void {
    this.updateArrangement(state => ({
      ...state,
      footerOpen: !state.footerOpen
    }));
    if (this.focusMode$.value && this.arrangement$.value.footerOpen) {
      this.exitFocusMode();
    }
  }

  closeAllChrome(): void {
    this.updateArrangement(() => ({ ...DEFAULT_ARRANGEMENT }));
  }

  enterFocusMode(): void {
    if (!this.focusMode$.value) {
      this.focusMode$.next(true);
      this.fullscreen.enterFocusMode();
    }
  }

  exitFocusMode(): void {
    if (this.focusMode$.value) {
      this.focusMode$.next(false);
      this.fullscreen.exitFocusMode();
    }
  }

  isFocusMode(): boolean {
    return this.focusMode$.value;
  }

  private updateArrangement(updater: (state: ChromeOverlayState) => ChromeOverlayState): void {
    const current = this.arrangement$.value;
    const next = updater(current);
    this.arrangement$.next(next);
    this.persistArrangement(next);
  }

  private loadArrangement(): ChromeOverlayState {
    if (typeof window === 'undefined') {
      return { ...DEFAULT_ARRANGEMENT };
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return { ...DEFAULT_ARRANGEMENT };
      }
      const parsed = JSON.parse(raw) as Partial<ChromeOverlayState>;
      return {
        catalogOpen: !!parsed.catalogOpen,
        outlineOpen: !!parsed.outlineOpen,
        versionsOpen: !!parsed.versionsOpen,
        footerOpen: parsed.footerOpen ?? DEFAULT_ARRANGEMENT.footerOpen
      };
    } catch {
      return { ...DEFAULT_ARRANGEMENT };
    }
  }

  private persistArrangement(state: ChromeOverlayState): void {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore persistence failures (quota or privacy mode)
    }
  }
}
