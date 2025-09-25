import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, distinctUntilChanged } from 'rxjs/operators';
import { CanvasChromeService } from '../components/flow-canvas/services/canvas-chrome.service';
import { FullscreenManagerService, PanelType } from '../components/fullscreen/fullscreen-manager.service';

export interface PanelState {
  outline: boolean;
  versions: boolean;
  settings: boolean;
  canvasSettings: boolean;
  dataPreview: boolean;
  validation: boolean;
  catalog: boolean;
  footer: boolean;
}

export interface PanelManagerState {
  panels: PanelState;
  isFullscreen: boolean;
  activePanel: PanelType | null;
}

@Injectable({
  providedIn: 'root'
})
export class StrategyPanelManagerService {
  private chrome = inject(CanvasChromeService);
  private fullscreenManager = inject(FullscreenManagerService);

  private state$ = new BehaviorSubject<PanelManagerState>({
    panels: {
      outline: false,
      versions: false,
      settings: false,
      canvasSettings: false,
      dataPreview: false,
      validation: false,
      catalog: false,
      footer: false
    },
    isFullscreen: false,
    activePanel: null
  });

  // Public observables
  get state(): Observable<PanelManagerState> {
    return this.state$.asObservable();
  }

  get panels(): Observable<PanelState> {
    return this.state$.pipe(
      map(state => state.panels),
      distinctUntilChanged()
    );
  }

  get isFullscreen(): Observable<boolean> {
    return this.state$.pipe(
      map(state => state.isFullscreen),
      distinctUntilChanged()
    );
  }

  get activePanel(): Observable<PanelType | null> {
    return this.state$.pipe(
      map(state => state.activePanel),
      distinctUntilChanged()
    );
  }

  get currentState(): PanelManagerState {
    return this.state$.value;
  }

  // Panel management methods
  toggleOutlinePanel(): void {
    this.chrome.toggleOutline();
    this.updatePanelState('outline', !this.currentState.panels.outline);
  }

  toggleVersionsPanel(): void {
    this.chrome.toggleVersions();
    this.updatePanelState('versions', !this.currentState.panels.versions);
  }

  toggleSettingsPanel(): void {
    this.fullscreenManager.togglePanel('settings');
    this.updatePanelState('settings', !this.currentState.panels.settings);
    this.setActivePanel('settings');
  }

  toggleCanvasSettingsPanel(): void {
    this.fullscreenManager.togglePanel('canvas-settings');
    this.updatePanelState('canvasSettings', !this.currentState.panels.canvasSettings);
    this.setActivePanel('canvas-settings');
  }

  toggleDataPreviewPanel(): void {
    this.fullscreenManager.togglePanel('data-preview');
    this.updatePanelState('dataPreview', !this.currentState.panels.dataPreview);
    this.setActivePanel('data-preview');
  }

  toggleValidationPanel(): void {
    this.fullscreenManager.togglePanel('validation');
    this.updatePanelState('validation', !this.currentState.panels.validation);
    this.setActivePanel('validation');
  }

  toggleCatalogPanel(): void {
    this.chrome.toggleCatalog();
    this.updatePanelState('catalog', !this.currentState.panels.catalog);
  }

  toggleFooterPanel(): void {
    this.chrome.toggleFooter();
    this.updatePanelState('footer', !this.currentState.panels.footer);
  }

  // Panel closing methods
  closeCanvasSettingsPanel(): void {
    this.fullscreenManager.hidePanel('canvas-settings');
    this.updatePanelState('canvasSettings', false);
    this.clearActivePanel();
  }

  closeDataPreviewPanel(): void {
    this.fullscreenManager.hidePanel('data-preview');
    this.updatePanelState('dataPreview', false);
    this.clearActivePanel();
  }

  closeValidationPanel(): void {
    this.fullscreenManager.hidePanel('validation');
    this.updatePanelState('validation', false);
    this.clearActivePanel();
  }

  closeSettingsPanel(): void {
    this.fullscreenManager.hidePanel('settings');
    this.updatePanelState('settings', false);
    this.clearActivePanel();
  }

  // Hide all panels
  hideAllPanels(): void {
    this.chrome.closeAllChrome();
    this.fullscreenManager.hideAllPanels();
    this.updateState({
      panels: {
        outline: false,
        versions: false,
        settings: false,
        canvasSettings: false,
        dataPreview: false,
        validation: false,
        catalog: false,
        footer: false
      },
      activePanel: null
    });
  }

  // Fullscreen management
  async toggleFullscreen(): Promise<void> {
    await this.fullscreenManager.enterMaximumCanvasMode();
    this.updateState({
      isFullscreen: true
    });
  }

  async exitFullscreen(): Promise<void> {
    await this.fullscreenManager.exitMaximumCanvasMode();
    this.updateState({
      isFullscreen: false,
      activePanel: null
    });
  }

  // Panel state queries
  isPanelOpen(panelName: keyof PanelState): boolean {
    return this.currentState.panels[panelName];
  }

  isAnyPanelOpen(): boolean {
    const panels = this.currentState.panels;
    return Object.values(panels).some(isOpen => isOpen);
  }

  getOpenPanels(): (keyof PanelState)[] {
    const panels = this.currentState.panels;
    return Object.entries(panels)
      .filter(([_, isOpen]) => isOpen)
      .map(([panelName, _]) => panelName as keyof PanelState);
  }

  // Panel state management
  private updatePanelState(panelName: keyof PanelState, isOpen: boolean): void {
    const currentState = this.currentState;
    this.updateState({
      panels: {
        ...currentState.panels,
        [panelName]: isOpen
      }
    });
  }

  private setActivePanel(panel: PanelType): void {
    this.updateState({
      activePanel: panel
    });
  }

  private clearActivePanel(): void {
    this.updateState({
      activePanel: null
    });
  }

  private updateState(updates: Partial<PanelManagerState>): void {
    const currentState = this.currentState;
    this.state$.next({ ...currentState, ...updates });
  }

  // Panel configuration
  configurePanel(panelName: keyof PanelState, config: { isOpen?: boolean; position?: any }): void {
    if (config.isOpen !== undefined) {
      this.updatePanelState(panelName, config.isOpen);
    }
    // Additional configuration logic could be added here
  }

  // Panel persistence
  savePanelState(): void {
    const state = this.currentState;
    localStorage.setItem('strategy-builder-panel-state', JSON.stringify(state));
  }

  loadPanelState(): void {
    try {
      const saved = localStorage.getItem('strategy-builder-panel-state');
      if (saved) {
        const state = JSON.parse(saved);
        this.state$.next(state);
      }
    } catch (error) {
      console.warn('Failed to load panel state:', error);
    }
  }

  // Panel shortcuts
  registerPanelShortcuts(): void {
    // This would integrate with the keyboard shortcuts service
    // to register panel toggle shortcuts
  }

  unregisterPanelShortcuts(): void {
    // This would unregister panel shortcuts
  }

  // Panel debugging
  debugPanelState(): void {
    console.debug('Panel Manager State:', this.currentState);
    console.debug('Chrome Service:', this.chrome);
    console.debug('Fullscreen Manager:', this.fullscreenManager);
  }

  // Reset to default state
  resetToDefaults(): void {
    this.hideAllPanels();
    this.updateState({
      isFullscreen: false,
      activePanel: null
    });
  }
}
