import { createSelector } from '@ngrx/store';
import { AppState, CatalogFunctionDescriptor, CatalogNodeDescriptor, CatalogState } from '../app.state';

export const selectCatalogState = (state: AppState): CatalogState => state.catalog;

export const selectCatalogLoading = createSelector(
  selectCatalogState,
  (state: CatalogState) => state.isLoading
);

export const selectCatalogError = createSelector(
  selectCatalogState,
  (state: CatalogState) => state.error
);

export const selectCatalogLoadedAt = createSelector(
  selectCatalogState,
  (state: CatalogState) => state.loadedAt
);

export const selectCatalogNodeMap = createSelector(
  selectCatalogState,
  (state: CatalogState) => state.nodes
);

export const selectCatalogFunctionMap = createSelector(
  selectCatalogState,
  (state: CatalogState) => state.functions
);

export const selectCatalogNodes = createSelector(
  selectCatalogNodeMap,
  (nodes: Record<string, CatalogNodeDescriptor>) => Object.values(nodes)
);

export const selectCatalogFunctions = createSelector(
  selectCatalogFunctionMap,
  (functions: Record<string, CatalogFunctionDescriptor>) => Object.values(functions)
);

export const selectCatalogNodeIds = createSelector(
  selectCatalogNodeMap,
  (nodes: Record<string, CatalogNodeDescriptor>) => Object.keys(nodes)
);

export const selectCatalogFunctionIds = createSelector(
  selectCatalogFunctionMap,
  (functions: Record<string, CatalogFunctionDescriptor>) => Object.keys(functions)
);

export const selectCatalogNodeById = (id: string) => createSelector(
  selectCatalogNodeMap,
  (nodes: Record<string, CatalogNodeDescriptor>) => nodes[id]
);

export const selectCatalogFunctionById = (id: string) => createSelector(
  selectCatalogFunctionMap,
  (functions: Record<string, CatalogFunctionDescriptor>) => functions[id]
);
