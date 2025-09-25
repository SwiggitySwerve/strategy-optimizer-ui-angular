import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { PerformanceReport } from '../../../../core/services/performance-monitor-wrapper.service';

@Component({
  selector: 'app-reports-table',
  standalone: true,
  imports: [CommonModule, ButtonModule, TableModule],
  template: `
    <div class="reports-table">
      <div class="table-header">
        <h3>Performance Reports</h3>
        <div class="table-actions">
          <p-button
            label="Generate New"
            icon="pi pi-plus"
            styleClass="p-button-primary p-button-sm"
            (onClick)="generateNewReport.emit()">
          </p-button>
        </div>
      </div>

      <div class="table-container">
        <p-table
          [value]="reports"
          [paginator]="true"
          [rows]="5"
          [rowsPerPageOptions]="[5, 10, 25]"
          [showCurrentPageReport]="true"
          currentPageReportTemplate="Showing {first} to {last} of {totalRecords} reports"
          responsiveLayout="scroll"
          styleClass="p-datatable-striped">

          <ng-template pTemplate="caption">
            <div class="table-caption">
              <span>Historical performance reports and system health summaries</span>
            </div>
          </ng-template>

          <ng-template pTemplate="header">
            <tr>
              <th pSortableColumn="startTime">
                Start Time
                <p-sortIcon field="startTime"></p-sortIcon>
              </th>
              <th pSortableColumn="endTime">
                End Time
                <p-sortIcon field="endTime"></p-sortIcon>
              </th>
              <th pSortableColumn="summary.systemHealth">
                System Health
                <p-sortIcon field="summary.systemHealth"></p-sortIcon>
              </th>
              <th pSortableColumn="summary.overallScore">
                Overall Score
                <p-sortIcon field="summary.overallScore"></p-sortIcon>
              </th>
              <th pSortableColumn="summary.criticalIssues">
                Critical Issues
                <p-sortIcon field="summary.criticalIssues"></p-sortIcon>
              </th>
              <th pSortableColumn="summary.warnings">
                Warnings
                <p-sortIcon field="summary.warnings"></p-sortIcon>
              </th>
              <th pSortableColumn="generatedAt">
                Generated
                <p-sortIcon field="generatedAt"></p-sortIcon>
              </th>
              <th>Actions</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-report>
            <tr>
              <td>
                <span class="timestamp">{{ formatTimestamp(report.startTime) }}</span>
              </td>
              <td>
                <span class="timestamp">{{ formatTimestamp(report.endTime) }}</span>
              </td>
              <td>
                <span class="health-badge" [class]="getHealthClass(report.summary?.systemHealth)">
                  {{ getHealthText(report.summary?.systemHealth) }}
                </span>
              </td>
              <td>
                <span class="score-value" [class]="getScoreClass(report.summary?.overallScore)">
                  {{ report.summary?.overallScore | number:'1.0-0' }}
                </span>
              </td>
              <td>
                <span class="issues-count" [class]="getIssuesClass(report.summary?.criticalIssues)">
                  {{ report.summary?.criticalIssues || 0 }}
                </span>
              </td>
              <td>
                <span class="warnings-count" [class]="getWarningsClass(report.summary?.warnings)">
                  {{ report.summary?.warnings || 0 }}
                </span>
              </td>
              <td>
                <span class="timestamp">{{ formatTimestamp(report.generatedAt) }}</span>
              </td>
              <td>
                <div class="action-buttons">
                  <p-button
                    icon="pi pi-eye"
                    styleClass="p-button-text p-button-sm"
                    pTooltip="View Report"
                    tooltipPosition="top"
                    (onClick)="viewReport.emit(report)">
                  </p-button>
                  <p-button
                    icon="pi pi-download"
                    styleClass="p-button-text p-button-sm"
                    pTooltip="Export PDF"
                    tooltipPosition="top"
                    (onClick)="exportReport.emit(report)">
                  </p-button>
                </div>
              </td>
            </tr>
          </ng-template>

          <ng-template pTemplate="emptymessage">
            <tr>
              <td colspan="8" class="empty-message">
                <div class="empty-state">
                  <i class="pi pi-file"></i>
                  <span>No performance reports available</span>
                </div>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>
    </div>
  `,
  styles: [`
    .reports-table {
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-lg);
      padding: var(--space-6);
      box-shadow: var(--shadow-sm);
    }

    .table-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: var(--space-4);
      padding-bottom: var(--space-3);
      border-bottom: 1px solid var(--theme-border-primary);
    }

    .table-header h3 {
      margin: 0;
      font-size: var(--font-size-lg);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .table-actions {
      display: flex;
      gap: var(--space-2);
    }

    .table-container {
      overflow-x: auto;
    }

    .table-caption {
      padding: var(--space-3);
      background: var(--theme-bg-secondary);
      border-bottom: 1px solid var(--theme-border-primary);
      color: var(--theme-text-secondary);
      font-size: var(--font-size-sm);
    }

    .timestamp {
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
      font-family: monospace;
    }

    .health-badge {
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-sm);
      font-size: var(--font-size-xs);
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .health-badge.healthy {
      background: rgba(34, 197, 94, 0.1);
      color: #22c55e;
    }

    .health-badge.warning {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    .health-badge.critical {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    .score-value {
      font-size: var(--font-size-sm);
      font-weight: 600;
      font-family: monospace;
    }

    .score-value.excellent {
      color: #22c55e;
    }

    .score-value.good {
      color: #10b981;
    }

    .score-value.warning {
      color: #f59e0b;
    }

    .score-value.poor {
      color: #ef4444;
    }

    .issues-count,
    .warnings-count {
      font-size: var(--font-size-sm);
      font-weight: 600;
      font-family: monospace;
    }

    .issues-count.critical {
      color: #ef4444;
    }

    .issues-count.warning {
      color: #f59e0b;
    }

    .issues-count.normal {
      color: #22c55e;
    }

    .warnings-count.warning {
      color: #f59e0b;
    }

    .warnings-count.normal {
      color: #22c55e;
    }

    .action-buttons {
      display: flex;
      gap: var(--space-1);
      justify-content: center;
    }

    .empty-message {
      text-align: center;
      padding: var(--space-8);
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-3);
      color: var(--theme-text-secondary);
    }

    .empty-state i {
      font-size: var(--font-size-3xl);
      opacity: 0.5;
    }

    .empty-state span {
      font-size: var(--font-size-lg);
    }

    /* PrimeNG table customizations */
    :host ::ng-deep .p-datatable {
      .p-datatable-thead > tr > th {
        background: var(--theme-bg-secondary);
        color: var(--theme-text-primary);
        font-weight: 600;
        font-size: var(--font-size-sm);
        padding: var(--space-3);
        border-bottom: 1px solid var(--theme-border-primary);
      }

      .p-datatable-tbody > tr > td {
        padding: var(--space-3);
        border-bottom: 1px solid var(--theme-border-secondary);
      }

      .p-datatable-tbody > tr:hover {
        background: var(--theme-bg-tertiary);
      }

      .p-paginator {
        background: var(--theme-bg-secondary);
        color: var(--theme-text-primary);
        border-top: 1px solid var(--theme-border-primary);
      }
    }

    /* Responsive adjustments */
    @media (max-width: 1024px) {
      .reports-table {
        padding: var(--space-4);
      }

      .table-header {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-3);
      }

      :host ::ng-deep .p-datatable {
        .p-datatable-thead > tr > th,
        .p-datatable-tbody > tr > td {
          padding: var(--space-2);
          font-size: var(--font-size-xs);
        }
      }

      .timestamp {
        font-size: var(--font-size-xs);
      }
    }

    @media (max-width: 768px) {
      .reports-table {
        padding: var(--space-3);
      }

      :host ::ng-deep .p-datatable {
        font-size: var(--font-size-sm);
      }

      .action-buttons {
        flex-direction: column;
        gap: var(--space-0-5);
      }
    }

    @media (max-width: 480px) {
      .reports-table {
        padding: var(--space-2);
      }

      .table-header h3 {
        font-size: var(--font-size-base);
      }

      :host ::ng-deep .p-datatable {
        font-size: var(--font-size-xs);
      }

      .empty-state {
        padding: var(--space-6);
      }

      .empty-state span {
        font-size: var(--font-size-base);
      }
    }
  `]
})
export class ReportsTableComponent {
  @Input() reports: PerformanceReport[] = [];
  @Output() viewReport = new EventEmitter<PerformanceReport>();
  @Output() exportReport = new EventEmitter<PerformanceReport>();
  @Output() generateNewReport = new EventEmitter<void>();

  getHealthClass(health?: string): string {
    switch (health?.toLowerCase()) {
      case 'healthy':
      case 'good':
        return 'healthy';
      case 'warning':
        return 'warning';
      case 'critical':
      case 'error':
        return 'critical';
      default:
        return 'healthy';
    }
  }

  getHealthText(health?: string): string {
    switch (health?.toLowerCase()) {
      case 'healthy':
        return 'Healthy';
      case 'warning':
        return 'Warning';
      case 'critical':
        return 'Critical';
      default:
        return 'Unknown';
    }
  }

  getScoreClass(score?: number): string {
    if (!score) return 'poor';
    if (score >= 90) return 'excellent';
    if (score >= 75) return 'good';
    if (score >= 60) return 'warning';
    return 'poor';
  }

  getIssuesClass(count?: number): string {
    if (!count) return 'normal';
    if (count > 5) return 'critical';
    if (count > 0) return 'warning';
    return 'normal';
  }

  getWarningsClass(count?: number): string {
    if (!count) return 'normal';
    if (count > 10) return 'warning';
    return 'normal';
  }

  formatTimestamp(timestamp: number): string {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) { // Less than 1 minute
      return 'Just now';
    } else if (diff < 3600000) { // Less than 1 hour
      return `${Math.floor(diff / 60000)}m ago`;
    } else if (diff < 86400000) { // Less than 1 day
      return `${Math.floor(diff / 3600000)}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  }
}
