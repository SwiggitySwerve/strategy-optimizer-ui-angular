import { Injectable } from '@angular/core';
import { BehaviorSubject, fromEvent } from 'rxjs';

export type PanelType = 'outline' | 'versions' | 'settings' | 'canvas-settings' | 'data-preview' | 'validation' | 'property' | 'none';

@Injectable({
  providedIn: 'root'
})
export class FullscreenManagerService {
  private _isFullscreen$ = new BehaviorSubject<boolean>(false);
  private _isFocusMode$ = new BehaviorSubject<boolean>(false);
  private _activePanel$ = new BehaviorSubject<PanelType>('none');

  public readonly isFullscreen$ = this._isFullscreen$.asObservable();
  public readonly isFocusMode$ = this._isFocusMode$.asObservable();
  public readonly activePanel$ = this._activePanel$.asObservable();

  constructor() {
    // Listen to fullscreen changes
    fromEvent(document, 'fullscreenchange').subscribe(() => {
      this._isFullscreen$.next(!!document.fullscreenElement);
    });

    // Listen to Escape key to exit focus mode
    fromEvent(document, 'keydown').subscribe((event: any) => {
      if (event.key === 'Escape' && this._isFocusMode$.value) {
        this.exitFocusMode();
      }
    });
  }

  get isFullscreen(): boolean {
    return this._isFullscreen$.value;
  }

  get isFocusMode(): boolean {
    return this._isFocusMode$.value;
  }

  get activePanel(): PanelType {
    return this._activePanel$.value;
  }

  async toggleFullscreen(): Promise<void> {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.warn('Fullscreen not supported or failed:', error);
    }
  }

  enterFocusMode(): void {
    this._isFocusMode$.next(true);
    document.body.classList.add('focus-mode');
  }

  exitFocusMode(): void {
    this._isFocusMode$.next(false);
    document.body.classList.remove('focus-mode');
  }

  toggleFocusMode(): void {
    if (this.isFocusMode) {
      this.exitFocusMode();
    } else {
      this.enterFocusMode();
    }
  }

  async enterMaximumCanvasMode(): Promise<void> {
    // Enter both fullscreen and focus mode for maximum canvas space
    await this.toggleFullscreen();
    this.enterFocusMode();
  }

  async exitMaximumCanvasMode(): Promise<void> {
    // Exit both focus mode and fullscreen
    this.exitFocusMode();
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    }
  }

  // Panel management methods
  showPanel(panelType: PanelType): void {
    if (panelType === 'none') {
      this.hideAllPanels();
    } else {
      this._activePanel$.next(panelType);
    }
  }

  hidePanel(panelType: PanelType): void {
    if (this._activePanel$.value === panelType) {
      this._activePanel$.next('none');
    }
  }

  hideAllPanels(): void {
    this._activePanel$.next('none');
  }

  togglePanel(panelType: PanelType): void {
    if (this._activePanel$.value === panelType) {
      this.hidePanel(panelType);
    } else {
      this.showPanel(panelType);
    }
  }

  isPanelVisible(panelType: PanelType): boolean {
    return this._activePanel$.value === panelType;
  }
}
