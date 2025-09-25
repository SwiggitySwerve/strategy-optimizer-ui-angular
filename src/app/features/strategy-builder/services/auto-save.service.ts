import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Subject, debounceTime, distinctUntilChanged, filter } from 'rxjs';
import { InlineStatusService } from '../components/inline-indicators/inline-status.service';

export interface AutoSaveState {
  enabled: boolean;
  lastSaved?: Date;
  pendingChanges: boolean;
  saving: boolean;
  saveFailed: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AutoSaveService {
  private inlineStatus = inject(InlineStatusService);
  
  private _state$ = new BehaviorSubject<AutoSaveState>({
    enabled: true,
    pendingChanges: false,
    saving: false,
    saveFailed: false
  });

  public readonly state$ = this._state$.asObservable();

  private saveRequests$ = new Subject<void>();
  private changeDetected$ = new Subject<any>();

  // Configurable settings
  private readonly AUTO_SAVE_DELAY = 2000; // 2 seconds after last change
  private readonly MAX_RETRY_ATTEMPTS = 3;
  private readonly RETRY_DELAY = 5000; // 5 seconds

  private retryCount = 0;
  private saveCallback?: () => Promise<boolean> | boolean;

  get currentState(): AutoSaveState {
    return this._state$.value;
  }

  get isEnabled(): boolean {
    return this._state$.value.enabled;
  }

  constructor() {
    this.setupAutoSave();
  }

  private setupAutoSave(): void {
    // Debounced save requests
    this.saveRequests$
      .pipe(
        debounceTime(this.AUTO_SAVE_DELAY),
        filter(() => this.isEnabled && this._state$.value.pendingChanges && !this._state$.value.saving)
      )
      .subscribe(async () => {
        await this.performSave();
      });

    // Change detection
    this.changeDetected$
      .pipe(
        debounceTime(500), // Debounce rapid changes
        distinctUntilChanged()
      )
      .subscribe(() => {
        this.updateState({ pendingChanges: true });
        this.triggerAutoSave();
      });
  }

  // Register save callback
  setSaveCallback(callback: () => Promise<boolean> | boolean): void {
    this.saveCallback = callback;
  }

  // Enable/disable auto-save
  setEnabled(enabled: boolean): void {
    this.updateState({ enabled });
    if (enabled) {
      this.showAutoSaveStatus('Auto-save enabled', true);
    } else {
      this.showAutoSaveStatus('Auto-save disabled', false);
    }
  }

  // Notify service of changes
  notifyChange(data?: any): void {
    if (this.isEnabled) {
      this.changeDetected$.next(data);
    }
  }

  // Trigger immediate save
  triggerAutoSave(): void {
    if (this.isEnabled && !this._state$.value.saving) {
      this.saveRequests$.next();
    }
  }

  // Force immediate save (bypass debounce)
  async forceSave(): Promise<boolean> {
    return await this.performSave();
  }

  private async performSave(): Promise<boolean> {
    if (!this.saveCallback || this._state$.value.saving) {
      return false;
    }

    this.updateState({ saving: true, saveFailed: false });

    try {
      const result = await this.saveCallback();
      
      if (result) {
        // Save successful
        this.retryCount = 0;
        this.updateState({
          saving: false,
          pendingChanges: false,
          lastSaved: new Date(),
          saveFailed: false
        });
        
        this.showAutoSaveStatus('Auto-saved successfully', true);
        return true;
      } else {
        // Save failed
        throw new Error('Save operation returned false');
      }
    } catch (error) {
      console.error('Auto-save failed:', error);
      
      this.updateState({ 
        saving: false, 
        saveFailed: true 
      });
      
      // Retry logic
      if (this.retryCount < this.MAX_RETRY_ATTEMPTS) {
        this.retryCount++;
        this.showAutoSaveStatus(`Auto-save failed (attempt ${this.retryCount}/${this.MAX_RETRY_ATTEMPTS}), retrying...`, false);
        
        setTimeout(() => {
          this.triggerAutoSave();
        }, this.RETRY_DELAY);
      } else {
        // Max retries reached
        this.retryCount = 0;
        this.showAutoSaveStatus('Auto-save failed after multiple attempts', false);
        this.inlineStatus.showError(
          'Auto-save failed',
          'Your changes have not been saved. Please save manually to prevent data loss.'
        );
      }
      
      return false;
    }
  }

  private updateState(partial: Partial<AutoSaveState>): void {
    this._state$.next({
      ...this._state$.value,
      ...partial
    });
  }

  private showAutoSaveStatus(message: string, success: boolean): void {
    if (success) {
      // Don't show success messages as inline status to avoid spam
      console.log(`✓ ${message}`);
    } else {
      console.warn(`⚠ ${message}`);
    }
  }

  // Get formatted last saved text
  getLastSavedText(): string {
    const lastSaved = this._state$.value.lastSaved;
    if (!lastSaved) return 'Never saved';
    
    const now = new Date();
    const diff = now.getTime() - lastSaved.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Saved just now';
    if (minutes === 1) return 'Saved 1 min ago';
    if (minutes < 60) return `Saved ${minutes} mins ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours === 1) return 'Saved 1 hour ago';
    return `Saved ${hours} hours ago`;
  }

  // Get status indicator for UI
  getStatusIndicator(): {
    icon: string;
    color: string;
    tooltip: string;
  } {
    const state = this._state$.value;
    
    if (!state.enabled) {
      return {
        icon: 'pi pi-pause',
        color: 'text-gray-500',
        tooltip: 'Auto-save is disabled'
      };
    }
    
    if (state.saving) {
      return {
        icon: 'pi pi-spin pi-spinner',
        color: 'text-blue-500',
        tooltip: 'Saving changes...'
      };
    }
    
    if (state.saveFailed) {
      return {
        icon: 'pi pi-exclamation-triangle',
        color: 'text-red-500',
        tooltip: 'Auto-save failed - please save manually'
      };
    }
    
    if (state.pendingChanges) {
      return {
        icon: 'pi pi-clock',
        color: 'text-amber-500',
        tooltip: 'Changes pending - will auto-save soon'
      };
    }
    
    return {
      icon: 'pi pi-check',
      color: 'text-green-500',
      tooltip: `Auto-saved - ${this.getLastSavedText()}`
    };
  }
}
