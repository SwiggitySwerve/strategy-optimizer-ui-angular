// Monitoring configuration for different environments
export interface MonitoringConfig {
  enableErrorTracking: boolean;
  enablePerformanceMonitoring: boolean;
  enableUserAnalytics: boolean;
  errorTrackingDSN?: string;
  analyticsTrackingId?: string;
  logRocketAppId?: string;
  sentryConfig?: {
    dsn: string;
    environment: string;
    release?: string;
    sampleRate: number;
  };
  performanceThresholds: {
    navigation: number;
    api: number;
    bundle: number;
    memory: number;
  };
  alertThresholds: {
    errorRate: number;
    performanceDegradation: number;
    memoryUsage: number;
  };
}

export const monitoringConfig: MonitoringConfig = {
  enableErrorTracking: true,
  enablePerformanceMonitoring: true,
  enableUserAnalytics: true,
  performanceThresholds: {
    navigation: 3000, // 3 seconds
    api: 2000,        // 2 seconds
    bundle: 500000,   // 500KB
    memory: 50000000  // 50MB
  },
  alertThresholds: {
    errorRate: 0.05,      // 5% error rate
    performanceDegradation: 0.20, // 20% degradation
    memoryUsage: 0.80     // 80% memory usage
  }
};

// Environment-specific configurations
export const environmentMonitoringConfigs = {
  production: {
    ...monitoringConfig,
    sentryConfig: {
      dsn: '',
      environment: 'production',
      release: '1.0.0',
      sampleRate: 1.0
    },
    analyticsTrackingId: '',
    logRocketAppId: ''
  },

  staging: {
    ...monitoringConfig,
    sentryConfig: {
      dsn: '',
      environment: 'staging',
      release: '',
      sampleRate: 0.5
    },
    analyticsTrackingId: '',
    logRocketAppId: ''
  },

  development: {
    ...monitoringConfig,
    enableErrorTracking: false,
    enablePerformanceMonitoring: true,
    enableUserAnalytics: false,
    sentryConfig: {
      dsn: '',
      environment: 'development',
      sampleRate: 0.1
    }
  }
};

// Get current environment monitoring config
export function getMonitoringConfig(): MonitoringConfig {
  const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
  const protocol = typeof window !== 'undefined' ? window.location.protocol : 'http:';

  if (protocol === 'https:' && hostname.includes('trading-optimizer.com')) {
    return environmentMonitoringConfigs.production;
  } else if (hostname.includes('staging') || hostname.includes('dev')) {
    return environmentMonitoringConfigs.staging;
  } else {
    return environmentMonitoringConfigs.development;
  }
}

// Initialize monitoring services
export function initializeMonitoringServices(): void {
  const config = getMonitoringConfig();

  if (typeof window !== 'undefined') {
    // Initialize Sentry
    if (config.enableErrorTracking && config.sentryConfig?.dsn && (window as any).Sentry) {
      (window as any).Sentry.init({
        dsn: config.sentryConfig.dsn,
        environment: config.sentryConfig.environment,
        release: config.sentryConfig.release,
        sampleRate: config.sentryConfig.sampleRate,
        integrations: [
          new (window as any).Sentry.BrowserTracing(),
          new (window as any).Sentry.Replay()
        ],
        tracesSampleRate: 0.1,
        replaysOnErrorSampleRate: 1.0,
        replaysSessionSampleRate: 0.1
      });
    }

    // Initialize Google Analytics
    if (config.enableUserAnalytics && config.analyticsTrackingId) {
      // Load Google Analytics script
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${config.analyticsTrackingId}`;
      document.head.appendChild(script);

      (window as any).dataLayer = (window as any).dataLayer || [];
      const gtag = (...args: any[]) => {
        (window as any).dataLayer.push(args);
      };
      gtag('js', new Date());
      gtag('config', config.analyticsTrackingId);
    }

    // Initialize LogRocket
    if (config.enableUserAnalytics && config.logRocketAppId && (window as any).LogRocket) {
      (window as any).LogRocket.init(config.logRocketAppId, {
        release: config.sentryConfig?.release,
        environment: config.sentryConfig?.environment
      });
    }

    // Initialize performance monitoring
    if (config.enablePerformanceMonitoring && 'PerformanceObserver' in window) {
      // Set up Core Web Vitals tracking
      console.log('Core Web Vitals tracking enabled');
      // TODO: Implement Core Web Vitals tracking when web-vitals types are resolved
    }
  }
}
