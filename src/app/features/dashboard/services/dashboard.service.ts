/* Dashboard Service - Business logic for dashboard functionality */
import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, Subject, interval, combineLatest } from 'rxjs';
import { takeUntil, map, startWith } from 'rxjs/operators';
import { AppState } from '../../../store/app.state';
import * as StrategiesSelectors from '../../../store/selectors/strategies.selectors';
import * as CampaignsSelectors from '../../../store/selectors/campaigns.selectors';
import * as ResultsSelectors from '../../../store/selectors/results.selectors';
import * as DashboardActions from '../../../store/actions/dashboard.actions';
import { MetricCard } from '../components/panels/metrics-grid.component';
import { Strategy } from '../components/widgets/active-strategies.component';
import { Campaign } from '../components/widgets/recent-campaigns.component';
import { SystemMetrics } from '../components/widgets/system-status.component';
import { PerformanceData } from '../components/charts/performance-chart.component';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private store = inject(Store<AppState>);
  private destroy$ = new Subject<void>();

  // Observable streams
  isLoading$ = this.store.select(ResultsSelectors.selectIsLoading);
  activeStrategies$ = this.store.select(StrategiesSelectors.selectActiveStrategies);
  recentCampaigns$ = this.store.select(CampaignsSelectors.selectCampaigns);

  // Metrics cards data
  metricsCards: MetricCard[] = [];
  performanceData: PerformanceData[] = [];

  // System metrics
  systemMetrics: SystemMetrics = {
    apiResponseTime: 45,
    activeConnections: 127,
    memoryUsage: 68,
    queueLength: 3
  };

  // Time range options
  timeRangeOptions = [
    { label: 'Last 24 Hours', value: '24h' },
    { label: 'Last 7 Days', value: '7d' },
    { label: 'Last 30 Days', value: '30d' },
    { label: 'Last 90 Days', value: '90d' }
  ];

  selectedTimeRange = '7d';
  lastUpdateTime = new Date();

  constructor() {
    this.initializeMetricsCards();
  }

  initializeDashboard(): void {
    // Load dashboard data
    this.store.dispatch(DashboardActions.loadDashboardData());

    // Load metrics data
    this.loadMetricsData();

    // Load performance data
    this.loadPerformanceData();

    // Setup real-time updates
    this.setupRealTimeUpdates();
  }

  private initializeMetricsCards(): void {
    // Initialize empty metrics cards - data will be populated from store
    this.metricsCards = [
      {
        id: 'totalStrategies',
        title: 'Total Strategies',
        subtitle: 'Active trading strategies',
        icon: 'pi pi-sitemap',
        color: '#3b82f6',
        value: 0,
        unit: '',
        format: '1.0-0',
        change: 0,
        showChart: true,
        chartData: []
      },
      {
        id: 'activeCampaigns',
        title: 'Active Campaigns',
        subtitle: 'Running optimization campaigns',
        icon: 'pi pi-play-circle',
        color: '#10b981',
        value: 0,
        unit: '',
        format: '1.0-0',
        change: 0,
        showChart: true,
        chartData: []
      },
      {
        id: 'totalReturn',
        title: 'Total Return',
        subtitle: 'Portfolio performance',
        icon: 'pi pi-chart-line',
        color: '#f59e0b',
        value: 0,
        unit: '%',
        format: '1.2-2',
        change: 0,
        showChart: true,
        chartData: []
      },
      {
        id: 'sharpeRatio',
        title: 'Sharpe Ratio',
        subtitle: 'Risk-adjusted returns',
        icon: 'pi pi-shield',
        color: '#8b5cf6',
        value: 0,
        unit: '',
        format: '1.3-3',
        change: 0,
        showChart: false,
        chartData: []
      }
    ];
  }

  private loadMetricsData(): void {
    combineLatest([
      this.store.select(StrategiesSelectors.selectStrategiesCount),
      this.store.select(CampaignsSelectors.selectActiveCampaignsCount),
      this.store.select(ResultsSelectors.selectBestResult)
    ]).pipe(
      takeUntil(this.destroy$)
    ).subscribe(([strategiesCount, campaignsCount, summaryMetrics]) => {
      // Update metrics cards with real data
      const totalStrategiesCard = this.metricsCards.find(card => card.id === 'totalStrategies');
      if (totalStrategiesCard) {
        totalStrategiesCard.value = strategiesCount;
      }

      const activeCampaignsCard = this.metricsCards.find(card => card.id === 'activeCampaigns');
      if (activeCampaignsCard) {
        activeCampaignsCard.value = campaignsCount;
      }

              if (summaryMetrics) {
          const totalReturnCard = this.metricsCards.find(card => card.id === 'totalReturn');
          if (totalReturnCard && summaryMetrics.performance_metrics?.total_return !== undefined) {
            totalReturnCard.value = summaryMetrics.performance_metrics.total_return;
          }

          const sharpeRatioCard = this.metricsCards.find(card => card.id === 'sharpeRatio');
          if (sharpeRatioCard && summaryMetrics.performance_metrics?.sharpe_ratio !== undefined) {
            sharpeRatioCard.value = summaryMetrics.performance_metrics.sharpe_ratio;
          }
        }
    });
  }

  private loadPerformanceData(): void {
    // Initialize empty performance data - will be populated from store
    this.performanceData = [];
  }

  private setupRealTimeUpdates(): void {
    // Update system metrics every 30 seconds
    interval(30000).pipe(
      takeUntil(this.destroy$),
      startWith(0)
    ).subscribe(() => {
      this.updateSystemMetrics();
      this.lastUpdateTime = new Date();
    });
  }

  private updateSystemMetrics(): void {
    // Simulate system metrics updates
    this.systemMetrics = {
      ...this.systemMetrics,
      apiResponseTime: Math.floor(Math.random() * 100) + 20,
      activeConnections: Math.floor(Math.random() * 50) + 100,
      memoryUsage: Math.floor(Math.random() * 20) + 60,
      queueLength: Math.floor(Math.random() * 10)
    };
  }

  refreshDashboard(): void {
    this.initializeDashboard();
  }

  onTimeRangeChange(timeRange: string): void {
    this.selectedTimeRange = timeRange;
    // Reload data for selected time range
    this.loadPerformanceData();
  }

  exportChart(): void {
    // Implement chart export functionality
    console.log('Exporting chart...');
  }

  executeStrategy(strategyId: string): void {
    // Implement strategy execution
    console.log('Executing strategy:', strategyId);
  }

  editStrategy(strategyId: string): void {
    // Navigate to strategy edit page
    console.log('Editing strategy:', strategyId);
  }

  // Helper methods for styling and status
  getCardStyleClass(card: MetricCard): string {
    return `metric-card-${card.id}`;
  }

  getValueClass(card: MetricCard): string {
    if (card.id === 'totalReturn' && typeof card.value === 'number' && card.value >= 0) {
      return 'performance-positive';
    } else if (card.id === 'totalReturn' && typeof card.value === 'number' && card.value < 0) {
      return 'performance-negative';
    }
    return '';
  }

  getChangeClass(change: number): string {
    return change >= 0 ? 'positive' : 'negative';
  }

  getChangeIcon(change: number): string {
    return change >= 0 ? 'pi-arrow-up' : 'pi-arrow-down';
  }

  getAbsoluteValue(value: number): number {
    return Math.abs(value);
  }

  getStrategyStatusClass(status: string): string {
    switch (status) {
      case 'active': return 'status-active';
      case 'paused': return 'status-paused';
      case 'stopped': return 'status-stopped';
      default: return 'status-stopped';
    }
  }

  getCampaignStatusClass(status: string): string {
    switch (status) {
      case 'running': return 'status-running';
      case 'completed': return 'status-completed';
      case 'failed': return 'status-failed';
      default: return 'status-running';
    }
  }

  getPerformanceClass(performance: number): string {
    return performance >= 0 ? 'performance-positive' : 'performance-negative';
  }

  getBestResultClass(result: number): string {
    return result >= 0 ? 'performance-positive' : 'performance-negative';
  }

  getResponseTimeProgress(responseTime: number): number {
    // Convert response time to progress (lower is better)
    return Math.max(0, 100 - (responseTime - 20));
  }

  // TrackBy functions for performance
  trackByCard(index: number, card: MetricCard): string {
    return card.id;
  }

  trackByStrategy(index: number, strategy: Strategy): string {
    return strategy.id;
  }

  trackByCampaign(index: number, campaign: Campaign): string {
    return campaign.id;
  }

  destroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
