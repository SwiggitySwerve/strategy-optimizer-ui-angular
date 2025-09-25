import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DraggablePanelDirective } from '../flow-canvas/directives/draggable-panel.directive';
import { FlowNode, FlowConnection } from '../flow-canvas/canvas/flow-types';
import { VersionListComponent } from './version-list.component';
import { VersionDiffComponent } from './version-diff.component';
import { CurrentVersionInfoComponent } from './current-version-info.component';
import { StrategyService } from '../../../../core/services/strategy.service';
import { StrategyVersionSummary, StrategyVersionDetail } from '../../../../core/services/api.service';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { ManualCanvasVersion } from '../../../../store/app.state';

export type VersionChangeType = 'added' | 'removed' | 'modified';

export interface VersionDiffSummary {
  entryChanges: number;
  exitChanges: number;
  parameterChanges: number;
}

export interface StrategyVersionListItem {
  id: string;
  versionNumber: number;
  timestamp: string;
  author?: string;
  message?: string;
  description?: string | null;
  tags: string[];
  nodeCount: number;
  connectionCount: number;
  diffSummary?: VersionDiffSummary;
}

export interface CurrentVersionInfo {
  id: string;
  version: string;
  timestamp: string;
  author: string;
  metadata: {
    nodeCount: number;
    connectionCount: number;
    lastModified: string;
  };
}

@Component({
  selector: 'app-versions-panel',
  standalone: true,
  imports: [CommonModule, FormsModule, DraggablePanelDirective, VersionListComponent, VersionDiffComponent, CurrentVersionInfoComponent],
  template: `
    <div class="versions-panel" appDraggablePanel dragRootSelector=".builder-canvas-area" dragHandleSelector=".panel-header" storageKey="versionsPanelPos">
      <div class="panel-header">
        <h3>Version History</h3>
        <div class="header-actions">
          <button type="button" class="btn-icon" (click)="createSnapshot()" title="Create snapshot">
            <i class="pi pi-camera"></i>
          </button>
          <button type="button" class="btn-icon" (click)="refreshVersions()" title="Refresh">
            <i class="pi pi-refresh"></i>
          </button>
        </div>
      </div>

      <div class="panel-content">
        <app-current-version-info [currentVersion]="currentVersion"></app-current-version-info>

        <div class="section" *ngIf="manualVersions.length > 0">
          <div class="section-header">
            <h4>Manual Saves</h4>
          </div>

          <div class="manual-versions">
            <div class="manual-version-item" *ngFor="let manual of manualVersions">
              <div class="manual-version-content">
                <ng-container *ngIf="editingManualVersionId !== manual.id; else manualEditTemplate">
                  <div class="manual-version-name">
                    <span>{{ manual.name }}</span>
                    <span class="manual-version-badge" *ngIf="manual.promoted">Named</span>
                  </div>
                </ng-container>
                <ng-template #manualEditTemplate>
                  <div class="manual-version-name">
                    <input
                      type="text"
                      [(ngModel)]="manualVersionDraftName"
                      (keydown.enter)="confirmManualVersionRename(manual)"
                      (keydown.escape)="cancelManualVersionRename()"
                      maxlength="120"
                    />
                  </div>
                </ng-template>

                <div class="manual-version-meta">
                  <span class="manual-version-date">{{ manual.createdAt | date:'short' }}</span>
                </div>
              </div>

              <div class="manual-version-actions">
                <button type="button" class="btn-icon" (click)="emitManualVersionRevert(manual)" title="Restore this save">
                  <i class="pi pi-history"></i>
                </button>

                <button
                  type="button"
                  class="btn-icon"
                  *ngIf="editingManualVersionId !== manual.id"
                  (click)="startRenameManualVersion(manual)"
                  title="Rename manual save"
                >
                  <i class="pi pi-pencil"></i>
                </button>

                <button
                  type="button"
                  class="btn-icon"
                  *ngIf="editingManualVersionId === manual.id"
                  (click)="confirmManualVersionRename(manual)"
                  title="Save name"
                >
                  <i class="pi pi-check"></i>
                </button>

                <button
                  type="button"
                  class="btn-icon"
                  *ngIf="editingManualVersionId === manual.id"
                  (click)="cancelManualVersionRename()"
                  title="Cancel rename"
                >
                  <i class="pi pi-times"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="section">
          <div class="section-header">
            <h4>Version History</h4>
            <button type="button" class="btn-text" (click)="toggleShowAll()" [disabled]="versions.length <= 5">
              {{ showAllVersions ? 'Show Recent' : 'Show All' }}
            </button>
          </div>

          <app-version-list
            [versions]="displayedVersions"
            [selectedVersionId]="selectedVersionId"
            [currentVersionId]="currentVersion?.id || ''"
            [loading]="loadingVersions || loadingDetail"
            (versionSelected)="selectVersion($event)"
            (viewDiff)="viewDiff($event)"
            (revertTo)="revertToVersion($event)"
            (createSnapshot)="createSnapshot()"
          ></app-version-list>
        </div>

        <app-version-diff
          *ngIf="diffResult"
          [diffResult]="diffResult"
          (closeDiff)="closeDiff()"
        ></app-version-diff>
      </div>
    </div>
  `,
  styles: [`
    .versions-panel {
      width: 350px;
      height: 100%;
      background: var(--theme-bg-elevated);
      border-left: 1px solid var(--theme-border-primary);
      display: flex;
      flex-direction: column;
    }

    .panel-header {
      padding: var(--space-4);
      border-bottom: 1px solid var(--theme-border-primary);
      background: var(--theme-bg-secondary);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .panel-header h3 {
      margin: 0;
      font-size: var(--font-size-base);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .header-actions {
      display: flex;
      gap: var(--space-2);
    }

    .btn-icon {
      width: 28px;
      height: 28px;
      border: none;
      background: transparent;
      border-radius: var(--radius-sm);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--theme-text-secondary);
      transition: all 0.2s;
    }

    .btn-icon:hover {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-primary);
    }

    .panel-content {
      flex: 1;
      overflow-y: auto;
      padding: var(--space-3);
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .section {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: var(--space-2);
      border-bottom: 1px solid var(--theme-border-secondary);
    }

    .section-header h4 {
      margin: 0;
      font-size: var(--font-size-sm);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .btn-text {
      background: transparent;
      border: none;
      color: var(--primary-600);
      font-size: var(--font-size-xs);
      cursor: pointer;
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-sm);
      transition: background-color 0.2s;
    }

    .btn-text:hover:not(:disabled) {
      background: var(--theme-bg-tertiary);
    }

    .btn-text:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .manual-versions {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .manual-version-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      padding: var(--space-3);
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-md);
      background: var(--theme-bg-tertiary);
    }

    .manual-version-content {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
      flex: 1;
      min-width: 0;
    }

    .manual-version-name {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      font-size: var(--font-size-sm);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .manual-version-name input {
      width: 100%;
      padding: 4px 8px;
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-sm);
      background: var(--theme-bg-primary);
      color: var(--theme-text-primary);
      font-size: var(--font-size-sm);
    }

    .manual-version-meta {
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
      display: flex;
      gap: var(--space-2);
    }

    .manual-version-actions {
      display: flex;
      gap: var(--space-1);
    }

    .manual-version-badge {
      font-size: 10px;
      padding: 2px 6px;
      border-radius: var(--radius-sm);
      background: var(--theme-primary-light);
      color: var(--theme-primary);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
  `]
})
export class VersionsPanelComponent implements OnChanges, OnDestroy {
  @Input() currentCanvasData: { nodes: FlowNode[]; connections: FlowConnection[] } | null = null;
  @Input() strategyId: string = '';
  @Input() manualVersions: ManualCanvasVersion[] = [];

  @Output() versionReverted = new EventEmitter<StrategyVersionDetail>();
  @Output() snapshotCreated = new EventEmitter<void>();
  @Output() manualVersionReverted = new EventEmitter<ManualCanvasVersion>();
  @Output() manualVersionRenamed = new EventEmitter<{ versionId: string; name: string; promoted?: boolean }>();

  versions: StrategyVersionListItem[] = [];
  displayedVersions: StrategyVersionListItem[] = [];
  currentVersion: CurrentVersionInfo | null = null;
  selectedVersionId = '';
  diffResult: StrategyVersionDetail['diff'] | null = null;
  showAllVersions = false;
  loadingVersions = false;
  loadingDetail = false;

  private versionDetails = new Map<string, StrategyVersionDetail>();
  private destroy$ = new Subject<void>();
  private strategyService = inject(StrategyService);
  editingManualVersionId: string | null = null;
  manualVersionDraftName = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['currentCanvasData']) {
      this.updateCurrentVersion();
    }
    if (changes['strategyId'] && this.strategyId) {
      this.loadVersions();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  createSnapshot(): void {
    this.snapshotCreated.emit();
  }

  refreshVersions(): void {
    this.loadVersions();
  }

  toggleShowAll(): void {
    this.showAllVersions = !this.showAllVersions;
    this.updateDisplayedVersions();
  }

  startRenameManualVersion(version: ManualCanvasVersion): void {
    this.editingManualVersionId = version.id;
    this.manualVersionDraftName = version.name;
  }

  confirmManualVersionRename(version: ManualCanvasVersion): void {
    if (this.editingManualVersionId !== version.id) {
      return;
    }

    const trimmed = this.manualVersionDraftName.trim();
    this.editingManualVersionId = null;
    this.manualVersionDraftName = '';

    if (!trimmed || trimmed === version.name) {
      return;
    }

    this.manualVersionRenamed.emit({
      versionId: version.id,
      name: trimmed,
      promoted: true
    });
  }

  cancelManualVersionRename(): void {
    this.editingManualVersionId = null;
    this.manualVersionDraftName = '';
  }

  emitManualVersionRevert(version: ManualCanvasVersion): void {
    this.manualVersionReverted.emit(version);
  }

  selectVersion(versionId: string): void {
    this.selectedVersionId = versionId;
    this.diffResult = null;
    this.loadVersionDetail(versionId);
  }

  viewDiff(version: StrategyVersionListItem): void {
    this.loadVersionDetail(version.id, detail => {
      this.selectedVersionId = version.id;
      this.diffResult = detail.diff;
    });
  }

  closeDiff(): void {
    this.diffResult = null;
    this.selectedVersionId = '';
  }

  revertToVersion(version: StrategyVersionListItem): void {
    this.loadVersionDetail(version.id, detail => {
      if (version.id !== this.currentVersion?.id) {
        this.versionReverted.emit(detail);
      }
    });
  }

  private loadVersions(): void {
    if (!this.strategyId) {
      this.versions = [];
      this.displayedVersions = [];
      return;
    }

    this.loadingVersions = true;
    this.strategyService
      .listVersions(this.strategyId)
      .pipe(takeUntil(this.destroy$), finalize(() => (this.loadingVersions = false)))
      .subscribe({
        next: summaries => {
          this.versions = summaries.map(summary => this.mapSummary(summary));
          this.updateDisplayedVersions();
        },
        error: err => {
          console.error('Failed to load versions', err);
          this.versions = [];
          this.displayedVersions = [];
        },
      });
  }

  private loadVersionDetail(versionId: string, onLoaded?: (detail: StrategyVersionDetail) => void): void {
    if (!this.strategyId) {
      return;
    }

    const cached = this.versionDetails.get(versionId);
    if (cached) {
      onLoaded?.(cached);
      return;
    }

    this.loadingDetail = true;
    this.strategyService
      .getVersionDetail(this.strategyId, versionId)
      .pipe(takeUntil(this.destroy$), finalize(() => (this.loadingDetail = false)))
      .subscribe({
        next: detail => {
          this.versionDetails.set(versionId, detail);
          this.updateVersionSummaryDiff(versionId, detail);
          onLoaded?.(detail);
        },
        error: err => console.error('Failed to load version detail', err),
      });
  }

  private mapSummary(summary: StrategyVersionSummary): StrategyVersionListItem {
    return {
      id: summary.id,
      versionNumber: summary.version_number,
      timestamp: summary.created_at,
      author: summary.created_by,
      message: summary.message,
      description: summary.description ?? null,
      tags: summary.tags,
      nodeCount: summary.node_count,
      connectionCount: summary.connection_count,
    };
  }

  private updateDisplayedVersions(): void {
    this.displayedVersions = this.showAllVersions ? [...this.versions] : this.versions.slice(0, 5);
  }

  private updateVersionSummaryDiff(versionId: string, detail: StrategyVersionDetail): void {
    const summary = this.buildDiffSummary(detail);
    this.versions = this.versions.map(item => (item.id === versionId ? { ...item, diffSummary: summary } : item));
    this.updateDisplayedVersions();
  }

  private buildDiffSummary(detail: StrategyVersionDetail): VersionDiffSummary {
    return {
      entryChanges: detail.diff.entryConditions.length,
      exitChanges: detail.diff.exitConditions.length,
      parameterChanges: detail.diff.parameterSpace.length,
    };
  }

  private updateCurrentVersion(): void {
    if (!this.currentCanvasData) {
      this.currentVersion = null;
      return;
    }

    const now = new Date().toISOString();
    this.currentVersion = {
      id: 'current',
      version: 'Current',
      timestamp: now,
      author: 'Current User',
      metadata: {
        nodeCount: this.currentCanvasData.nodes.length,
        connectionCount: this.currentCanvasData.connections.length,
        lastModified: now,
      },
    };
  }
}
