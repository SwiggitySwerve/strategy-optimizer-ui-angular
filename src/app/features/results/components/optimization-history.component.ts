import { Component, Input } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

export interface OptimizationResult {
  id: string;
  strategy_id: string;
  campaign_id: string;
  performance_metrics?: {
    total_return?: number;
    sharpe_ratio?: number;
    max_drawdown?: number;
    win_rate?: number;
    total_trades?: number;
    profit_factor?: number;
  };
  created_at: string;
  status?: string;
  parameters?: Record<string, any>;
}

@Component({
  selector: 'app-optimization-history',
  standalone: true,
  imports: [CommonModule, DatePipe],
  template: `
    <div class="optimization-history">
      <div class="history-header">
        <h3>Optimization History</h3>
        <p class="history-subtitle">Timeline of optimization runs and their performance</p>
      </div>

      <div class="history-timeline" *ngIf="results && results.length > 0; else noData">
        <div class="timeline-item" *ngFor="let result of results; trackBy: trackByResult">
          <div class="timeline-marker" [class]="getResultStatusClass(result)"></div>
          <div class="timeline-content">
            <div class="timeline-header">
              <h4>{{ result.strategy_id }}</h4>
              <span class="timeline-date">{{ result.created_at | date:'short' }}</span>
            </div>
            <div class="timeline-metrics" *ngIf="result.performance_metrics">
              <span class="metric" *ngIf="result.performance_metrics.total_return !== undefined">
                Return: {{ result.performance_metrics.total_return | number:'1.2-2' }}%
              </span>
              <span class="metric" *ngIf="result.performance_metrics.sharpe_ratio !== undefined">
                Sharpe: {{ result.performance_metrics.sharpe_ratio | number:'1.3-3' }}
              </span>
              <span class="metric" *ngIf="result.performance_metrics.total_trades !== undefined">
                Trades: {{ result.performance_metrics.total_trades }}
              </span>
              <span class="metric" *ngIf="result.status">
                Status: {{ result.status }}
              </span>
            </div>
            <div class="timeline-parameters" *ngIf="result.parameters && getParameterKeys(result.parameters).length > 0">
              <small>Key Parameters: {{ formatParameters(result.parameters) }}</small>
            </div>
          </div>
        </div>
      </div>

      <ng-template #noData>
        <div class="no-data">
          <div class="no-data-content">
            <i class="pi pi-history"></i>
            <h4>No Optimization History</h4>
            <p>Optimization history will appear here after running campaigns.</p>
          </div>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .optimization-history {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .history-header {
      text-align: center;
    }

    .history-header h3 {
      margin: 0 0 8px 0;
      font-size: 24px;
      font-weight: 600;
      color: #1e293b;
    }

    .history-subtitle {
      margin: 0;
      font-size: 14px;
      color: #6b7280;
    }

    .history-timeline {
      position: relative;
      padding-left: 32px;
    }

    .timeline-item {
      position: relative;
      padding: 20px 0;
      border-left: 2px solid #e5e7eb;
    }

    .timeline-item:not(:last-child) {
      border-left-color: #e5e7eb;
    }

    .timeline-item:last-child {
      border-left-color: transparent;
    }

    .timeline-marker {
      position: absolute;
      left: -6px;
      top: 24px;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: #e5e7eb;
      border: 2px solid white;
      box-shadow: 0 0 0 2px #e5e7eb;
    }

    .timeline-marker.success {
      background: #10b981;
      box-shadow: 0 0 0 2px #10b981;
    }

    .timeline-marker.warning {
      background: #f59e0b;
      box-shadow: 0 0 0 2px #f59e0b;
    }

    .timeline-marker.error {
      background: #ef4444;
      box-shadow: 0 0 0 2px #ef4444;
    }

    .timeline-marker.running {
      background: #3b82f6;
      box-shadow: 0 0 0 2px #3b82f6;
      animation: pulse 2s infinite;
    }

    .timeline-content {
      background: white;
      padding: 16px;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
      margin-left: 16px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .timeline-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 8px;
    }

    .timeline-header h4 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #1e293b;
    }

    .timeline-date {
      font-size: 12px;
      color: #6b7280;
      background: #f3f4f6;
      padding: 4px 8px;
      border-radius: 12px;
    }

    .timeline-metrics {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 8px;
    }

    .metric {
      font-size: 12px;
      color: #6b7280;
      background: #f8fafc;
      padding: 4px 8px;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
    }

    .timeline-parameters {
      font-size: 12px;
      color: #6b7280;
      background: #f0f9ff;
      padding: 8px 12px;
      border-radius: 6px;
      border-left: 3px solid #0ea5e9;
    }

    .no-data {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 300px;
      background: #f8fafc;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
    }

    .no-data-content {
      text-align: center;
      max-width: 400px;
    }

    .no-data-content i {
      font-size: 48px;
      color: #cbd5e1;
      margin-bottom: 16px;
    }

    .no-data-content h4 {
      margin: 0 0 8px 0;
      font-size: 20px;
      font-weight: 600;
      color: #1e293b;
    }

    .no-data-content p {
      margin: 0;
      font-size: 14px;
      color: #6b7280;
    }

    /* Pulse animation for running status */
    @keyframes pulse {
      0%, 100% {
        opacity: 1;
        transform: scale(1);
      }
      50% {
        opacity: 0.7;
        transform: scale(1.1);
      }
    }

    /* Dark mode styles */
    .dark .history-header h3 {
      color: #f9fafb;
    }

    .dark .history-subtitle {
      color: #9ca3af;
    }

    .dark .timeline-item {
      border-left-color: #374151;
    }

    .dark .timeline-item:last-child {
      border-left-color: transparent;
    }

    .dark .timeline-content {
      background: #1f2937;
      border-color: #374151;
      color: #f9fafb;
    }

    .dark .timeline-header h4 {
      color: #f9fafb;
    }

    .dark .timeline-date {
      color: #9ca3af;
      background: #374151;
    }

    .dark .metric {
      color: #9ca3af;
      background: #374151;
      border-color: #4b5563;
    }

    .dark .timeline-parameters {
      color: #9ca3af;
      background: #1e3a8a;
      border-left-color: #60a5fa;
    }

    .dark .no-data {
      background: #1f2937;
      border-color: #374151;
    }

    .dark .no-data-content h4 {
      color: #f9fafb;
    }

    .dark .no-data-content p {
      color: #9ca3af;
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .history-timeline {
        padding-left: 24px;
      }

      .timeline-content {
        margin-left: 12px;
        padding: 12px;
      }

      .timeline-header {
        flex-direction: column;
        gap: 8px;
        align-items: flex-start;
      }

      .timeline-metrics {
        flex-direction: column;
        gap: 4px;
      }

      .metric {
        align-self: flex-start;
      }

      .timeline-parameters {
        font-size: 11px;
        padding: 6px 8px;
      }
    }

    @media (max-width: 480px) {
      .history-timeline {
        padding-left: 16px;
      }

      .timeline-marker {
        left: -5px;
        width: 10px;
        height: 10px;
      }

      .timeline-content {
        padding: 8px;
      }

      .history-header h3 {
        font-size: 20px;
      }
    }
  `]
})
export class OptimizationHistoryComponent {
  @Input() results: OptimizationResult[] = [];

  getResultStatusClass(result: OptimizationResult): string {
    if (result.status) {
      return result.status.toLowerCase();
    }

    // Determine status from performance metrics
    if (result.performance_metrics) {
      const returnValue = result.performance_metrics.total_return;
      if (returnValue !== undefined) {
        if (returnValue > 10) return 'success';
        if (returnValue > 0) return 'warning';
        return 'error';
      }
    }

    return 'running'; // Default to running if no status info
  }

  formatParameters(parameters: Record<string, any>): string {
    if (!parameters) return 'N/A';
    const keys = Object.keys(parameters).slice(0, 3);
    return keys.map(key => `${key}: ${parameters[key]}`).join(', ');
  }

  getParameterKeys(parameters: Record<string, any>): string[] {
    return Object.keys(parameters || {});
  }

  trackByResult(index: number, result: OptimizationResult): string {
    return result.id || result.strategy_id;
  }
}
