/* Backtesting Interface Component - Refactored version using smaller components */
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { Subject, takeUntil, combineLatest } from 'rxjs';

import { AppState } from '../../../store/app.state';
import { BacktestingService, BacktestRequest, BacktestResult as ServiceBacktestResult } from '../../../core/services/backtesting.service';
import { WebSocketService } from '../../../core/services/websocket.service';
import { StrategyService, VisualStrategy } from '../../../core/services/strategy.service';
import * as UiActions from '../../../store/actions/ui.actions';

// Import the new smaller components
import { BacktestConfigurationComponent, BacktestConfig, Strategy } from './backtesting/backtest-configuration.component';
import { BacktestResultsComponent, BacktestResult as ComponentBacktestResult } from './backtesting/backtest-results.component';
import { BacktestProgressComponent, BacktestProgress, RunningBacktest } from './backtesting/backtest-progress.component';
import { BacktestChartsComponent, BacktestResult as ChartBacktestResult } from './backtesting/backtest-charts.component';

@Component({
  selector: 'app-backtesting-interface',
  standalone: true,
  imports: [
    CommonModule,
    BacktestConfigurationComponent,
    BacktestResultsComponent,
    BacktestProgressComponent,
    BacktestChartsComponent
  ],
  template: `
    <div class="backtesting-interface">
      <!-- Header -->
      <div class="interface-header">
        <h2 class="header-title">
          <i class="pi pi-chart-line"></i>
          Strategy Backtesting
        </h2>
        <p class="header-subtitle">
          Test your trading strategies against historical data with comprehensive performance analysis
        </p>
      </div>

      <!-- Configuration Component -->
      <app-backtest-configuration
        [availableStrategies]="availableStrategies"
        [isSubmitting]="isSubmitting"
        (configSubmit)="onConfigSubmit($event)"
        (configCancel)="onConfigCancel()"
      ></app-backtest-configuration>

      <!-- Progress Component -->
      <app-backtest-progress
        [runningBacktests]="runningBacktests"
        [queuedBacktests]="queuedBacktests"
        [completedBacktests]="completedBacktestsForProgress"
        (cancelBacktestEvent)="cancelBacktest($event)"
        (cancelAllBacktestsEvent)="cancelAllBacktests()"
        (removeFromQueueEvent)="removeFromQueue($event)"
      ></app-backtest-progress>

      <!-- Results Component -->
      <app-backtest-results
        [completedBacktests]="completedBacktestsForResults"
        [performanceMetrics]="performanceMetrics"
        [isLoading]="isLoading"
        (viewDetailsEvent)="viewBacktestDetails($event)"
        (exportResultEvent)="exportResults($event)"
        (exportAllResultsEvent)="exportAllResults()"
      ></app-backtest-results>

      <!-- Charts Component -->
      <app-backtest-charts
        [availableBacktests]="completedBacktestsForCharts"
        (exportChartEvent)="exportChart()"
        (chartSelectEvent)="onChartSelect($event)"
      ></app-backtest-charts>
    </div>
  `,
  styles: [`
    .backtesting-interface {
      padding: 24px;
      background: #f8fafc;
      min-height: 100vh;
    }

    .interface-header {
      text-align: center;
      margin-bottom: 32px;
      padding: 32px;
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    }

    .header-title {
      margin: 0 0 16px 0;
      color: #1e293b;
      font-size: 2rem;
      font-weight: 700;
    }

    .header-subtitle {
      margin: 0;
      color: #64748b;
      font-size: 1.125rem;
      line-height: 1.6;
    }
  `]
})
export class BacktestingInterfaceComponent implements OnInit, OnDestroy {
  private store = inject(Store<AppState>);
  private backtestingService = inject(BacktestingService);
  private websocketService = inject(WebSocketService);
  private strategyService = inject(StrategyService);
  private destroy$ = new Subject<void>();

  // Component state
  availableStrategies: Strategy[] = [];
  isSubmitting = false;
  isLoading = false;

  // Service data
  private serviceBacktestResults: ServiceBacktestResult[] = [];

  // Component data (converted from service data)
  runningBacktests: RunningBacktest[] = [];
  queuedBacktests: BacktestProgress[] = [];
  completedBacktestsForProgress: BacktestProgress[] = [];
  completedBacktestsForResults: ComponentBacktestResult[] = [];
  completedBacktestsForCharts: ChartBacktestResult[] = [];
  performanceMetrics: any = {};

  ngOnInit(): void {
    this.initializeComponent();
    this.setupSubscriptions();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeComponent(): void {
    this.loadAvailableStrategies();
    this.websocketService.connect();
  }

  private setupSubscriptions(): void {
    // Subscribe to backtest progress updates
    this.backtestingService.backtestProgress
      .pipe(takeUntil(this.destroy$))
      .subscribe(progress => {
        this.updateBacktestProgress(progress);
      });

    // Subscribe to backtest results
    this.backtestingService.backtestResults
      .pipe(takeUntil(this.destroy$))
      .subscribe(results => {
        this.serviceBacktestResults = results;
        this.updateBacktestResults(results);
      });
  }

  private loadAvailableStrategies(): void {
    this.strategyService.getStrategies()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (strategies) => {
          // Convert VisualStrategy to Strategy interface
          this.availableStrategies = strategies.map(strategy => ({
            id: strategy.id,
            name: strategy.name,
            description: strategy.description,
            type: 'custom' // Default type for visual strategies
          }));
        },
        error: (error) => {
          console.error('Error loading strategies:', error);
          this.store.dispatch(UiActions.showNotification({
            notification: {
              type: 'error',
              title: 'Error',
              message: 'Failed to load strategies',
              autoClose: true,
              duration: 5000
            }
          }));
        }
      });
  }

  private updateBacktestProgress(progress: any[]): void {
    // Update running and queued backtests based on progress
    // This is a placeholder implementation - needs to be updated based on actual service data structure
    this.runningBacktests = [];
    this.queuedBacktests = [];
  }

  private updateBacktestResults(results: ServiceBacktestResult[]): void {
    const completedResults = results.filter(r => r.status === 'completed');
    
    // Convert service results to component-specific formats
    this.completedBacktestsForProgress = this.convertToProgressFormat(completedResults);
    this.completedBacktestsForResults = this.convertToResultsFormat(completedResults);
    this.completedBacktestsForCharts = this.convertToChartsFormat(completedResults);
    
    this.calculatePerformanceMetrics(completedResults);
  }

  private convertToProgressFormat(results: ServiceBacktestResult[]): BacktestProgress[] {
    return results.map(result => ({
      id: result.id,
      strategyName: this.getStrategyName(result.strategyId),
      progress: 100, // Completed backtests have 100% progress
      status: 'completed',
      startTime: result.startDate,
      estimatedCompletion: result.completedAt
    }));
  }

  private convertToResultsFormat(results: ServiceBacktestResult[]): ComponentBacktestResult[] {
    return results.map(result => ({
      id: result.id,
      strategyName: this.getStrategyName(result.strategyId),
      startDate: result.startDate,
      endDate: result.endDate,
      initialCapital: result.initialCapital,
      finalCapital: result.finalCapital,
      totalReturn: result.totalReturn,
      sharpeRatio: result.sharpeRatio,
      maxDrawdown: result.maxDrawdown,
      winRate: result.winRate,
      totalTrades: result.totalTrades,
      status: 'completed',
      completedAt: result.completedAt,
      equityCurve: result.equityCurve.map(point => ({
        timestamp: point.timestamp,
        equity: point.equity
      })),
      drawdownCurve: result.drawdownCurve.map(point => ({
        timestamp: point.timestamp,
        drawdown: point.drawdown
      }))
    }));
  }

  private convertToChartsFormat(results: ServiceBacktestResult[]): ChartBacktestResult[] {
    return results.map(result => ({
      id: result.id,
      strategyName: this.getStrategyName(result.strategyId),
      equityCurve: result.equityCurve.map(point => ({
        timestamp: point.timestamp,
        equity: point.equity,
        drawdown: 0 // Default value since service doesn't provide drawdown in equity curve
      })),
      drawdownCurve: result.drawdownCurve.map(point => ({
        timestamp: point.timestamp,
        equity: 0, // Default value since service doesn't provide equity in drawdown curve
        drawdown: point.drawdown
      })),
      totalReturn: result.totalReturn,
      maxDrawdown: result.maxDrawdown
    }));
  }

  private getStrategyName(strategyId: string): string {
    const strategy = this.availableStrategies.find(s => s.id === strategyId);
    return strategy ? strategy.name : 'Unknown Strategy';
  }

  private calculatePerformanceMetrics(results: ServiceBacktestResult[]): void {
    if (results.length === 0) {
      this.performanceMetrics = {};
      return;
    }

    // Calculate aggregate performance metrics
    const totalReturn = results.reduce((sum, result) => sum + result.totalReturn, 0);
    const avgReturn = totalReturn / results.length;
    const avgSharpeRatio = results.reduce((sum, result) => sum + result.sharpeRatio, 0) / results.length;
    const avgMaxDrawdown = results.reduce((sum, result) => sum + result.maxDrawdown, 0) / results.length;

    this.performanceMetrics = {
      totalReturn,
      avgReturn,
      avgSharpeRatio,
      avgMaxDrawdown,
      totalBacktests: results.length
    };
  }

  // Event handlers
  onConfigSubmit(config: BacktestConfig): void {
    this.isSubmitting = true;
    
    const request: BacktestRequest = {
      strategyId: config.strategyId,
      startDate: config.startDate,
      endDate: config.endDate,
      initialCapital: config.initialCapital,
      commission: config.commission,
      slippage: config.slippage,
      dataSource: config.dataSource as 'historical' | 'live' | 'synthetic',
      symbols: [], // Default empty array - needs to be added to BacktestConfig if required
      parameters: config.customParameters || {}
    };

    this.backtestingService.startBacktest(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (result) => {
          this.isSubmitting = false;
          this.store.dispatch(UiActions.showNotification({
            notification: {
              type: 'success',
              title: 'Backtest Started',
              message: `Backtest ${result.id} has been started successfully`,
              autoClose: true,
              duration: 3000
            }
          }));
        },
        error: (error) => {
          this.isSubmitting = false;
          console.error('Error starting backtest:', error);
          this.store.dispatch(UiActions.showNotification({
            notification: {
              type: 'error',
              title: 'Error',
              message: 'Failed to start backtest',
              autoClose: true,
              duration: 5000
            }
          }));
        }
      });
  }

  onConfigCancel(): void {
    this.isSubmitting = false;
  }

  cancelBacktest(backtestId: string): void {
    this.backtestingService.cancelBacktest(backtestId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (success) => {
          if (success) {
            console.log('Backtest cancelled successfully:', backtestId);
          } else {
            console.log('Failed to cancel backtest:', backtestId);
          }
        },
        error: (error) => {
          console.error('Error cancelling backtest:', error);
          this.store.dispatch(UiActions.showNotification({
            notification: {
              type: 'error',
              title: 'Error',
              message: 'Failed to cancel backtest',
              autoClose: true,
              duration: 5000
            }
          }));
        }
      });
  }

  cancelAllBacktests(): void {
    this.backtestingService.cancelAllBacktests()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (success) => {
          if (success) {
            console.log('All backtests cancelled successfully');
          } else {
            console.log('No backtests to cancel');
          }
        },
        error: (error) => {
          console.error('Error cancelling all backtests:', error);
          this.store.dispatch(UiActions.showNotification({
            notification: {
              type: 'error',
              title: 'Error',
              message: 'Failed to cancel all backtests',
              autoClose: true,
              duration: 5000
            }
          }));
        }
      });
  }

  removeFromQueue(backtestId: string): void {
    this.backtestingService.removeFromQueue(backtestId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (success) => {
          if (success) {
            console.log('Backtest removed from queue successfully:', backtestId);
          } else {
            console.log('Failed to remove backtest from queue:', backtestId);
          }
        },
        error: (error) => {
          console.error('Error removing backtest from queue:', error);
          this.store.dispatch(UiActions.showNotification({
            notification: {
              type: 'error',
              title: 'Error',
              message: 'Failed to remove backtest from queue',
              autoClose: true,
              duration: 5000
            }
          }));
        }
      });
  }

  viewBacktestDetails(backtest: any): void {
    // Implementation for viewing backtest details
    console.log('Viewing backtest details:', backtest);
    // TODO: Implement modal or navigation to detailed view
  }

  exportResults(backtest: any): void {
    this.backtestingService.exportResults(backtest.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (success) => {
          if (success) {
            console.log('Results exported successfully:', backtest.id);
          } else {
            console.log('Failed to export results:', backtest.id);
          }
        },
        error: (error) => {
          console.error('Error exporting results:', error);
          this.store.dispatch(UiActions.showNotification({
            notification: {
              type: 'error',
              title: 'Error',
              message: 'Failed to export results',
              autoClose: true,
              duration: 5000
            }
          }));
        }
      });
  }

  exportAllResults(): void {
    this.backtestingService.exportAllResults()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (success) => {
          if (success) {
            console.log('All results exported successfully');
          } else {
            console.log('No results to export');
          }
        },
        error: (error) => {
          console.error('Error exporting all results:', error);
          this.store.dispatch(UiActions.showNotification({
            notification: {
              type: 'error',
              title: 'Error',
              message: 'Failed to export all results',
              autoClose: true,
              duration: 5000
            }
          }));
        }
      });
  }

  exportChart(): void {
    // Implementation for exporting charts
    console.log('Exporting chart');
    // TODO: Implement chart export functionality
  }

  onChartSelect(chartData: any): void {
    // Implementation for chart selection
    console.log('Chart selected:', chartData);
    // TODO: Implement chart selection handling
  }
}
