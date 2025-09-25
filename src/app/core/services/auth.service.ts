import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface User {
  id: string;
  email: string;
  name: string;
  roles: string[];
  permissions: string[];
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly STORAGE_KEY = 'auth_token';
  private readonly USER_KEY = 'user_data';

  private authStateSubject = new BehaviorSubject<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true
  });

  private router = inject(Router);
  private http = inject(HttpClient);

  public authState$ = this.authStateSubject.asObservable();

  constructor() {
    this.initializeAuthState();
  }

  private initializeAuthState(): void {
    // MVP: Always authenticated with admin user
    const adminUser: User = {
      id: 'mvp-admin-user',
      email: 'admin@mvp.local',
      name: 'MVP Admin',
      roles: ['admin'],
      permissions: ['read', 'write', 'admin', 'delete']
    };
    
    this.authStateSubject.next({
      user: adminUser,
      isAuthenticated: true,
      isLoading: false
    });
  }

  login(credentials: { email: string; password: string }): Observable<any> {
    this.authStateSubject.next({
      ...this.authStateSubject.value,
      isLoading: true
    });
    const url = 'http://localhost:3000/api/auth/login';
    return this.http.post<any>(url, credentials).pipe(
      map(response => {
        const user = response.user as User;
        const token = response.token as string;
        if (token && user) {
          this.setToken(token);
          this.setUserData(user);
          this.authStateSubject.next({ user, isAuthenticated: true, isLoading: false });
        } else {
          this.authStateSubject.next({ user: null, isAuthenticated: false, isLoading: false });
        }
        return response;
      })
    );
  }

  logout(): Observable<any> {
    const url = 'http://localhost:3000/api/auth/logout';
    return this.http.post<any>(url, {}).pipe(
      map(res => {
        this.clearStorage();
        this.authStateSubject.next({ user: null, isAuthenticated: false, isLoading: false });
        this.router.navigate(['/login']);
        return res ?? { success: true };
      })
    );
  }

  register(userData: { email: string; password: string; name?: string }): Observable<any> {
    const url = 'http://localhost:3000/api/auth/register';
    return this.http.post<any>(url, userData);
  }

  refreshToken(): Observable<any> {
    const url = 'http://localhost:3000/api/auth/refresh';
    return this.http.post<any>(url, {});
  }

  getToken(): string | null {
    return localStorage.getItem(this.STORAGE_KEY);
  }

  setToken(token: string): void {
    localStorage.setItem(this.STORAGE_KEY, token);
  }

  private getUserData(): User | null {
    const data = localStorage.getItem(this.USER_KEY);
    if (!data) return null;
    try {
      return JSON.parse(data);
    } catch {
      return null;
    }
  }

  private setUserData(user: User): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  private clearStorage(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    localStorage.removeItem(this.USER_KEY);
  }

  hasRole(user: { roles?: string[] }, role: string): boolean;
  hasRole(role: string): boolean;
  hasRole(arg1: any, arg2?: any): boolean {
    if (typeof arg1 === 'string') {
      const role = arg1 as string;
      const user = this.authStateSubject.value.user;
      return !!user?.roles?.includes(role);
    }
    const user = arg1 as { roles?: string[] };
    const role = arg2 as string;
    return !!user?.roles?.includes(role);
  }

  hasPermission(permission: string): boolean {
    const user = this.authStateSubject.value.user;
    return user ? user.permissions.includes(permission) : false;
  }

  getCurrentUser(): Observable<User> {
    // MVP: Always return admin user without API call
    const adminUser: User = {
      id: 'mvp-admin-user',
      email: 'admin@mvp.local',
      name: 'MVP Admin',
      roles: ['admin'],
      permissions: ['read', 'write', 'admin', 'delete']
    };
    return of(adminUser);
  }

  isAuthenticated(): boolean {
    // MVP: Always authenticated
    return true;
  }

  removeToken(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  getUserRoles(): Observable<string[]> {
    return this.getCurrentUser().pipe(map(u => u.roles ?? []));
  }

  isTokenExpired(token: string | null | undefined): boolean {
    if (!token || typeof token !== 'string') return true;
    try {
      const parts = token.split('.');
      if (parts.length < 3) return true;
      const payload = JSON.parse(atob(parts[1]));
      if (!payload || typeof payload.exp !== 'number') return true;
      const nowSeconds = Math.floor(Date.now() / 1000);
      return payload.exp < nowSeconds;
    } catch {
      return true;
    }
  }

  validateTokenFormat(token: string | null | undefined): boolean {
    if (!token || typeof token !== 'string') return false;
    return /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/.test(token);
  }
}
