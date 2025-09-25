import { Injectable, inject } from '@angular/core';
import { CanActivate, CanActivateChild, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, of, defer } from 'rxjs';
import { map, take, switchMap, catchError } from 'rxjs/operators';

import { AppState } from '../../store/app.state';
import * as AuthSelectors from '../../store/selectors/auth.selectors';
import * as AuthActions from '../../store/actions/auth.actions';
import { AuthService } from '../services/auth.service';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate, CanActivateChild {
  private store = inject(Store<AppState>);
  private router = inject(Router);
  private auth = inject(AuthService);

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> {
    // MVP: Skip authentication if disabled in environment
    if (!environment.features.enableAuthentication) {
      return of(true);
    }
    return this.checkAuthentication(state.url);
  }

  canActivateChild(
    childRoute: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> {
    // MVP: Skip authentication if disabled in environment
    if (!environment.features.enableAuthentication) {
      return of(true);
    }
    return this.checkAuthentication(state.url);
  }

  private checkAuthentication(url: string): Observable<boolean> {
    return defer(() => of(this.auth.isAuthenticated())).pipe(
      take(1),
      switchMap(isAuthenticated => {
        if (isAuthenticated) {
          return of(true);
        } else {
          // Check if we have a stored token
          const token = this.getStoredToken();
          if (token) {
            // Try to validate the token
            return this.validateStoredToken(token);
          } else {
            // No authentication, dispatch and redirect to login
            this.store.dispatch(AuthActions.checkAuthStatus());
            this.router.navigate(['/auth/login'], {
              queryParams: { returnUrl: url }
            });
            return of(false);
          }
        }
      }),
      catchError(() => {
        // Error occurred, dispatch and redirect to login
        this.store.dispatch(AuthActions.checkAuthStatus());
        this.router.navigate(['/auth/login'], {
          queryParams: { returnUrl: url }
        });
        return of(false);
      })
    );
  }

  private getStoredToken(): string | null {
    // Check localStorage or sessionStorage for token
    return localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');
  }

  private validateStoredToken(_token: string): Observable<boolean> {
    // Dispatch action to validate token
    this.store.dispatch(AuthActions.checkAuthStatus());

    return this.store.select(AuthSelectors.selectIsAuthenticated).pipe(
      take(2), // Wait for the validation result
      map(isAuthenticated => {
        if (isAuthenticated) {
          return true;
        } else {
          // Token is invalid, redirect to login
          this.router.navigate(['/auth/login']);
          return false;
        }
      })
    );
  }
}