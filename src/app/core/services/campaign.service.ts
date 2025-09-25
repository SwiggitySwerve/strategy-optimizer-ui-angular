import { Injectable, inject } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { ApiService } from './api.service';

export interface OptimizationCampaign {
  id: string;
  name: string;
  description?: string;
  user_id: string;
  strategy_id: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled' | 'paused';
  configuration: {
    optimization_space: any;
    objective: string;
    max_trials: number;
    date_range: {
      start_date: string;
      end_date: string;
    };
    parameters: Record<string, any>;
  };
  progress_percent?: number;
  started_at?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
  statistics?: {
    total_trials: number;
    completed_trials: number;
    best_score?: number;
    total_execution_time_hours: number;
  };
}

export interface CampaignSummary {
  id: string;
  name: string;
  status: string;
  strategy_id: string;
  progress_percent: number;
  best_score?: number;
  total_trials: number;
  completed_trials: number;
  started_at?: string;
  estimated_completion?: string;
  created_at: string;
}

@Injectable({
  providedIn: 'root'
})
export class CampaignService {
  private apiService = inject(ApiService);

  // Local state
  private currentCampaignSubject = new BehaviorSubject<OptimizationCampaign | null>(null);
  public currentCampaign$ = this.currentCampaignSubject.asObservable();

  // Campaign management
  getCampaigns(params?: {
    page?: number;
    limit?: number;
    status?: string;
    name?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Observable<CampaignSummary[]> {
    return this.apiService.getCampaigns(params).pipe(
      map(response => response.data || response) // Handle different response formats
    );
  }

  getCampaign(id: string): Observable<OptimizationCampaign> {
    return this.apiService.getCampaign(id).pipe(
      tap(campaign => this.currentCampaignSubject.next(campaign))
    );
  }

  createCampaign(campaignData: any): Observable<OptimizationCampaign> {
    return this.apiService.createCampaign(campaignData).pipe(
      tap(campaign => this.currentCampaignSubject.next(campaign))
    );
  }

  updateCampaign(id: string, campaignData: any): Observable<OptimizationCampaign> {
    return this.apiService.updateCampaign(id, campaignData).pipe(
      tap(campaign => {
        if (this.currentCampaignSubject.value?.id === id) {
          this.currentCampaignSubject.next(campaign);
        }
      })
    );
  }

  deleteCampaign(id: string): Observable<void> {
    return this.apiService.deleteCampaign(id).pipe(
      tap(() => {
        if (this.currentCampaignSubject.value?.id === id) {
          this.currentCampaignSubject.next(null);
        }
      })
    );
  }

  // Campaign actions
  startCampaign(id: string): Observable<any> {
    return this.apiService.performCampaignAction(id, 'start').pipe(
      tap(() => {
        if (this.currentCampaignSubject.value?.id === id) {
          const updated = { ...this.currentCampaignSubject.value, status: 'running' as const };
          this.currentCampaignSubject.next(updated);
        }
      })
    );
  }

  pauseCampaign(id: string): Observable<any> {
    return this.apiService.performCampaignAction(id, 'pause').pipe(
      tap(() => {
        if (this.currentCampaignSubject.value?.id === id) {
          const updated = { ...this.currentCampaignSubject.value, status: 'paused' as const };
          this.currentCampaignSubject.next(updated);
        }
      })
    );
  }

  resumeCampaign(id: string): Observable<any> {
    return this.apiService.performCampaignAction(id, 'resume').pipe(
      tap(() => {
        if (this.currentCampaignSubject.value?.id === id) {
          const updated = { ...this.currentCampaignSubject.value, status: 'running' as const };
          this.currentCampaignSubject.next(updated);
        }
      })
    );
  }

  cancelCampaign(id: string): Observable<any> {
    return this.apiService.performCampaignAction(id, 'cancel').pipe(
      tap(() => {
        if (this.currentCampaignSubject.value?.id === id) {
          const updated = { ...this.currentCampaignSubject.value, status: 'cancelled' as const };
          this.currentCampaignSubject.next(updated);
        }
      })
    );
  }

  // Campaign monitoring
  getCampaignStatistics(id: string): Observable<any> {
    return this.apiService.getCampaignStatistics(id);
  }

  getCampaignProgress(id: string): Observable<any> {
    return this.apiService.getCampaignProgress(id);
  }

  getTopTrials(id: string, limit?: number): Observable<any[]> {
    return this.apiService.getCampaignTopTrials(id, limit);
  }

  // Current campaign management
  setCurrentCampaign(campaign: OptimizationCampaign | null): void {
    this.currentCampaignSubject.next(campaign);
  }

  getCurrentCampaign(): OptimizationCampaign | null {
    return this.currentCampaignSubject.value;
  }

  // Utility methods
  isRunning(campaign: OptimizationCampaign): boolean {
    return campaign.status === 'running';
  }

  isCompleted(campaign: OptimizationCampaign): boolean {
    return campaign.status === 'completed';
  }

  isFailed(campaign: OptimizationCampaign): boolean {
    return campaign.status === 'failed';
  }

  canStart(campaign: OptimizationCampaign): boolean {
    return campaign.status === 'pending' || campaign.status === 'paused';
  }

  canPause(campaign: OptimizationCampaign): boolean {
    return campaign.status === 'running';
  }

  canResume(campaign: OptimizationCampaign): boolean {
    return campaign.status === 'paused';
  }

  canCancel(campaign: OptimizationCampaign): boolean {
    return ['pending', 'running', 'paused'].includes(campaign.status);
  }

  getStatusColor(status: string): string {
    const colors = {
      'pending': '#f59e0b',
      'running': '#3b82f6',
      'completed': '#10b981',
      'failed': '#ef4444',
      'cancelled': '#6b7280',
      'paused': '#8b5cf6'
    };
    return colors[status as keyof typeof colors] || '#6b7280';
  }

  getStatusIcon(status: string): string {
    const icons = {
      'pending': 'pi-clock',
      'running': 'pi-spin pi-spinner',
      'completed': 'pi-check-circle',
      'failed': 'pi-times-circle',
      'cancelled': 'pi-ban',
      'paused': 'pi-pause-circle'
    };
    return icons[status as keyof typeof icons] || 'pi-question-circle';
  }

  // Campaign creation helpers
  createOptimizationCampaign(data: {
    name: string;
    description?: string;
    strategyId: string;
    objective: string;
    maxTrials: number;
    dateRange: { start: Date; end: Date };
    parameters: Record<string, any>;
  }): Observable<OptimizationCampaign> {
    const campaignData = {
      name: data.name,
      description: data.description,
      strategy_id: data.strategyId,
      configuration: {
        objective: data.objective,
        max_trials: data.maxTrials,
        date_range: {
          start_date: data.dateRange.start.toISOString(),
          end_date: data.dateRange.end.toISOString()
        },
        parameters: data.parameters,
        optimization_space: {} // Would be populated by the wizard
      }
    };

    return this.createCampaign(campaignData);
  }
}
