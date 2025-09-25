import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of, throwError } from 'rxjs';
import { StrategyStateService, StrategyMetadata } from './strategy-state.service';
import { ApiService } from '../../../core/services/api.service';
import { Store } from '@ngrx/store';
import { AppState } from '../../../store/app.state';

describe('StrategyStateService', () => {
  let service: StrategyStateService;
  let apiServiceSpy: jasmine.SpyObj<ApiService>;
  let storeSpy: jasmine.SpyObj<Store<AppState>>;

  beforeEach(() => {
    apiServiceSpy = jasmine.createSpyObj<ApiService>('ApiService', [
      'getStrategy',
      'getStrategyCanvas',
      'updateStrategy',
      'createStrategy',
      'deleteStrategy'
    ]);

    storeSpy = jasmine.createSpyObj<Store<AppState>>('Store', ['dispatch', 'select']);
    storeSpy.select.and.returnValue(of(null));

    TestBed.configureTestingModule({
      providers: [
        StrategyStateService,
        { provide: ApiService, useValue: apiServiceSpy },
        { provide: Store, useValue: storeSpy }
      ]
    });

    service = TestBed.inject(StrategyStateService);
  });

  describe('loadStrategyFromAPI', () => {
    it('uses canvas data from the canvas endpoint when available', async () => {
      const apiStrategy = {
        id: 'strategy-1',
        name: 'Strategy',
        canvas_metadata: { zoom: 1, viewport: { x: 10, y: 20 } }
      } as Partial<StrategyMetadata> & { id: string; name: string };

      const canvasNodes = [
        { id: 'node-1', type: 'data', position: { x: 0, y: 0 }, data: { label: 'Root' } },
        { id: 'node-2', type: 'indicator', position: { x: 200, y: 0 }, data: { label: 'Indicator' } }
      ];
      const canvasConnections = [
        { id: 'edge-1', source: 'node-1', target: 'node-2', sourceHandle: 'out:default', targetHandle: 'in:input' }
      ];

      apiServiceSpy.getStrategy.and.returnValue(of(apiStrategy as any));
      apiServiceSpy.getStrategyCanvas.and.returnValue(of({
        nodes: canvasNodes,
        connections: canvasConnections,
        metadata: { zoom: 2, showDataPins: true }
      }));

      const result = await firstValueFrom(service.loadStrategyFromAPI('strategy-1'));

      expect(apiServiceSpy.getStrategy).toHaveBeenCalledWith('strategy-1');
      expect(apiServiceSpy.getStrategyCanvas).toHaveBeenCalledWith('strategy-1');
      expect(result.nodes.map(node => node.id)).toEqual(['node-1', 'node-2']);
      expect(result.connections[0].source).toBe('node-1');
      expect(result.connections[0].target).toBe('node-2');
      expect(result.strategy.canvas_metadata).toEqual(jasmine.objectContaining({
        zoom: 2,
        viewport: { x: 10, y: 20 },
        showDataPins: true
      }));

      const state = service.getCurrentState();
      expect(state.nodes.length).toBe(2);
      expect(state.connections.length).toBe(1);
    });

    it('falls back to strategy canvas data when the canvas endpoint fails', async () => {
      const fallbackNodes = [
        { id: 'base-1', type: 'data', position: { x: 5, y: 5 }, data: { label: 'Base Node' } },
        { id: 'base-2', type: 'indicator', position: { x: 205, y: 5 }, data: { label: 'Base Indicator' } }
      ];
      const fallbackConnections = [
        { id: 'base-edge', source: 'base-1', target: 'base-2', sourceHandle: 'output', targetHandle: 'input' }
      ];

      const apiStrategy = {
        id: 'strategy-2',
        name: 'Strategy 2',
        canvas_data: { nodes: fallbackNodes, connections: fallbackConnections },
        canvas_metadata: { zoom: 1.5, viewport: { x: 30, y: 45 } }
      } as Partial<StrategyMetadata> & { id: string; name: string };

      apiServiceSpy.getStrategy.and.returnValue(of(apiStrategy as any));
      apiServiceSpy.getStrategyCanvas.and.returnValue(throwError(() => new Error('Network error')));

      const result = await firstValueFrom(service.loadStrategyFromAPI('strategy-2'));

      expect(apiServiceSpy.getStrategy).toHaveBeenCalledWith('strategy-2');
      expect(apiServiceSpy.getStrategyCanvas).toHaveBeenCalledWith('strategy-2');
      expect(result.nodes.map(node => node.id)).toEqual(['base-1', 'base-2']);
      expect(result.connections[0].source).toBe('base-1');
      expect(result.connections[0].target).toBe('base-2');
      expect(result.strategy.canvas_metadata).toEqual(jasmine.objectContaining({ zoom: 1.5 }));

      const state = service.getCurrentState();
      expect(state.nodes.map(node => node.id)).toEqual(['base-1', 'base-2']);
      expect(state.connections[0].target).toBe('base-2');
    });
  });

  describe('Import strategy', () => {
    it('normalizes API-shaped canvas payloads before loading state', () => {
      const importPayload = {
        metadata: {
          id: 'legacy-strategy',
          name: 'Legacy Strategy',
          description: 'Legacy format payload',
          tags: ['legacy'],
          category: 'custom',
          author: 'Tester',
          version: '1.0.0',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isValid: true,
          validationScore: 80,
          permissions: {
            isPublic: false,
            allowedUsers: [],
            canEdit: true,
            canDelete: true
          },
          statistics: {
            nodeCount: 0,
            connectionCount: 0,
            complexityScore: 0,
            estimatedExecutionTime: 0
          }
        },
        nodes: [
          {
            id: 'source-node',
            type: 'data',
            position: { x: '25', y: 10 },
            data: {
              label: 'Source',
              nodeType: 'price-data',
              parameters: { symbol: 'BTCUSD' },
              outputs: [
                { id: 'out-1', name: 'Output', type: 'number', required: true }
              ]
            }
          },
          {
            id: 'target-node',
            type: 'indicator',
            position: { x: 160, y: 10 },
            data: {
              label: 'Target',
              nodeType: 'sma',
              parameters: { period: 20 },
              inputs: [
                { id: 'in-1', name: 'Input', type: 'number', required: true }
              ]
            }
          }
        ],
        connections: [
          { id: 'edge-1', source: 'source-node', target: 'target-node', sourceHandle: 'out-1', targetHandle: 'in-1' }
        ],
        canvasMetadata: {
          zoom: 1.5,
          viewport: { x: 10, y: 20 }
        }
      };

      const result = service.importStrategy(JSON.stringify(importPayload));

      expect(result.nodes.length).toBe(2);
      expect(result.connections.length).toBe(1);
      expect(result.connections[0]).toEqual(jasmine.objectContaining({
        id: 'edge-1',
        source: 'source-node',
        target: 'target-node',
        sourceHandle: 'out-1',
        targetHandle: 'in-1'
      }));
      expect(result.metadata).toEqual(importPayload.canvasMetadata);

      const stateNodes = service.getNodes();
      expect(stateNodes[0]?.position.x).toBe(25);

      const stateConnections = service.getConnections();
      expect(stateConnections[0]).toEqual(jasmine.objectContaining({
        source: 'source-node',
        target: 'target-node'
      }));
    });
  });
});
