import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface PanelState {
  outlinePanel: boolean;
  versionsPanel: boolean;
  settingsPanel: boolean;
  canvasSettingsPanel: boolean;
  dataPreviewPanel: boolean;
  validationPanel: boolean;
  keyboardShortcuts: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class PanelManagementService {
  private panelState = new BehaviorSubject<PanelState>({
    outlinePanel: false,
    versionsPanel: false,
    settingsPanel: false,
    canvasSettingsPanel: false,
    dataPreviewPanel: false,
    validationPanel: false,
    keyboardShortcuts: false
  });

  panelState$ = this.panelState.asObservable();

  constructor() {}

  // Get current panel state
  getPanelState(): PanelState {
    return this.panelState.value;
  }

  // Update specific panel state
  updatePanel(panel: keyof PanelState, isVisible: boolean): void {
    const currentState = this.panelState.value;
    this.panelState.next({
      ...currentState,
      [panel]: isVisible
    });
  }

  // Toggle panel visibility
  togglePanel(panel: keyof PanelState): void {
    const currentState = this.panelState.value;
    this.panelState.next({
      ...currentState,
      [panel]: !currentState[panel]
    });
  }

  // Close all panels
  closeAllPanels(): void {
    this.panelState.next({
      outlinePanel: false,
      versionsPanel: false,
      settingsPanel: false,
      canvasSettingsPanel: false,
      dataPreviewPanel: false,
      validationPanel: false,
      keyboardShortcuts: false
    });
  }

  // Close panels except specified ones
  closeOtherPanels(except: (keyof PanelState)[]): void {
    const currentState = this.panelState.value;
    const newState: PanelState = {
      outlinePanel: false,
      versionsPanel: false,
      settingsPanel: false,
      canvasSettingsPanel: false,
      dataPreviewPanel: false,
      validationPanel: false,
      keyboardShortcuts: false
    };

    except.forEach(panel => {
      newState[panel] = currentState[panel];
    });

    this.panelState.next(newState);
  }

  // Check if any panel is open
  isAnyPanelOpen(): boolean {
    const state = this.panelState.value;
    return Object.values(state).some(isOpen => isOpen);
  }

  // Get observable for specific panel
  getPanelObservable(panel: keyof PanelState): Observable<boolean> {
    return this.panelState$.pipe(
      map(state => state[panel])
    );
  }
}
