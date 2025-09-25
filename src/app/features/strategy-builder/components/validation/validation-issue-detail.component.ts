import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ValidationIssue } from './validation-panel.component';

@Component({
  selector: 'app-validation-issue-detail',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="issue-detail-panel">
      <div class="detail-header">
        <h4>Issue Details</h4>
                    <button type="button" class="btn-close" (click)="closeDetail.emit()" title="Close">
          ✕
        </button>
      </div>

      <div class="detail-content">
        <!-- Issue Header -->
        <div class="issue-header">
          <div class="issue-icon" [class]="getTypeClass(issue.type)">
            <i class="pi" [class]="getTypeIcon(issue.type)"></i>
          </div>
          <div class="issue-info">
            <h5>{{ issue.title }}</h5>
            <div class="issue-meta">
              <span class="meta-item" [class]="getTypeClass(issue.type)">
                {{ getTypeLabel(issue.type) }}
              </span>
              <span class="meta-item" [class]="getSeverityClass(issue.severity)">
                {{ issue.severity }} priority
              </span>
              <span class="meta-item" [class]="getCategoryClass(issue.category)">
                {{ getCategoryLabel(issue.category) }}
              </span>
              <span class="meta-item time">
                {{ getTimeAgo(issue.timestamp) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Issue Description -->
        <div class="issue-description">
          <h6>Description</h6>
          <p>{{ issue.message }}</p>
        </div>

        <!-- Related Elements -->
        <div class="issue-elements" *ngIf="issue.nodeId || issue.connectionId">
          <h6>Related Elements</h6>
          <div class="element-list">
            <div class="element-item" *ngIf="issue.nodeId">
              <i class="pi pi-circle"></i>
              <span>Node: {{ issue.nodeId }}</span>
              <button type="button" class="btn-focus" (click)="nodeFocus.emit(issue.nodeId!)" title="Focus on node">
                <i class="pi pi-eye"></i>
              </button>
            </div>
            <div class="element-item" *ngIf="issue.connectionId">
              <i class="pi pi-arrow-right"></i>
              <span>Connection: {{ issue.connectionId }}</span>
              <button type="button" class="btn-focus" (click)="connectionFocus.emit(issue.connectionId!)" title="Focus on connection">
                <i class="pi pi-eye"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- Tips and Suggestions -->
        <div class="issue-tips" *ngIf="issue.tips && issue.tips.length > 0">
          <h6>Tips & Suggestions</h6>
          <ul>
            <li *ngFor="let tip of issue.tips">{{ tip }}</li>
          </ul>
        </div>

        <!-- Quick Fix Actions -->
        <div class="issue-actions" *ngIf="issue.quickFix">
          <h6>Quick Fix</h6>
          <div class="quick-fix-section">
            <p>{{ issue.quickFix.label }}</p>
            <button type="button" class="btn-quick-fix" (click)="onApplyQuickFix()">
              <i class="pi pi-wrench"></i>
              Apply Fix
            </button>
          </div>
        </div>

        <!-- Resolution Status -->
        <div class="issue-resolution">
          <div class="resolution-status" [class]="getResolutionClass()">
            <i class="pi" [class]="getResolutionIcon()"></i>
            <span>{{ getResolutionText() }}</span>
          </div>
          <div class="resolution-actions" *ngIf="!issue.resolved">
            <button type="button" class="btn-resolve" (click)="onMarkResolved()">
              <i class="pi pi-check"></i>
              Mark as Resolved
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .issue-detail-panel {
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-lg);
      max-width: 500px;
      max-height: 80vh;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      position: absolute;
      top: 20px;
      right: 20px;
      z-index: 1000;
    }

    .detail-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-4);
      border-bottom: 1px solid var(--theme-border-primary);
      background: var(--theme-bg-secondary);
      border-radius: var(--radius-lg) var(--radius-lg) 0 0;
    }

    .detail-header h4 {
      margin: 0;
      color: var(--theme-text-primary);
      font-size: var(--font-size-lg);
      font-weight: 600;
    }

    .btn-close {
      width: 32px;
      height: 32px;
      border: none;
      background: transparent;
      color: var(--theme-text-secondary);
      border-radius: var(--radius-md);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: var(--font-size-lg);
      transition: all 0.2s ease;
    }

    .btn-close:hover {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-primary);
    }

    .detail-content {
      flex: 1;
      overflow-y: auto;
      padding: var(--space-4);
    }

    .issue-header {
      display: flex;
      gap: var(--space-3);
      margin-bottom: var(--space-4);
      padding-bottom: var(--space-3);
      border-bottom: 1px solid var(--theme-border-primary);
    }

    .issue-icon {
      width: 48px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      font-size: var(--font-size-xl);
    }

    .issue-icon.error {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    .issue-icon.warning {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    .issue-icon.info {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
    }

    .issue-info {
      flex: 1;
    }

    .issue-info h5 {
      margin: 0 0 var(--space-2) 0;
      color: var(--theme-text-primary);
      font-size: var(--font-size-lg);
      font-weight: 600;
      line-height: 1.3;
    }

    .issue-meta {
      display: flex;
      gap: var(--space-2);
      align-items: center;
      flex-wrap: wrap;
    }

    .meta-item {
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-sm);
      font-size: var(--font-size-xs);
      font-weight: 500;
      text-transform: capitalize;
    }

    .meta-item.error {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    .meta-item.warning {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    .meta-item.info {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
    }

    .meta-item.critical,
    .meta-item.high {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    .meta-item.medium {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    .meta-item.low {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
    }

    .meta-item.connection {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
    }

    .meta-item.configuration {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
    }

    .meta-item.logic {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    .meta-item.performance {
      background: rgba(139, 69, 19, 0.1);
      color: #a855f7;
    }

    .meta-item.compatibility {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    .meta-item.time {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-secondary);
    }

    .issue-description,
    .issue-elements,
    .issue-tips,
    .issue-actions {
      margin-bottom: var(--space-4);
    }

    .issue-description h6,
    .issue-elements h6,
    .issue-tips h6,
    .issue-actions h6 {
      margin: 0 0 var(--space-2) 0;
      color: var(--theme-text-primary);
      font-size: var(--font-size-md);
      font-weight: 600;
    }

    .issue-description p {
      margin: 0;
      color: var(--theme-text-secondary);
      line-height: 1.5;
    }

    .element-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .element-item {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2);
      background: var(--theme-bg-secondary);
      border-radius: var(--radius-md);
      border: 1px solid var(--theme-border-primary);
    }

    .element-item i {
      color: var(--theme-text-secondary);
    }

    .element-item span {
      flex: 1;
      font-size: var(--font-size-sm);
      color: var(--theme-text-primary);
    }

    .btn-focus {
      width: 24px;
      height: 24px;
      border: none;
      background: var(--theme-accent);
      color: var(--theme-accent-text);
      border-radius: var(--radius-sm);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: var(--font-size-sm);
      transition: all 0.2s ease;
    }

    .btn-focus:hover {
      background: var(--theme-accent-hover);
      transform: translateY(-1px);
    }

    .issue-tips ul {
      margin: 0;
      padding-left: var(--space-4);
    }

    .issue-tips li {
      margin-bottom: var(--space-1);
      color: var(--theme-text-secondary);
      line-height: 1.4;
    }

    .issue-tips li:last-child {
      margin-bottom: 0;
    }

    .quick-fix-section {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
    }

    .quick-fix-section p {
      margin: 0;
      flex: 1;
      color: var(--theme-text-secondary);
      font-size: var(--font-size-sm);
    }

    .btn-quick-fix {
      padding: var(--space-2) var(--space-3);
      background: var(--theme-accent);
      color: var(--theme-accent-text);
      border: none;
      border-radius: var(--radius-md);
      font-size: var(--font-size-sm);
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: var(--space-2);
      transition: all 0.2s ease;
    }

    .btn-quick-fix:hover {
      background: var(--theme-accent-hover);
      transform: translateY(-1px);
    }

    .issue-resolution {
      padding-top: var(--space-3);
      border-top: 1px solid var(--theme-border-primary);
    }

    .resolution-status {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      margin-bottom: var(--space-3);
      font-size: var(--font-size-sm);
    }

    .resolution-status.resolved {
      color: #22c55e;
    }

    .resolution-status.unresolved {
      color: #ef4444;
    }

    .resolution-status i {
      font-size: var(--font-size-lg);
    }

    .resolution-actions {
      display: flex;
      justify-content: flex-end;
    }

    .btn-resolve {
      padding: var(--space-2) var(--space-3);
      background: var(--theme-accent);
      color: var(--theme-accent-text);
      border: none;
      border-radius: var(--radius-md);
      font-size: var(--font-size-sm);
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: var(--space-2);
      transition: all 0.2s ease;
    }

    .btn-resolve:hover {
      background: var(--theme-accent-hover);
      transform: translateY(-1px);
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .issue-detail-panel {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        max-width: none;
        max-height: none;
        border-radius: 0;
      }

      .detail-header {
        border-radius: 0;
      }

      .issue-header {
        flex-direction: column;
        text-align: center;
      }

      .quick-fix-section {
        flex-direction: column;
        align-items: stretch;
      }

      .btn-quick-fix {
        justify-content: center;
      }
    }
  `]
})
export class ValidationIssueDetailComponent {
  @Input() issue!: ValidationIssue;

  @Output() closeDetail = new EventEmitter<void>();
  @Output() nodeFocus = new EventEmitter<string>();
  @Output() connectionFocus = new EventEmitter<string>();
  @Output() issueResolved = new EventEmitter<ValidationIssue>();
  @Output() quickFixApplied = new EventEmitter<{ issue: ValidationIssue; fix: any }>();

  getTypeClass(type: string): string {
    return `issue-icon ${type}`;
  }

  getTypeIcon(type: string): string {
    switch (type) {
      case 'error': return 'pi-times-circle';
      case 'warning': return 'pi-exclamation-triangle';
      case 'info': return 'pi-info-circle';
      default: return 'pi-question-circle';
    }
  }

  getTypeLabel(type: string): string {
    return type.charAt(0).toUpperCase() + type.slice(1);
  }

  getSeverityClass(severity: string): string {
    return severity;
  }

  getCategoryClass(category: string): string {
    return category;
  }

  getCategoryLabel(category: string): string {
    const labels: { [key: string]: string } = {
      'connection': 'Connection',
      'configuration': 'Configuration',
      'logic': 'Logic',
      'performance': 'Performance',
      'compatibility': 'Compatibility'
    };
    return labels[category] || category;
  }

  getTimeAgo(timestamp: number): string {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (days > 0) return `${days} days ago`;
    if (hours > 0) return `${hours} hours ago`;
    if (minutes > 0) return `${minutes} minutes ago`;
    return 'Just now';
  }

  getResolutionClass(): string {
    return this.issue.resolved ? 'resolved' : 'unresolved';
  }

  getResolutionIcon(): string {
    return this.issue.resolved ? 'pi-check-circle' : 'pi-exclamation-circle';
  }

  getResolutionText(): string {
    return this.issue.resolved ? 'Issue Resolved' : 'Issue Unresolved';
  }

  onMarkResolved(): void {
    this.issueResolved.emit(this.issue);
  }

  onApplyQuickFix(): void {
    if (this.issue.quickFix) {
      this.quickFixApplied.emit({
        issue: this.issue,
        fix: this.issue.quickFix
      });
    }
  }
}
