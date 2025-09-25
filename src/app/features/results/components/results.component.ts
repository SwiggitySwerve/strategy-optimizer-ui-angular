import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, AsyncPipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { SharedModule } from '../../../shared/shared.module';

import * as ResultsActions from '../../../store/actions/results.actions';
import * as ResultsSelectors from '../../../store/selectors/results.selectors';
import { AppState } from '../../../store/app.state';

@Component({
  selector: 'app-results',
  standalone: true,
  imports: [
    CommonModule,
    AsyncPipe,
    DecimalPipe,
    SharedModule
  ],
  template: `
    <div class="min-h-screen bg-trading-gray-50">
      <!-- Header -->
      <header class="bg-white shadow-sm border-b border-trading-gray-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between items-center py-4">
            <div class="flex items-center">
              <h1 class="text-2xl font-bold text-trading-gray-900">Optimization Results</h1>
            </div>
            <div class="flex items-center space-x-4">
              <app-loading-spinner *ngIf="isLoading$ | async" size="sm"></app-loading-spinner>
              <button class="btn-secondary">Export Results</button>
            </div>
          </div>
        </div>
      </header>

      <!-- Main Content -->
      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Performance Summary -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div class="card">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <div class="w-10 h-10 bg-bull-100 rounded-lg flex items-center justify-center">
                  <svg class="w-6 h-6 text-bull-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
                  </svg>
                </div>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-trading-gray-600">Best Return</p>
                <p class="text-2xl font-bold text-bull-600">{{ (((bestResult$ | async)?.performance_metrics?.total_return ?? 0) | formatCurrency) || 'N/A' }}</p>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <div class="w-10 h-10 bg-bull-100 rounded-lg flex items-center justify-center">
                  <svg class="w-6 h-6 text-bull-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                  </svg>
                </div>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-trading-gray-600">Sharpe Ratio</p>
                <p class="text-2xl font-bold text-trading-gray-900">{{ ((bestResult$ | async)?.performance_metrics?.sharpe_ratio | number:'1.2-2') || 'N/A' }}</p>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <div class="w-10 h-10 bg-bull-100 rounded-lg flex items-center justify-center">
                  <svg class="w-6 h-6 text-bull-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                </div>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-trading-gray-600">Win Rate</p>
                <p class="text-2xl font-bold text-trading-gray-900">{{ ((bestResult$ | async)?.performance_metrics?.win_rate | number:'1.1-1') || 'N/A' }}%</p>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <div class="w-10 h-10 bg-bull-100 rounded-lg flex items-center justify-center">
                  <svg class="w-6 h-6 text-bull-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
                  </svg>
                </div>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-trading-gray-600">Total Trades</p>
                <p class="text-2xl font-bold text-trading-gray-900">{{ ((bestResult$ | async)?.performance_metrics?.total_trades) || 'N/A' }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Promoted Signals -->
        <div class="card mb-8" *ngIf="(bestResult$ | async) as bestResult">
          <div class="card-header flex items-center justify-between">
            <div>
              <h3 class="text-lg font-medium text-trading-gray-900">Promoted Signals</h3>
              <p class="text-sm text-trading-gray-600">Cached signal templates for the leading trial</p>
            </div>
            <div class="flex items-center space-x-3" *ngIf="bestResult?.id as bestTrialId">
              <app-loading-spinner *ngIf="signalsLoading$ | async" size="sm"></app-loading-spinner>
              <button class="btn-primary" (click)="onPromoteSignals(bestTrialId)">Promote Signals</button>
            </div>
          </div>
          <ng-container *ngIf="(promotedSignals$ | async) as promotedMap">
            <ng-container *ngIf="bestResult?.id && promotedMap[bestResult.id] as promoted; else missingPromoted">
              <div class="grid grid-cols-2 md:grid-cols-4 gap-4 px-6 py-4 border-b border-trading-gray-200">
                <div>
                  <p class="text-sm text-trading-gray-500">Total Signals</p>
                  <p class="text-xl font-semibold text-trading-gray-900">{{ promoted.signal_count || 0 }}</p>
                </div>
                <div>
                  <p class="text-sm text-trading-gray-500">Buy Signals</p>
                  <p class="text-lg font-semibold text-bull-600">{{ promoted.buy_signals || 0 }}</p>
                </div>
                <div>
                  <p class="text-sm text-trading-gray-500">Sell Signals</p>
                  <p class="text-lg font-semibold text-bear-600">{{ promoted.sell_signals || 0 }}</p>
                </div>
                <div>
                  <p class="text-sm text-trading-gray-500">Last Signal</p>
                  <p class="text-lg font-semibold text-trading-gray-900">{{ promoted.last_signal_time | formatDate:'short' }}</p>
                </div>
              </div>
              <ng-container *ngIf="(promoted.preview?.length ? promoted.preview : promoted.signals) as signalRows; else noSignalRows">
                <div class="overflow-x-auto">
                  <table class="min-w-full divide-y divide-trading-gray-200">
                    <thead class="bg-trading-gray-50">
                      <tr>
                        <th class="px-4 py-2 text-left text-xs font-medium text-trading-gray-500 uppercase tracking-wider">Time</th>
                        <th class="px-4 py-2 text-left text-xs font-medium text-trading-gray-500 uppercase tracking-wider">Signal</th>
                        <th class="px-4 py-2 text-left text-xs font-medium text-trading-gray-500 uppercase tracking-wider">Entry</th>
                        <th class="px-4 py-2 text-left text-xs font-medium text-trading-gray-500 uppercase tracking-wider">Take Profit</th>
                        <th class="px-4 py-2 text-left text-xs font-medium text-trading-gray-500 uppercase tracking-wider">Stop Loss</th>
                      </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-trading-gray-200">
                      <tr *ngFor="let signal of signalRows" class="hover:bg-trading-gray-50">
                        <td class="px-4 py-2 text-sm text-trading-gray-900">{{ signal.signal_time | formatDate:'short' }}</td>
                        <td class="px-4 py-2 text-sm font-medium" [class]="signal.signal > 0 ? 'text-bull-600' : signal.signal < 0 ? 'text-bear-600' : 'text-trading-gray-600'">
                          {{ signal.signal === 1 ? 'BUY' : signal.signal === -1 ? 'SELL' : 'HOLD' }}
                        </td>
                        <td class="px-4 py-2 text-sm text-trading-gray-900">{{ (signal.entry_price || signal.close_price) | formatCurrency }}</td>
                        <td class="px-4 py-2 text-sm text-trading-gray-900">{{ signal.take_profit_price | formatCurrency }}</td>
                        <td class="px-4 py-2 text-sm text-trading-gray-900">{{ signal.stop_loss_price | formatCurrency }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </ng-container>
              <ng-template #noSignalRows>
                <div class="px-6 py-4 text-sm text-trading-gray-500">Signals promoted but no preview rows available.</div>
              </ng-template>
            </ng-container>
          </ng-container>
          <ng-template #missingPromoted>
            <div class="px-6 py-4 text-sm text-trading-gray-500">
              <ng-container *ngIf="signalsLoading$ | async; else promoteCta">
                Generating promoted signals...
              </ng-container>
              <ng-template #promoteCta>
                Promoted signals have not been generated for this trial yet.
              </ng-template>
            </div>
          </ng-template>
        </div>

        <!-- Results Table -->
        <div class="card">
          <div class="card-header">
            <h3 class="text-lg font-medium text-trading-gray-900">Optimization Results</h3>
            <p class="text-sm text-trading-gray-600">Detailed performance metrics for each optimization run</p>
          </div>

          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-trading-gray-200">
              <thead class="bg-trading-gray-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-medium text-trading-gray-500 uppercase tracking-wider">Strategy</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-trading-gray-500 uppercase tracking-wider">Return</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-trading-gray-500 uppercase tracking-wider">Sharpe</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-trading-gray-500 uppercase tracking-wider">Win Rate</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-trading-gray-500 uppercase tracking-wider">Trades</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-trading-gray-500 uppercase tracking-wider">Date</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-trading-gray-200">
                <tr *ngFor="let result of results$ | async" class="hover:bg-trading-gray-50">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-trading-gray-900">{{ result.strategy_id }}</div>
                    <div class="text-sm text-trading-gray-500">{{ result.campaign_id }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span class="text-sm font-medium" [class]="getReturnClass(result.performance_metrics?.total_return ?? 0)">
                      {{ (result.performance_metrics?.total_return ?? 0) | formatCurrency }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-trading-gray-900">
                    {{ result.performance_metrics?.sharpe_ratio | number:'1.2-2' }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-trading-gray-900">
                    {{ result.performance_metrics?.win_rate | number:'1.1-1' }}%
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-trading-gray-900">
                    {{ result.performance_metrics?.total_trades }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-trading-gray-500">
                    {{ result.timestamp | formatDate:'short' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div *ngIf="(results$ | async)?.length === 0" class="px-6 py-8 text-center">
            <p class="text-trading-gray-500">No results found. Run an optimization campaign to see results here.</p>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`/* Results component styles */`]
})
export class ResultsComponent implements OnInit {
  private store = inject(Store<AppState>);
  private route = inject(ActivatedRoute);

  results$ = this.store.select(ResultsSelectors.selectResults);
  bestResult$ = this.store.select(ResultsSelectors.selectBestResult);
  isLoading$ = this.store.select(ResultsSelectors.selectIsLoading);
  resultsStatus$ = this.store.select(ResultsSelectors.selectResultsStatus);
  promotedSignals$ = this.store.select(ResultsSelectors.selectPromotedSignals);
  signalsLoading$ = this.store.select(ResultsSelectors.selectPromotedSignalsLoading);

  ngOnInit(): void {
    const campaignId = this.route.snapshot.paramMap.get('campaignId');

    if (campaignId) {
      this.store.dispatch(ResultsActions.loadCampaignResults({ campaignId }));
    } else {
      this.store.dispatch(ResultsActions.loadResults({}));
    }
  }

  getReturnClass(returnValue: number): string {
    return returnValue >= 0 ? 'text-bull-600' : 'text-bear-600';
  }

  onPromoteSignals(trialId: string): void {
    if (!trialId) {
      return;
    }
    this.store.dispatch(ResultsActions.promoteTrialSignals({ trialId }));
  }
}
