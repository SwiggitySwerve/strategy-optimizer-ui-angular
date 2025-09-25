import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';

import { StrategyOperationsService } from './strategy-operations.service';
import { ApiService } from '../../../core/services/api.service';
import { InlineStatusService } from '../components/inline-indicators/inline-status.service';
import { API_URL } from '../../../core/tokens';
import { FlowConnection, FlowNode } from '../components/flow-canvas/canvas/flow-types';

describe('StrategyOperationsService', () => {
  let service: StrategyOperationsService;
  let httpMock: HttpTestingController;

  const inlineStatusStub = {
    currentStatus$: of(null),
    showStatus: jasmine.createSpy('showStatus'),
    dismissStatus: jasmine.createSpy('dismissStatus'),
    showSaveStatus: jasmine.createSpy('showSaveStatus'),
    showValidationError: jasmine.createSpy('showValidationError'),
    showSuccess: jasmine.createSpy('showSuccess'),
    showError: jasmine.createSpy('showError'),
    showWarning: jasmine.createSpy('showWarning')
  };

  function createSampleCanvas(): { nodes: FlowNode[]; connections: FlowConnection[]; metadata: Record<string, any> } {
    const nodes: FlowNode[] = [
      {
        id: 'node-1',
        type: 'data',
        position: { x: 0, y: 0 },
        data: { symbol: 'BTC' },
        label: 'Primary Price',
        connections: [],
        inputs: [
          {
            id: 'input-1',
            label: 'Input',
            type: 'input',
            required: true,
            diagnostics: [
              { id: 'strip-input', severity: 'error', message: 'Remove me' } as any
            ]
          }
        ],
        outputs: [
          {
            id: 'output-1',
            label: 'Output',
            type: 'output',
            diagnostics: [
              { id: 'strip-output', severity: 'warning', message: 'Remove me' } as any
            ]
          }
        ],
        selected: true,
        validationIssues: []
      }
    ];

    const connections: FlowConnection[] = [
      {
        id: 'connection-1',
        source: 'node-1',
        target: 'node-2',
        sourceHandle: 'output-1',
        targetHandle: 'input-2'
      }
    ];

    const metadata = { zoom: 1, layout: 'grid' };

    return { nodes, connections, metadata };
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        StrategyOperationsService,
        ApiService,
        { provide: API_URL, useValue: 'http://localhost:3000/api/v1' },
        { provide: InlineStatusService, useValue: inlineStatusStub },
        provideMockStore({})
      ]
    });

    service = TestBed.inject(StrategyOperationsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('maps server validation responses into validation results', (done) => {
    const { nodes, connections, metadata } = createSampleCanvas();

    service.validateStrategy('strategy-1', nodes, connections, metadata).subscribe(result => {
      expect(result.isValid).toBeFalse();
      expect(result.errors).toEqual(['Minor issue']);
      expect(result.warnings).toEqual(jasmine.arrayContaining(['Review threshold', 'Check config']));
      expect(result.warnings.length).toBe(2);
      expect(result.source).toBe('remote');
      expect(result.score).toBe(70);
      expect(result.diagnostics).toEqual([
        {
          id: 'diag-1',
          severity: 'warning',
          message: 'Check config',
          nodeId: 'node-1',
          handleId: 'input-1',
          handleType: 'input'
        }
      ]);
      expect(result.metadata).toEqual({ duration_ms: 120, engine: 'v2' });
      expect(result.infos.some(info => info.includes('Validated'))).toBeTrue();
      expect(result.infos.some(info => info.includes('Server metadata'))).toBeTrue();
      done();
    });

    const req = httpMock.expectOne('http://localhost:3000/api/v1/strategies/strategy-1/validate');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      canvas_data: {
        nodes: [
          {
            id: 'node-1',
            type: 'data',
            position: { x: 0, y: 0 },
            data: { symbol: 'BTC' },
            connections: [],
            label: 'Primary Price',
            inputs: [
              { id: 'input-1', label: 'Input', type: 'input', required: true }
            ],
            outputs: [
              { id: 'output-1', label: 'Output', type: 'output' }
            ]
          }
        ],
        connections: [
          {
            id: 'connection-1',
            source: 'node-1',
            target: 'node-2',
            sourceHandle: 'output-1',
            targetHandle: 'input-2'
          }
        ],
        metadata: { zoom: 1, layout: 'grid' }
      }
    });
    req.flush({
      is_valid: false,
      errors: ['Minor issue'],
      warnings: ['Review threshold'],
      node_count: 4,
      connection_count: 3,
      complexity_score: 20,
      diagnostics: [
        {
          id: 'diag-1',
          severity: 'warning',
          message: 'Check config',
          node_id: 'node-1',
          handle_id: 'input-1',
          handle_type: 'input'
        }
      ],
      metadata: { duration_ms: 120, engine: 'v2' }
    });
  });

  it('falls back to local heuristics on network failure', (done) => {
    const { nodes, connections, metadata } = createSampleCanvas();

    service.validateStrategy('strategy-2', nodes, connections, metadata).subscribe(result => {
      expect(result.source).toBe('local-fallback');
      expect(result.errors.some(error => error.includes('Required input "Input" on node "Primary Price" is not connected.'))).toBeTrue();
      expect(result.infos.some(info => info.includes('Remote validation service is unavailable'))).toBeTrue();
      done();
    });

    const req = httpMock.expectOne('http://localhost:3000/api/v1/strategies/strategy-2/validate');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      canvas_data: {
        nodes: [
          {
            id: 'node-1',
            type: 'data',
            position: { x: 0, y: 0 },
            data: { symbol: 'BTC' },
            connections: [],
            label: 'Primary Price',
            inputs: [
              { id: 'input-1', label: 'Input', type: 'input', required: true }
            ],
            outputs: [
              { id: 'output-1', label: 'Output', type: 'output' }
            ]
          }
        ],
        connections: [
          {
            id: 'connection-1',
            source: 'node-1',
            target: 'node-2',
            sourceHandle: 'output-1',
            targetHandle: 'input-2'
          }
        ],
        metadata: { zoom: 1, layout: 'grid' }
      }
    });
    req.error(new ProgressEvent('error'));
  });

  it('propagates non-network errors', (done) => {
    const { nodes, connections, metadata } = createSampleCanvas();

    service.validateStrategy('strategy-3', nodes, connections, metadata).subscribe({
      next: () => fail('Expected request to error'),
      error: error => {
        expect(error.status).toBe(400);
        expect(error.statusText).toBe('Bad Request');
        done();
      }
    });

    const req = httpMock.expectOne('http://localhost:3000/api/v1/strategies/strategy-3/validate');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      canvas_data: {
        nodes: [
          {
            id: 'node-1',
            type: 'data',
            position: { x: 0, y: 0 },
            data: { symbol: 'BTC' },
            connections: [],
            label: 'Primary Price',
            inputs: [
              { id: 'input-1', label: 'Input', type: 'input', required: true }
            ],
            outputs: [
              { id: 'output-1', label: 'Output', type: 'output' }
            ]
          }
        ],
        connections: [
          {
            id: 'connection-1',
            source: 'node-1',
            target: 'node-2',
            sourceHandle: 'output-1',
            targetHandle: 'input-2'
          }
        ],
        metadata: { zoom: 1, layout: 'grid' }
      }
    });
    req.flush({ message: 'bad request' }, { status: 400, statusText: 'Bad Request' });
  });

  it('uses local validation when no strategy id is provided', (done) => {
    const { nodes, connections, metadata } = createSampleCanvas();

    service.validateStrategy(null, nodes, connections, metadata).subscribe(result => {
      expect(result.source).toBe('local');
      expect(result.infos.some(info => info.includes('server-side validation'))).toBeTrue();
      expect(result.metadata).toEqual(metadata);
      done();
    });

    httpMock.expectNone(req => req.url.includes('/validate'));
  });
});
