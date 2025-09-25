import { createAction, props } from '@ngrx/store';
import { CatalogFunctionDescriptor, CatalogNodeDescriptor } from '../app.state';

export const loadCatalog = createAction(
  '[Catalog] Load Catalog',
  props<{ force?: boolean }>()
);

export const loadCatalogFromApi = createAction(
  '[Catalog] Load Catalog From API',
  props<{ reason?: string }>()
);

export const loadCatalogSuccess = createAction(
  '[Catalog] Load Catalog Success',
  props<{
    nodes: CatalogNodeDescriptor[];
    functions: CatalogFunctionDescriptor[];
    source: 'api' | 'cache';
    fetchedAt: number;
  }>()
);

export const loadCatalogFailure = createAction(
  '[Catalog] Load Catalog Failure',
  props<{ error: string }>()
);

export const ensureCatalogEntries = createAction(
  '[Catalog] Ensure Catalog Entries',
  props<{ nodeIds?: string[]; functionIds?: string[]; forceReload?: boolean }>()
);

export const clearCatalog = createAction('[Catalog] Clear Catalog');
