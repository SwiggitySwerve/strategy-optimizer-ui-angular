import { TestBed } from '@angular/core/testing';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { provideStore } from '@ngrx/store';

// jest.setTimeout(20000);

describe('AuthGuard', () => {
	let guard: AuthGuard;
	let mockAuthService: any;
	let mockStore: any;

	beforeEach(() => {
		try {
			TestBed.initTestEnvironment(BrowserDynamicTestingModule, platformBrowserDynamicTesting());
		} catch (error) {
			// Ignore error if already initialized
		}
		mockAuthService = {
			isAuthenticated: jasmine.createSpy(),
			getCurrentUser: jasmine.createSpy()
		};

		mockStore = {
			dispatch: jasmine.createSpy('dispatch'),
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
		}, 10000);

		it('should deny activation when user is not authenticated', (done) => {
			mockAuthService.isAuthenticated.and.returnValue(false);

			guard.canActivate({} as any, {} as any).subscribe(result => {
				expect(result).toBe(false);
				done();
			});
		}, 10000);

		it('should handle authentication check error', (done) => {
			mockAuthService.isAuthenticated.and.throwError('Auth check failed');

			guard.canActivate({} as any, {} as any).subscribe(result => {
				expect(result).toBe(false);
				done();
			});
		}, 10000);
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
		}, 10000);
	});

	describe('redirect logic', () => {
		it('should redirect to login when not authenticated', (done) => {
			mockAuthService.isAuthenticated.and.returnValue(false);

			guard.canActivate({} as any, {} as any).subscribe(result => {
				expect(result).toBe(false);
				// allow microtask queue to flush any dispatch side-effects
				setTimeout(() => {
					expect(mockStore.dispatch).toHaveBeenCalled();
					done();
				}, 0);
			});
		}, 10000);
	});
});
