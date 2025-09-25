import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, catchError, tap } from 'rxjs/operators';
import { Router } from '@angular/router';

import * as AuthActions from '../actions/auth.actions';
import { AuthService } from '../../core/services/auth.service';
import { ErrorHandlerService } from '../../core/services/error-handler.service';

@Injectable()
export class AuthEffects {
  private actions$ = inject(Actions);
  private authService = inject(AuthService);
  private errorHandler = inject(ErrorHandlerService);
  private router = inject(Router);

  constructor() {}

  // Login effect
  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.login),
      mergeMap(({ email, password }) =>
        this.authService.login({ email, password }).pipe(
          map(user => AuthActions.loginSuccess({ user: user as any })),
          catchError(error =>
            of(AuthActions.loginFailure({ error: this.extractErrorMessage(error) }))
          )
        )
      )
    )
  );

  // Login success effect
  loginSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.loginSuccess),
      tap(({ user }) => {
        console.log('Login successful:', user);
        this.router.navigate(['/dashboard']);
      })
    ),
    { dispatch: false }
  );

  // Login failure effect
  loginFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.loginFailure),
      tap(({ error }) => {
        this.errorHandler.handleError(error, { context: 'login' });
      })
    ),
    { dispatch: false }
  );

  // Logout effect
  logout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.logout),
      tap(() => {
        this.authService.logout();
        this.router.navigate(['/login']);
      })
    ),
    { dispatch: false }
  );

  // Refresh token effect
  refreshToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.refreshToken),
      mergeMap(() =>
        // In a real implementation, you'd call a refresh token API
        this.authService.getCurrentUser().pipe(
          map(user => AuthActions.refreshTokenSuccess({ user })),
          catchError(error =>
            of(AuthActions.refreshTokenFailure({ error: this.extractErrorMessage(error) }))
          )
        )
      )
    )
  );

  // Check auth status effect
  checkAuthStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.checkAuthStatus),
      mergeMap(() =>
        this.authService.getCurrentUser().pipe(
          map(user => {
            const isAuthenticated = this.authService.isAuthenticated();
            return AuthActions.authStatusChecked({ user, isAuthenticated });
          }),
          catchError(() => {
            const isAuthenticated = this.authService.isAuthenticated();
            return of(AuthActions.authStatusChecked({ user: null, isAuthenticated }));
          })
        )
      )
    )
  );

  private extractErrorMessage(error: any): string {
    if (typeof error === 'string') {
      return error;
    }
    if (error?.message) {
      return error.message;
    }
    if (error?.error?.message) {
      return error.error.message;
    }
    return 'An authentication error occurred';
  }
}
