import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface PerformanceMetrics {
  canvasRenderTime: number;
  panelToggleTime: number;
  searchResponseTime: number;
  memoryUsage: number;
  frameRate: number;
  interactionLatency: number;
  timestamp: Date;
}

export interface OptimizationImpact {
  canvasSpaceGained: number; // Percentage
  actionEfficiency: number; // Actions per minute
  userSatisfaction: number; // 1-10 scale
  featureUsage: { [key: string]: number };
  performanceGains: { [metric: string]: number };
}

@Injectable({
  providedIn: 'root'
})
export class PerformanceMonitorService {
  private _metrics$ = new BehaviorSubject<PerformanceMetrics | null>(null);
  private _impact$ = new BehaviorSubject<OptimizationImpact | null>(null);
  
  public readonly metrics$ = this._metrics$.asObservable();
  public readonly impact$ = this._impact$.asObservable();

  private performanceObserver?: PerformanceObserver;
  private frameCounter = 0;
  private lastFrameTime = 0;
  private frameRateHistory: number[] = [];

  constructor() {
    this.initializeMonitoring();
  }

  private initializeMonitoring(): void {
    // Monitor long tasks
    if ('PerformanceObserver' in window) {
      this.performanceObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          this.recordPerformanceEntry(entry);
        }
      });

      try {
        this.performanceObserver.observe({ 
          entryTypes: ['measure', 'navigation', 'paint'] 
        });
      } catch (error) {
        console.warn('Performance monitoring not fully supported:', error);
      }
    }

    // Monitor frame rate
    this.startFrameRateMonitoring();
    
    // Monitor memory usage periodically
    setInterval(() => {
      this.recordMemoryUsage();
    }, 10000); // Every 10 seconds
  }

  private startFrameRateMonitoring(): void {
    const measureFrameRate = (timestamp: number) => {
      if (this.lastFrameTime) {
        const delta = timestamp - this.lastFrameTime;
        const fps = Math.round(1000 / delta);
        this.frameRateHistory.push(fps);
        
        // Keep only last 60 measurements (roughly 1 second at 60fps)
        if (this.frameRateHistory.length > 60) {
          this.frameRateHistory.shift();
        }
      }
      
      this.lastFrameTime = timestamp;
      requestAnimationFrame(measureFrameRate);
    };
    
    requestAnimationFrame(measureFrameRate);
  }

  private recordPerformanceEntry(entry: PerformanceEntry): void {
    console.log('Performance entry:', entry.name, entry.duration);
  }

  private recordMemoryUsage(): void {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      console.log('Memory usage:', {
        used: Math.round(memory.usedJSHeapSize / 1048576),
        total: Math.round(memory.totalJSHeapSize / 1048576),
        limit: Math.round(memory.jsHeapSizeLimit / 1048576)
      });
    }
  }

  // Public methods for measuring specific operations
  measureCanvasRender<T>(operation: () => T): T {
    const startTime = performance.now();
    const result = operation();
    const endTime = performance.now();
    
    this.recordMetric('canvasRenderTime', endTime - startTime);
    return result;
  }

  async measureAsync<T>(operation: () => Promise<T>, metricName: 'canvasRenderTime' | 'panelToggleTime' | 'searchResponseTime' | 'interactionLatency'): Promise<T> {
    const startTime = performance.now();
    const result = await operation();
    const endTime = performance.now();
    
    this.recordMetric(metricName, endTime - startTime);
    return result;
  }

  measurePanelToggle(panelName: string, operation: () => void): void {
    const startTime = performance.now();
    operation();
    
    // Use setTimeout to measure after DOM updates
    setTimeout(() => {
      const endTime = performance.now();
      this.recordMetric('panelToggleTime', endTime - startTime);
      console.log(`Panel ${panelName} toggle took ${endTime - startTime}ms`);
    }, 0);
  }

  recordInteraction(action: string): void {
    const timestamp = performance.now();
    console.log(`User interaction: ${action} at ${timestamp}`);
    
    // Track feature usage
    this.incrementFeatureUsage(action);
  }

  private recordMetric(metricName: 'canvasRenderTime' | 'panelToggleTime' | 'searchResponseTime' | 'interactionLatency', value: number): void {
    const currentMetrics = this._metrics$.value || this.getDefaultMetrics();
    
    this._metrics$.next({
      ...currentMetrics,
      [metricName]: value,
      frameRate: this.getAverageFrameRate(),
      timestamp: new Date()
    });
  }

  private incrementFeatureUsage(feature: string): void {
    const currentImpact = this._impact$.value || this.getDefaultImpact();
    const newUsage = { ...currentImpact.featureUsage };
    newUsage[feature] = (newUsage[feature] || 0) + 1;
    
    this._impact$.next({
      ...currentImpact,
      featureUsage: newUsage
    });
  }

  private getAverageFrameRate(): number {
    if (this.frameRateHistory.length === 0) return 60;
    
    const sum = this.frameRateHistory.reduce((acc, fps) => acc + fps, 0);
    return Math.round(sum / this.frameRateHistory.length);
  }

  private getDefaultMetrics(): PerformanceMetrics {
    return {
      canvasRenderTime: 0,
      panelToggleTime: 0,
      searchResponseTime: 0,
      memoryUsage: 0,
      frameRate: 60,
      interactionLatency: 0,
      timestamp: new Date()
    };
  }

  private getDefaultImpact(): OptimizationImpact {
    return {
      canvasSpaceGained: 0,
      actionEfficiency: 0,
      userSatisfaction: 0,
      featureUsage: {},
      performanceGains: {}
    };
  }

  // Analytics methods
  calculateCanvasSpaceGain(): number {
    // Calculate the percentage of space gained through optimizations
    const originalSpace = 1920 * 1080; // Baseline full HD
    const currentSpace = window.innerWidth * window.innerHeight;
    const optimizedUsableSpace = currentSpace * 0.75; // Estimate 75% usable with optimizations
    const originalUsableSpace = originalSpace * 0.45; // Estimate 45% usable before optimizations
    
    return Math.round(((optimizedUsableSpace - originalUsableSpace) / originalUsableSpace) * 100);
  }

  getPerformanceReport(): {
    metrics: PerformanceMetrics | null;
    impact: OptimizationImpact | null;
    summary: string;
  } {
    const metrics = this._metrics$.value;
    const impact = this._impact$.value;
    
    let summary = 'Canvas optimizations active. ';
    
    if (metrics) {
      summary += `Rendering at ${metrics.frameRate}fps. `;
      if (metrics.canvasRenderTime > 0) {
        summary += `Canvas renders in ${metrics.canvasRenderTime.toFixed(1)}ms. `;
      }
    }
    
    if (impact) {
      const spaceGain = this.calculateCanvasSpaceGain();
      summary += `Estimated ${spaceGain}% more usable canvas space.`;
    }

    return { metrics, impact, summary };
  }

  // Reset metrics for new session
  resetMetrics(): void {
    this._metrics$.next(null);
    this._impact$.next(null);
    this.frameRateHistory = [];
  }

  // Get real-time performance status
  getPerformanceStatus(): 'excellent' | 'good' | 'fair' | 'poor' {
    const metrics = this._metrics$.value;
    if (!metrics) return 'good';

    const avgFrameRate = metrics.frameRate;
    const renderTime = metrics.canvasRenderTime;

    if (avgFrameRate >= 55 && renderTime <= 16) return 'excellent';
    if (avgFrameRate >= 45 && renderTime <= 32) return 'good';
    if (avgFrameRate >= 30 && renderTime <= 50) return 'fair';
    return 'poor';
  }
}
