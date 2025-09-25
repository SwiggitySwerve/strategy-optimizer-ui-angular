import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { EMPTY, forkJoin, from, of } from 'rxjs';
import { catchError, mergeMap, switchMap, withLatestFrom } from 'rxjs/operators';

import * as CatalogActions from '../actions/catalog.actions';
import * as CatalogSelectors from '../selectors/catalog.selectors';
import { ApiService } from '../../core/services/api.service';
import { CatalogStorageService } from '../../core/services/catalog-storage.service';
import { AppState } from '../app.state';

@Injectable()
export class CatalogEffects {
  private readonly actions$ = inject(Actions);
  private readonly apiService = inject(ApiService);
  private readonly storage = inject(CatalogStorageService);
  private readonly store = inject(Store<AppState>);

  loadCatalog$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CatalogActions.loadCatalog),
      mergeMap(({ force }) =>
        from(this.storage.load()).pipe(
          mergeMap(snapshot => {
            const actions: Array<
              ReturnType<typeof CatalogActions.loadCatalogSuccess> |
              ReturnType<typeof CatalogActions.loadCatalogFromApi>
            > = [];

            if (snapshot && !force) {
              actions.push(
                CatalogActions.loadCatalogSuccess({
                  nodes: snapshot.nodes ?? [],
                  functions: snapshot.functions ?? [],
                  source: 'cache',
                  fetchedAt: snapshot.updatedAt
                })
              );
            }

            const shouldFetch = force || !snapshot || this.isStale(snapshot.updatedAt);
            if (shouldFetch) {
              actions.push(CatalogActions.loadCatalogFromApi({ reason: force ? 'force' : snapshot ? 'stale' : 'missing' }));
            }

            if (actions.length === 0) {
              return EMPTY;
            }

            return of(...actions);
          }),
          catchError(() => of(CatalogActions.loadCatalogFromApi({ reason: 'cache-error' })))
        )
      )
    )
  );

  loadCatalogFromApi$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CatalogActions.loadCatalogFromApi),
      mergeMap(() =>
        forkJoin({
          nodes: this.apiService.getStrategyNodesCatalog(),
          functions: this.apiService.getStrategyFunctionsCatalog()
        }).pipe(
          switchMap(({ nodes, functions }) => {
            const snapshot = {
              nodes: nodes ?? [],
              functions: functions ?? [],
              updatedAt: Date.now()
            };
            return from(this.storage.save(snapshot)).pipe(
              switchMap(() =>
                of(
                  CatalogActions.loadCatalogSuccess({
                    nodes: snapshot.nodes,
                    functions: snapshot.functions,
                    source: 'api',
                    fetchedAt: snapshot.updatedAt
                  })
                )
              )
            );
          }),
          catchError(error => of(CatalogActions.loadCatalogFailure({ error: this.extractErrorMessage(error) })))
        )
      )
    )
  );

  ensureCatalogEntries$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CatalogActions.ensureCatalogEntries),
      withLatestFrom(
        this.store.select(CatalogSelectors.selectCatalogNodeMap),
        this.store.select(CatalogSelectors.selectCatalogFunctionMap)
      ),
      mergeMap(([{ nodeIds = [], functionIds = [], forceReload }, nodeMap, functionMap]) => {
        const missingNodes = this.findMissing(nodeIds, nodeMap);
        const missingFunctions = this.findMissing(functionIds, functionMap);

        if (forceReload || missingNodes.length > 0 || missingFunctions.length > 0) {
          return of(CatalogActions.loadCatalog({ force: true }));
        }

        return EMPTY;
      })
    )
  );

  private isStale(timestamp?: number): boolean {
    if (!timestamp) {
      return true;
    }
    const twentyFourHours = 24 * 60 * 60 * 1000;
    return Date.now() - timestamp > twentyFourHours;
  }

  private findMissing<T>(ids: (string | null | undefined)[], map: Record<string, T>): string[] {
    return (ids || [])
      .map(id => id ?? '')
      .filter(id => !!id && !map[id]);
  }

  private extractErrorMessage(error: any): string {
    if (error?.message) {
      return error.message;
    }
    if (typeof error === 'string') {
      return error;
    }
    if (error?.error?.message) {
      return error.error.message;
    }
    return 'Failed to load catalog';
  }
}
