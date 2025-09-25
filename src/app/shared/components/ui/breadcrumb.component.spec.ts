import { TestBed } from '@angular/core/testing';
import { BreadcrumbComponent } from './breadcrumb.component';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { BehaviorSubject, Subject, firstValueFrom, take } from 'rxjs';
import { Store } from '@ngrx/store';

describe('BreadcrumbComponent', () => {
  let routerEvents$: Subject<any>;
  let selectedStrategy$: BehaviorSubject<any>;
  let component: BreadcrumbComponent;

  beforeEach(() => {
    routerEvents$ = new Subject<any>();
    selectedStrategy$ = new BehaviorSubject<any>(null);

    const fakeActivatedTree = makeActivatedRouteTree({ id: 'a' });

    TestBed.configureTestingModule({
      imports: [BreadcrumbComponent],
      providers: [
        { provide: Router, useValue: { events: routerEvents$ } },
        { provide: ActivatedRoute, useValue: { root: fakeActivatedTree } },
        { provide: Store, useValue: { select: () => selectedStrategy$ } }
      ]
    });

    component = TestBed.createComponent(BreadcrumbComponent).componentInstance;
  });

  it('replaces \'Strategy\' breadcrumb with selected strategy name on /strategies/:id', async () => {
    // Emit selection and navigation
    selectedStrategy$.next({ id: 'a', name: 'Alpha Strategy' });
    routerEvents$.next(new NavigationEnd(1, '/strategies/a', '/strategies/a'));

    const crumbs = await firstValueFrom(component.breadcrumbs$.pipe(take(1)));
    const last = crumbs[crumbs.length - 1];
    expect(last.label).toBe('Alpha Strategy');
  });
});

// Helpers
function makeActivatedRouteTree(params: { id: string }) {
  const idNode: any = {
    snapshot: { routeConfig: { path: ':id' }, params },
    children: []
  };
  const strategiesNode: any = {
    snapshot: { routeConfig: { path: 'strategies' }, params: {} },
    children: [idNode]
  };
  const root: any = {
    snapshot: { routeConfig: { path: '' }, params: {} },
    children: [strategiesNode]
  };
  return root;
}




