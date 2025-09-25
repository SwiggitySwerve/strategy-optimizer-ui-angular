import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';

describe('AuthGuard', () => {
  let guard: AuthGuard;
  let mockAuthService: any;
  let mockStore: any;

  beforeEach(() => {
    mockAuthService = {
      isAuthenticated: jasmine.createSpy(),
      getCurrentUser: jasmine.createSpy()
    };

    mockStore = {
      dispatch: jasmine.createSpy(),
      select: jasmine.createSpy().and.returnValue(of({}))
    };

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        AuthGuard,
        { provide: AuthService, useValue: mockAuthService },
        { provide: Store, useValue: mockStore }
      ]
    });

    guard = TestBed.inject(AuthGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  describe('canActivate', () => {
    it('should allow activation when user is authenticated', (done) => {
      mockAuthService.isAuthenticated.and.returnValue(true);
      mockAuthService.getCurrentUser.and.returnValue(of({
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        roles: ['user']
      }));

      guard.canActivate({} as any, {} as any).subscribe(result => {
        expect(result).toBe(true);
        done();
      });
    });

    it('should deny activation when user is not authenticated', (done) => {
      mockAuthService.isAuthenticated.and.returnValue(false);

      guard.canActivate({} as any, {} as any).subscribe(result => {
        expect(result).toBe(false);
        done();
      });
    });

    it('should handle authentication check error', (done) => {
      mockAuthService.isAuthenticated.and.throwError('Auth check failed');

      guard.canActivate({} as any, {} as any).subscribe(result => {
        expect(result).toBe(false);
        done();
      });
    });
  });

  describe('canActivateChild', () => {
    it('should delegate to canActivate', (done) => {
      mockAuthService.isAuthenticated.and.returnValue(true);
      mockAuthService.getCurrentUser.and.returnValue(of({
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        roles: ['user']
      }));

      guard.canActivateChild({} as any, {} as any).subscribe(result => {
        expect(result).toBe(true);
        done();
      });
    });
  });

  describe('redirect logic', () => {
    it('should redirect to login when not authenticated', (done) => {
      mockAuthService.isAuthenticated.and.returnValue(false);

      guard.canActivate({} as any, {} as any).subscribe(result => {
        expect(result).toBe(false);
        expect(mockStore.dispatch).toHaveBeenCalled();
        done();
      });
    });
  });
});
