import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ApiService, Strategy, OptimizationResult } from '@core/services/api.service';
import { API_URL } from '@core/tokens';

describe('ApiService', () => {
  let service: ApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ApiService,
        { provide: API_URL, useValue: 'http://localhost:3000/api/v1' }
      ]
    });

    service = TestBed.inject(ApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    if (httpMock) {
      httpMock.verify();
    }
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getStrategies', () => {
    it('should return strategies', (done) => {
      const mockStrategies: Strategy[] = [
        {
          id: '1',
          name: 'Test Strategy',
          description: 'A test strategy',
          status: 'active',
          strategy_type: 'moving_average',
          performance: {
            totalPnL: 1000,
            winRate: 0.65,
            totalTrades: 50,
            maxDrawdown: 200,
            sharpeRatio: 1.5,
            startDate: '2024-01-01',
            endDate: '2024-01-31'
          },
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
          tags: ['test'],
          version: '1'
        }
      ];

      const mockResponse = mockStrategies;

      service.getStrategies().subscribe(response => {
        expect(response).toEqual(mockStrategies);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/v1/strategies');
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should handle error response', (done) => {
      spyOn(console, 'error');

      service.getStrategies().subscribe({
        next: () => fail('Should have failed'),
        error: (error) => {
          expect(error).toBeTruthy();
          done();
        }
      });

      const req = httpMock.expectOne('http://localhost:3000/api/v1/strategies');
      req.flush('Error', { status: 500, statusText: 'Server Error' });
    });
  });

  describe('createStrategy', () => {
    it('should create a strategy', (done) => {
      const newStrategy: Partial<Strategy> = {
        name: 'New Strategy',
        description: 'A new strategy',
        strategy_type: 'rsi_mean_reversion'
      };

      const mockResponse = { ...newStrategy, id: '1', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z', created_by: 'user1', version: '1' };

      service.createStrategy(newStrategy).subscribe(strategy => {
        expect(strategy.id).toBe('1');
        expect(strategy.name).toBe('New Strategy');
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/v1/strategies');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(newStrategy);
      req.flush(mockResponse);
    });
  });

  describe('createStrategyFromTemplate', () => {
    it('should call the template endpoint with name payload', (done) => {
      const mockResponse: Strategy = {
        id: 'template-copy',
        name: 'Template Copy',
        description: 'A generated strategy',
        status: 'draft',
        strategy_type: 'sma',
        performance: {
          totalPnL: 0,
          winRate: 0,
          totalTrades: 0,
          maxDrawdown: 0,
          sharpeRatio: 0,
          startDate: '2024-01-01',
          endDate: '2024-01-31'
        },
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        tags: [],
        version: '1',
      };

      service.createStrategyFromTemplate('tpl-1', 'Template Copy').subscribe(strategy => {
        expect(strategy).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/v1/strategies/templates/tpl-1');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ name: 'Template Copy' });
      req.flush(mockResponse);
    });
  });

  describe('getStrategy', () => {
    it('should return a specific strategy', (done) => {
      const mockStrategy: Strategy = {
        id: '1',
        name: 'Test Strategy',
        description: 'A test strategy',
        status: 'active',
        strategy_type: 'moving_average',
        performance: {
          totalPnL: 1000,
          winRate: 0.65,
          totalTrades: 50,
          maxDrawdown: 200,
          sharpeRatio: 1.5,
          startDate: '2024-01-01',
          endDate: '2024-01-31'
        },
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        tags: ['test'],
        version: '1'
      };

      const mockResponse = mockStrategy;

      service.getStrategy('1').subscribe(strategy => {
        expect(strategy).toEqual(mockStrategy);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/v1/strategies/1');
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });
  });

  describe('duplicateStrategy', () => {
    it('should post to the duplicate endpoint with the provided name', (done) => {
      const duplicateResponse: Strategy = {
        id: 'strategy-copy',
        name: 'Test Strategy (Copy)',
        description: 'A test strategy',
        status: 'active',
        strategy_type: 'moving_average',
        performance: {
          totalPnL: 1000,
          winRate: 0.65,
          totalTrades: 50,
          maxDrawdown: 200,
          sharpeRatio: 1.5,
          startDate: '2024-01-01',
          endDate: '2024-01-31'
        },
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        tags: ['test'],
        version: '1',
      };

      service.duplicateStrategy('strategy-1', 'Test Strategy (Copy)').subscribe(strategy => {
        expect(strategy).toEqual(duplicateResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/v1/strategies/strategy-1/duplicate');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ name: 'Test Strategy (Copy)' });
      req.flush(duplicateResponse);
    });
  });

  describe('saveFlow', () => {
    it('should save flow data', (done) => {
      const flowData = [
        {
          id: 'node1',
          type: 'data',
          position: { x: 100, y: 100 },
          data: { symbol: 'BTC' },
          connections: []
        }
      ];

      const mockResponse = { flowId: 'flow123' };

      service.saveFlow(flowData).subscribe(result => {
        expect(result.flowId).toBe('flow123');
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/v1/flows/save');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(flowData);
      req.flush(mockResponse);
    });
  });

  describe('validateStrategy', () => {
    const validationResponse = {
      is_valid: true,
      errors: [],
      warnings: ['Look at stop-loss tuning'],
      node_count: 4,
      connection_count: 3,
      complexity_score: 45
    };

    it('should post to the validation endpoint', (done) => {
      const payload = { canvas_data: { nodes: [], connections: [] } };

      service.validateStrategy('strategy-123', payload).subscribe(result => {
        expect(result).toEqual(validationResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/v1/strategies/strategy-123/validate');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(payload);
      req.flush(validationResponse);
    });

    it('should propagate http errors to the caller', (done) => {
      const payload = { canvas_data: { nodes: [], connections: [] } };
      service.validateStrategy('strategy-123', payload).subscribe({
        next: () => fail('Expected request to error'),
        error: error => {
          expect(error.status).toBe(503);
          expect(error.statusText).toBe('Service Unavailable');
          done();
        }
      });

      const req = httpMock.expectOne('http://localhost:3000/api/v1/strategies/strategy-123/validate');
      expect(req.request.method).toBe('POST');
      req.flush('offline', { status: 503, statusText: 'Service Unavailable' });
    });
  });
});
