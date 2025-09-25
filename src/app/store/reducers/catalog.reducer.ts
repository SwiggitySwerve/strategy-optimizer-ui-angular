import { createReducer, on } from '@ngrx/store';
import * as CatalogActions from '../actions/catalog.actions';
import { CatalogFunctionDescriptor, CatalogNodeDescriptor, CatalogState } from '../app.state';

export const initialCatalogState: CatalogState = {
  nodes: {},
  functions: {},
  isLoading: false,
  error: null,
  loadedAt: undefined,
  source: undefined
};

function indexNodes(nodes: CatalogNodeDescriptor[], previous: Record<string, CatalogNodeDescriptor>): Record<string, CatalogNodeDescriptor> {
  const next = { ...previous };
  for (const descriptor of nodes || []) {
    if (!descriptor) {
      continue;
    }
    const key = descriptor.id || descriptor.type;
    if (!key) {
      continue;
    }
    next[key] = descriptor;
  }
  return next;
}

function indexFunctions(
  functions: CatalogFunctionDescriptor[],
  previous: Record<string, CatalogFunctionDescriptor>
): Record<string, CatalogFunctionDescriptor> {
  const next = { ...previous };
  for (const descriptor of functions || []) {
    if (!descriptor) {
      continue;
    }
    const key = descriptor.id || descriptor.name;
    if (!key) {
      continue;
    }
    next[key] = descriptor;
  }
  return next;
}

export const catalogReducer = createReducer(
  initialCatalogState,
  on(CatalogActions.loadCatalog, (state) => ({
    ...state,
    isLoading: true,
    error: null
  })),
  on(CatalogActions.loadCatalogFromApi, (state) => ({
    ...state,
    isLoading: true,
    error: null
  })),
  on(CatalogActions.loadCatalogSuccess, (state, { nodes, functions, source, fetchedAt }) => ({
    ...state,
    nodes: indexNodes(nodes, state.nodes),
    functions: indexFunctions(functions, state.functions),
    isLoading: source === 'api' ? false : state.isLoading,
    loadedAt: source === 'api' ? fetchedAt : state.loadedAt ?? fetchedAt,
    error: null,
    source
  })),
  on(CatalogActions.loadCatalogFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error
  })),
  on(CatalogActions.clearCatalog, () => ({
    ...initialCatalogState
  }))
);
