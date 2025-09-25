import { Component, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { filter, startWith, takeUntil } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { Actions } from '@ngrx/effects';

import { AppState, Strategy } from '../../store/app.state';
import * as StrategiesSelectors from '../../store/selectors/strategies.selectors';
import * as StrategiesActions from '../../store/actions/strategies.actions';
import { BreadcrumbComponent } from '../../shared/components/ui/breadcrumb.component';

@Component({
  selector: 'app-layout-breadcrumbs',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, BreadcrumbComponent],
  template: `
    <nav *ngIf="showStrategyBreadcrumbs; else defaultBreadcrumbs" class="layout-breadcrumbs">
      <ol class="breadcrumb-list">
        <li class="breadcrumb-item">
          <a routerLink="/strategies" class="breadcrumb-link">Strategies</a>
        </li>
        <li class="breadcrumb-separator">›</li>
        <li class="breadcrumb-item strategy-name">
          <ng-container *ngIf="!isEditing; else editTemplate">
            <button
              type="button"
              class="strategy-name-btn"
              (click)="startEditing()"
              [disabled]="renaming || !strategyId"
            >
              {{ strategyName || 'Strategy' }}
              <i class="pi pi-pencil"></i>
            </button>
          </ng-container>
          <ng-template #editTemplate>
            <input
              type="text"
              [(ngModel)]="editableName"
              (keydown.enter)="confirmRename()"
              (keydown.escape)="cancelEditing()"
              (blur)="confirmRename()"
              maxlength="120"
              [disabled]="renaming"
            />
          </ng-template>
          <span class="rename-status" *ngIf="renaming">Saving…</span>
          <span class="rename-status success" *ngIf="renameSuccess">All changes saved</span>
          <span class="rename-status error" *ngIf="renameError">{{ renameError }}</span>
        </li>
        <li class="breadcrumb-separator">›</li>
        <li class="breadcrumb-item current">
          <span>Canvas</span>
        </li>
      </ol>
    </nav>

    <ng-template #defaultBreadcrumbs>
      <app-breadcrumb></app-breadcrumb>
    </ng-template>
  `,
  styles: [`
    .layout-breadcrumbs {
      display: flex;
      align-items: center;
      padding: 0;
      margin: 0;
    }

    .breadcrumb-list {
      display: flex;
      align-items: center;
      list-style: none;
      padding: 0;
      margin: 0;
      gap: var(--space-2);
      font-size: 14px;
      color: var(--theme-text-secondary);
    }

    .breadcrumb-item {
      display: flex;
      align-items: center;
      gap: var(--space-1);
    }

    .breadcrumb-link {
      color: var(--theme-text-secondary);
      text-decoration: none;
      font-weight: 500;
      transition: color 0.2s;
    }

    .breadcrumb-link:hover {
      color: var(--primary-600);
    }

    .breadcrumb-separator {
      color: var(--theme-text-tertiary);
      font-size: 12px;
    }

    .strategy-name {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .strategy-name-btn {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1);
      background: transparent;
      border: none;
      color: inherit;
      font: inherit;
      cursor: pointer;
      padding: 2px 6px;
      border-radius: var(--radius-sm);
      transition: background 0.2s, color 0.2s;
    }

    .strategy-name-btn:hover:not(:disabled) {
      background: var(--theme-bg-tertiary);
      color: var(--primary-600);
    }

    .strategy-name-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .strategy-name input {
      min-width: 180px;
      padding: 4px 8px;
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-sm);
      font: inherit;
      color: var(--theme-text-primary);
      background: var(--theme-bg-primary);
    }

    .rename-status {
      font-size: 12px;
      color: var(--theme-text-tertiary);
    }

    .rename-status.success {
      color: var(--success-600);
    }

    .rename-status.error {
      color: var(--error-600);
    }

    .breadcrumb-item.current span {
      font-weight: 600;
      color: var(--theme-text-primary);
    }
  `]
})
export class LayoutBreadcrumbsComponent implements OnDestroy {
  private router = inject(Router);
  private store = inject(Store<AppState>);
  private actions$ = inject(Actions);

  showStrategyBreadcrumbs = false;
  strategyId: string | null = null;
  strategyName = '';
  editableName = '';
  isEditing = false;
  renaming = false;
  renameSuccess = false;
  renameError: string | null = null;

  private destroy$ = new Subject<void>();
  private renameSuccessTimeout: any;
  private renameErrorTimeout: any;
  private renameOriginalName: string | null = null;
  private pendingRenameName: string | null = null;

  constructor() {
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd),
        startWith(null),
        takeUntil(this.destroy$)
      )
      .subscribe(() => this.updateRouteContext());

    this.store
      .select(StrategiesSelectors.selectSelectedStrategy)
      .pipe(takeUntil(this.destroy$))
      .subscribe(strategy => this.handleStrategyChange(strategy));

    this.actions$
      .pipe(
        filter(action =>
          action.type === StrategiesActions.updateStrategySuccess.type ||
          action.type === StrategiesActions.updateStrategyFailure.type
        ),
        takeUntil(this.destroy$)
      )
      .subscribe(action => this.handleStrategyUpdateAction(action));

    this.updateRouteContext();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();

    if (this.renameSuccessTimeout) {
      clearTimeout(this.renameSuccessTimeout);
    }

    if (this.renameErrorTimeout) {
      clearTimeout(this.renameErrorTimeout);
    }
  }

  startEditing(): void {
    if (this.renaming || !this.strategyId) {
      return;
    }

    this.isEditing = true;
    this.renameError = null;
    this.renameSuccess = false;
    this.editableName = this.strategyName;
  }

  confirmRename(): void {
    if (!this.isEditing) {
      return;
    }

    const trimmed = this.editableName.trim();
    this.isEditing = false;

    if (!this.strategyId) {
      this.editableName = this.strategyName;
      return;
    }

    if (!trimmed || trimmed === this.strategyName) {
      this.editableName = this.strategyName;
      return;
    }

    this.renameOriginalName = this.strategyName;
    this.strategyName = trimmed;
    this.editableName = trimmed;
    this.pendingRenameName = trimmed;
    this.renaming = true;
    this.renameSuccess = false;
    this.renameError = null;

    this.store.dispatch(StrategiesActions.updateStrategy({
      strategyId: this.strategyId,
      strategy: { name: trimmed }
    }));
  }

  cancelEditing(): void {
    this.isEditing = false;
    this.editableName = this.strategyName;
    if (this.renaming) {
      this.strategyName = this.renameOriginalName || this.strategyName;
    }
  }

  private handleStrategyChange(strategy: Strategy | null): void {
    if (!strategy) {
      return;
    }

    if (this.strategyId && strategy.id !== this.strategyId) {
      return;
    }

    if (this.renaming && this.pendingRenameName) {
      return;
    }

    this.strategyName = strategy.name;
    if (!this.isEditing) {
      this.editableName = strategy.name;
    }
  }

  private handleStrategyUpdateAction(action: any): void {
    if (!this.renaming || !this.strategyId) {
      return;
    }

    if (action.type === StrategiesActions.updateStrategySuccess.type) {
      if (action.strategy.id === this.strategyId) {
        this.handleRenameSuccess(action.strategy.name);
      }
    } else if (action.type === StrategiesActions.updateStrategyFailure.type) {
      this.handleRenameFailure(action.error);
    }
  }

  private handleRenameSuccess(name: string): void {
    this.renaming = false;
    this.strategyName = name;
    this.editableName = name;
    this.pendingRenameName = null;
    this.renameOriginalName = null;
    this.renameError = null;

    if (this.renameErrorTimeout) {
      clearTimeout(this.renameErrorTimeout);
      this.renameErrorTimeout = null;
    }

    this.renameSuccess = true;
    if (this.renameSuccessTimeout) {
      clearTimeout(this.renameSuccessTimeout);
    }
    this.renameSuccessTimeout = setTimeout(() => {
      this.renameSuccess = false;
      this.renameSuccessTimeout = null;
    }, 2000);
  }

  private handleRenameFailure(errorMessage?: string): void {
    this.renaming = false;
    this.pendingRenameName = null;
    if (this.renameOriginalName !== null) {
      this.strategyName = this.renameOriginalName;
      this.editableName = this.renameOriginalName;
    }
    this.renameOriginalName = null;
    this.renameSuccess = false;
    this.renameError = errorMessage || 'Rename failed';

    if (this.renameSuccessTimeout) {
      clearTimeout(this.renameSuccessTimeout);
      this.renameSuccessTimeout = null;
    }

    if (this.renameErrorTimeout) {
      clearTimeout(this.renameErrorTimeout);
    }
    this.renameErrorTimeout = setTimeout(() => {
      this.renameError = null;
      this.renameErrorTimeout = null;
    }, 3000);
  }

  private updateRouteContext(): void {
    const match = this.router.url.match(/^\/strategies\/([^\/]+)\/canvas/);
    if (match) {
      const decodedId = decodeURIComponent(match[1]);
      this.showStrategyBreadcrumbs = true;
      if (decodedId !== this.strategyId) {
        this.strategyId = decodedId;
        this.isEditing = false;
        this.renaming = false;
        this.renameSuccess = false;
        this.renameError = null;
        this.pendingRenameName = null;
        this.renameOriginalName = null;
      }
    } else {
      this.showStrategyBreadcrumbs = false;
      this.strategyId = null;
      this.isEditing = false;
      this.renaming = false;
      this.renameSuccess = false;
      this.renameError = null;
      this.pendingRenameName = null;
      this.renameOriginalName = null;
    }
  }
}
