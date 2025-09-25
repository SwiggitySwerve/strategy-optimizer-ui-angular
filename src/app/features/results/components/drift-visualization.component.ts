import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgxChartsModule, Color, ScaleType } from '@swimlane/ngx-charts';
import { ParameterDriftAlert } from '../../../core/types/results.types';

export interface DriftVisualizationViewModel {
  parameterSeries: Array<{ name: string; series: Array<{ name: string; value: number }> }>;
  scoreVarianceSeries: Array<{ name: string; series: Array<{ name: string; value: number }> }>;
  alerts: ParameterDriftAlert[];
  behaviorAlerts: ParameterDriftAlert[];
  regimeAlerts: ParameterDriftAlert[];
  isLoading: boolean;
  lastUpdated?: string | null;
}

@Component({
  selector: 'app-drift-visualization',
  standalone: true,
  imports: [CommonModule, NgxChartsModule],
  template: `
    <section class="drift-visualization" *ngIf="state">
      <header class="drift-header">
        <div>
          <h2>Parameter Drift Insights</h2>
          <p class="subtitle">Rolling parameter means, score variance, and anomaly alerts</p>
        </div>
        <div class="meta" *ngIf="state.lastUpdated">
          <span class="label">Last Updated</span>
          <span class="value">{{ formatTimestamp(state.lastUpdated) }}</span>
        </div>
      </header>

      <div class="loading-banner" *ngIf="state.isLoading">Loading parameter drift analysis…</div>

      <div class="chart-grid">
        <div class="chart-card">
          <h3>Parameter Drift</h3>
          <ng-container *ngIf="state.parameterSeries?.length; else noDriftData">
            <ngx-charts-line-chart
              [view]="[600, 320]"
              [scheme]="parameterColorScheme"
              [results]="state.parameterSeries"
              [legend]="true"
              [animations]="true"
              [xAxis]="true"
              [yAxis]="true"
              [autoScale]="true"
              [showXAxisLabel]="true"
              [showYAxisLabel]="true"
              [xAxisLabel]="'Completed At'"
              [yAxisLabel]="'Parameter Mean'"
            ></ngx-charts-line-chart>
          </ng-container>
        </div>

        <div class="chart-card">
          <h3>Score Variance</h3>
          <ng-container *ngIf="state.scoreVarianceSeries?.[0]?.series?.length; else noVarianceData">
            <ngx-charts-area-chart
              [view]="[600, 320]"
              [scheme]="varianceColorScheme"
              [results]="state.scoreVarianceSeries"
              [legend]="false"
              [xAxis]="true"
              [yAxis]="true"
              [autoScale]="true"
              [gradient]="true"
              [showXAxisLabel]="true"
              [showYAxisLabel]="true"
              [xAxisLabel]="'Completed At'"
              [yAxisLabel]="'Variance'"
            ></ngx-charts-area-chart>
          </ng-container>
        </div>
      </div>

      <div class="alerts-wrapper">
        <div class="alerts-card">
          <h3>Deviation Alerts</h3>
          <ng-container *ngIf="state.alerts?.length; else noAlerts">
            <ul class="alerts-list">
              <li *ngFor="let alert of state.alerts; trackBy: trackAlert" [ngClass]="['alert', alert.severity]">
                <div class="alert-header">
                  <span class="badge" [ngClass]="alert.type">{{ alert.type | titlecase }}</span>
                  <span class="timestamp">{{ formatTimestamp(alert.timestamp) }}</span>
                </div>
                <div class="alert-body">
                  <strong *ngIf="alert.parameter">{{ alert.parameter }}:</strong>
                  <span>{{ alert.message }}</span>
                </div>
                <dl class="alert-details" *ngIf="alert.details">
                  <div *ngFor="let entry of getDetailEntries(alert.details)">
                    <dt>{{ entry.key }}</dt>
                    <dd>{{ entry.value }}</dd>
                  </div>
                </dl>
              </li>
            </ul>
          </ng-container>
        </div>

        <div class="alerts-columns">
          <div class="column">
            <h4>Behavioral Deviations</h4>
            <ng-container *ngIf="state.behaviorAlerts?.length; else noBehaviorAlerts">
              <ul class="compact-alerts">
                <li *ngFor="let alert of state.behaviorAlerts; trackBy: trackAlert">
                  <span class="timestamp">{{ formatTimestamp(alert.timestamp) }}</span>
                  <span class="message">{{ alert.message }}</span>
                </li>
              </ul>
            </ng-container>
          </div>
          <div class="column">
            <h4>Regime Change Warnings</h4>
            <ng-container *ngIf="state.regimeAlerts?.length; else noRegimeAlerts">
              <ul class="compact-alerts">
                <li *ngFor="let alert of state.regimeAlerts; trackBy: trackAlert">
                  <span class="timestamp">{{ formatTimestamp(alert.timestamp) }}</span>
                  <span class="message">{{ alert.message }}</span>
                </li>
              </ul>
            </ng-container>
          </div>
        </div>
      </div>

      <ng-template #noDriftData>
        <p class="empty-state">Not enough completed trials to compute parameter drift.</p>
      </ng-template>

      <ng-template #noVarianceData>
        <p class="empty-state">Variance data will appear once trials complete across multiple buckets.</p>
      </ng-template>

      <ng-template #noAlerts>
        <p class="empty-state">No drift or deviation alerts detected in the selected window.</p>
      </ng-template>

      <ng-template #noBehaviorAlerts>
        <p class="empty-state">Behavioral metrics are stable.</p>
      </ng-template>

      <ng-template #noRegimeAlerts>
        <p class="empty-state">No potential regime change detected.</p>
      </ng-template>
    </section>
  `,
  styles: `
    .drift-visualization {
      display: flex;
      flex-direction: column;
      gap: var(--space-5);
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-lg);
      padding: var(--space-5);
    }

    .drift-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: var(--space-3);
    }

    .drift-header h2 {
      margin: 0;
      font-size: var(--font-size-xl);
      color: var(--theme-text-primary);
    }

    .drift-header .subtitle {
      margin: 0;
      color: var(--theme-text-secondary);
      font-size: var(--font-size-sm);
    }

    .drift-header .meta {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
    }

    .drift-header .meta .label {
      text-transform: uppercase;
      letter-spacing: 0.08em;
      font-weight: 600;
      color: var(--theme-text-tertiary);
    }

    .loading-banner {
      padding: var(--space-3);
      background: rgba(59, 130, 246, 0.12);
      color: var(--theme-text-primary);
      border-radius: var(--radius-md);
      font-weight: 600;
    }

    .chart-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: var(--space-4);
    }

    .chart-card {
      background: var(--theme-bg-secondary);
      border-radius: var(--radius-md);
      padding: var(--space-4);
      box-shadow: var(--shadow-sm);
      border: 1px solid var(--theme-border-secondary);
    }

    .chart-card h3 {
      margin-top: 0;
      margin-bottom: var(--space-3);
      font-size: var(--font-size-lg);
      color: var(--theme-text-primary);
    }

    .alerts-wrapper {
      display: grid;
      grid-template-columns: minmax(320px, 2fr) minmax(240px, 1fr);
      gap: var(--space-4);
    }

    .alerts-card {
      background: var(--theme-bg-secondary);
      border-radius: var(--radius-md);
      padding: var(--space-4);
      border: 1px solid var(--theme-border-secondary);
      box-shadow: var(--shadow-sm);
    }

    .alerts-card h3 {
      margin-top: 0;
      margin-bottom: var(--space-3);
      font-size: var(--font-size-lg);
    }

    .alerts-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .alerts-list .alert {
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-md);
      padding: var(--space-3);
      background: var(--theme-bg-primary);
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .alerts-list .alert.info {
      border-color: rgba(59, 130, 246, 0.3);
    }

    .alerts-list .alert.warning {
      border-color: rgba(245, 158, 11, 0.35);
    }

    .alerts-list .alert.critical {
      border-color: rgba(239, 68, 68, 0.45);
      box-shadow: 0 0 0 1px rgba(239, 68, 68, 0.25);
    }

    .alert-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: var(--space-2);
    }

    .badge {
      padding: 0.125rem 0.5rem;
      border-radius: 999px;
      font-size: var(--font-size-xs);
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      background: var(--theme-border-secondary);
      color: var(--theme-text-primary);
    }

    .badge.parameter {
      background: rgba(59, 130, 246, 0.2);
      color: #1d4ed8;
    }

    .badge.behavior {
      background: rgba(245, 158, 11, 0.2);
      color: #92400e;
    }

    .badge.regime {
      background: rgba(239, 68, 68, 0.2);
      color: #991b1b;
    }

    .alert-body {
      display: flex;
      gap: var(--space-2);
      color: var(--theme-text-primary);
    }

    .alert-details {
      margin: 0;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: var(--space-2);
    }

    .alert-details dt {
      font-size: var(--font-size-xs);
      color: var(--theme-text-tertiary);
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }

    .alert-details dd {
      margin: 0;
      font-size: var(--font-size-sm);
    }

    .alerts-columns {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: var(--space-3);
    }

    .alerts-columns .column {
      background: var(--theme-bg-secondary);
      border-radius: var(--radius-md);
      padding: var(--space-3);
      border: 1px solid var(--theme-border-secondary);
    }

    .alerts-columns h4 {
      margin-top: 0;
      font-size: var(--font-size-md);
    }

    .compact-alerts {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      font-size: var(--font-size-sm);
    }

    .compact-alerts .timestamp {
      display: block;
      font-size: var(--font-size-xs);
      color: var(--theme-text-tertiary);
    }

    .empty-state {
      margin: 0;
      color: var(--theme-text-tertiary);
      font-style: italic;
    }

    @media (max-width: 1024px) {
      .drift-visualization {
        padding: var(--space-4);
      }
    }

    @media (max-width: 768px) {
      .chart-grid,
      .alerts-wrapper {
        grid-template-columns: 1fr;
      }

      .drift-header {
        flex-direction: column;
        align-items: flex-start;
      }
    }
  `,
})
export class DriftVisualizationComponent {
  @Input() state!: DriftVisualizationViewModel;

  parameterColorScheme: Color = {
    name: 'parameter-drift',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6'],
  };

  varianceColorScheme: Color = {
    name: 'variance',
    selectable: false,
    group: ScaleType.Linear,
    domain: ['#6366f1', '#a855f7'],
  };

  trackAlert(index: number, alert: ParameterDriftAlert): string {
    return `${alert.timestamp}-${alert.type}-${alert.parameter ?? index}`;
  }

  formatTimestamp(timestamp?: string | null): string {
    if (!timestamp) {
      return '—';
    }
    return new Date(timestamp).toLocaleString();
  }

  getDetailEntries(details: Record<string, string | number>): Array<{ key: string; value: string | number }> {
    return Object.entries(details).map(([key, value]) => ({ key, value }));
  }
}
