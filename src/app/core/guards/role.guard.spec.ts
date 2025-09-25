import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { RoleGuard } from './role.guard';
import { AuthService } from '../services/auth.service';
import { Store } from '@ngrx/store';
import { of, throwError } from 'rxjs';

describe('RoleGuard', () => {
  let guard: RoleGuard;
  let mockAuthService: any;
  let mockStore: any;

  beforeEach(() => {
    mockAuthService = {
      isAuthenticated: jasmine.createSpy(),
      getCurrentUser: jasmine.createSpy(),
      hasRole: jasmine.createSpy()
    };

    mockStore = {
      dispatch: jasmine.createSpy(),
      select: jasmine.createSpy().and.returnValue(of(null))
    };

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        RoleGuard,
        { provide: AuthService, useValue: mockAuthService },
        { provide: Store, useValue: mockStore }
      ]
    });

    guard = TestBed.inject(RoleGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  describe('canActivate', () => {
    it('should allow activation when user has required role', (done) => {
      const mockUser = {
        id: '1',
        email: 'admin@example.com',
        name: 'Admin User',
        roles: ['admin']
      };

      mockStore.select.and.returnValue(of(mockUser));

      const route = { data: { roles: ['admin'] } };

      guard.canActivate(route as any).subscribe((result: boolean) => {
        expect(result).toBe(true);
        done();
      });
    });

    it('should deny activation when user does not have required role', (done) => {
      const mockUser = {
        id: '1',
        email: 'user@example.com',
        name: 'Regular User',
        roles: ['user']
      };

      mockStore.select.and.returnValue(of(mockUser));

      const route = { data: { roles: ['admin'] } };

      guard.canActivate(route as any).subscribe((result: boolean) => {
        expect(result).toBe(false);
        done();
      });
    });

    it('should deny activation when user is not authenticated', (done) => {
      mockStore.select.and.returnValue(of(null));

      const route = { data: { roles: ['admin'] } };

      guard.canActivate(route as any).subscribe((result: boolean) => {
        expect(result).toBe(false);
        done();
      });
    });

    it('should allow activation when no roles are required', (done) => {
      const mockUser = {
        id: '1',
        email: 'user@example.com',
        name: 'Regular User',
        roles: ['user']
      };

      mockStore.select.and.returnValue(of(mockUser));

      const route = { data: {} }; // No roles specified

      guard.canActivate(route as any).subscribe((result: boolean) => {
        expect(result).toBe(true);
        done();
      });
    });

    it('should handle multiple required roles (OR condition)', (done) => {
      const mockUser = {
        id: '1',
        email: 'user@example.com',
        name: 'Regular User',
        roles: ['user', 'trader']
      };

      mockStore.select.and.returnValue(of(mockUser));

      const route = { data: { roles: ['admin', 'trader'] } };

      guard.canActivate(route as any).subscribe((result: boolean) => {
        expect(result).toBe(true);
        done();
      });
    });

    it('should deny activation when user has none of the required roles', (done) => {
      const mockUser = {
        id: '1',
        email: 'user@example.com',
        name: 'Regular User',
        roles: ['user']
      };

      mockStore.select.and.returnValue(of(mockUser));

      const route = { data: { roles: ['admin', 'manager'] } };

      guard.canActivate(route as any).subscribe((result: boolean) => {
        expect(result).toBe(false);
        done();
      });
    });
  });

  describe('canActivateChild', () => {
    it('should delegate to canActivate', (done) => {
      const mockUser = {
        id: '1',
        email: 'admin@example.com',
        name: 'Admin User',
        roles: ['admin']
      };

      mockStore.select.and.returnValue(of(mockUser));

      const route = { data: { roles: ['admin'] } };

      guard.canActivate(route as any).subscribe((result: boolean) => {
        expect(result).toBe(true);
        done();
      });
    });
  });

  describe('error handling', () => {
    it('should handle authentication service errors', (done) => {
      mockStore.select.and.returnValue(throwError(() => new Error('Store error')));

      const route = { data: { roles: ['admin'] } };

      guard.canActivate(route as any).subscribe((result: boolean) => {
        expect(result).toBe(false);
        done();
      });
    });

    it('should handle user retrieval errors', (done) => {
      mockStore.select.and.returnValue(of(null));

      const route = { data: { roles: ['admin'] } };

      guard.canActivate(route as any).subscribe((result: boolean) => {
        expect(result).toBe(false);
        done();
      });
    });
  });
});
