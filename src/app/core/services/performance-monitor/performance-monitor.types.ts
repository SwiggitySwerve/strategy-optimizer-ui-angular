export interface SystemMetrics {
  cpu: {
    usage: number;
    cores: number;
    temperature: number;
    load: number[];
  };
  memory: {
    total: number;
    used: number;
    available: number;
    usage: number;
    swap: {
      total: number;
      used: number;
      available: number;
    };
  };
  disk: {
    total: number;
    used: number;
    available: number;
    usage: number;
    iops: number;
    latency: number;
  };
  network: {
    bytesIn: number;
    bytesOut: number;
    packetsIn: number;
    packetsOut: number;
    errors: number;
    dropped: number;
  };
  timestamp: string;
}

export interface ApplicationMetrics {
  responseTime: {
    average: number;
    p95: number;
    p99: number;
    max: number;
  };
  throughput: {
    requestsPerSecond: number;
    transactionsPerSecond: number;
    dataProcessed: number;
  };
  errors: {
    total: number;
    rate: number;
    byType: { [key: string]: number };
  };
  memory: {
    heapUsed: number;
    heapTotal: number;
    external: number;
    rss: number;
  };
  performance: {
    fps: number;
    renderTime: number;
    domUpdates: number;
  };
  timestamp: string;
}

export interface TradingMetrics {
  orders: {
    total: number;
    pending: number;
    filled: number;
    cancelled: number;
    rejected: number;
    rate: number;
  };
  executions: {
    total: number;
    volume: number;
    value: number;
    averageSize: number;
    latency: number;
  };
  strategies: {
    active: number;
    paused: number;
    stopped: number;
    performance: {
      totalReturn: number;
      sharpeRatio: number;
      maxDrawdown: number;
      winRate: number;
    };
  };
  strategyExecution: {
    activeStrategies: number;
    signalsGenerated: number;
    averageExecutionLatency: number;
    failedExecutions: number;
  };
  risk: {
    var95: number;
    currentExposure: number;
    marginUtilization: number;
    concentration: number;
  };
  timestamp: string;
}

export interface PerformanceAlert {
  id: string;
  type: 'warning' | 'critical' | 'info';
  category: 'system' | 'application' | 'trading' | 'network';
  message: string;
  severity: number; // 1-10
  timestamp: string;
  acknowledged: boolean;
  metrics: any;
  suggestedActions: string[];
}

export interface PerformanceReport {
  id: string;
  startTime: string;
  endTime: string;
  duration: number;
  summary: {
    systemHealth: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
    overallScore: number;
    criticalIssues: number;
    warnings: number;
    recommendations: string[];
  };
  metrics: {
    system: SystemMetrics[];
    application: ApplicationMetrics[];
    trading: TradingMetrics[];
  };
  alerts: PerformanceAlert[];
  analysis: {
    bottlenecks: string[];
    optimizations: string[];
    trends: string[];
  };
  generatedAt: string;
}

export interface PerformanceThresholds {
  cpu: {
    warning: number;
    critical: number;
  };
  memory: {
    warning: number;
    critical: number;
  };
  disk: {
    warning: number;
    critical: number;
  };
  responseTime: {
    warning: number;
    critical: number;
  };
  errorRate: {
    warning: number;
    critical: number;
  };
}
