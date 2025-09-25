import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StrategyVersionDetail } from '../../../../core/services/api.service';

type VersionDiff = StrategyVersionDetail['diff'];

type ConditionChange = VersionDiff['entryConditions'][number];
type ChangeKind = 'added' | 'removed' | 'modified';

@Component({
  selector: 'app-version-diff',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="diff-view" *ngIf="diffResult">
      <div class="diff-header">
        <h4>Changes</h4>
        <div class="diff-summary">
          <span class="summary-item added" *ngIf="diffResult.entryConditions.length > 0">
            {{ diffResult.entryConditions.length }} entry change{{ diffResult.entryConditions.length === 1 ? '' : 's' }}
          </span>
          <span class="summary-item deleted" *ngIf="diffResult.exitConditions.length > 0">
            {{ diffResult.exitConditions.length }} exit change{{ diffResult.exitConditions.length === 1 ? '' : 's' }}
          </span>
          <span class="summary-item modified" *ngIf="diffResult.parameterSpace.length > 0">
            {{ diffResult.parameterSpace.length }} parameter update{{ diffResult.parameterSpace.length === 1 ? '' : 's' }}
          </span>
        </div>
      </div>

      <div class="diff-content">
        <div class="diff-section" *ngIf="diffResult.entryConditions.length > 0">
          <h5>Entry Conditions</h5>
          <div class="diff-items">
            <div class="diff-item" *ngFor="let change of diffResult.entryConditions" [class.added]="change.changeType === 'added'" [class.removed]="change.changeType === 'removed'" [class.modified]="change.changeType === 'modified'">
              <div class="item-header">
                <span class="item-title">{{ formatConditionTitle(change) }}</span>
                <span class="item-badge">{{ formatChangeType(change.changeType) }}</span>
              </div>
              <div class="item-details" *ngIf="change.changes?.length">
                <div class="detail-row" *ngFor="let detail of change.changes">
                  <span class="detail-field">{{ detail.field }}</span>
                  <span class="detail-values">
                    <span class="old" *ngIf="detail.previous !== undefined">{{ detail.previous | json }}</span>
                    <span class="arrow" *ngIf="detail.previous !== undefined && detail.current !== undefined">→</span>
                    <span class="new" *ngIf="detail.current !== undefined">{{ detail.current | json }}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="diff-section" *ngIf="diffResult.exitConditions.length > 0">
          <h5>Exit Conditions</h5>
          <div class="diff-items">
            <div class="diff-item" *ngFor="let change of diffResult.exitConditions" [class.added]="change.changeType === 'added'" [class.removed]="change.changeType === 'removed'" [class.modified]="change.changeType === 'modified'">
              <div class="item-header">
                <span class="item-title">{{ formatConditionTitle(change) }}</span>
                <span class="item-badge">{{ formatChangeType(change.changeType) }}</span>
              </div>
              <div class="item-details" *ngIf="change.changes?.length">
                <div class="detail-row" *ngFor="let detail of change.changes">
                  <span class="detail-field">{{ detail.field }}</span>
                  <span class="detail-values">
                    <span class="old" *ngIf="detail.previous !== undefined">{{ detail.previous | json }}</span>
                    <span class="arrow" *ngIf="detail.previous !== undefined && detail.current !== undefined">→</span>
                    <span class="new" *ngIf="detail.current !== undefined">{{ detail.current | json }}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="diff-section" *ngIf="diffResult.parameterSpace.length > 0">
          <h5>Parameter Updates</h5>
          <div class="diff-items">
            <div class="diff-item" *ngFor="let change of diffResult.parameterSpace" [class.added]="change.changeType === 'added'" [class.removed]="change.changeType === 'removed'" [class.modified]="change.changeType === 'modified'">
              <div class="item-header">
                <span class="item-title">{{ change.name }}</span>
                <span class="item-badge">{{ formatChangeType(change.changeType) }}</span>
              </div>
              <div class="item-details" *ngIf="change.changes?.length">
                <div class="detail-row" *ngFor="let detail of change.changes">
                  <span class="detail-field">{{ detail.field }}</span>
                  <span class="detail-values">
                    <span class="old" *ngIf="detail.previous !== undefined">{{ detail.previous | json }}</span>
                    <span class="arrow" *ngIf="detail.previous !== undefined && detail.current !== undefined">→</span>
                    <span class="new" *ngIf="detail.current !== undefined">{{ detail.current | json }}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="no-changes" *ngIf="isEmptyDiff()">
          <div class="empty-state">
            <i class="pi pi-check-circle"></i>
            <p>No changes detected</p>
          </div>
        </div>
      </div>

      <div class="diff-actions">
        <button type="button" class="btn-secondary" (click)="closeDiff.emit()">
          <i class="pi pi-times"></i>
          Close
        </button>
      </div>
    </div>
  `,
  styles: [`
    .diff-view {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .diff-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: var(--space-2);
      border-bottom: 1px solid var(--theme-border-primary);
    }

    .diff-header h4 {
      margin: 0;
      font-size: var(--font-size-base);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .diff-summary {
      display: flex;
      gap: var(--space-2);
      flex-wrap: wrap;
    }

    .summary-item {
      display: flex;
      align-items: center;
      gap: var(--space-1);
      font-size: var(--font-size-xs);
      padding: var(--space-0-5) var(--space-1-5);
      border-radius: var(--radius-sm);
      font-weight: 500;
      background: var(--theme-bg-primary);
      color: var(--theme-text-accent);
    }

    .diff-content {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .diff-section {
      background: var(--theme-bg-tertiary);
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-md);
      overflow: hidden;
    }

    .diff-section h5 {
      margin: 0;
      padding: var(--space-3);
      font-size: var(--font-size-sm);
      font-weight: 600;
      color: var(--theme-text-primary);
      border-bottom: 1px solid var(--theme-border-secondary);
    }

    .diff-items {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      padding: var(--space-3);
    }

    .diff-item {
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-sm);
      padding: var(--space-2);
      background: var(--theme-bg-primary);
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .diff-item.added {
      border-color: var(--color-success);
    }

    .diff-item.removed {
      border-color: var(--color-error);
    }

    .diff-item.modified {
      border-color: var(--color-warning);
    }

    .item-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .item-title {
      font-size: var(--font-size-sm);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .item-badge {
      font-size: var(--font-size-xs);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      background: var(--theme-bg-secondary);
      padding: var(--space-0-5) var(--space-1);
      border-radius: var(--radius-sm);
    }

    .item-details {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }

    .detail-row {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1);
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
    }

    .detail-field {
      font-weight: 600;
    }

    .detail-values {
      display: flex;
      gap: var(--space-1);
      align-items: center;
    }

    .detail-values .old {
      color: var(--theme-text-tertiary);
    }

    .detail-values .arrow {
      color: var(--theme-text-tertiary);
    }

    .detail-values .new {
      color: var(--theme-text-accent);
    }

    .no-changes {
      padding: var(--space-4);
      text-align: center;
      color: var(--theme-text-tertiary);
    }

    .diff-actions {
      display: flex;
      justify-content: flex-end;
    }

    .btn-secondary {
      border: 1px solid var(--theme-border-secondary);
      background: var(--theme-bg-primary);
      color: var(--theme-text-secondary);
      padding: var(--space-2) var(--space-3);
      border-radius: var(--radius-sm);
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: var(--space-1);
    }

    .btn-secondary:hover {
      border-color: var(--theme-border-primary);
      color: var(--theme-text-primary);
    }
  `]
})
export class VersionDiffComponent {
  @Input() diffResult: VersionDiff | null = null;
  @Output() closeDiff = new EventEmitter<void>();

  isEmptyDiff(): boolean {
    if (!this.diffResult) return true;
    return (
      this.diffResult.entryConditions.length === 0 &&
      this.diffResult.exitConditions.length === 0 &&
      this.diffResult.parameterSpace.length === 0
    );
  }

  formatChangeType(changeType: ChangeKind): string {
    switch (changeType) {
      case 'added':
        return 'Added';
      case 'removed':
        return 'Removed';
      case 'modified':
      default:
        return 'Modified';
    }
  }

  formatConditionTitle(change: ConditionChange): string {
    if (change.current?.condition_code) {
      return change.current.condition_code;
    }
    if (change.previous?.condition_code) {
      return change.previous.condition_code;
    }
    return change.id;
  }
}
