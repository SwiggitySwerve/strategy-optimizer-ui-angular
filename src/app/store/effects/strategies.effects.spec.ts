import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, ReplaySubject, of, throwError } from 'rxjs';
import { StrategiesEffects } from './strategies.effects';
import * as StrategiesActions from '../actions/strategies.actions';
import { ApiService } from '../../core/services/api.service';
import { Router } from '@angular/router';
import { NodeFactoryService } from '../../features/strategy-builder/components/flow-canvas/services/node-factory.service';
import { StrategyOperationsService } from '../../features/strategy-builder/services/strategy-operations.service';

describe('StrategiesEffects', () => {
  let actions$: Observable<any>;
  let effects: StrategiesEffects;
  let api: jasmine.SpyObj<ApiService>;
  let router: jasmine.SpyObj<Router>;
  let nodeFactory: jasmine.SpyObj<NodeFactoryService>;
  let strategyOperations: jasmine.SpyObj<StrategyOperationsService>;
  let actionsSub: ReplaySubject<any>;

  beforeEach(() => {
    api = jasmine.createSpyObj<ApiService>('ApiService', ['getStrategies', 'getStrategy', 'createStrategy']);
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    nodeFactory = jasmine.createSpyObj<NodeFactoryService>('NodeFactoryService', ['hydrateNodes']);
    nodeFactory.hydrateNodes.and.callFake(nodes => nodes);
    strategyOperations = jasmine.createSpyObj<StrategyOperationsService>('StrategyOperationsService', ['saveStrategy']);
    strategyOperations.saveStrategy.and.returnValue(of({ success: true } as any));
    actionsSub = new ReplaySubject<any>(1);
    actions$ = actionsSub.asObservable();

    TestBed.configureTestingModule({
      providers: [
        StrategiesEffects,
        provideMockActions(() => actions$),
        { provide: ApiService, useValue: api },
        { provide: Router, useValue: router },
        { provide: NodeFactoryService, useValue: nodeFactory },
        { provide: StrategyOperationsService, useValue: strategyOperations }
      ]
    });

    effects = TestBed.inject(StrategiesEffects);
  });

  it('loadStrategies$ dispatches success on API success', (done) => {
    const payload = [
      {
        id: '1',
        name: 'S1',
        canvas_data: {
          nodes: [
            {
              id: 'node-1',
              type: 'data',
              position: { x: 10, y: 20 },
              data: { symbol: 'BTC/USD' }
            }
          ],
          connections: [
            {
              id: 'legacy-1',
              source_id: 'node-1',
              target: 'node-2',
              source_handle: 'output',
              targetHandle: 'input'
            }
          ],
          metadata: { zoom: 0.75 }
        },
        canvas_metadata: { viewport: { x: 1, y: 2 } }
      }
    ];
    api.getStrategies.and.returnValue(of(payload as any));
    actionsSub.next(StrategiesActions.loadStrategies({}));

    effects.loadStrategies$.subscribe(action => {
      expect(action.type).toBe(StrategiesActions.loadStrategiesSuccess.type);
      expect(nodeFactory.hydrateNodes).toHaveBeenCalledWith([
        jasmine.objectContaining({ id: 'node-1', type: 'data' })
      ]);

      const strategy = (action as any).strategies[0];
      expect(strategy.canvas_data.nodes.length).toBe(1);
      expect(strategy.canvas_data.connections[0]).toEqual(
        jasmine.objectContaining({
          id: 'legacy-1',
          source: 'node-1',
          target: 'node-2',
          sourceHandle: 'output',
          targetHandle: 'input'
        })
      );
      expect(strategy.canvas_data.metadata).toEqual({ zoom: 0.75, viewport: { x: 1, y: 2 } });
      expect(strategy.flow_data).toEqual(strategy.canvas_data);
      done();
    });
  });

  it('loadStrategies$ dispatches failure on API error', (done) => {
    api.getStrategies.and.returnValue(throwError(() => new Error('boom')));
    actionsSub.next(StrategiesActions.loadStrategies({}));

    effects.loadStrategies$.subscribe(action => {
      expect(action.type).toBe(StrategiesActions.loadStrategiesFailure.type);
      done();
    });
  });

  it('createStrategySuccess$ navigates to /strategies/:id', (done) => {
    const strategy: any = { id: 'abc', name: 'New' };
    actionsSub.next(StrategiesActions.createStrategySuccess({ strategy }));

    effects.createStrategySuccess$.subscribe(() => {
      expect(router.navigate).toHaveBeenCalledWith(['/strategies', 'abc']);
      done();
    });
  });
});


