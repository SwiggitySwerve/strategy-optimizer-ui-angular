import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, interval } from 'rxjs';
import { map, startWith, switchMap } from 'rxjs/operators';

export interface SystemMetrics {
  cpu: {
    usage: number;
    cores: number;
    temperature: number;
  };
  memory: {
    usage: number;
    used: number;
    available: number;
    total: number;
  };
  disk: {
    usage: number;
    iops: number;
    latency: number;
    readBytes: number;
    writeBytes: number;
  };
  network: {
    bytesIn: number;
    bytesOut: number;
    errors: number;
    connections: number;
  };
}

export interface ApplicationMetrics {
  responseTime: {
    average: number;
    p95: number;
    p99: number;
  };
  throughput: {
    requestsPerSecond: number;
    transactionsPerSecond: number;
    dataProcessed: number;
  };
  memory: {
    heapUsed: number;
    heapTotal: number;
    rss: number;
  };
  performance: {
    fps: number;
    renderTime: number;
    domUpdates: number;
  };
}

export interface TradingMetrics {
  orders: {
    total: number;
    pending: number;
    executed: number;
    cancelled: number;
  };
  execution: {
    averageLatency: number;
    successRate: number;
    volumeProcessed: number;
  };
  risk: {
    exposure: number;
    marginUsed: number;
    pnl: number;
  };
}

export interface PerformanceAlert {
  id: string;
  type: 'warning' | 'error' | 'critical';
  message: string;
  timestamp: Date;
  acknowledged: boolean;
  severity: number;
}

export interface PerformanceReport {
  id: string;
  timestamp: Date;
  summary: {
    overallScore: number;
    cpuScore: number;
    memoryScore: number;
    diskScore: number;
    networkScore: number;
  };
  recommendations: string[];
  metrics: {
    system: SystemMetrics;
    application: ApplicationMetrics;
    trading: TradingMetrics;
  };
}

@Injectable({
  providedIn: 'root'
})
export class SystemMetricsService {
  private systemMetricsSubject = new BehaviorSubject<SystemMetrics | null>(null);
  private applicationMetricsSubject = new BehaviorSubject<ApplicationMetrics | null>(null);
  private tradingMetricsSubject = new BehaviorSubject<TradingMetrics | null>(null);
  private alertsSubject = new BehaviorSubject<PerformanceAlert[]>([]);

  public readonly systemMetrics$ = this.systemMetricsSubject.asObservable();
  public readonly applicationMetrics$ = this.applicationMetricsSubject.asObservable();
  public readonly tradingMetrics$ = this.tradingMetricsSubject.asObservable();
  public readonly alerts$ = this.alertsSubject.asObservable();

  constructor() {
    this.initializeMetrics();
  }

  private initializeMetrics(): void {
    // Simulate real-time metrics updates
    interval(5000).pipe(
      startWith(0),
      switchMap(() => this.fetchSystemMetrics())
    ).subscribe(metrics => {
      this.systemMetricsSubject.next(metrics);
    });

    interval(3000).pipe(
      startWith(0),
      switchMap(() => this.fetchApplicationMetrics())
    ).subscribe(metrics => {
      this.applicationMetricsSubject.next(metrics);
    });

    interval(2000).pipe(
      startWith(0),
      switchMap(() => this.fetchTradingMetrics())
    ).subscribe(metrics => {
      this.tradingMetricsSubject.next(metrics);
    });
  }

  private async fetchSystemMetrics(): Promise<SystemMetrics> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 100));

    return {
      cpu: {
        usage: Math.random() * 100,
        cores: 8,
        temperature: 45 + Math.random() * 20
      },
      memory: {
        usage: 60 + Math.random() * 30,
        used: 8 * 1024 * 1024 * 1024 + Math.random() * 4 * 1024 * 1024 * 1024,
        available: 4 * 1024 * 1024 * 1024 - Math.random() * 2 * 1024 * 1024 * 1024,
        total: 16 * 1024 * 1024 * 1024
      },
      disk: {
        usage: 70 + Math.random() * 20,
        iops: 1000 + Math.random() * 2000,
        latency: 5 + Math.random() * 10,
        readBytes: 1024 * 1024 * 1024 + Math.random() * 512 * 1024 * 1024,
        writeBytes: 512 * 1024 * 1024 + Math.random() * 256 * 1024 * 1024
      },
      network: {
        bytesIn: 10 * 1024 * 1024 + Math.random() * 20 * 1024 * 1024,
        bytesOut: 5 * 1024 * 1024 + Math.random() * 10 * 1024 * 1024,
        errors: Math.floor(Math.random() * 5),
        connections: 100 + Math.floor(Math.random() * 50)
      }
    };
  }

  private async fetchApplicationMetrics(): Promise<ApplicationMetrics> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 100));

    return {
      responseTime: {
        average: 120 + Math.random() * 80,
        p95: 200 + Math.random() * 100,
        p99: 300 + Math.random() * 150
      },
      throughput: {
        requestsPerSecond: 80 + Math.random() * 40,
        transactionsPerSecond: 60 + Math.random() * 30,
        dataProcessed: 100 * 1024 * 1024 + Math.random() * 50 * 1024 * 1024
      },
      memory: {
        heapUsed: 512 * 1024 * 1024 + Math.random() * 256 * 1024 * 1024,
        heapTotal: 1024 * 1024 * 1024,
        rss: 800 * 1024 * 1024 + Math.random() * 200 * 1024 * 1024
      },
      performance: {
        fps: 50 + Math.random() * 20,
        renderTime: 16 + Math.random() * 8,
        domUpdates: 100 + Math.floor(Math.random() * 50)
      }
    };
  }

  private async fetchTradingMetrics(): Promise<TradingMetrics> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 100));

    return {
      orders: {
        total: 1000 + Math.floor(Math.random() * 500),
        pending: Math.floor(Math.random() * 50),
        executed: 950 + Math.floor(Math.random() * 100),
        cancelled: Math.floor(Math.random() * 20)
      },
      execution: {
        averageLatency: 50 + Math.random() * 30,
        successRate: 95 + Math.random() * 4,
        volumeProcessed: 1000000 + Math.random() * 500000
      },
      risk: {
        exposure: 50000 + Math.random() * 100000,
        marginUsed: 10000 + Math.random() * 20000,
        pnl: -5000 + Math.random() * 15000
      }
    };
  }

  getSystemHealth(): 'healthy' | 'warning' | 'critical' | 'offline' {
    const metrics = this.systemMetricsSubject.value;
    if (!metrics) return 'offline';

    const cpuHealth = this.getCpuHealth(metrics.cpu.usage);
    const memoryHealth = this.getMemoryHealth(metrics.memory.usage);
    const diskHealth = this.getDiskHealth(metrics.disk.usage);
    const networkHealth = this.getNetworkHealth(metrics.network.errors);

    if (cpuHealth === 'critical' || memoryHealth === 'critical' || 
        diskHealth === 'critical' || networkHealth === 'critical') {
      return 'critical';
    }

    if (cpuHealth === 'warning' || memoryHealth === 'warning' || 
        diskHealth === 'warning' || networkHealth === 'warning') {
      return 'warning';
    }

    return 'healthy';
  }

  private getCpuHealth(usage: number): 'healthy' | 'warning' | 'critical' {
    if (usage > 90) return 'critical';
    if (usage > 75) return 'warning';
    return 'healthy';
  }

  private getMemoryHealth(usage: number): 'healthy' | 'warning' | 'critical' {
    if (usage > 95) return 'critical';
    if (usage > 85) return 'warning';
    return 'healthy';
  }

  private getDiskHealth(usage: number): 'healthy' | 'warning' | 'critical' {
    if (usage > 95) return 'critical';
    if (usage > 85) return 'warning';
    return 'healthy';
  }

  private getNetworkHealth(errors: number): 'healthy' | 'warning' | 'critical' {
    if (errors > 100) return 'critical';
    if (errors > 10) return 'warning';
    return 'healthy';
  }

  generatePerformanceReport(): PerformanceReport {
    const systemMetrics = this.systemMetricsSubject.value;
    const applicationMetrics = this.applicationMetricsSubject.value;
    const tradingMetrics = this.tradingMetricsSubject.value;

    if (!systemMetrics || !applicationMetrics || !tradingMetrics) {
      throw new Error('Metrics not available');
    }

    const cpuScore = this.calculateCpuScore(systemMetrics.cpu);
    const memoryScore = this.calculateMemoryScore(systemMetrics.memory);
    const diskScore = this.calculateDiskScore(systemMetrics.disk);
    const networkScore = this.calculateNetworkScore(systemMetrics.network);

    const overallScore = Math.round((cpuScore + memoryScore + diskScore + networkScore) / 4);

    return {
      id: `report-${Date.now()}`,
      timestamp: new Date(),
      summary: {
        overallScore,
        cpuScore,
        memoryScore,
        diskScore,
        networkScore
      },
      recommendations: this.generateRecommendations(overallScore, {
        cpu: cpuScore,
        memory: memoryScore,
        disk: diskScore,
        network: networkScore
      }),
      metrics: {
        system: systemMetrics,
        application: applicationMetrics,
        trading: tradingMetrics
      }
    };
  }

  private calculateCpuScore(cpu: SystemMetrics['cpu']): number {
    if (cpu.usage < 50) return 100;
    if (cpu.usage < 75) return 80;
    if (cpu.usage < 90) return 60;
    return 30;
  }

  private calculateMemoryScore(memory: SystemMetrics['memory']): number {
    if (memory.usage < 70) return 100;
    if (memory.usage < 85) return 80;
    if (memory.usage < 95) return 60;
    return 30;
  }

  private calculateDiskScore(disk: SystemMetrics['disk']): number {
    if (disk.usage < 80) return 100;
    if (disk.usage < 90) return 80;
    if (disk.usage < 95) return 60;
    return 30;
  }

  private calculateNetworkScore(network: SystemMetrics['network']): number {
    if (network.errors === 0) return 100;
    if (network.errors < 5) return 80;
    if (network.errors < 20) return 60;
    return 30;
  }

  private generateRecommendations(overallScore: number, scores: any): string[] {
    const recommendations: string[] = [];

    if (overallScore < 70) {
      recommendations.push('System performance is below optimal levels. Consider resource optimization.');
    }

    if (scores.cpu < 70) {
      recommendations.push('CPU usage is high. Consider reducing workload or scaling resources.');
    }

    if (scores.memory < 70) {
      recommendations.push('Memory usage is high. Consider increasing RAM or optimizing memory usage.');
    }

    if (scores.disk < 70) {
      recommendations.push('Disk usage is high. Consider cleanup or storage expansion.');
    }

    if (scores.network < 70) {
      recommendations.push('Network errors detected. Check connectivity and configuration.');
    }

    return recommendations;
  }

  acknowledgeAlert(alertId: string): void {
    const alerts = this.alertsSubject.value;
    const updatedAlerts = alerts.map(alert => 
      alert.id === alertId ? { ...alert, acknowledged: true } : alert
    );
    this.alertsSubject.next(updatedAlerts);
  }

  clearAlert(alertId: string): void {
    const alerts = this.alertsSubject.value;
    const updatedAlerts = alerts.filter(alert => alert.id !== alertId);
    this.alertsSubject.next(updatedAlerts);
  }

  addAlert(alert: Omit<PerformanceAlert, 'id' | 'timestamp'>): void {
    const newAlert: PerformanceAlert = {
      ...alert,
      id: `alert-${Date.now()}`,
      timestamp: new Date()
    };

    const alerts = this.alertsSubject.value;
    this.alertsSubject.next([...alerts, newAlert]);
  }

  refreshMetrics(): void {
    this.fetchSystemMetrics().then(metrics => {
      this.systemMetricsSubject.next(metrics);
    });

    this.fetchApplicationMetrics().then(metrics => {
      this.applicationMetricsSubject.next(metrics);
    });

    this.fetchTradingMetrics().then(metrics => {
      this.tradingMetricsSubject.next(metrics);
    });
  }
}
