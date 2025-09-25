import { Injectable, inject, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import { BehaviorSubject, Observable, Subject, timer, interval } from 'rxjs';
import { takeUntil, retryWhen, delayWhen, tap, catchError, switchMap } from 'rxjs/operators';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';

import { AppState } from '../../store/app.state';
import { WS_URL } from '../tokens';
import * as UiActions from '../../store/actions/ui.actions';

export interface WebSocketMessage {
  type: 'market_data' | 'strategy_update' | 'optimization_progress' | 'campaign_status' | 'error' | 'ping' | 'pong';
  payload: any;
  timestamp: string;
  id?: string;
}

export interface MarketDataUpdate {
  symbol: string;
  price: number;
  volume: number;
  timestamp: string;
  change: number;
  changePercent: number;
}

export interface StrategyUpdate {
  strategyId: string;
  status: 'running' | 'paused' | 'stopped' | 'error';
  performance: {
    pnl: number;
    sharpeRatio: number;
    maxDrawdown: number;
    winRate: number;
  };
  lastTrade?: {
    symbol: string;
    side: 'buy' | 'sell';
    quantity: number;
    price: number;
    timestamp: string;
  };
}

export interface OptimizationProgress {
  campaignId: string;
  iteration: number;
  totalIterations: number;
  currentBestScore: number;
  improvement: number;
  estimatedTimeRemaining: string;
  status: 'running' | 'completed' | 'failed';
}

export interface CampaignStatus {
  campaignId: string;
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  currentStrategy?: string;
  results?: any;
}

export interface WebSocketConfig {
  url: string;
  reconnectInterval: number;
  maxReconnectAttempts: number;
  heartbeatInterval: number;
  connectionTimeout: number;
}

@Injectable({
  providedIn: 'root'
})
export class WebSocketService implements OnDestroy {
  private store = inject(Store<AppState>);
  private destroy$ = new Subject<void>();

  // WebSocket connection
  private socket: WebSocketSubject<WebSocketMessage> | null = null;
  private reconnectAttempts = 0;
  private reconnectTimer: any = null;
  private heartbeatTimer: any = null;

  // Connection state
  private connectionState$ = new BehaviorSubject<'disconnected' | 'connecting' | 'connected' | 'reconnecting'>('disconnected');
  private lastMessageTime$ = new BehaviorSubject<Date | null>(null);

  // Message streams
  private marketData$ = new Subject<MarketDataUpdate>();
  private strategyUpdates$ = new Subject<StrategyUpdate>();
  private optimizationProgress$ = new Subject<OptimizationProgress>();
  private campaignStatus$ = new Subject<CampaignStatus>();

  // Configuration
  private config: WebSocketConfig = {
    url: inject(WS_URL) + '/ws',
    reconnectInterval: 5000,
    maxReconnectAttempts: 10,
    heartbeatInterval: 30000,
    connectionTimeout: 10000
  };

  // Public observables
  readonly connectionState = this.connectionState$.asObservable();
  readonly lastMessageTime = this.lastMessageTime$.asObservable();
  readonly marketData = this.marketData$.asObservable();
  readonly strategyUpdates = this.strategyUpdates$.asObservable();
  readonly optimizationProgress = this.optimizationProgress$.asObservable();
  readonly campaignStatus = this.campaignStatus$.asObservable();

  constructor() {
    this.initializeService();
  }

  private initializeService(): void {
    // Auto-connect on service initialization
    this.connect();

    // Setup connection monitoring
    this.monitorConnection();
  }

  /**
   * Connect to WebSocket server
   */
  connect(): void {
    if (this.socket && this.connectionState$.value === 'connected') {
      return;
    }

    this.connectionState$.next('connecting');

    try {
      this.socket = webSocket<WebSocketMessage>({
        url: this.config.url,
        openObserver: {
          next: () => this.onConnectionOpen()
        },
        closeObserver: {
          next: () => this.onConnectionClose()
        }
      });

      // Subscribe to incoming messages
      this.socket.pipe(
        takeUntil(this.destroy$),
        catchError(error => {
          this.handleConnectionError(error);
          throw error;
        })
      ).subscribe({
        next: (message) => this.handleMessage(message),
        error: (error) => this.handleConnectionError(error)
      });

    } catch (error) {
      this.handleConnectionError(error);
    }
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    this.connectionState$.next('disconnected');
    
    if (this.socket) {
      this.socket.complete();
      this.socket = null;
    }

    this.clearTimers();
    this.reconnectAttempts = 0;
  }

  /**
   * Send message to WebSocket server
   */
  send(message: Partial<WebSocketMessage>): void {
    if (this.socket && this.connectionState$.value === 'connected') {
      const fullMessage: WebSocketMessage = {
        type: message.type!,
        payload: message.payload || {},
        timestamp: new Date().toISOString(),
        id: message.id || this.generateMessageId()
      };

      this.socket.next(fullMessage);
    } else {
      console.warn('WebSocket not connected. Message not sent:', message);
    }
  }

  /**
   * Subscribe to specific market data symbols
   */
  subscribeToMarketData(symbols: string[]): void {
    this.send({
      type: 'market_data',
      payload: {
        action: 'subscribe',
        symbols: symbols
      }
    });
  }

  /**
   * Unsubscribe from market data symbols
   */
  unsubscribeFromMarketData(symbols: string[]): void {
    this.send({
      type: 'market_data',
      payload: {
        action: 'unsubscribe',
        symbols: symbols
      }
    });
  }

  /**
   * Subscribe to strategy updates
   */
  subscribeToStrategy(strategyId: string): void {
    this.send({
      type: 'strategy_update',
      payload: {
        action: 'subscribe',
        strategyId: strategyId
      }
    });
  }

  /**
   * Subscribe to optimization campaign progress
   */
  subscribeToOptimization(campaignId: string): void {
    this.send({
      type: 'optimization_progress',
      payload: {
        action: 'subscribe',
        campaignId: campaignId
      }
    });
  }

  /**
   * Subscribe to campaign status updates
   */
  subscribeToCampaign(campaignId: string): void {
    this.send({
      type: 'campaign_status',
      payload: {
        action: 'subscribe',
        campaignId: campaignId
      }
    });
  }

  /**
   * Send heartbeat/ping
   */
  private sendHeartbeat(): void {
    this.send({
      type: 'ping',
      payload: { timestamp: Date.now() }
    });
  }

  /**
   * Handle incoming WebSocket messages
   */
  private handleMessage(message: WebSocketMessage): void {
    this.lastMessageTime$.next(new Date());

    try {
      switch (message.type) {
        case 'market_data':
          this.handleMarketData(message.payload);
          break;
        case 'strategy_update':
          this.handleStrategyUpdate(message.payload);
          break;
        case 'optimization_progress':
          this.handleOptimizationProgress(message.payload);
          break;
        case 'campaign_status':
          this.handleCampaignStatus(message.payload);
          break;
        case 'pong':
          // Heartbeat response - connection is alive
          break;
        case 'error':
          this.handleServerError(message.payload);
          break;
        default:
          console.warn('Unknown message type:', message.type);
      }
    } catch (error) {
      console.error('Error handling WebSocket message:', error);
      this.handleConnectionError(error);
    }
  }

  /**
   * Handle market data updates
   */
  private handleMarketData(payload: any): void {
    if (Array.isArray(payload)) {
      payload.forEach(update => this.marketData$.next(update));
    } else {
      this.marketData$.next(payload);
    }
  }

  /**
   * Handle strategy updates
   */
  private handleStrategyUpdate(payload: any): void {
    this.strategyUpdates$.next(payload);
  }

  /**
   * Handle optimization progress updates
   */
  private handleOptimizationProgress(payload: any): void {
    this.optimizationProgress$.next(payload);
  }

  /**
   * Handle campaign status updates
   */
  private handleCampaignStatus(payload: any): void {
    this.campaignStatus$.next(payload);
  }

  /**
   * Handle server errors
   */
  private handleServerError(payload: any): void {
    console.error('Server error:', payload);
    
    // Show notification to user
    this.store.dispatch(UiActions.showNotification({
      notification: {
        type: 'error',
        title: 'WebSocket Error',
        message: payload.message || 'An error occurred with the real-time connection',
        autoClose: true,
        duration: 5000
      }
    }));
  }

  /**
   * Handle connection opening
   */
  private onConnectionOpen(): void {
    console.log('WebSocket connected');
    this.connectionState$.next('connected');
    this.reconnectAttempts = 0;
    this.clearTimers();
    
    // Start heartbeat
    this.startHeartbeat();
    
    // Show success notification
    this.store.dispatch(UiActions.showNotification({
      notification: {
        type: 'success',
        title: 'Real-time Connection',
        message: 'Connected to live data feed',
        autoClose: true,
        duration: 3000
      }
    }));
  }

  /**
   * Handle connection closing
   */
  private onConnectionClose(): void {
    console.log('WebSocket disconnected');
    this.connectionState$.next('disconnected');
    this.clearTimers();
    
    // Attempt reconnection
    this.scheduleReconnection();
  }

  /**
   * Handle connection errors
   */
  private handleConnectionError(error: any): void {
    console.error('WebSocket connection error:', error);
    this.connectionState$.next('disconnected');
    
    // Show error notification
    this.store.dispatch(UiActions.showNotification({
      notification: {
        type: 'error',
        title: 'Connection Lost',
        message: 'Real-time connection lost. Attempting to reconnect...',
        autoClose: false
      }
    }));
    
    // Schedule reconnection
    this.scheduleReconnection();
  }

  /**
   * Schedule reconnection attempt
   */
  private scheduleReconnection(): void {
    if (this.reconnectAttempts >= this.config.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached');
      this.store.dispatch(UiActions.showNotification({
        notification: {
          type: 'error',
          title: 'Connection Failed',
          message: 'Unable to reconnect. Please refresh the page.',
          autoClose: false
        }
      }));
      return;
    }

    this.connectionState$.next('reconnecting');
    this.reconnectAttempts++;

    const delay = this.config.reconnectInterval * Math.pow(2, this.reconnectAttempts - 1);
    
    this.reconnectTimer = setTimeout(() => {
      console.log(`Reconnection attempt ${this.reconnectAttempts}`);
      this.connect();
    }, delay);
  }

  /**
   * Start heartbeat mechanism
   */
  private startHeartbeat(): void {
    this.heartbeatTimer = interval(this.config.heartbeatInterval).pipe(
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.sendHeartbeat();
    });
  }

  /**
   * Monitor connection health
   */
  private monitorConnection(): void {
    // Check for stale connections (no messages for extended period)
    interval(60000).pipe(
      takeUntil(this.destroy$)
    ).subscribe(() => {
      const lastMessage = this.lastMessageTime$.value;
      if (lastMessage && this.connectionState$.value === 'connected') {
        const timeSinceLastMessage = Date.now() - lastMessage.getTime();
        if (timeSinceLastMessage > 120000) { // 2 minutes
          console.warn('No messages received for 2 minutes, reconnecting...');
          this.disconnect();
          this.connect();
        }
      }
    });
  }

  /**
   * Clear all timers
   */
  private clearTimers(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    
    if (this.heartbeatTimer) {
      this.heartbeatTimer.unsubscribe();
      this.heartbeatTimer = null;
    }
  }

  /**
   * Generate unique message ID
   */
  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Update WebSocket configuration
   */
  updateConfig(newConfig: Partial<WebSocketConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * Get current connection state
   */
  getConnectionState(): string {
    return this.connectionState$.value;
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.connectionState$.value === 'connected';
  }

  /**
   * Get connection statistics
   */
  getConnectionStats(): { reconnectAttempts: number; lastMessageTime: Date | null } {
    return {
      reconnectAttempts: this.reconnectAttempts,
      lastMessageTime: this.lastMessageTime$.value
    };
  }

  /**
   * Cleanup on service destruction
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.disconnect();
  }
}
