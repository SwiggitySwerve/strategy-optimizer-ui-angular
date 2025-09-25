import { createSelector, createFeatureSelector } from '@ngrx/store';
import { AuthState } from '../reducers/auth.reducer';
import { AppState } from '../app.state';

// Feature selector
export const selectAuthState = createFeatureSelector<AuthState>('auth');

// Basic selectors
export const selectUser = createSelector(
  selectAuthState,
  (state: AuthState) => state.user
);

export const selectIsAuthenticated = createSelector(
  selectAuthState,
  (state: AuthState) => state.isAuthenticated
);

export const selectIsLoading = createSelector(
  selectAuthState,
  (state: AuthState) => state.isLoading
);

export const selectAuthError = createSelector(
  selectAuthState,
  (state: AuthState) => state.error
);

export const selectLastLoginAttempt = createSelector(
  selectAuthState,
  (state: AuthState) => state.lastLoginAttempt
);

// Derived selectors
export const selectUserName = createSelector(
  selectUser,
  (user) => user?.name || null
);

export const selectUserEmail = createSelector(
  selectUser,
  (user) => user?.email || null
);

export const selectUserRoles = createSelector(
  selectUser,
  (user) => user?.roles || []
);

export const selectUserPermissions = createSelector(
  selectUser,
  (user) => user?.permissions || []
);

export const selectHasRole = (role: string) => createSelector(
  selectUserRoles,
  (roles) => roles.includes(role)
);

export const selectHasPermission = (permission: string) => createSelector(
  selectUserPermissions,
  (permissions) => permissions.includes(permission)
);

export const selectIsAdmin = createSelector(
  selectUserRoles,
  (roles) => roles.includes('admin')
);

export const selectAuthStatus = createSelector(
  selectAuthState,
  (state: AuthState) => ({
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    hasError: !!state.error
  })
);
