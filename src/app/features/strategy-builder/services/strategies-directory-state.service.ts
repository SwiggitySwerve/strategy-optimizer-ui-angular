import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest } from 'rxjs';
import { map, distinctUntilChanged } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { AppState, Strategy } from '../../../store/app.state';
import * as StrategiesSelectors from '../../../store/selectors/strategies.selectors';

export interface DirectoryFilters {
  searchQuery: string;
  sortBy: 'name' | 'created' | 'updated' | 'type';
  selectedTags: string[];
}

export interface DirectoryPagination {
  currentPage: number;
  pageSize: number;
  pageSizeOptions: number[];
}

export interface DirectoryState {
  allStrategies: Strategy[];
  filteredStrategies: Strategy[];
  paginatedStrategies: Strategy[];
  availableTags: string[];
  filters: DirectoryFilters;
  pagination: DirectoryPagination;
  openMenuStrategyId: string | null;
  isLoading: boolean;
  error: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class StrategiesDirectoryStateService {
  private store = inject(Store<AppState>);
  
  private state$ = new BehaviorSubject<DirectoryState>({
    allStrategies: [],
    filteredStrategies: [],
    paginatedStrategies: [],
    availableTags: [],
    filters: {
      searchQuery: '',
      sortBy: 'name',
      selectedTags: []
    },
    pagination: {
      currentPage: 1,
      pageSize: 12,
      pageSizeOptions: [12, 24, 48]
    },
    openMenuStrategyId: null,
    isLoading: false,
    error: null
  });

  // Public observables
  get state(): Observable<DirectoryState> {
    return this.state$.asObservable();
  }

  get allStrategies(): Observable<Strategy[]> {
    return this.state$.pipe(
      map(state => state.allStrategies),
      distinctUntilChanged()
    );
  }

  get filteredStrategies(): Observable<Strategy[]> {
    return this.state$.pipe(
      map(state => state.filteredStrategies),
      distinctUntilChanged()
    );
  }

  get paginatedStrategies(): Observable<Strategy[]> {
    return this.state$.pipe(
      map(state => state.paginatedStrategies),
      distinctUntilChanged()
    );
  }

  get availableTags(): Observable<string[]> {
    return this.state$.pipe(
      map(state => state.availableTags),
      distinctUntilChanged()
    );
  }

  get filters(): Observable<DirectoryFilters> {
    return this.state$.pipe(
      map(state => state.filters),
      distinctUntilChanged()
    );
  }

  get pagination(): Observable<DirectoryPagination> {
    return this.state$.pipe(
      map(state => state.pagination),
      distinctUntilChanged()
    );
  }

  get openMenuStrategyId(): Observable<string | null> {
    return this.state$.pipe(
      map(state => state.openMenuStrategyId),
      distinctUntilChanged()
    );
  }

  get isLoading(): Observable<boolean> {
    return this.state$.pipe(
      map(state => state.isLoading),
      distinctUntilChanged()
    );
  }

  get error(): Observable<string | null> {
    return this.state$.pipe(
      map(state => state.error),
      distinctUntilChanged()
    );
  }

  get currentState(): DirectoryState {
    return this.state$.value;
  }

  // State management methods
  setAllStrategies(strategies: Strategy[]): void {
    this.updateState({ allStrategies: strategies });
    this.recomputeAvailableTags();
    this.applyFiltersAndSorting();
  }

  setSearchQuery(query: string): void {
    this.updateState({
      filters: { ...this.currentState.filters, searchQuery: query }
    });
    this.applyFiltersAndSorting();
  }

  setSortBy(sortBy: 'name' | 'created' | 'updated' | 'type'): void {
    this.updateState({
      filters: { ...this.currentState.filters, sortBy }
    });
    this.applyFiltersAndSorting();
  }

  setSelectedTags(tags: string[]): void {
    this.updateState({
      filters: { ...this.currentState.filters, selectedTags: tags }
    });
    this.applyFiltersAndSorting();
  }

  toggleTag(tag: string): void {
    const currentTags = this.currentState.filters.selectedTags;
    const idx = currentTags.indexOf(tag);
    let newTags: string[];
    
    if (idx >= 0) {
      newTags = currentTags.filter(t => t !== tag);
    } else {
      newTags = [...currentTags, tag];
    }
    
    this.setSelectedTags(newTags);
  }

  clearTagFilters(): void {
    this.setSelectedTags([]);
  }

  setCurrentPage(page: number): void {
    this.updateState({
      pagination: { ...this.currentState.pagination, currentPage: page }
    });
    this.updatePagination();
  }

  setPageSize(pageSize: number): void {
    this.updateState({
      pagination: { ...this.currentState.pagination, pageSize, currentPage: 1 }
    });
    this.updatePagination();
  }

  setOpenMenuStrategyId(strategyId: string | null): void {
    this.updateState({ openMenuStrategyId: strategyId });
  }

  setLoadingState(isLoading: boolean): void {
    this.updateState({ isLoading });
  }

  setError(error: string | null): void {
    this.updateState({ error });
  }

  // Computed properties
  get hasMore(): boolean {
    const currentState = this.currentState;
    return currentState.filteredStrategies.length > currentState.pagination.currentPage * currentState.pagination.pageSize;
  }

  get totalPages(): number {
    const currentState = this.currentState;
    const total = currentState.filteredStrategies.length;
    return Math.max(1, Math.ceil(total / currentState.pagination.pageSize));
  }

  get totalStrategies(): number {
    return this.currentState.allStrategies.length;
  }

  get filteredCount(): number {
    return this.currentState.filteredStrategies.length;
  }

  // Filtering and sorting logic
  private applyFiltersAndSorting(): void {
    const currentState = this.currentState;
    const query = currentState.filters.searchQuery.trim().toLowerCase();
    const activeTags = new Set(currentState.filters.selectedTags);

    // Filter strategies
    let filtered = currentState.allStrategies.filter((strategy: Strategy) => {
      const matchesQuery = !query || 
        strategy.name.toLowerCase().includes(query) || 
        (strategy.description || '').toLowerCase().includes(query);
      
      const matchesTags = activeTags.size === 0 || 
        (strategy.tags || []).some(tag => activeTags.has(tag));
      
      return matchesQuery && matchesTags;
    });

    // Sort strategies
    filtered = filtered.sort((a: Strategy, b: Strategy) => {
      switch (currentState.filters.sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'created':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'updated':
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        case 'type':
          return (a.strategy_type || '').localeCompare(b.strategy_type || '');
        default:
          return 0;
      }
    });

    this.updateState({
      filteredStrategies: filtered,
      pagination: { ...currentState.pagination, currentPage: 1 }
    });
    this.updatePagination();
  }

  private updatePagination(): void {
    const currentState = this.currentState;
    const end = currentState.pagination.currentPage * currentState.pagination.pageSize;
    const paginated = currentState.filteredStrategies.slice(0, end);
    
    this.updateState({ paginatedStrategies: paginated });
  }

  private recomputeAvailableTags(): void {
    const currentState = this.currentState;
    const tagSet = new Set<string>();
    
    currentState.allStrategies.forEach(strategy => {
      (strategy.tags || []).forEach(tag => tagSet.add(tag));
    });
    
    const availableTags = Array.from(tagSet).sort((a, b) => a.localeCompare(b));
    this.updateState({ availableTags });
  }

  // Pagination methods
  loadMore(): void {
    if (!this.hasMore) return;
    
    const currentState = this.currentState;
    this.updateState({
      pagination: { ...currentState.pagination, currentPage: currentState.pagination.currentPage + 1 }
    });
    this.updatePagination();
  }

  nextPage(): void {
    this.loadMore();
  }

  prevPage(): void {
    const currentState = this.currentState;
    if (currentState.pagination.currentPage > 1) {
      this.updateState({
        pagination: { ...currentState.pagination, currentPage: currentState.pagination.currentPage - 1 }
      });
      this.updatePagination();
    }
  }

  // Utility methods
  private updateState(updates: Partial<DirectoryState>): void {
    const currentState = this.currentState;
    this.state$.next({ ...currentState, ...updates });
  }

  // Reset state
  resetState(): void {
    this.state$.next({
      allStrategies: [],
      filteredStrategies: [],
      paginatedStrategies: [],
      availableTags: [],
      filters: {
        searchQuery: '',
        sortBy: 'name',
        selectedTags: []
      },
      pagination: {
        currentPage: 1,
        pageSize: 12,
        pageSizeOptions: [12, 24, 48]
      },
      openMenuStrategyId: null,
      isLoading: false,
      error: null
    });
  }

  // Search and filter helpers
  isTagSelected(tag: string): boolean {
    return this.currentState.filters.selectedTags.includes(tag);
  }

  getFilterSummary(): {
    hasActiveFilters: boolean;
    searchActive: boolean;
    tagsActive: boolean;
    filterCount: number;
  } {
    const currentState = this.currentState;
    const hasSearch = currentState.filters.searchQuery.trim().length > 0;
    const hasTags = currentState.filters.selectedTags.length > 0;
    const filterCount = (hasSearch ? 1 : 0) + currentState.filters.selectedTags.length;

    return {
      hasActiveFilters: hasSearch || hasTags,
      searchActive: hasSearch,
      tagsActive: hasTags,
      filterCount
    };
  }

  clearAllFilters(): void {
    this.updateState({
      filters: {
        searchQuery: '',
        sortBy: 'name',
        selectedTags: []
      }
    });
    this.applyFiltersAndSorting();
  }
}
