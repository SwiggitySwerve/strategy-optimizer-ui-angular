import { ErrorHandler, Injectable, inject } from '@angular/core';
import { MonitoringService } from '../services/monitoring.service';

@Injectable({
  providedIn: 'root'
})
export class GlobalErrorHandler implements ErrorHandler {
  private monitoringService = inject(MonitoringService);

  handleError(error: any): void {
    // Delegate to monitoring service
    this.monitoringService.handleError(error);

    // Log to console in development
    if (!this.isProduction()) {
      // console.error('Global Error Handler:', error);
    }

    // Re-throw error in development for debugging
    if (!this.isProduction()) {
      throw error;
    }

    // In production, prevent error from breaking the app
    // The error has been logged and will be sent to monitoring service
  }

  private isProduction(): boolean {
    return typeof window !== 'undefined' &&
           window.location.hostname !== 'localhost' &&
           window.location.hostname !== '127.0.0.1';
  }
}
