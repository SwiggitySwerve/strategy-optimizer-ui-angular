import { Injectable, inject } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { ApiService } from './api.service';
import {
  ParameterDriftAnalysisResponse,
  ParameterDriftRequestOptions,
  ParameterDriftAlert,
  ParameterDriftSeriesPoint,
} from '../types/results.types';

export interface TrialResult {
  id: string;
  campaign_id: string;
  trial_number: number;
  parameters: Record<string, any>;
  performance_metrics: {
    total_return: number;
    sharpe_ratio: number;
    max_drawdown: number;
    win_rate: number;
    total_trades: number;
    profit_factor: number;
    [key: string]: number;
  };
  status: 'completed' | 'failed' | 'running';
  execution_time_seconds?: number;
  created_at: string;
  updated_at: string;
}

export interface CampaignResults {
  id: string;
  name: string;
  status: string;
  strategy_id: string;
  max_trials: number;
  completed_trials: number;
  progress_percent: number;
  best_score?: number;
  top_trials: TrialResult[];
  statistics: {
    total_trials: number;
    completed_trials: number;
    failed_trials: number;
    best_score?: number;
    worst_score?: number;
    average_score: number;
    median_score: number;
    std_dev_score: number;
    total_execution_time_hours: number;
  };
  batches: any[];
  started_at?: string;
  completed_at?: string;
  created_at: string;
}

export interface ParameterAnalysis {
  campaign_id: string;
  analysis_summary: {
    trials_analyzed: number;
    parameters_analyzed: number;
    correlation_threshold?: number;
  };
  parameter_importance: Record<string, number>;
  parameter_correlations: Record<string, Record<string, number>>;
  parameter_ranges: Record<string, {
    min?: number;
    max?: number;
    optimal?: number;
  }>;
  recommendations: string[];
}

export interface CommissionAnalysis {
  commission_rate: number;
  commission_type: 'percentage' | 'fixed';
  date_range: {
    start_date?: string;
    end_date?: string;
  };
  trial_results: Array<{
    totals: {
      total_raw_pnl: number;
      total_commissions: number;
      total_net_pnl: number;
    };
  }>;
  summary: {
    total_trials: number;
    total_raw_pnl: number;
    total_commissions: number;
    total_net_pnl: number;
    average_commission_impact: number;
  };
}

export type { ParameterDriftAnalysisResponse, ParameterDriftAlert, ParameterDriftSeriesPoint };

@Injectable({
  providedIn: 'root'
})
export class ResultsService {
  private apiService = inject(ApiService);

  // Local state
  private currentResultsSubject = new BehaviorSubject<CampaignResults | null>(null);
  public currentResults$ = this.currentResultsSubject.asObservable();

  // Results retrieval
  getCampaigns(params?: {
    page?: number;
    limit?: number;
    status?: string;
    name?: string;
  }): Observable<CampaignResults[]> {
    return this.apiService.getResultsCampaigns(params).pipe(
      map(response => response.data || response)
    );
  }

  getCampaignResults(campaignId: string, cvMode?: string): Observable<CampaignResults> {
    return this.apiService.getCampaignResults(campaignId, cvMode).pipe(
      tap(results => this.currentResultsSubject.next(results))
    );
  }

  getTopTrials(campaignId: string, limit?: number): Observable<TrialResult[]> {
    return this.apiService.getCampaignTopTrials(campaignId, limit);
  }

  getTrialResults(params?: {
    campaign_id?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: string;
  }): Observable<any> {
    return this.apiService.getTrialResults(params);
  }

  // Analysis methods
  analyzeParameters(analysisData: {
    campaign_id: string;
    parameters?: string[];
    correlation_threshold?: number;
  }): Observable<ParameterAnalysis> {
    return this.apiService.analyzeParameters(analysisData);
  }

  calculateCommissionImpact(calculationData: {
    trial_ids: string[];
    commission_rate: number;
    commission_type?: 'percentage' | 'fixed';
    date_range?: { start_date?: string; end_date?: string };
  }): Observable<CommissionAnalysis> {
    return this.apiService.calculateCommissionImpact(calculationData);
  }

  getParameterDrift(
    campaignId: string,
    options?: ParameterDriftRequestOptions
  ): Observable<ParameterDriftAnalysisResponse> {
    return this.apiService.getCampaignParameterDrift(campaignId, options);
  }

  getParetoFront(campaignId: string, objectives?: string[], limit?: number, onlyPareto?: boolean): Observable<any> {
    return this.apiService.getParetoFront(campaignId, objectives, limit, onlyPareto);
  }

  // Export methods
  exportCampaignResults(campaignId: string, exportOptions: {
    format: 'csv' | 'json' | 'xlsx';
    include_trade_logs?: boolean;
    date_range?: { start_date: string; end_date: string };
  }): Observable<any> {
    return this.apiService.exportCampaignResults(campaignId, exportOptions);
  }

  exportTrialsCsv(campaignId: string, filters?: any): Observable<string> {
    // This would need to be implemented in the API service
    return this.apiService.getCampaignResults(campaignId).pipe(
      map(() => 'CSV data would be here') // Mock implementation
    );
  }

  // Utility methods
  getBestTrial(results: CampaignResults): TrialResult | null {
    return results.top_trials.length > 0 ? results.top_trials[0] : null;
  }

  getWorstTrial(results: CampaignResults): TrialResult | null {
    if (results.top_trials.length === 0) return null;
    // Assuming trials are sorted by performance (best first)
    return results.top_trials[results.top_trials.length - 1];
  }

  calculateImprovementTrend(results: CampaignResults): 'improving' | 'stable' | 'declining' {
    if (results.top_trials.length < 2) return 'stable';

    const recentTrials = results.top_trials.slice(0, Math.min(5, results.top_trials.length));
    const scores = recentTrials.map(t => t.performance_metrics.sharpe_ratio || 0);

    if (scores.length < 2) return 'stable';

    const firstHalf = scores.slice(0, Math.floor(scores.length / 2));
    const secondHalf = scores.slice(Math.floor(scores.length / 2));

    const firstHalfAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const secondHalfAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

    const improvement = secondHalfAvg - firstHalfAvg;

    if (improvement > 0.05) return 'improving';
    if (improvement < -0.05) return 'declining';
    return 'stable';
  }

  formatMetricValue(value: number, format: 'currency' | 'percent' | 'number' | 'ratio' = 'number'): string {
    switch (format) {
      case 'currency':
        return '$' + value.toFixed(2);
      case 'percent':
        return (value * 100).toFixed(2) + '%';
      case 'ratio':
        return value.toFixed(2);
      case 'number':
      default:
        return value.toLocaleString();
    }
  }

  getMetricColor(metric: string, value: number): string {
    switch (metric) {
      case 'total_return':
      case 'win_rate':
      case 'profit_factor':
        return value >= 0 ? '#10b981' : '#ef4444';
      case 'max_drawdown':
        return value <= -10 ? '#ef4444' : value <= -5 ? '#f59e0b' : '#10b981';
      case 'sharpe_ratio':
        return value >= 1.5 ? '#10b981' : value >= 1.0 ? '#f59e0b' : '#ef4444';
      default:
        return '#6b7280';
    }
  }

  // Current results management
  setCurrentResults(results: CampaignResults | null): void {
    this.currentResultsSubject.next(results);
  }

  getCurrentResults(): CampaignResults | null {
    return this.currentResultsSubject.value;
  }

  // Comparison methods
  compareTrials(trialIds: string[]): Observable<{
    trials: TrialResult[];
    comparison: {
      best_trial_id: string;
      worst_trial_id: string;
      metrics_comparison: Record<string, { best: number; worst: number; difference: number }>;
    };
  }> {
    // This would require a specific API endpoint for comparison
    return this.getTrialResults().pipe(
      map(response => {
        const trials = response.data || [];
        const selectedTrials = trials.filter((t: TrialResult) => trialIds.includes(t.id));

        if (selectedTrials.length === 0) {
          return { trials: [], comparison: { best_trial_id: '', worst_trial_id: '', metrics_comparison: {} } };
        }

        const bestTrial = selectedTrials.reduce((best: TrialResult, current: TrialResult) =>
          (current.performance_metrics.sharpe_ratio || 0) > (best.performance_metrics.sharpe_ratio || 0) ? current : best
        );

        const worstTrial = selectedTrials.reduce((worst: TrialResult, current: TrialResult) =>
          (current.performance_metrics.sharpe_ratio || 0) < (worst.performance_metrics.sharpe_ratio || 0) ? current : worst
        );

        const metrics = ['total_return', 'sharpe_ratio', 'max_drawdown', 'win_rate', 'profit_factor'];
        const metricsComparison = metrics.reduce((acc, metric) => {
          const values = selectedTrials.map((t: TrialResult) => t.performance_metrics[metric] || 0);
          acc[metric] = {
            best: Math.max(...values),
            worst: Math.min(...values),
            difference: Math.max(...values) - Math.min(...values)
          };
          return acc;
        }, {} as Record<string, { best: number; worst: number; difference: number }>);

        return {
          trials: selectedTrials,
          comparison: {
            best_trial_id: bestTrial.id,
            worst_trial_id: worstTrial.id,
            metrics_comparison: metricsComparison
          }
        };
      })
    );
  }

  // Performance analysis
  getPerformanceDistribution(campaignId: string, metric: string = 'sharpe_ratio'): Observable<{
    distribution: Array<{ range: string; count: number; percentage: number }>;
    summary: {
      mean: number;
      median: number;
      std_dev: number;
      min: number;
      max: number;
    };
  }> {
    return this.getCampaignResults(campaignId).pipe(
      map(results => {
        const values = results.top_trials.map(t => t.performance_metrics[metric] || 0);

        if (values.length === 0) {
          return {
            distribution: [],
            summary: { mean: 0, median: 0, std_dev: 0, min: 0, max: 0 }
          };
        }

        // Calculate statistics
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const sortedValues = [...values].sort((a, b) => a - b);
        const median = sortedValues[Math.floor(sortedValues.length / 2)];
        const variance = values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / values.length;
        const std_dev = Math.sqrt(variance);
        const min = Math.min(...values);
        const max = Math.max(...values);

        // Create distribution buckets
        const bucketSize = (max - min) / 5;
        const buckets = Array.from({ length: 5 }, (_, i) => ({
          min: min + i * bucketSize,
          max: min + (i + 1) * bucketSize,
          count: 0
        }));

        values.forEach(value => {
          const bucketIndex = Math.min(4, Math.floor((value - min) / bucketSize));
          buckets[bucketIndex].count++;
        });

        const distribution = buckets.map(bucket => ({
          range: `${bucket.min.toFixed(2)} - ${bucket.max.toFixed(2)}`,
          count: bucket.count,
          percentage: (bucket.count / values.length) * 100
        }));

        return {
          distribution,
          summary: { mean, median, std_dev, min, max }
        };
      })
    );
  }
}
