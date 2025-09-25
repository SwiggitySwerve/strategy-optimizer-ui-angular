import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HTTP_INTERCEPTORS, HttpClient } from '@angular/common/http';
import { AuthInterceptor } from './auth.interceptor';
import { AuthService } from '../services/auth.service';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';

describe('AuthInterceptor', () => {
  let httpClient: HttpClient;
  let httpMock: HttpTestingController;
  let mockAuthService: any;

  beforeEach(() => {
    try {
      TestBed.initTestEnvironment(BrowserDynamicTestingModule, platformBrowserDynamicTesting());
    } catch (error) {
      // Ignore error if already initialized
    }

    mockAuthService = {
      getToken: jasmine.createSpy()
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
        { provide: AuthService, useValue: mockAuthService }
      ]
    });

    httpClient = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should add authorization header when token exists', () => {
    const testToken = 'mock-jwt-token';
    mockAuthService.getToken.and.returnValue(testToken);

    httpClient.get('/api/test').subscribe();

    const req = httpMock.expectOne('/api/test');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${testToken}`);
    expect(req.request.headers.get('Content-Type')).toBe('application/json');
    expect(req.request.headers.get('Accept')).toBe('application/json');
    expect(req.request.headers.get('X-Requested-With')).toBe('XMLHttpRequest');
  });

  it('should not add authorization header when no token exists', () => {
    mockAuthService.getToken.and.returnValue(null);

    httpClient.get('/api/test').subscribe();

    const req = httpMock.expectOne('/api/test');
    expect(req.request.headers.get('Authorization')).toBeNull();
    expect(req.request.headers.get('Content-Type')).toBe('application/json');
    expect(req.request.headers.get('Accept')).toBe('application/json');
  });

  it('should preserve existing headers', () => {
    const testToken = 'mock-jwt-token';
    mockAuthService.getToken.and.returnValue(testToken);

    httpClient.get('/api/test', {
      headers: {
        'Custom-Header': 'custom-value',
        'Another-Header': 'another-value'
      }
    }).subscribe();

    const req = httpMock.expectOne('/api/test');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${testToken}`);
    expect(req.request.headers.get('Custom-Header')).toBe('custom-value');
    expect(req.request.headers.get('Another-Header')).toBe('another-value');
    expect(req.request.headers.get('Content-Type')).toBe('application/json');
  });

  it('should handle POST requests', () => {
    const testToken = 'mock-jwt-token';
    const testData = { name: 'Test' };
    mockAuthService.getToken.and.returnValue(testToken);

    httpClient.post('/api/test', testData).subscribe();

    const req = httpMock.expectOne('/api/test');
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${testToken}`);
    expect(req.request.headers.get('Content-Type')).toBe('application/json');
    expect(req.request.body).toEqual(testData);
  });

  it('should handle PUT requests', () => {
    const testToken = 'mock-jwt-token';
    const testData = { name: 'Updated Test' };
    mockAuthService.getToken.and.returnValue(testToken);

    httpClient.put('/api/test/1', testData).subscribe();

    const req = httpMock.expectOne('/api/test/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${testToken}`);
    expect(req.request.body).toEqual(testData);
  });

  it('should handle DELETE requests', () => {
    const testToken = 'mock-jwt-token';
    mockAuthService.getToken.and.returnValue(testToken);

    httpClient.delete('/api/test/1').subscribe();

    const req = httpMock.expectOne('/api/test/1');
    expect(req.request.method).toBe('DELETE');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${testToken}`);
  });

  it('should handle requests with different content types', () => {
    const testToken = 'mock-jwt-token';
    mockAuthService.getToken.and.returnValue(testToken);

    httpClient.get('/api/test', {
      headers: {
        'Content-Type': 'application/xml'
      }
    }).subscribe();

    const req = httpMock.expectOne('/api/test');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${testToken}`);
    expect(req.request.headers.get('Content-Type')).toBe('application/xml'); // Should preserve original
    expect(req.request.headers.get('Accept')).toBe('application/json');
  });

  it("should handle API endpoints that don't need authentication", () => {
    mockAuthService.getToken.and.returnValue('mock-token');

    // Test various API endpoints
    httpClient.get('/api/public/data').subscribe();
    httpClient.get('/api/health').subscribe();
    httpClient.get('/api/status').subscribe();

    const req1 = httpMock.expectOne('/api/public/data');
    expect(req1.request.headers.get('Authorization')).toBe('Bearer mock-token');

    const req2 = httpMock.expectOne('/api/health');
    expect(req2.request.headers.get('Authorization')).toBe('Bearer mock-token');

    const req3 = httpMock.expectOne('/api/status');
    expect(req3.request.headers.get('Authorization')).toBe('Bearer mock-token');
  });

  it('should handle external API calls', () => {
    const testToken = 'mock-jwt-token';
    mockAuthService.getToken.and.returnValue(testToken);

    httpClient.get('https://api.external-service.com/data').subscribe();

    const req = httpMock.expectOne('https://api.external-service.com/data');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${testToken}`);
    expect(req.request.headers.get('Content-Type')).toBe('application/json');
  });

  it('should handle empty token gracefully', () => {
    mockAuthService.getToken.and.returnValue('');

    httpClient.get('/api/test').subscribe();

    const req = httpMock.expectOne('/api/test');
    expect(req.request.headers.get('Authorization')).toBeNull();
    expect(req.request.headers.get('Content-Type')).toBe('application/json');
  });

  it('should handle undefined token gracefully', () => {
    mockAuthService.getToken.and.returnValue(undefined);

    httpClient.get('/api/test').subscribe();

    const req = httpMock.expectOne('/api/test');
    expect(req.request.headers.get('Authorization')).toBeNull();
    expect(req.request.headers.get('Content-Type')).toBe('application/json');
  });
});