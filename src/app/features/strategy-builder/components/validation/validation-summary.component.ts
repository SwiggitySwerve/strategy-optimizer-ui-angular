import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ValidationSummary } from './validation-panel.component';

@Component({
  selector: 'app-validation-summary',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="validation-summary" *ngIf="summary">
      <div class="summary-header">
        <div class="status-section">
          <div class="status-indicator" [class]="getStatusClass()">
            <i class="pi" [class]="getStatusIcon()"></i>
            <span class="status-text">{{ getStatusText() }}</span>
          </div>
          <div class="progress-section" *ngIf="validationProgress < 100">
            <div class="progress-bar">
              <div class="progress-fill" [style.width.%]="validationProgress"></div>
            </div>
            <span class="progress-text">{{ validationProgress }}% complete</span>
          </div>
        </div>
        
        <div class="summary-stats">
          <div class="stat-badge error" *ngIf="summary.errors > 0">
            <span class="stat-count">{{ summary.errors }}</span>
            <span class="stat-label">ERRORS</span>
          </div>
          <div class="stat-badge warning" *ngIf="summary.warnings > 0">
            <span class="stat-count">{{ summary.warnings }}</span>
            <span class="stat-label">WARN</span>
          </div>
          <div class="stat-badge info" *ngIf="summary.infos > 0">
            <span class="stat-count">{{ summary.infos }}</span>
            <span class="stat-label">INFO</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .validation-summary {
      padding: var(--space-4);
      border-bottom: 1px solid var(--theme-border-primary);
      background: var(--theme-bg-secondary);
    }

    .summary-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--space-4);
    }

    .status-section {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .status-indicator {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-3);
      border-radius: var(--radius-lg);
      font-size: var(--font-size-sm);
      font-weight: 600;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      box-shadow: var(--shadow-sm);
      border: 1px solid transparent;
    }

    .status-indicator.valid {
      background: rgba(34, 197, 94, 0.15);
      color: #22c55e;
      border-color: rgba(34, 197, 94, 0.3);
    }

    .status-indicator.warning {
      background: rgba(245, 158, 11, 0.15);
      color: #f59e0b;
      border-color: rgba(245, 158, 11, 0.3);
    }

    .status-indicator.error {
      background: rgba(239, 68, 68, 0.15);
      color: #ef4444;
      border-color: rgba(239, 68, 68, 0.3);
    }

    .status-indicator.validating {
      background: rgba(59, 130, 246, 0.15);
      color: #3b82f6;
      border-color: rgba(59, 130, 246, 0.3);
    }

    .status-indicator i {
      font-size: var(--font-size-lg);
    }

    .progress-section {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .progress-bar {
      width: 100%;
      height: 8px;
      background: var(--theme-bg-tertiary);
      border-radius: var(--radius-full);
      overflow: hidden;
      border: 1px solid var(--theme-border-secondary);
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--primary-500), var(--primary-600));
      border-radius: var(--radius-full);
      transition: width 0.3s ease;
      box-shadow: 0 0 8px rgba(59, 130, 246, 0.3);
    }

    .progress-text {
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
      font-weight: 500;
      text-align: center;
    }

    .summary-stats {
      display: flex;
      gap: var(--space-2);
      flex-shrink: 0;
    }

    .stat-badge {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: var(--space-2) var(--space-3);
      border-radius: var(--radius-lg);
      min-width: 60px;
      border: 1px solid transparent;
      box-shadow: var(--shadow-sm);
      transition: all 0.2s ease;
    }

    .stat-badge:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
    }

    .stat-badge.error {
      background: rgba(239, 68, 68, 0.15);
      border-color: rgba(239, 68, 68, 0.3);
    }

    .stat-badge.warning {
      background: rgba(245, 158, 11, 0.15);
      border-color: rgba(245, 158, 11, 0.3);
    }

    .stat-badge.info {
      background: rgba(59, 130, 246, 0.15);
      border-color: rgba(59, 130, 246, 0.3);
    }

    .stat-count {
      font-size: var(--font-size-xl);
      font-weight: 700;
      line-height: 1;
      margin-bottom: var(--space-1);
    }

    .stat-badge.error .stat-count {
      color: #ef4444;
    }

    .stat-badge.warning .stat-count {
      color: #f59e0b;
    }

    .stat-badge.info .stat-count {
      color: #3b82f6;
    }

    .stat-label {
      font-size: var(--font-size-xs);
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--theme-text-secondary);
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .summary-header {
        flex-direction: column;
        gap: var(--space-3);
      }

      .summary-stats {
        align-self: stretch;
        justify-content: space-around;
      }

      .stat-badge {
        flex: 1;
        min-width: auto;
      }
    }

    @media (max-width: 480px) {
      .validation-summary {
        padding: var(--space-3);
      }

      .status-indicator {
        font-size: var(--font-size-xs);
        padding: var(--space-1-5) var(--space-2);
      }

      .stat-badge {
        padding: var(--space-1-5) var(--space-2);
      }

      .stat-count {
        font-size: var(--font-size-lg);
      }
    }
  `]
})
export class ValidationSummaryComponent {
  @Input() summary: ValidationSummary | null = null;
  @Input() validationProgress = 0;

  getStatusClass(): string {
    if (!this.summary) return 'validating';

    if (this.summary.errors > 0) return 'error';
    if (this.summary.warnings > 0) return 'warning';
    if (this.summary.isValid) return 'valid';

    return 'warning';
  }

  getStatusIcon(): string {
    const statusClass = this.getStatusClass();

    switch (statusClass) {
      case 'valid': return 'pi-check-circle';
      case 'warning': return 'pi-exclamation-triangle';
      case 'error': return 'pi-times-circle';
      case 'validating': return 'pi-spinner';
      default: return 'pi-question-circle';
    }
  }

  getStatusText(): string {
    if (!this.summary) return 'Validating...';

    const parts: string[] = [];

    if (typeof this.summary.score === 'number') {
      parts.push(`Score ${Math.round(this.summary.score)}/100`);
    }

    if (this.summary.errors > 0) {
      parts.push(`${this.summary.errors} error${this.summary.errors === 1 ? '' : 's'}`);
    } else if (this.summary.warnings > 0) {
      parts.push(`${this.summary.warnings} warning${this.summary.warnings === 1 ? '' : 's'}`);
    } else if (this.summary.isValid) {
      parts.push('All checks passed');
    }

    return parts.join(' · ') || 'Review results';
  }
}
