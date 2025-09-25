import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { InlineStatus } from './inline-status-indicator.component';

@Injectable({
  providedIn: 'root'
})
export class InlineStatusService {
  private _currentStatus$ = new BehaviorSubject<InlineStatus | null>(null);
  public readonly currentStatus$ = this._currentStatus$.asObservable();

  private statusTimeout: any;

  get currentStatus(): InlineStatus | null {
    return this._currentStatus$.value;
  }

  showStatus(status: InlineStatus, autoDismiss = true, duration = 5000): void {
    // Clear any existing timeout
    if (this.statusTimeout) {
      clearTimeout(this.statusTimeout);
    }

    // Set the new status
    this._currentStatus$.next({
      ...status,
      timestamp: new Date()
    });

    // Auto-dismiss if requested
    if (autoDismiss) {
      this.statusTimeout = setTimeout(() => {
        this.dismissStatus();
      }, duration);
    }
  }

  dismissStatus(): void {
    this._currentStatus$.next(null);
    if (this.statusTimeout) {
      clearTimeout(this.statusTimeout);
      this.statusTimeout = null;
    }
  }

  // Convenience methods for common status types
  showValidationError(message: string, details?: string): void {
    this.showStatus({
      type: 'validation',
      message,
      details,
      actionLabel: 'Fix Issues',
      actionIcon: 'pi pi-wrench'
    });
  }

  showSaveStatus(message: string, success = true): void {
    this.showStatus({
      type: success ? 'success' : 'error',
      message,
      actionLabel: success ? undefined : 'Retry',
      actionIcon: success ? undefined : 'pi pi-refresh'
    }, true, 3000);
  }

  showSuccess(message: string, details?: string): void {
    this.showStatus({
      type: 'success',
      message,
      details
    }, true, 3000);
  }

  showError(message: string, details?: string): void {
    this.showStatus({
      type: 'error',
      message,
      details,
      actionLabel: 'Dismiss',
      actionIcon: 'pi pi-times'
    }, false); // Don't auto-dismiss errors
  }

  showWarning(message: string, details?: string): void {
    this.showStatus({
      type: 'warning',
      message,
      details
    }, true, 4000);
  }
}
