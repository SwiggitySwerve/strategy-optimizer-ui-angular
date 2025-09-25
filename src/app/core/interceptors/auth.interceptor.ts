import { Injectable, inject } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { environment } from '../../../environments/environment';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private authService = inject(AuthService);

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // MVP: Skip authentication headers during development
    // This allows API calls to work without requiring authentication
    let authRequest = request;
    
    // Only add auth headers if we're not in MVP mode
    const token = this.authService.getToken();
    if (token && !this.isMvpMode()) {
      authRequest = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }

    // Add other common headers
    authRequest = authRequest.clone({
      setHeaders: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        ...authRequest.headers.keys().reduce((headers, key) => {
          headers[key] = authRequest.headers.get(key)!;
          return headers;
        }, {} as Record<string, string>)
      }
    });

    return next.handle(authRequest);
  }

  private isMvpMode(): boolean {
    // Check if we're in MVP/development mode
    return (environment.features as any).enableMvpMode || 
           (typeof window !== 'undefined' && 
            (window.location.hostname === 'localhost' || 
             window.location.hostname === '127.0.0.1' ||
             window.location.hostname.includes('localhost')));
  }
}
