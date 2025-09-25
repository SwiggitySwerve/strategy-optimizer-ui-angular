import { Injectable, inject } from '@angular/core';
import { API_URL } from '../tokens';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';

// Re-export types for test imports
export type { Strategy, OptimizationResult } from '../../store/app.state';
// Import types from store
import {
  Strategy,
  FlowData,
  CanvasMetadata,
  Campaign,
  OptimizationResult,
  User,
  ApiResponse,
  PaginatedResponse,
  CatalogNodeDescriptor,
  CatalogFunctionDescriptor
} from '../../store/app.state';
import { ParameterDriftAnalysisResponse, ParameterDriftRequestOptions } from '../types/results.types';
import { StrategyValidationDiagnostic } from '../../shared/models/strategy';

export interface StrategyVersionSummary {
  id: string;
  version_number: number;
  created_at: string;
  created_by?: string;
  message?: string;
  description?: string | null;
  tags: string[];
  node_count: number;
  connection_count: number;
}

export interface StrategyVersionDetail extends StrategyVersionSummary {
  canvas_data: { nodes: any[]; connections: any[] };
  canvas_metadata: Record<string, any>;
  strategy_settings: Record<string, any>;
  compiled_strategy?: any;
  parameter_space: Record<string, any>;
  compilation_status: string;
  compilation_errors: string[];
  diff: {
    entryConditions: Array<any>;
    exitConditions: Array<any>;
    parameterSpace: Array<any>;
  };
}

// Strategy parameters interface
export interface StrategyParameters {
  period?: number;
  fastPeriod?: number;
  slowPeriod?: number;
  signalPeriod?: number;
  stdDev?: number;
  overbought?: number;
  oversold?: number;
  threshold?: number;
  [key: string]: string | number | boolean | undefined;
}

// OptimizationMetrics interface for API operations
export interface OptimizationMetrics {
  total_return: number;
  sharpe_ratio: number;
  max_drawdown: number;
  win_rate: number;
  total_trades: number;
  profit_factor: number;
  [key: string]: number;
}

export interface StrategyValidationPayload {
  canvas_data: {
    nodes: any[];
    connections: any[];
    metadata?: CanvasMetadata | Record<string, any>;
  };
}

export interface StrategyValidationResponse {
  is_valid: boolean;
  errors: string[];
  warnings: string[];
  node_count: number;
  connection_count: number;
  complexity_score: number;
  diagnostics?: StrategyValidationDiagnostic[];
  metadata?: Record<string, any>;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private apiUrl = inject(API_URL);

  constructor() {
    console.log('🌐 API Service - Constructor called');
    console.log('🌐 API Service - Injected API URL:', this.apiUrl);
  }

  // Strategy API methods - Updated for NestJS backend
  getStrategies(params?: {
    public?: boolean;
    userId?: string;
  }): Observable<Strategy[]> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.public !== undefined) httpParams = httpParams.set('public', params.public.toString());
    }

    console.log('🌐 API Service - Making request to:', `${this.apiUrl}/strategies`);
    console.log('🌐 API Service - API URL:', this.apiUrl);
    console.log('🌐 API Service - Full URL:', `${this.apiUrl}/strategies`);
    console.log('🌐 API Service - HTTP Params:', httpParams);

    return this.http.get(`${this.apiUrl}/strategies`, {
      params: httpParams,
      observe: 'response',
      responseType: 'json'
    }).pipe(
      tap((response: any) => {
        console.log('🌐 API Service - Full HTTP Response:', response);
        console.log('🌐 API Service - Response status:', response.status);
        console.log('🌐 API Service - Response headers:', response.headers);
        console.log('🌐 API Service - Response body:', response.body);
        console.log('🌐 API Service - Body type:', typeof response.body);
        console.log('🌐 API Service - Body isArray:', Array.isArray(response.body));
        console.log('🌐 API Service - Body length:', response.body?.length || 'no length');
        if (response.body && response.body.length > 0) {
          console.log('🌐 API Service - First item:', response.body[0]);
        }
      }),
      map((response: any) => response.body as Strategy[]),
      catchError(error => {
        console.error('🌐 API Service - Error details:', error);
        console.error('🌐 API Service - Error status:', error.status);
        console.error('🌐 API Service - Error message:', error.message);
        console.error('🌐 API Service - Error headers:', error.headers);
        return this.handleError(error);
      })
    );
  }

  getStrategy(id: string): Observable<Strategy> {
    return this.http.get<Strategy>(`${this.apiUrl}/strategies/${id}`)
      .pipe(catchError(this.handleError));
  }

  getStrategyVersions(id: string): Observable<StrategyVersionSummary[]> {
    return this.http.get<StrategyVersionSummary[]>(`${this.apiUrl}/strategies/${id}/versions`)
      .pipe(catchError(this.handleError));
  }

  getStrategyVersionDetail(id: string, versionId: string): Observable<StrategyVersionDetail> {
    const params = new HttpParams().set('versionId', versionId);
    return this.http.get<StrategyVersionDetail>(`${this.apiUrl}/strategies/${id}/versions`, { params })
      .pipe(catchError(this.handleError));
  }

  createStrategy(strategy: any): Observable<Strategy> {
    return this.http.post<Strategy>(`${this.apiUrl}/strategies`, strategy)
      .pipe(catchError(this.handleError));
  }

  createStrategyFromTemplate(templateId: string, name: string): Observable<Strategy> {
    const payloadName = name?.trim();
    const body = payloadName ? { name: payloadName } : {};
    return this.http
      .post<Strategy>(`${this.apiUrl}/strategies/templates/${templateId}`, body)
      .pipe(catchError(this.handleError));
  }

  updateStrategy(id: string, strategy: Partial<Strategy>): Observable<Strategy> {
    return this.http.put<Strategy>(`${this.apiUrl}/strategies/${id}`, strategy)
      .pipe(catchError(this.handleError));
  }

  updateStrategyCanvas(id: string, nodes: any[], connections: any[], metadata?: any): Observable<Strategy> {
    const canvasData = { nodes, connections, metadata };
    return this.http.put<Strategy>(`${this.apiUrl}/strategies/${id}/canvas`, canvasData)
      .pipe(catchError(this.handleError));
  }

  getStrategyCanvas(id: string): Observable<{ nodes: any[]; connections: any[]; metadata?: any; canvas_metadata?: any }> {
    return this.http.get<{ nodes: any[]; connections: any[]; metadata?: any; canvas_metadata?: any }>(`${this.apiUrl}/strategies/${id}/canvas`)
      .pipe(catchError(this.handleError));
  }

  deleteStrategy(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/strategies/${id}`)
      .pipe(catchError(this.handleError));
  }

  duplicateStrategy(id: string, name: string): Observable<Strategy> {
    const payloadName = name?.trim();
    const body = payloadName ? { name: payloadName } : {};
    return this.http
      .post<Strategy>(`${this.apiUrl}/strategies/${id}/duplicate`, body)
      .pipe(catchError(this.handleError));
  }

  getNodeTemplates(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/strategies/templates/nodes`)
      .pipe(catchError(this.handleError));
  }

  getStrategyNodesCatalog(): Observable<CatalogNodeDescriptor[]> {
    return this.http
      .get<CatalogNodeDescriptor[]>(`${this.apiUrl}/strategy-nodes`)
      .pipe(catchError(this.handleError));
  }

  getStrategyFunctionsCatalog(): Observable<CatalogFunctionDescriptor[]> {
    return this.http
      .get<CatalogFunctionDescriptor[]>(`${this.apiUrl}/strategy-functions`)
      .pipe(catchError(this.handleError));
  }

  getStrategyTemplates(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/strategies/templates/strategies`)
      .pipe(catchError(this.handleError));
  }

  compileStrategy(id: string): Observable<Strategy> {
    return this.http.post<Strategy>(`${this.apiUrl}/strategies/${id}/compile`, {})
      .pipe(catchError(this.handleError));
  }

  validateStrategy(id: string, payload: StrategyValidationPayload): Observable<StrategyValidationResponse> {
    return this.http.post<StrategyValidationResponse>(`${this.apiUrl}/strategies/${id}/validate`, payload)
      .pipe(
        catchError((error: HttpErrorResponse) => throwError(() => error))
      );
  }

  // Campaign API methods - Updated for NestJS backend
  getCampaigns(params?: {
    page?: number;
    limit?: number;
    status?: string;
    name?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Observable<any> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.page) httpParams = httpParams.set('page', params.page.toString());
      if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
      if (params.status) httpParams = httpParams.set('status', params.status);
      if (params.name) httpParams = httpParams.set('name', params.name);
      if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
      if (params.sortOrder) httpParams = httpParams.set('sortOrder', params.sortOrder);
    }

    return this.http.get(`${this.apiUrl}/campaigns`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  getCampaign(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/campaigns/${id}`)
      .pipe(catchError(this.handleError));
  }

  createCampaign(campaign: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/campaigns`, campaign)
      .pipe(catchError(this.handleError));
  }

  updateCampaign(id: string, campaign: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/campaigns/${id}`, campaign)
      .pipe(catchError(this.handleError));
  }

  deleteCampaign(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/campaigns/${id}`)
      .pipe(catchError(this.handleError));
  }

  performCampaignAction(id: string, action: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/campaigns/${id}/actions`, { action })
      .pipe(catchError(this.handleError));
  }



  // Results API methods - Updated for NestJS backend
  getResultsCampaigns(params?: {
    page?: number;
    limit?: number;
    status?: string;
    name?: string;
  }): Observable<any> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.page) httpParams = httpParams.set('page', params.page.toString());
      if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
      if (params.status) httpParams = httpParams.set('status', params.status);
      if (params.name) httpParams = httpParams.set('name', params.name);
    }

    return this.http.get(`${this.apiUrl}/results/campaigns`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  getCampaignParameterDrift(
    campaignId: string,
    options?: ParameterDriftRequestOptions
  ): Observable<ParameterDriftAnalysisResponse> {
    let params = new HttpParams();

    if (options?.bucketInterval) {
      params = params.set('bucketInterval', options.bucketInterval);
    }
    if (options?.windowSize !== undefined) {
      params = params.set('windowSize', options.windowSize.toString());
    }
    if (options?.stddevThreshold !== undefined) {
      params = params.set('stddevThreshold', options.stddevThreshold.toString());
    }
    if (options?.minSamplesPerBucket !== undefined) {
      params = params.set('minSamplesPerBucket', options.minSamplesPerBucket.toString());
    }

    return this.http
      .get<ParameterDriftAnalysisResponse>(`${this.apiUrl}/results/campaigns/${campaignId}/drift`, { params })
      .pipe(catchError(this.handleError));
  }

  getCampaignResults(campaignId: string, cvMode?: string): Observable<any> {
    let httpParams = new HttpParams();
    if (cvMode) httpParams = httpParams.set('cv_mode', cvMode);

    return this.http.get(`${this.apiUrl}/results/campaigns/${campaignId}`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  getCampaignTopTrials(campaignId: string, limit?: number): Observable<any[]> {
    let httpParams = new HttpParams();
    if (limit) httpParams = httpParams.set('limit', limit.toString());

    return this.http.get<any[]>(`${this.apiUrl}/results/campaigns/${campaignId}/top-trials`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  getCampaignStatistics(campaignId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/results/campaigns/${campaignId}/statistics`)
      .pipe(catchError(this.handleError));
  }

  getCampaignProgress(campaignId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/results/campaigns/${campaignId}/progress`)
      .pipe(catchError(this.handleError));
  }

  getParetoFront(campaignId: string, objectives?: string[], limit?: number, onlyPareto?: boolean): Observable<any> {
    let httpParams = new HttpParams();
    if (objectives && objectives.length > 0) {
      httpParams = httpParams.set('objectives', objectives.join(','));
    }
    if (limit) httpParams = httpParams.set('limit', limit.toString());
    if (onlyPareto !== undefined) httpParams = httpParams.set('onlyPareto', onlyPareto.toString());

    return this.http.get(`${this.apiUrl}/results/campaigns/${campaignId}/pareto`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  analyzeParameters(analysisData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/results/parameter-analysis`, analysisData)
      .pipe(catchError(this.handleError));
  }

  calculateCommissionImpact(calculationData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/results/commission-analysis`, calculationData)
      .pipe(catchError(this.handleError));
  }

  exportCampaignResults(campaignId: string, exportOptions: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/results/campaigns/${campaignId}/export`, exportOptions)
      .pipe(catchError(this.handleError));
  }

  getTrialResults(params?: {
    campaign_id?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: string;
  }): Observable<any> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.campaign_id) httpParams = httpParams.set('campaign_id', params.campaign_id);
      if (params.page) httpParams = httpParams.set('page', params.page.toString());
      if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
      if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
      if (params.sortOrder) httpParams = httpParams.set('sortOrder', params.sortOrder);
    }

    return this.http.get(`${this.apiUrl}/results/trials`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  promoteTrialSignals(trialId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/results/trials/${trialId}/promote-signals`, {})
      .pipe(catchError(this.handleError));
  }

  getTrialPromotedSignals(trialId: string, limit?: number): Observable<any> {
    let params = new HttpParams();
    if (limit) {
      params = params.set('limit', limit.toString());
    }
    return this.http.get(`${this.apiUrl}/results/trials/${trialId}/promoted-signals`, { params })
      .pipe(catchError(this.handleError));
  }

  getCampaignPromotedSignals(campaignId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/results/campaigns/${campaignId}/promoted-signals`)
      .pipe(catchError(this.handleError));
  }

  // System health and utility methods
  getSystemHealth(): Observable<any> {
    return this.http.get(`${this.apiUrl}/health`)
      .pipe(catchError(this.handleError));
  }

  getObjectives(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/results/objectives`)
      .pipe(catchError(this.handleError));
  }

  getHealthCheck(): Observable<any> {
    return this.http.get(`${this.apiUrl}/health`)
      .pipe(catchError(this.handleError));
  }

  // Flow management methods
  saveFlow(flowData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/flows/save`, flowData)
      .pipe(catchError(this.handleError));
  }

  executeFlow(flowId: string, executionData?: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/flows/${flowId}/execute`, executionData)
      .pipe(catchError(this.handleError));
  }

  getFlowExecutionStatus(flowId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/flows/${flowId}/status`)
      .pipe(catchError(this.handleError));
  }

  // Backtesting methods
  runBacktest(strategyId: string, backtestData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/strategies/${strategyId}/backtest`, backtestData)
      .pipe(catchError(this.handleError));
  }

  getBacktestResults(backtestId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/backtests/${backtestId}`)
      .pipe(catchError(this.handleError));
  }

  getBacktestHistory(strategyId?: string): Observable<any[]> {
    let params = new HttpParams();
    if (strategyId) {
      params = params.set('strategyId', strategyId);
    }
    return this.http.get<any[]>(`${this.apiUrl}/backtests`, { params })
      .pipe(catchError(this.handleError));
  }

  // Campaign management methods
  startCampaign(campaignId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/campaigns/${campaignId}/start`, {})
      .pipe(catchError(this.handleError));
  }

  stopCampaign(campaignId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/campaigns/${campaignId}/stop`, {})
      .pipe(catchError(this.handleError));
  }

  // Websocket gateway methods (for real-time updates)
  getWebSocketUrl(): string {
    return `ws://localhost:3000`; // Adjust for production
  }

  // Error handling
  private handleError(error: HttpErrorResponse): Observable<never> {
    console.error('API Error:', error);

    let errorMessage = 'An unknown error occurred';

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = error.error.message;
    } else {
      // Server-side error
      if (error.error?.message) {
        errorMessage = error.error.message;
      } else {
        errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
      }
    }

    return throwError(() => new Error(errorMessage));
  }
}
