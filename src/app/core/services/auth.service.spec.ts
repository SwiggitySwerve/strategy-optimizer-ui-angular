import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthService } from './auth.service';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let mockStore: any;

  beforeEach(() => {
    mockStore = {
      dispatch: jasmine.createSpy('dispatch'),
      select: jasmine.createSpy('select').and.returnValue(of({}))
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [
        AuthService,
        { provide: Store, useValue: mockStore }
      ]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('login', () => {
    it('should login successfully with valid credentials', (done) => {
      const mockResponse = {
        user: {
          id: '1',
          email: 'test@example.com',
          name: 'Test User',
          roles: ['user']
        },
        token: 'mock-jwt-token',
        refreshToken: 'mock-refresh-token'
      };

      const credentials = {
        email: 'test@example.com',
        password: 'password123'
      };

      service.login(credentials).subscribe(result => {
        expect(result).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/auth/login');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(credentials);
      req.flush(mockResponse);
    });

    it('should handle login error', (done) => {
      const credentials = {
        email: 'test@example.com',
        password: 'wrongpassword'
      };

      service.login(credentials).subscribe({
        next: () => fail('Should have failed'),
        error: (error) => {
          expect(error.status).toBe(401);
          done();
        }
      });

      const req = httpMock.expectOne('http://localhost:3000/api/auth/login');
      req.flush('Invalid credentials', { status: 401, statusText: 'Unauthorized' });
    });
  });

  describe('register', () => {
    it('should register successfully', (done) => {
      const mockResponse = {
        user: {
          id: '1',
          email: 'newuser@example.com',
          name: 'New User',
          roles: ['user']
        },
        token: 'mock-jwt-token'
      };

      const userData = {
        email: 'newuser@example.com',
        password: 'password123',
        name: 'New User'
      };

      service.register(userData).subscribe(result => {
        expect(result).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/auth/register');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(userData);
      req.flush(mockResponse);
    });
  });

  describe('logout', () => {
    it('should logout successfully', (done) => {
      service.logout().subscribe(result => {
        expect(result).toBeTruthy();
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/auth/logout');
      expect(req.request.method).toBe('POST');
      req.flush({ message: 'Logged out successfully' });
    });
  });

  describe('refreshToken', () => {
    it('should refresh token successfully', (done) => {
      const mockResponse = {
        token: 'new-mock-jwt-token',
        refreshToken: 'new-mock-refresh-token'
      };

      service.refreshToken().subscribe(result => {
        expect(result).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/auth/refresh');
      expect(req.request.method).toBe('POST');
      req.flush(mockResponse);
    });
  });

  describe('getCurrentUser', () => {
    it('should get current user', (done) => {
      const mockUser = {
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        roles: ['user'],
        permissions: []
      };

      service.getCurrentUser().subscribe(user => {
        expect(user).toEqual({ ...mockUser, permissions: [] });
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/auth/me');
      expect(req.request.method).toBe('GET');
      req.flush(mockUser);
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when token exists', () => {
      spyOn(window.localStorage.__proto__, 'getItem').and.returnValue('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwibmFtZSI6IlRlc3QgVXNlciIsImlhdCI6MTYwOTQ2MzIwMCwiZXhwIjoxNzY3MTQzMjAwfQ.mock-signature');
      expect(service.isAuthenticated()).toBe(true);
    });

    it('should return false when no token exists', () => {
      spyOn(window.localStorage.__proto__, 'getItem').and.returnValue(null);
      expect(service.isAuthenticated()).toBe(false);
    });

    it('should return false when token is expired', () => {
      const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwibmFtZSI6IlRlc3QgVXNlciIsImlhdCI6MTYwOTQ2MzIwMCwiZXhwIjoxNjA5NDYzMjAwfQ.mock-signature';
      spyOn(window.localStorage.__proto__, 'getItem').and.returnValue(expiredToken);
      expect(service.isAuthenticated()).toBe(false);
    });
  });

  describe('getToken', () => {
    it('should return token from localStorage', () => {
      spyOn(window.localStorage.__proto__, 'getItem').and.returnValue('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwibmFtZSI6IlRlc3QgVXNlciIsImlhdCI6MTYwOTQ2MzIwMCwiZXhwIjoxNzY3MTQzMjAwfQ.mock-signature');
      expect(service.getToken()).toBe('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwibmFtZSI6IlRlc3QgVXNlciIsImlhdCI6MTYwOTQ2MzIwMCwiZXhwIjoxNzY3MTQzMjAwfQ.mock-signature');
    });
  });

  describe('setToken', () => {
    it('should store token in localStorage', () => {
      const setItemSpy = spyOn(window.localStorage.__proto__, 'setItem');
      service.setToken('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwibmFtZSI6IlRlc3QgVXNlciIsImlhdCI6MTYwOTQ2MzIwMCwiZXhwIjoxNzY3MTQzMjAwfQ.mock-signature');
      expect(setItemSpy).toHaveBeenCalledWith('auth_token', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwibmFtZSI6IlRlc3QgVXNlciIsImlhdCI6MTYwOTQ2MzIwMCwiZXhwIjoxNzY3MTQzMjAwfQ.mock-signature');
    });
  });

  describe('removeToken', () => {
    it('should remove token from localStorage', () => {
      const removeItemSpy = spyOn(window.localStorage.__proto__, 'removeItem');
      service.removeToken();
      expect(removeItemSpy).toHaveBeenCalledWith('auth_token');
    });
  });

  describe('hasRole', () => {
    it('should return true when user has required role', () => {
      const user = { roles: ['user', 'admin'] };
      expect(service.hasRole(user, 'user')).toBe(true);
      expect(service.hasRole(user, 'admin')).toBe(true);
    });

    it('should return false when user does not have required role', () => {
      const user = { roles: ['user'] };
      expect(service.hasRole(user, 'admin')).toBe(false);
    });
  });

  describe('getUserRoles', () => {
    it('should return user roles from token', () => {
      spyOn(service, 'getCurrentUser').and.returnValue(of({
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        roles: ['user', 'trader'],
        permissions: []
      }));

      service.getUserRoles().subscribe(roles => {
        expect(roles).toEqual(['user', 'trader']);
      });
    });
  });

  describe('isTokenExpired', () => {
    it('should return true for expired token', () => {
      const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwibmFtZSI6IlRlc3QgVXNlciIsImlhdCI6MTYwOTQ2MzIwMCwiZXhwIjoxNjA5NDYzMjAwfQ.mock-signature';
      expect(service.isTokenExpired(expiredToken)).toBe(true);
    });

    it('should return false for valid token', () => {
      const validToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwibmFtZSI6IlRlc3QgVXNlciIsImlhdCI6MTYwOTQ2MzIwMCwiZXhwIjoxNzY3MTQzMjAwfQ.mock-signature';
      expect(service.isTokenExpired(validToken)).toBe(false);
    });
  });

  describe('validateTokenFormat', () => {
    it('should return true for valid JWT format', () => {
      const validToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwibmFtZSI6IlRlc3QgVXNlciJ9.mock-signature';
      expect(service.validateTokenFormat(validToken)).toBe(true);
    });

    it('should return false for invalid JWT format', () => {
      expect(service.validateTokenFormat('invalid-token')).toBe(false);
      expect(service.validateTokenFormat('')).toBe(false);
      expect(service.validateTokenFormat(null as any)).toBe(false);
    });
  });
});