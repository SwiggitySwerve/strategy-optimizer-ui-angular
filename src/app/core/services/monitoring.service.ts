import { Injectable, ErrorHandler } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ErrorEvent {
  message: string;
  stack?: string;
  url?: string;
  userAgent?: string;
  timestamp: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'javascript' | 'network' | 'ui' | 'performance' | 'security';
  userId?: string;
  sessionId?: string;
  additionalData?: any;
}

export interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  timestamp: number;
  category: 'navigation' | 'api' | 'render' | 'memory' | 'bundle';
  url?: string;
}

export interface UserAction {
  action: string;
  category: string;
  label?: string;
  value?: number;
  timestamp: number;
  userId?: string;
  sessionId?: string;
}

@Injectable({
  providedIn: 'root'
})
export class MonitoringService implements ErrorHandler {
  private errorsSubject = new BehaviorSubject<ErrorEvent[]>([]);
  private metricsSubject = new BehaviorSubject<PerformanceMetric[]>([]);
  private userActionsSubject = new BehaviorSubject<UserAction[]>([]);

  public errors$ = this.errorsSubject.asObservable();
  public metrics$ = this.metricsSubject.asObservable();
  public userActions$ = this.userActionsSubject.asObservable();

  private sessionId: string;
  private userId?: string;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.initializeMonitoring();
  }

  private initializeMonitoring(): void {
    // Global error handling
    this.setupGlobalErrorHandling();

    // Performance monitoring
    this.setupPerformanceMonitoring();

    // User interaction monitoring
    this.setupUserInteractionMonitoring();

    // Network monitoring
    this.setupNetworkMonitoring();

    // Load existing data from storage
    this.loadStoredData();
  }

  // Error Handling Implementation
  handleError(error: any): void {
    this.logError({
      message: error.message || 'Unknown error',
      stack: error.stack,
      url: window.location.href,
      userAgent: navigator.userAgent,
      severity: this.determineErrorSeverity(error),
      category: this.determineErrorCategory(error)
    });
  }

  private setupGlobalErrorHandling(): void {
    // Handle unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.handleError({
        message: `Unhandled promise rejection: ${event.reason}`,
        stack: event.reason?.stack,
        category: 'javascript',
        severity: 'high'
      });
    });

    // Handle global JavaScript errors
    window.addEventListener('error', (event) => {
      this.handleError({
        message: event.message,
        stack: event.error?.stack,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        category: 'javascript',
        severity: 'high'
      });
    });

    // Handle Angular errors
    window.addEventListener('error', (event) => {
      if (event.error?.ngDebugContext) {
        this.handleError({
          message: `Angular error: ${event.message}`,
          stack: event.error.stack,
          category: 'ui',
          severity: 'high',
          additionalData: {
            ngContext: event.error.ngDebugContext
          }
        });
      }
    });
  }

  private determineErrorSeverity(error: any): ErrorEvent['severity'] {
    const message = error.message?.toLowerCase() || '';

    if (message.includes('chunk') || message.includes('loading')) {
      return 'critical'; // Bundle loading errors
    }
    if (message.includes('network') || message.includes('timeout')) {
      return 'high'; // Network errors
    }
    if (message.includes('security') || message.includes('auth')) {
      return 'high'; // Security/auth errors
    }
    if (message.includes('validation') || message.includes('required')) {
      return 'low'; // Validation errors
    }

    return 'medium'; // Default
  }

  private determineErrorCategory(error: any): ErrorEvent['category'] {
    const message = error.message?.toLowerCase() || '';
    const stack = error.stack?.toLowerCase() || '';

    if (message.includes('network') || message.includes('fetch') || message.includes('http')) {
      return 'network';
    }
    if (message.includes('security') || message.includes('auth') || message.includes('permission')) {
      return 'security';
    }
    if (stack.includes('component') || stack.includes('directive') || stack.includes('template')) {
      return 'ui';
    }
    if (message.includes('performance') || message.includes('timeout')) {
      return 'performance';
    }

    return 'javascript';
  }

  // Performance Monitoring
  private setupPerformanceMonitoring(): void {
    if ('PerformanceObserver' in window) {
      // Monitor Core Web Vitals
      this.monitorCoreWebVitals();

      // Monitor navigation timing
      this.monitorNavigationTiming();

      // Monitor resource loading
      this.monitorResourceTiming();

      // Monitor memory usage
      this.monitorMemoryUsage();
    }

    // Monitor bundle loading
    this.monitorBundleLoading();
  }

  private monitorCoreWebVitals(): void {
    // Largest Contentful Paint (LCP)
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1];
      this.logPerformanceMetric({
        name: 'LCP',
        value: lastEntry.startTime,
        unit: 'ms',
        category: 'render',
        url: window.location.href
      });
    });
    lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

    // First Input Delay (FID)
    const fidObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        this.logPerformanceMetric({
          name: 'FID',
          value: (entry as any).processingStart - entry.startTime,
          unit: 'ms',
          category: 'render',
          url: window.location.href
        });
      }
    });
    fidObserver.observe({ entryTypes: ['first-input'] });

    // Cumulative Layout Shift (CLS)
    let clsValue = 0;
    const clsObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!(entry as any).hadRecentInput) {
          clsValue += (entry as any).value;
        }
      }
      this.logPerformanceMetric({
        name: 'CLS',
        value: clsValue,
        unit: 'score',
        
        category: 'render',
        url: window.location.href
      });
    });
    clsObserver.observe({ entryTypes: ['layout-shift'] });
  }

  private monitorNavigationTiming(): void {
    const navObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const navTiming = entry as PerformanceNavigationTiming;
        this.logPerformanceMetric({
          name: 'Navigation Duration',
          value: navTiming.loadEventEnd - navTiming.fetchStart,
          unit: 'ms',
          
          category: 'navigation',
          url: window.location.href
        });
      }
    });
    navObserver.observe({ entryTypes: ['navigation'] });
  }

  private monitorResourceTiming(): void {
    const resourceObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name.includes('.js') || entry.name.includes('.css')) {
          this.logPerformanceMetric({
            name: `Resource Load: ${entry.name}`,
            value: (entry as any).responseEnd - (entry as any).fetchStart,
            unit: 'ms',
            
            category: 'bundle',
            url: entry.name
          });
        }
      }
    });
    resourceObserver.observe({ entryTypes: ['resource'] });
  }

  private monitorMemoryUsage(): void {
    if ('memory' in performance) {
      setInterval(() => {
        const memInfo = (performance as any).memory;
        this.logPerformanceMetric({
          name: 'Memory Usage',
          value: memInfo.usedJSHeapSize,
          unit: 'bytes',
          
          category: 'memory',
          url: window.location.href
        });
      }, 30000); // Every 30 seconds
    }
  }

  private monitorBundleLoading(): void {
    // Monitor when chunks are loaded
    const originalLoad = (window as any).webpackChunkLoad || ((chunkId: any) => chunkId);

    (window as any).webpackChunkLoad = (...args: any[]) => {
      const startTime = performance.now();
      return originalLoad(...args).then((result: any) => {
        const duration = performance.now() - startTime;
        this.logPerformanceMetric({
          name: `Bundle Chunk Load: ${args[0]}`,
          value: duration,
          unit: 'ms',
          
          category: 'bundle',
          url: window.location.href
        });
        return result;
      });
    };
  }

  // User Interaction Monitoring
  private setupUserInteractionMonitoring(): void {
    // Monitor clicks
    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      const action = target.getAttribute('data-action') ||
                    target.textContent?.trim() ||
                    target.getAttribute('aria-label') ||
                    'unknown';

      this.logUserAction({
        action: 'click',
        category: 'interaction',
        label: action
      });
    });

    // Monitor form submissions
    document.addEventListener('submit', (event) => {
      const form = event.target as HTMLFormElement;
      this.logUserAction({
        action: 'form_submit',
        category: 'form',
        label: form.getAttribute('name') || form.id || 'unknown'
      });
    });

    // Monitor navigation
    // This would typically be integrated with Angular Router
    let currentUrl = window.location.href;
    setInterval(() => {
      if (window.location.href !== currentUrl) {
        this.logUserAction({
          action: 'navigation',
          category: 'navigation',
          label: window.location.href
        });
        currentUrl = window.location.href;
      }
    }, 100);
  }

  // Network Monitoring
  private setupNetworkMonitoring(): void {
    // Monitor fetch requests
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const startTime = performance.now();
      const url = typeof args[0] === 'string' ? args[0] : (args[0] as Request).url;

      try {
        const response = await originalFetch(...args);
        const duration = performance.now() - startTime;

        this.logPerformanceMetric({
          name: `API Request: ${url}`,
          value: duration,
          unit: 'ms',
          
          category: 'api',
          url: url
        });

        if (!response.ok) {
          this.logError({
            message: `HTTP ${response.status}: ${response.statusText}`,
            url: url,
            severity: response.status >= 500 ? 'high' : 'medium',
            category: 'network'
          });
        }

        return response;
      } catch (error) {
        const duration = performance.now() - startTime;
        this.logError({
          message: `Network error: ${(error as Error).message}`,
          url: url,
          severity: 'high',
          category: 'network'
        });
        throw error;
      }
    };

    // Monitor XMLHttpRequest
    const originalOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function(method: string, url: string | URL, ...args: any[]) {
      (this as any)._url = url.toString();
      (this as any)._startTime = performance.now();
      return originalOpen.call(this, method, url, args[0], args[1], args[2]);
    };

    const originalSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.send = function(...args: any[]) {
      const xhr = this;
      const url = (xhr as any)._url;
      const startTime = (xhr as any)._startTime;

      const originalOnLoad = xhr.onload;
      const originalOnError = xhr.onerror;

      xhr.onload = function(ev: ProgressEvent) {
        const duration = performance.now() - startTime;
        console.log(`XHR request to ${url} completed in ${duration}ms`);
        // Log successful request
        if (originalOnLoad) originalOnLoad.call(this, ev);
      };

      xhr.onerror = function(ev: ProgressEvent) {
        const duration = performance.now() - startTime;
        console.error(`XHR request to ${url} failed after ${duration}ms`);
        // Log error
        if (originalOnError) originalOnError.call(this, ev);
      };

      return originalSend.call(this, ...args);
    };
  }

  // Public API methods
  logError(error: Omit<ErrorEvent, 'userId' | 'sessionId' | 'timestamp'>): void {
    const errorEvent: ErrorEvent = {
      ...error,
      userId: this.userId,
      sessionId: this.sessionId,
      timestamp: Date.now()
    };

    const currentErrors = this.errorsSubject.value;
    this.errorsSubject.next([...currentErrors, errorEvent]);

    // Send to external monitoring service
    this.sendErrorToService(errorEvent);

    // Store locally for persistence
    this.storeError(errorEvent);
  }

  logPerformanceMetric(metric: Omit<PerformanceMetric, 'timestamp'>): void {
    const performanceMetric: PerformanceMetric = {
      ...metric,
      timestamp: Date.now()
    };

    const currentMetrics = this.metricsSubject.value;
    this.metricsSubject.next([...currentMetrics, performanceMetric]);

    // Send to external monitoring service
    this.sendMetricToService(performanceMetric);

    // Store locally
    this.storeMetric(performanceMetric);
  }

  logUserAction(action: Omit<UserAction, 'userId' | 'sessionId' | 'timestamp'>): void {
    const userAction: UserAction = {
      ...action,
      userId: this.userId,
      sessionId: this.sessionId,
      timestamp: Date.now()
    };

    const currentActions = this.userActionsSubject.value;
    this.userActionsSubject.next([...currentActions, userAction]);

    // Send to analytics service
    this.sendUserActionToService(userAction);
  }

  setUserId(userId: string): void {
    this.userId = userId;
  }

  getSessionId(): string {
    return this.sessionId;
  }

  // Data persistence methods
  private loadStoredData(): void {
    try {
      const storedErrors = localStorage.getItem('monitoring_errors');
      const storedMetrics = localStorage.getItem('monitoring_metrics');

      if (storedErrors) {
        const errors = JSON.parse(storedErrors);
        this.errorsSubject.next(errors);
      }

      if (storedMetrics) {
        const metrics = JSON.parse(storedMetrics);
        this.metricsSubject.next(metrics);
      }
    } catch (error) {
      console.warn('Failed to load stored monitoring data:', error);
    }
  }

  private storeError(error: ErrorEvent): void {
    try {
      const currentErrors = this.errorsSubject.value;
      const recentErrors = currentErrors.slice(-100); // Keep last 100 errors
      localStorage.setItem('monitoring_errors', JSON.stringify(recentErrors));
    } catch (error) {
      console.warn('Failed to store error data:', error);
    }
  }

  private storeMetric(metric: PerformanceMetric): void {
    try {
      const currentMetrics = this.metricsSubject.value;
      const recentMetrics = currentMetrics.slice(-100); // Keep last 100 metrics
      localStorage.setItem('monitoring_metrics', JSON.stringify(recentMetrics));
    } catch (error) {
      console.warn('Failed to store metric data:', error);
    }
  }

  // External service integration methods
  private sendErrorToService(error: ErrorEvent): void {
    // Send to Sentry, LogRocket, or custom error tracking service
    if (typeof window !== 'undefined') {
      if ((window as any).Sentry) {
        (window as any).Sentry.captureException(new Error(error.message), {
          tags: {
            category: error.category,
            severity: error.severity
          },
          extra: error.additionalData
        });
      }

      if ((window as any).LogRocket) {
        (window as any).LogRocket.captureException(new Error(error.message), {
          tags: {
            category: error.category,
            severity: error.severity
          },
          extra: error.additionalData
        });
      }
    }
  }

  private sendMetricToService(metric: PerformanceMetric): void {
    // Send to analytics service (Google Analytics, Mixpanel, etc.)
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'performance_metric', {
        event_category: metric.category,
        event_label: metric.name,
        value: metric.value,
        custom_map: { metric_unit: metric.unit }
      });
    }
  }

  private sendUserActionToService(action: UserAction): void {
    // Send to analytics service
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', action.action, {
        event_category: action.category,
        event_label: action.label,
        value: action.value
      });
    }
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Utility methods
  getErrorsBySeverity(severity: ErrorEvent['severity']): ErrorEvent[] {
    return this.errorsSubject.value.filter(error => error.severity === severity);
  }

  getErrorsByCategory(category: ErrorEvent['category']): ErrorEvent[] {
    return this.errorsSubject.value.filter(error => error.category === category);
  }

  getMetricsByCategory(category: PerformanceMetric['category']): PerformanceMetric[] {
    return this.metricsSubject.value.filter(metric => metric.category === category);
  }

  getAverageMetricValue(name: string, timeRange?: number): number {
    const metrics = this.metricsSubject.value.filter(metric => metric.name === name);

    if (timeRange) {
      const cutoff = Date.now() - timeRange;
      const recentMetrics = metrics.filter(metric => metric.timestamp >= cutoff);
      return recentMetrics.reduce((sum, metric) => sum + metric.value, 0) / recentMetrics.length;
    }

    return metrics.reduce((sum, metric) => sum + metric.value, 0) / metrics.length;
  }

  clearStoredData(): void {
    localStorage.removeItem('monitoring_errors');
    localStorage.removeItem('monitoring_metrics');
    this.errorsSubject.next([]);
    this.metricsSubject.next([]);
  }
}
