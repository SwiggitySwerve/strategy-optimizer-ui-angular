import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StrategyVersionListItem } from './versions-panel.component';

@Component({
  selector: 'app-version-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="versions-list">
      <div class="loading-state" *ngIf="loading">
        <i class="pi pi-spin pi-spinner"></i>
        <span>Loading versions...</span>
      </div>

      <ng-container *ngIf="!loading">
        <div class="version-item"
             *ngFor="let version of versions"
             [class.selected]="selectedVersionId === version.id"
             [class.current]="version.id === currentVersionId"
             (click)="versionSelected.emit(version.id)"
             (keydown.enter)="versionSelected.emit(version.id)"
             (keydown.space)="$event.preventDefault(); versionSelected.emit(version.id)"
             tabindex="0"
             role="button"
             [attr.aria-label]="'Select version ' + version.versionNumber">
          <div class="version-header">
            <div class="version-info">
              <span class="version-number">v{{ version.versionNumber }}</span>
              <span class="version-author" *ngIf="version.author">{{ version.author }}</span>
            </div>
            <div class="version-meta">
              <span class="version-date">{{ version.timestamp | date:'short' }}</span>
              <span class="version-message" *ngIf="version.message">{{ version.message }}</span>
            </div>
          </div>

          <div class="version-description" *ngIf="version.description">
            {{ version.description }}
          </div>

          <div class="version-stats">
            <span class="stat">{{ version.nodeCount }} nodes</span>
            <span class="stat">{{ version.connectionCount }} connections</span>
          </div>

          <div class="version-diff-summary" *ngIf="version.diffSummary">
            <span class="diff-entry" *ngIf="version.diffSummary.entryChanges > 0">
              {{ version.diffSummary.entryChanges }} entry change{{ version.diffSummary.entryChanges === 1 ? '' : 's' }}
            </span>
            <span class="diff-exit" *ngIf="version.diffSummary.exitChanges > 0">
              {{ version.diffSummary.exitChanges }} exit change{{ version.diffSummary.exitChanges === 1 ? '' : 's' }}
            </span>
            <span class="diff-params" *ngIf="version.diffSummary.parameterChanges > 0">
              {{ version.diffSummary.parameterChanges }} parameter change{{ version.diffSummary.parameterChanges === 1 ? '' : 's' }}
            </span>
          </div>

          <div class="version-actions">
            <button type="button" class="btn-icon" (click)="viewDiff.emit(version); $event.stopPropagation()"
                    title="View changes">
              <i class="pi pi-eye"></i>
            </button>
            <button type="button" class="btn-icon" (click)="revertTo.emit(version); $event.stopPropagation()"
                    title="Revert to this version"
                    [disabled]="version.id === currentVersionId">
              <i class="pi pi-undo"></i>
            </button>
          </div>
        </div>

        <div *ngIf="versions.length === 0" class="no-versions">
          <div class="empty-state">
            <i class="pi pi-history"></i>
            <p>No version history available</p>
            <button type="button" class="btn-primary" (click)="createSnapshot.emit()">
              Create First Snapshot
            </button>
          </div>
        </div>
      </ng-container>
    </div>
  `,
  styles: [`
    .versions-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .loading-state {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      color: var(--theme-text-secondary);
      font-size: var(--font-size-sm);
      padding: var(--space-3);
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-md);
      background: var(--theme-bg-tertiary);
    }

    .loading-state i {
      font-size: 16px;
    }

    .version-item {
      background: var(--theme-bg-tertiary);
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .version-item:hover {
      border-color: var(--theme-border-primary);
      background: var(--theme-bg-secondary);
    }

    .version-item.selected {
      border-color: var(--theme-primary);
      background: var(--theme-primary-light);
    }

    .version-item.current {
      border-color: var(--theme-success);
      background: var(--theme-success-light);
    }

    .version-header {
      padding: var(--space-3);
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }

    .version-info {
      display: flex;
      flex-direction: column;
      gap: var(--space-0-5);
    }

    .version-number {
      font-size: var(--font-size-base);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .version-author {
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
    }

    .version-meta {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: var(--space-0-5);
    }

    .version-date {
      font-size: var(--font-size-xs);
      color: var(--theme-text-tertiary);
    }

    .version-message {
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
    }

    .version-description {
      padding: 0 var(--space-3);
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
    }

    .version-stats,
    .version-diff-summary {
      padding: 0 var(--space-3);
      display: flex;
      gap: var(--space-2);
      flex-wrap: wrap;
    }

    .stat {
      font-size: var(--font-size-xs);
      color: var(--theme-text-tertiary);
      background: var(--theme-bg-primary);
      padding: var(--space-0-5) var(--space-1);
      border-radius: var(--radius-sm);
    }

    .version-diff-summary span {
      font-size: var(--font-size-xs);
      background: var(--theme-bg-primary);
      color: var(--theme-text-accent);
      padding: var(--space-0-5) var(--space-1-5);
      border-radius: var(--radius-sm);
    }

    .version-actions {
      padding: 0 var(--space-3) var(--space-3);
      display: flex;
      gap: var(--space-1);
      justify-content: flex-end;
    }

    .btn-icon {
      width: 32px;
      height: 32px;
      border: 1px solid var(--theme-border-secondary);
      background: var(--theme-bg-primary);
      border-radius: var(--radius-sm);
      color: var(--theme-text-secondary);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    }

    .btn-icon:hover:not(:disabled) {
      border-color: var(--theme-border-primary);
      background: var(--theme-bg-secondary);
      color: var(--theme-text-primary);
    }

    .btn-icon:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-icon i {
      font-size: 14px;
    }

    .no-versions {
      padding: var(--space-6);
      text-align: center;
    }

    .empty-state {
      color: var(--theme-text-tertiary);
    }

    .empty-state i {
      font-size: 48px;
      margin-bottom: var(--space-4);
      display: block;
    }

    .empty-state p {
      margin: var(--space-2) 0 var(--space-4) 0;
      font-size: var(--font-size-sm);
    }

    .btn-primary {
      background: var(--theme-primary);
      color: white;
      border: none;
      padding: var(--space-2) var(--space-4);
      border-radius: var(--radius-sm);
      font-size: var(--font-size-sm);
      font-weight: 500;
      cursor: pointer;
      transition: background-color 0.2s ease;
    }

    .btn-primary:hover {
      background: var(--theme-primary-hover);
    }
  `]
})
export class VersionListComponent {
  @Input() versions: StrategyVersionListItem[] = [];
  @Input() selectedVersionId: string = '';
  @Input() currentVersionId: string = '';
  @Input() loading = false;

  @Output() versionSelected = new EventEmitter<string>();
  @Output() viewDiff = new EventEmitter<StrategyVersionListItem>();
  @Output() revertTo = new EventEmitter<StrategyVersionListItem>();
  @Output() createSnapshot = new EventEmitter<void>();
}
