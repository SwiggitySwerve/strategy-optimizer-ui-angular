import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ValidationIssue } from './validation-panel.component';

@Component({
  selector: 'app-validation-issues-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="issues-container">
      <!-- Empty State -->
      <div *ngIf="issues.length === 0" class="no-issues">
        <div class="no-issues-icon">
          <i class="pi pi-check-circle"></i>
        </div>
        <h4>{{ getEmptyStateTitle() }}</h4>
        <p>{{ getEmptyStateMessage() }}</p>
      </div>

      <!-- Issues List -->
      <div class="issues-list" *ngIf="issues.length > 0">
        <div
          *ngFor="let issue of issues; trackBy: trackByIssueId"
          class="issue-item"
          [class]="getIssueClass(issue)"
          (click)="issueSelected.emit(issue)"
          (keydown.enter)="issueSelected.emit(issue)"
          (keydown.space)="$event.preventDefault(); issueSelected.emit(issue)"
          tabindex="0"
          role="button"
          [attr.aria-label]="'View issue details: ' + issue.message"
        >
          <div class="issue-header">
            <div class="issue-icon">
              <i class="pi" [class]="getIssueIcon(issue)"></i>
            </div>
            <div class="issue-content">
              <h5 class="issue-title">{{ issue.title }}</h5>
              <p class="issue-message">{{ issue.message }}</p>
              <div class="issue-meta">
                <span class="issue-category" [class]="getCategoryClass(issue.category)">
                  {{ getCategoryLabel(issue.category) }}
                </span>
                <span class="issue-severity" [class]="getSeverityClass(issue.severity)">
                  {{ issue.severity }}
                </span>
                <span class="issue-time" *ngIf="issue.timestamp">
                  {{ getTimeAgo(issue.timestamp) }}
                </span>
              </div>
            </div>
            <div class="issue-actions">
              <div class="issue-status" [class]="getStatusClass(issue)">
                <i class="pi" [class]="getStatusIcon(issue)"></i>
              </div>
            </div>
          </div>

          <!-- Expanded Tips -->
          <div class="issue-tips" *ngIf="issue.expanded && issue.tips && issue.tips.length > 0">
            <h6>Tips:</h6>
            <ul>
              <li *ngFor="let tip of issue.tips">{{ tip }}</li>
            </ul>
          </div>

          <!-- Quick Fix -->
          <div class="issue-quick-fix" *ngIf="issue.quickFix">
            <button type="button" class="btn-quick-fix" (click)="onQuickFixClick(issue)">
              <i class="pi pi-wrench"></i>
              {{ issue.quickFix.label }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .issues-container {
      flex: 1;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    .no-issues {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: var(--space-8);
      text-align: center;
      color: var(--theme-text-secondary);
    }

    .no-issues-icon {
      font-size: 3rem;
      margin-bottom: var(--space-4);
      opacity: 0.5;
      color: var(--success-500);
    }

    .no-issues h4 {
      margin: 0 0 var(--space-2) 0;
      color: var(--theme-text-primary);
      font-size: var(--font-size-lg);
      font-weight: 600;
    }

    .no-issues p {
      margin: 0;
      font-size: var(--font-size-sm);
      max-width: 300px;
    }

    .issues-list {
      flex: 1;
      overflow-y: auto;
      padding: var(--space-3);
    }

    .issue-item {
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      margin-bottom: var(--space-3);
      cursor: pointer;
      transition: all 0.2s ease;
      position: relative;
      overflow: hidden;
      box-shadow: var(--shadow-sm);
    }

    .issue-item:hover {
      border-color: var(--primary-500);
      box-shadow: var(--shadow-md);
      transform: translateY(-2px);
    }

    .issue-item:focus {
      outline: 2px solid var(--primary-500);
      outline-offset: 2px;
    }

    .issue-item:last-child {
      margin-bottom: 0;
    }

    /* Issue Type Colors */
    .issue-item.error {
      border-left: 4px solid #ef4444;
    }

    .issue-item.warning {
      border-left: 4px solid #f59e0b;
    }

    .issue-item.info {
      border-left: 4px solid #3b82f6;
    }

    .issue-header {
      display: flex;
      gap: var(--space-3);
      padding: var(--space-4);
      align-items: flex-start;
    }

    .issue-icon {
      flex-shrink: 0;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      font-size: var(--font-size-lg);
      background: var(--theme-bg-secondary);
      border: 1px solid var(--theme-border-secondary);
    }

    .issue-item.error .issue-icon {
      background: rgba(239, 68, 68, 0.1);
      border-color: rgba(239, 68, 68, 0.3);
      color: #ef4444;
    }

    .issue-item.warning .issue-icon {
      background: rgba(245, 158, 11, 0.1);
      border-color: rgba(245, 158, 11, 0.3);
      color: #f59e0b;
    }

    .issue-item.info .issue-icon {
      background: rgba(59, 130, 246, 0.1);
      border-color: rgba(59, 130, 246, 0.3);
      color: #3b82f6;
    }

    .issue-content {
      flex: 1;
      min-width: 0;
    }

    .issue-title {
      margin: 0 0 var(--space-2) 0;
      font-size: var(--font-size-md);
      font-weight: 600;
      color: var(--theme-text-primary);
      line-height: 1.3;
    }

    .issue-message {
      margin: 0 0 var(--space-3) 0;
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
      line-height: 1.4;
    }

    .issue-meta {
      display: flex;
      gap: var(--space-2);
      align-items: center;
      flex-wrap: wrap;
    }

    .issue-category,
    .issue-severity {
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-md);
      font-size: var(--font-size-xs);
      font-weight: 600;
      text-transform: capitalize;
      letter-spacing: 0.5px;
      border: 1px solid transparent;
    }

    .issue-category.connection {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
      border-color: rgba(59, 130, 246, 0.3);
    }

    .issue-category.configuration {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
      border-color: rgba(16, 185, 129, 0.3);
    }

    .issue-category.logic {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
      border-color: rgba(245, 158, 11, 0.3);
    }

    .issue-category.performance {
      background: rgba(139, 69, 19, 0.1);
      color: #a855f7;
      border-color: rgba(139, 69, 19, 0.3);
    }

    .issue-category.compatibility {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
      border-color: rgba(239, 68, 68, 0.3);
    }

    .issue-severity.critical {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
      border-color: rgba(239, 68, 68, 0.3);
    }

    .issue-severity.high {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
      border-color: rgba(239, 68, 68, 0.3);
    }

    .issue-severity.medium {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
      border-color: rgba(245, 158, 11, 0.3);
    }

    .issue-severity.low {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
      border-color: rgba(59, 130, 246, 0.3);
    }

    .issue-time {
      font-size: var(--font-size-xs);
      color: var(--theme-text-tertiary);
      font-weight: 500;
    }

    .issue-actions {
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }

    .issue-status {
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      font-size: var(--font-size-sm);
      border: 1px solid transparent;
      transition: all 0.2s ease;
    }

    .issue-status.resolved {
      background: rgba(34, 197, 94, 0.1);
      color: #22c55e;
      border-color: rgba(34, 197, 94, 0.3);
    }

    .issue-status.unresolved {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
      border-color: rgba(239, 68, 68, 0.3);
    }

    .issue-tips {
      padding: var(--space-4);
      border-top: 1px solid var(--theme-border-primary);
      background: var(--theme-bg-secondary);
      margin: 0 var(--space-4) var(--space-4) var(--space-4);
      border-radius: var(--radius-md);
    }

    .issue-tips h6 {
      margin: 0 0 var(--space-2) 0;
      font-size: var(--font-size-sm);
      font-weight: 600;
      color: var(--theme-text-primary);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .issue-tips ul {
      margin: 0;
      padding-left: var(--space-4);
      color: var(--theme-text-secondary);
    }

    .issue-tips li {
      margin-bottom: var(--space-1);
      font-size: var(--font-size-sm);
      line-height: 1.4;
    }

    .issue-quick-fix {
      padding: var(--space-3) var(--space-4) var(--space-4) var(--space-4);
      border-top: 1px solid var(--theme-border-primary);
      background: var(--theme-bg-secondary);
    }

    .btn-quick-fix {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--primary-500);
      border-radius: var(--radius-md);
      background: var(--primary-500);
      color: white;
      font-size: var(--font-size-sm);
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .btn-quick-fix:hover {
      background: var(--primary-600);
      border-color: var(--primary-600);
      transform: translateY(-1px);
      box-shadow: var(--shadow-sm);
    }

    .btn-quick-fix:active {
      transform: translateY(0);
    }

    .btn-quick-fix i {
      font-size: var(--font-size-sm);
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .issues-list {
        padding: var(--space-2);
      }

      .issue-header {
        padding: var(--space-3);
        gap: var(--space-2);
      }

      .issue-icon {
        width: 36px;
        height: 36px;
        font-size: var(--font-size-md);
      }

      .issue-title {
        font-size: var(--font-size-sm);
      }

      .issue-message {
        font-size: var(--font-size-xs);
      }

      .issue-meta {
        gap: var(--space-1);
      }

      .issue-category,
      .issue-severity {
        font-size: var(--font-size-xs);
        padding: var(--space-1) var(--space-1-5);
      }

      .issue-tips,
      .issue-quick-fix {
        margin: 0 var(--space-3) var(--space-3) var(--space-3);
        padding: var(--space-3);
      }
    }

    @media (max-width: 480px) {
      .issue-header {
        flex-direction: column;
        gap: var(--space-2);
        align-items: flex-start;
      }

      .issue-icon {
        width: 32px;
        height: 32px;
        font-size: var(--font-size-sm);
      }

      .issue-meta {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-1);
      }

      .issue-actions {
        align-self: flex-end;
      }
    }
  `]
})
export class ValidationIssuesListComponent {
  @Input() issues: ValidationIssue[] = [];

  @Output() issueSelected = new EventEmitter<ValidationIssue>();

  trackByIssueId(index: number, issue: ValidationIssue): string {
    return issue.id;
  }

  getIssueClass(issue: ValidationIssue): string {
    return `issue-item ${issue.type}`;
  }

  getIssueIcon(issue: ValidationIssue): string {
    switch (issue.type) {
      case 'error': return 'pi-times-circle';
      case 'warning': return 'pi-exclamation-triangle';
      case 'info': return 'pi-info-circle';
      default: return 'pi-question-circle';
    }
  }

  getCategoryClass(category: string): string {
    return `issue-category ${category}`;
  }

  getCategoryLabel(category: string): string {
    const labels: { [key: string]: string } = {
      connection: 'Connection',
      configuration: 'Config',
      logic: 'Logic',
      performance: 'Performance',
      compatibility: 'Compatibility'
    };
    return labels[category] || category;
  }

  getSeverityClass(severity: string): string {
    return `issue-severity ${severity}`;
  }

  getStatusClass(issue: ValidationIssue): string {
    return issue.resolved ? 'resolved' : 'unresolved';
  }

  getStatusIcon(issue: ValidationIssue): string {
    return issue.resolved ? 'pi-check' : 'pi-times';
  }

  getTimeAgo(timestamp: number): string {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Just now';
    if (minutes === 1) return '1m ago';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours === 1) return '1h ago';
    if (hours < 24) return `${hours}h ago`;
    if (days === 1) return '1d ago';
    return `${days}d ago`;
  }

  getEmptyStateTitle(): string {
    return 'No Issues Found';
  }

  getEmptyStateMessage(): string {
    return 'Your strategy is valid and ready to use. All components are properly configured and connected.';
  }

  onQuickFixClick(issue: ValidationIssue): void {
    // Handle quick fix click
    console.log('Quick fix clicked for issue:', issue);
  }
}
