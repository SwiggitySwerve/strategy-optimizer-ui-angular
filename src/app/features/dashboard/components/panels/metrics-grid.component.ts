import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../../../../core/services/theme.service';
import { EmptyStateComponent, EmptyStateConfig } from '../widgets/empty-state.component';

export interface MetricCard {
  id: string;
  title: string;
  subtitle?: string;
  icon?: string;
  color?: string;
  value: string | number;
  unit?: string;
  format?: string;
  change?: number;
  showChart?: boolean;
  chartData?: any[];
}

@Component({
  selector: 'app-metrics-grid',
  standalone: true,
  imports: [CommonModule, EmptyStateComponent],
  template: `
    <div class="metrics-grid" *ngIf="hasData; else emptyState">
      <div *ngFor="let card of metricsCards || metricCards" class="metric-card">
        <div class="card-header">
          <i *ngIf="card.icon" [class]="card.icon"></i>
          <span class="card-title">{{ card.title }}</span>
        </div>
        <div class="card-subtitle" *ngIf="card.subtitle">{{ card.subtitle }}</div>
        <div class="card-value">{{ card.value }}{{ card.unit }}</div>
        <div *ngIf="card.change !== undefined" class="card-change" [class]="card.change >= 0 ? 'positive' : 'negative'">
          {{ card.change >= 0 ? '+' : '' }}{{ card.change | number:'1.1-1' }}%
        </div>
      </div>
    </div>

    <ng-template #emptyState>
      <app-empty-state 
        [config]="emptyStateConfig"
        [isDarkMode]="isDarkMode$ | async">
      </app-empty-state>
    </ng-template>
  `,
  styles: [`
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }
    .metric-card {
      background: white;
      border-radius: 8px;
      padding: 1rem;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      transition: all 0.2s ease;
    }

    .metric-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
    .card-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
    }
    .card-title {
      font-size: 0.875rem;
      color: #6b7280;
    }
    .card-value {
      font-size: 1.5rem;
      font-weight: 600;
      color: #111827;
    }
    .card-change {
      font-size: 0.875rem;
      margin-top: 0.25rem;
    }
    .card-change.positive {
      color: #10b981;
    }
    .card-change.negative {
      color: #ef4444;
    }

    /* Dark mode support */
    :host-context([data-theme="dark"]) .metric-card {
      background: #334155;
      color: #f1f5f9;
    }

    :host-context([data-theme="dark"]) .card-title {
      color: #94a3b8;
    }

    :host-context([data-theme="dark"]) .card-value {
      color: #f1f5f9;
    }

    :host-context([data-theme="dark"]) .card-subtitle {
      color: #94a3b8;
    }

    :host-context([data-theme="dark"]) .metric-card:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    }
  `]
})
export class MetricsGridComponent {
  @Input() metricsCards: MetricCard[] = [];
  @Input() metricCards: MetricCard[] = []; // Backward compatibility

  private themeService = inject(ThemeService);
  isDarkMode$ = this.themeService.isDarkMode$;

  get hasData(): boolean {
    const cards = this.metricsCards || this.metricCards;
    return cards && cards.length > 0 && cards.some(card => card.value !== 0);
  }

  get emptyStateConfig(): EmptyStateConfig {
    return {
      icon: 'pi pi-chart-bar',
      title: 'No Metrics Available',
      description: 'Start by creating strategies and running campaigns to see performance metrics here.',
      actionText: 'Create Strategy',
      actionIcon: 'pi pi-plus',
      showAction: true
    };
  }
}