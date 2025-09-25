import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil, map } from 'rxjs';
import { Store } from '@ngrx/store';

// Shared Module
import { SharedModule } from '../../../shared/shared.module';

// Store
import * as StrategiesActions from '../../../store/actions/strategies.actions';
import * as StrategiesSelectors from '../../../store/selectors/strategies.selectors';
import { AppState, Strategy } from '../../../store/app.state';

// Components
import { StrategyCardComponent } from './strategy-card.component';
import { StrategySearchBarComponent } from './strategy-search-bar.component';

// New focused services
import { StrategiesDirectoryStateService } from '../services/strategies-directory-state.service';
import { StrategiesDirectoryOperationsService } from '../services/strategies-directory-operations.service';

@Component({
  selector: 'app-strategies-directory',
  standalone: true,
  imports: [
    CommonModule,
    SharedModule,
    StrategyCardComponent,
    StrategySearchBarComponent
  ],
  template: `
    <div class="strategies-directory-container">
      <!-- Main Content Area (global header already renders breadcrumbs) -->
      <div class="directory-main">
        <!-- Directory Content -->
        <div class="directory-content">
          <!-- Header Actions -->
          <app-strategy-search-bar
            [searchQuery]="(stateService.filters | async)?.searchQuery || ''"
            [sortBy]="(stateService.filters | async)?.sortBy || 'name'"
            (searchQueryChange)="onSearchQueryChange($event)"
            (sortByChange)="onSortByChange($event)"
            (createStrategy)="navigateToNewStrategy()"
          ></app-strategy-search-bar>

          <!-- Loading State -->
          <div class="loading-state" *ngIf="stateService.isLoading | async">
            <div class="strategy-grid">
              <!-- Create card skeleton -->
              <div class="strategy-card create-card disabled">
                <div class="create-card-content">
                  <div class="create-icon"><i class="pi pi-plus"></i></div>
                  <div class="create-title">Create New Strategy</div>
                  <div class="create-subtitle">Start from scratch</div>
                </div>
              </div>

              <!-- Card skeletons to match page size -->
              <div class="skeleton-card" *ngFor="let i of skeletonItems">
                <div class="skeleton-header"></div>
                <div class="skeleton-body">
                  <div class="skeleton-line title"></div>
                  <div class="skeleton-line"></div>
                  <div class="skeleton-line short"></div>
                </div>
                <div class="skeleton-footer"></div>
              </div>
            </div>
          </div>

          <!-- Error State -->
          <div class="error-state" *ngIf="showError$ | async">
            <div class="error-icon">
              <i class="pi pi-exclamation-triangle"></i>
            </div>
            <h3>Failed to Load Strategies</h3>
            <p>{{ stateService.error | async }}</p>
          </div>

          <!-- Strategy Grid -->
          <div class="strategy-grid" *ngIf="(stateService.paginatedStrategies | async)?.length > 0">
            <!-- Always-visible Create New Strategy card -->
            <div
              class="strategy-card create-card"
              (click)="navigateToNewStrategy()"
              (keyup.enter)="navigateToNewStrategy()"
              (keyup.space)="navigateToNewStrategy()"
              tabindex="0"
              role="button"
              aria-label="Create New Strategy"
            >
              <div class="create-card-content">
                <div class="create-icon"><i class="pi pi-plus"></i></div>
                <div class="create-title">Create New Strategy</div>
                <div class="create-subtitle">Start from scratch</div>
              </div>
            </div>

            <app-strategy-card
              *ngFor="let strategy of stateService.paginatedStrategies | async"
              [strategy]="strategy"
              [showMenu]="(stateService.openMenuStrategyId | async) === strategy.id"
              (cardClick)="openStrategy(strategy)"
              (duplicate)="duplicateStrategy($event.event, $event.strategy)"
              (delete)="deleteStrategy($event.event, $event.strategy)"
              (menuToggle)="toggleCardMenu(strategy.id, $event)"
            ></app-strategy-card>
          </div>

          <!-- Load More -->
          <div class="load-more-bar" *ngIf="(stateService.paginatedStrategies | async)?.length > 0 && stateService.hasMore">
            <button class="btn btn-secondary" (click)="loadMore()">
              Load more
            </button>
          </div>

          <!-- Empty State: show a single Create New Strategy card in grid -->
          <div class="strategy-grid" *ngIf="(stateService.paginatedStrategies | async)?.length === 0">
            <div
              class="strategy-card create-card"
              (click)="navigateToNewStrategy()"
              (keyup.enter)="navigateToNewStrategy()"
              (keyup.space)="navigateToNewStrategy()"
              tabindex="0"
              role="button"
              aria-label="Create New Strategy"
            >
              <div class="create-card-content">
                <div class="create-icon"><i class="pi pi-plus"></i></div>
                <div class="create-title">Create New Strategy</div>
                <div class="create-subtitle">Start from scratch</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .strategies-directory-container {
      height: 100vh;
      display: flex;
      flex-direction: column;
      background: var(--theme-bg-primary);
    }

    .directory-main {
      flex: 1;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    .directory-content {
      flex: 1;
      overflow-y: auto;
      padding: var(--space-4);
    }

    /* Loading and Error States */
    .error-state {
      text-align: center;
      padding: var(--space-8);
      color: var(--theme-text-secondary);
    }

    .loading-icon,
    .error-icon {
      font-size: 64px;
      margin-bottom: var(--space-4);
    }

    .loading-icon {
      color: var(--primary-600);
    }

    .error-icon {
      color: var(--danger-600);
    }

    .loading-state h3,
    .error-state h3 {
      margin: 0 0 var(--space-2) 0;
      color: var(--theme-text-primary);
    }

    .loading-state p,
    .error-state p {
      margin: 0 0 var(--space-4) 0;
      font-size: var(--font-size-sm);
    }

    /* Strategy Grid */
    .strategy-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: var(--space-4);
      padding: var(--space-4);
      align-items: start;
      max-width: 1400px;
      margin: 0 auto;
    }

    /* Ensure consistent card heights */
    .strategy-grid > * {
      height: 300px;
    }

    /* Create Card - Match strategy card dimensions and styling */
    .strategy-card.create-card {
      background: var(--card-bg);
      border: 2px dashed var(--primary-300);
      border-radius: var(--radius-lg);
      cursor: pointer;
      transition: all var(--transition-base);
      display: flex;
      flex-direction: column;
      height: 300px;
      width: 100%;
      box-shadow: var(--card-shadow);
      position: relative;
      overflow: hidden;
    }

    .strategy-card.create-card:hover {
      border-color: var(--primary-500);
      background: var(--primary-50);
      transform: translateY(-2px);
      box-shadow: var(--card-hover-shadow);
    }

    .strategy-card.create-card:focus-visible {
      outline: 2px solid var(--primary-600);
      outline-offset: 2px;
    }

    .strategy-card.create-card.disabled {
      pointer-events: none;
      opacity: 0.7;
    }

    .create-card-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: var(--space-6);
      text-align: center;
    }

    .create-icon {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--primary-100);
      color: var(--primary-600);
      margin-bottom: var(--space-4);
      transition: all var(--transition-base);
      border: 2px solid var(--primary-200);
    }

    .strategy-card.create-card:hover .create-icon {
      background: var(--primary-200);
      color: var(--primary-700);
      transform: scale(1.1);
      border-color: var(--primary-400);
    }

    .create-icon i {
      font-size: 24px;
      font-weight: bold;
    }

    .create-title {
      font-weight: 700;
      font-size: var(--font-size-lg);
      color: var(--theme-text-primary);
      margin-bottom: var(--space-2);
    }

    .create-subtitle {
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
      margin: 0;
      font-weight: 500;
    }

    /* Dark theme for create card */
    [data-theme="dark"] .strategy-card.create-card {
      background: var(--card-bg);
      border-color: var(--primary-700);
    }

    [data-theme="dark"] .strategy-card.create-card:hover {
      border-color: var(--primary-500);
      background: var(--primary-900);
    }

    [data-theme="dark"] .create-icon {
      background: var(--primary-900);
      color: var(--primary-400);
      border-color: var(--primary-700);
    }

    [data-theme="dark"] .strategy-card.create-card:hover .create-icon {
      background: var(--primary-800);
      color: var(--primary-300);
      border-color: var(--primary-500);
    }

    .btn {
      padding: var(--space-2) var(--space-3);
      border: none;
      border-radius: var(--radius-md);
      font-size: var(--font-size-sm);
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      gap: var(--space-1-5);
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn:focus-visible {
      outline: 2px solid var(--primary-600);
      outline-offset: 2px;
    }

    .btn-primary {
      background: var(--primary-600);
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: var(--primary-700);
    }

    .btn-secondary {
      background: var(--theme-bg-secondary);
      color: var(--theme-text-primary);
      border: 1px solid var(--theme-border-primary);
    }

    .btn-secondary:hover:not(:disabled) {
      background: var(--theme-bg-tertiary);
    }

    /* Load more */
    .load-more-bar { 
      display: flex; 
      justify-content: center; 
      padding: var(--space-4); 
    }

    /* Skeleton cards */
    .skeleton-card { 
      display: flex; 
      flex-direction: column; 
      gap: var(--space-2); 
      border: 1px solid var(--theme-border-primary); 
      border-radius: var(--radius-lg); 
      background: var(--theme-bg-primary); 
    }
    .skeleton-header { 
      height: 56px; 
      background: var(--theme-bg-secondary); 
      border-bottom: 1px solid var(--theme-border-primary); 
    }
    .skeleton-body { 
      padding: var(--space-3); 
    }
    .skeleton-footer { 
      height: 40px; 
      background: var(--theme-bg-secondary); 
      border-top: 1px solid var(--theme-border-primary); 
    }
    .skeleton-line { 
      height: 12px; 
      background: linear-gradient(90deg, var(--theme-bg-tertiary) 25%, var(--theme-bg-secondary) 37%, var(--theme-bg-tertiary) 63%); 
      background-size: 400% 100%; 
      animation: shimmer 1.4s ease infinite; 
      border-radius: 6px; 
      margin-bottom: 10px; 
    }
    .skeleton-line.title { 
      height: 18px; 
      width: 60%; 
    }
    .skeleton-line.short { 
      width: 40%; 
    }
    @keyframes shimmer { 
      0% { background-position: 100% 0; } 
      100% { background-position: 0 0; } 
    }

    /* Responsive Design */
    @media (max-width: 1200px) {
      .strategy-grid {
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: var(--space-3);
      }
    }

    @media (max-width: 768px) {
      .strategy-grid {
        grid-template-columns: 1fr;
        gap: var(--space-3);
        padding: var(--space-3);
      }

      .strategy-grid > * {
        height: 280px;
      }

      .strategy-card.create-card {
        height: 280px;
      }

      .create-card-content {
        padding: var(--space-4);
      }

      .create-icon {
        width: 48px;
        height: 48px;
        margin-bottom: var(--space-3);
      }

      .create-icon i {
        font-size: 20px;
      }

      .create-title {
        font-size: var(--font-size-base);
      }

      .load-more-bar { 
        padding: var(--space-3); 
      }

      .directory-content {
        padding: var(--space-3);
      }
    }

    @media (max-width: 480px) {
      .strategy-grid {
        padding: var(--space-2);
        gap: var(--space-2);
      }

      .strategy-grid > * {
        height: 260px;
      }

      .directory-content {
        padding: var(--space-2);
      }
    }
  `]
})
export class StrategiesDirectoryComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private store = inject(Store<AppState>);

  // New focused services
  public stateService = inject(StrategiesDirectoryStateService);
  private operationsService = inject(StrategiesDirectoryOperationsService);

  // Component state
  skeletonItems: number[] = Array.from({ length: 8 }, (_, i) => i);

  // Computed observables for template conditions
  showError$ = this.stateService.state.pipe(
    map(state => state.error && !state.isLoading)
  );

  ngOnInit(): void {
    console.log('🎯 StrategiesDirectoryComponent - ngOnInit called');

    // Subscribe to store selectors and update state service
    this.store.select(StrategiesSelectors.selectStrategies)
      .pipe(takeUntil(this.destroy$))
      .subscribe(strategies => {
        console.log('📦 Strategies received from store:', strategies);
        if (Array.isArray(strategies) && strategies.length > 0) {
          this.stateService.setAllStrategies(strategies);
        }
      });

    this.store.select(StrategiesSelectors.selectIsLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(isLoading => {
        console.log('⏳ Loading state changed:', isLoading);
        this.stateService.setLoadingState(isLoading);
      });

    this.store.select(StrategiesSelectors.selectError)
      .pipe(takeUntil(this.destroy$))
      .subscribe(error => {
        if (error) {
          console.error('❌ Store error:', error);
        }
        this.stateService.setError(error);
      });

    // Proactively load strategies on entry
    console.log('🚀 Dispatching loadStrategies action');
    this.store.dispatch(StrategiesActions.loadStrategies({}));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Event handlers
  onSearchQueryChange(query: string): void {
    this.stateService.setSearchQuery(query);
  }

  onSortByChange(sort: 'name' | 'type' | 'created' | 'updated'): void {
    this.stateService.setSortBy(sort);
  }

  toggleCardMenu(strategyId: string, show: boolean = false): void {
    this.stateService.setOpenMenuStrategyId(show ? strategyId : null);
  }

  // Navigation methods
  navigateToNewStrategy(): void {
    this.operationsService.navigateToNewStrategy();
  }

  openStrategy(strategy: Strategy): void {
    this.operationsService.openStrategy(strategy);
  }

  // Strategy operations
  duplicateStrategy(event: Event, strategy: Strategy): void {
    event.stopPropagation();
    this.operationsService.duplicateStrategy(strategy).then(result => {
      if (result.success) {
        console.log('✅ Strategy duplicated:', result.message);
      } else {
        console.error('❌ Failed to duplicate strategy:', result.error);
      }
    });
  }

  deleteStrategy(event: Event, strategy: Strategy): void {
    event.stopPropagation();
    this.operationsService.deleteStrategy(strategy).then(result => {
      if (result.success) {
        console.log('✅ Strategy deleted:', result.message);
      } else {
        console.error('❌ Failed to delete strategy:', result.error);
      }
    });
  }

  // Pagination methods
  loadMore(): void {
    this.stateService.loadMore();
  }
}
