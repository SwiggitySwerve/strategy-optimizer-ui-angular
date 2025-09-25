import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface AppError {
  id: string;
  type: 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  context?: any;
  dismissed?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {
  private errorsSubject = new BehaviorSubject<AppError[]>([]);
  public errors$ = this.errorsSubject.asObservable();

  private errorId = 0;

  constructor() { }

  handleError(error: any, context?: any): void {
    const appError: AppError = {
      id: this.generateErrorId(),
      type: 'error',
      title: 'Application Error',
      message: this.extractErrorMessage(error),
      timestamp: new Date(),
      context
    };

    this.addError(appError);
    console.error('Error handled:', appError, error);
  }

  handleWarning(message: string, context?: any): void {
    const warning: AppError = {
      id: this.generateErrorId(),
      type: 'warning',
      title: 'Warning',
      message,
      timestamp: new Date(),
      context
    };

    this.addError(warning);
    console.warn('Warning:', warning);
  }

  handleInfo(message: string, context?: any): void {
    const info: AppError = {
      id: this.generateErrorId(),
      type: 'info',
      title: 'Information',
      message,
      timestamp: new Date(),
      context
    };

    this.addError(info);
    console.info('Info:', info);
  }

  dismissError(errorId: string): void {
    const currentErrors = this.errorsSubject.value;
    const updatedErrors = currentErrors.map(error =>
      error.id === errorId ? { ...error, dismissed: true } : error
    );
    this.errorsSubject.next(updatedErrors);
  }

  clearErrors(): void {
    this.errorsSubject.next([]);
  }

  clearDismissedErrors(): void {
    const currentErrors = this.errorsSubject.value;
    const activeErrors = currentErrors.filter(error => !error.dismissed);
    this.errorsSubject.next(activeErrors);
  }

  getActiveErrors(): AppError[] {
    return this.errorsSubject.value.filter(error => !error.dismissed);
  }

  getErrorsByType(type: AppError['type']): AppError[] {
    return this.errorsSubject.value.filter(error => error.type === type && !error.dismissed);
  }

  private addError(error: AppError): void {
    const currentErrors = this.errorsSubject.value;
    const updatedErrors = [...currentErrors, error];

    // Keep only the last 10 errors to prevent memory leaks
    if (updatedErrors.length > 10) {
      updatedErrors.splice(0, updatedErrors.length - 10);
    }

    this.errorsSubject.next(updatedErrors);
  }

  private extractErrorMessage(error: any): string {
    if (typeof error === 'string') {
      return error;
    }

    if (error instanceof Error) {
      return error.message;
    }

    if (error?.message) {
      return error.message;
    }

    if (error?.error?.message) {
      return error.error.message;
    }

    if (error?.status && error?.statusText) {
      return `HTTP ${error.status}: ${error.statusText}`;
    }

    return 'An unknown error occurred';
  }

  private generateErrorId(): string {
    return `error_${++this.errorId}_${Date.now()}`;
  }

  // Trading-specific error handling
  handleTradingError(error: any, operation: string): void {
    const context = { operation, timestamp: new Date() };
    this.handleError(error, context);
  }

  handleNetworkError(error: any): void {
    const message = 'Network connection error. Please check your connection and try again.';
    this.handleWarning(message, { originalError: error });
  }

  handleAuthenticationError(): void {
    const message = 'Authentication required. Please log in to continue.';
    this.handleWarning(message, { action: 'redirect-to-login' });
  }

  handleAuthorizationError(resource: string): void {
    const message = `You don't have permission to access ${resource}.`;
    this.handleWarning(message, { resource });
  }

  handleValidationError(errors: Record<string, string>): void {
    const message = Object.values(errors).join(', ');
    this.handleWarning(`Validation error: ${message}`, { validationErrors: errors });
  }

  handleStrategyError(strategyId: string, error: any): void {
    const context = { strategyId, operation: 'strategy-execution' };
    this.handleError(error, context);
  }

  handleOptimizationError(campaignId: string, error: any): void {
    const context = { campaignId, operation: 'optimization' };
    this.handleError(error, context);
  }
}
