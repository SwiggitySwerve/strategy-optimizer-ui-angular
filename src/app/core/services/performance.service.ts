import { Injectable, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class PerformanceService {
  private navigationTimings: Map<string, number> = new Map();
  private bundleSizes: Map<string, number> = new Map();
  private router = inject(Router);

  constructor() {
    this.initializePerformanceMonitoring();
  }

  private initializePerformanceMonitoring(): void {
    // Monitor navigation performance
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event) => {
        if (event instanceof NavigationEnd) {
          this.measureNavigationPerformance(event.url);
        }
      });

    // Monitor bundle loading performance
    if (typeof window !== 'undefined' && 'performance' in window) {
      // Monitor resource loading
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.name.includes('.js') && entry.entryType === 'resource') {
            this.bundleSizes.set(entry.name, (entry as any).transferSize || 0);
          }
        }
      });

      observer.observe({ entryTypes: ['resource'] });

      // Monitor navigation timing
      const navObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'navigation') {
            this.logNavigationMetrics(entry as PerformanceNavigationTiming);
          }
        }
      });

      navObserver.observe({ entryTypes: ['navigation'] });
    }
  }

  private measureNavigationPerformance(url: string): void {
    const startTime = performance.now();
    this.navigationTimings.set(url, startTime);

    // Use requestIdleCallback to measure after navigation is complete
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => {
        const endTime = performance.now();
        const duration = endTime - startTime;
        this.logNavigationDuration(url, duration);
      });
    }
  }

  private logNavigationDuration(url: string, duration: number): void {
    console.log(`Navigation to ${url} took ${duration.toFixed(2)}ms`);

    // Send to monitoring service (if configured)
    if (this.isMonitoringEnabled()) {
      this.sendMetricsToService({
        type: 'navigation',
        url,
        duration,
        timestamp: Date.now()
      });
    }

    // Check against performance thresholds
    this.checkPerformanceThresholds('navigation', duration);
  }

  private logNavigationMetrics(entry: PerformanceNavigationTiming): void {
    const metrics = {
      domContentLoaded: entry.domContentLoadedEventEnd - entry.domContentLoadedEventStart,
      loadComplete: entry.loadEventEnd - entry.loadEventStart,
      totalTime: entry.loadEventEnd - entry.fetchStart
    };

    console.log('Navigation metrics:', metrics);

    if (this.isMonitoringEnabled()) {
      this.sendMetricsToService({
        type: 'navigation_metrics',
        metrics,
        timestamp: Date.now()
      });
    }
  }

  private checkPerformanceThresholds(type: string, value: number): void {
    const thresholds = {
      navigation: 3000, // 3 seconds
      bundle: 500000,   // 500KB
      api: 2000         // 2 seconds
    };

    const threshold = thresholds[type as keyof typeof thresholds];
    if (threshold && value > threshold) {
      console.warn(`${type} performance threshold exceeded: ${value} > ${threshold}`);

      if (this.isMonitoringEnabled()) {
        this.sendAlertToService({
          type: 'performance_threshold_exceeded',
          metricType: type,
          value,
          threshold,
          timestamp: Date.now()
        });
      }
    }
  }

  // Public API methods
  measureApiCall(endpoint: string, startTime: number, endTime: number): void {
    const duration = endTime - startTime;
    console.log(`API call to ${endpoint} took ${duration}ms`);

    this.checkPerformanceThresholds('api', duration);

    if (this.isMonitoringEnabled()) {
      this.sendMetricsToService({
        type: 'api_call',
        endpoint,
        duration,
        timestamp: Date.now()
      });
    }
  }

  logBundleSize(moduleName: string, size: number): void {
    this.bundleSizes.set(moduleName, size);
    console.log(`Bundle size for ${moduleName}: ${(size / 1024).toFixed(2)}KB`);

    this.checkPerformanceThresholds('bundle', size);
  }

  getPerformanceMetrics(): {
    navigationTimings: Map<string, number>;
    bundleSizes: Map<string, number>;
  } {
    return {
      navigationTimings: new Map(this.navigationTimings),
      bundleSizes: new Map(this.bundleSizes)
    };
  }

  // Configuration methods
  private isMonitoringEnabled(): boolean {
    // Check if monitoring is enabled via environment or configuration
    return typeof window !== 'undefined' &&
           (window as any).APP_CONFIG?.monitoring?.enabled === true;
  }

  private sendMetricsToService(metrics: any): void {
    // Send metrics to external monitoring service
    // This could be Sentry, DataDog, New Relic, etc.
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'performance_metric', metrics);
    }
  }

  private sendAlertToService(alert: any): void {
    // Send alerts to monitoring service
    console.error('Performance alert:', alert);

    if (typeof window !== 'undefined' && (window as any).Sentry) {
      (window as any).Sentry.captureMessage(`Performance threshold exceeded: ${alert.metricType}`, {
        level: 'warning',
        extra: alert
      });
    }
  }

  // Memory usage monitoring
  monitorMemoryUsage(): void {
    if ('memory' in performance) {
      const memInfo = (performance as any).memory;
      const metrics = {
        usedJSHeapSize: memInfo.usedJSHeapSize,
        totalJSHeapSize: memInfo.totalJSHeapSize,
        jsHeapSizeLimit: memInfo.jsHeapSizeLimit
      };

      console.log('Memory usage:', {
        used: `${(metrics.usedJSHeapSize / 1024 / 1024).toFixed(2)}MB`,
        total: `${(metrics.totalJSHeapSize / 1024 / 1024).toFixed(2)}MB`,
        limit: `${(metrics.jsHeapSizeLimit / 1024 / 1024).toFixed(2)}MB`
      });

      if (this.isMonitoringEnabled()) {
        this.sendMetricsToService({
          type: 'memory_usage',
          metrics,
          timestamp: Date.now()
        });
      }
    }
  }

  // Core Web Vitals monitoring
  monitorCoreWebVitals(): void {
    if (typeof window !== 'undefined' && 'web-vitals' in window) {
      // If web-vitals library is loaded, it will automatically report metrics
      return;
    }

    // Fallback: measure basic metrics manually
    this.measureLargestContentfulPaint();
    this.measureFirstInputDelay();
    this.measureCumulativeLayoutShift();
  }

  private measureLargestContentfulPaint(): void {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        console.log(`LCP: ${lastEntry.startTime}ms`);
      });

      observer.observe({ entryTypes: ['largest-contentful-paint'] });
    }
  }

  private measureFirstInputDelay(): void {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          console.log(`FID: ${(entry as any).processingStart - entry.startTime}ms`);
        }
      });

      observer.observe({ entryTypes: ['first-input'] });
    }
  }

  private measureCumulativeLayoutShift(): void {
    if ('PerformanceObserver' in window) {
      let clsValue = 0;
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!(entry as any).hadRecentInput) {
            clsValue += (entry as any).value;
          }
        }
        console.log(`CLS: ${clsValue}`);
      });

      observer.observe({ entryTypes: ['layout-shift'] });
    }
  }
}
