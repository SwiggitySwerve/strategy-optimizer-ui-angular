import { Injectable, inject } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { ErrorHandlerService } from '../services/error-handler.service';
import { AuthService } from '../services/auth.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  private errorHandler = inject(ErrorHandlerService);
  private authService = inject(AuthService);
  private router = inject(Router);

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        this.handleError(error, request);
        return throwError(() => error);
      })
    );
  }

  private handleError(error: HttpErrorResponse, request: HttpRequest<unknown>): void {
    const url = request.url;
    const method = request.method;

    // Handle different error status codes
    switch (error.status) {
      case 0:
        // Network error
        this.errorHandler.handleNetworkError(error);
        break;

      case 401:
        // Unauthorized - MVP: Don't redirect, just log the error
        this.errorHandler.handleAuthenticationError();
        // MVP: Skip logout during development to avoid blocking functionality
        // this.authService.logout();
        break;

      case 403:
        // Forbidden - insufficient permissions
        this.errorHandler.handleAuthorizationError(url);
        break;

      case 404:
        // Not found
        this.errorHandler.handleError(`Resource not found: ${url}`, {
          url,
          method,
          status: error.status
        });
        break;

      case 422:
        // Validation error
        if (error.error?.errors) {
          this.errorHandler.handleValidationError(error.error.errors);
        } else {
          this.errorHandler.handleError('Validation failed. Please check your input.', {
            url,
            method,
            status: error.status
          });
        }
        break;

      case 500:
        // Server error
        this.errorHandler.handleError('Server error occurred. Please try again later.', {
          url,
          method,
          status: error.status
        });
        break;

      case 503:
        // Service unavailable
        this.errorHandler.handleError('Service is temporarily unavailable. Please try again later.', {
          url,
          method,
          status: error.status
        });
        break;

      default:
        // Generic error
        this.errorHandler.handleError(`Request failed: ${error.message}`, {
          url,
          method,
          status: error.status
        });
        break;
    }

    // Log error for debugging
    // console.error('HTTP Error:', {
    //   url,
    //   method,
    //   status: error.status,
    //   message: error.message,
    //   error: error.error
    // });
  }
}
