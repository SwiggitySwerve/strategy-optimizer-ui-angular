// Production environment configuration for Angular Trading Optimizer UI
export const environment = {
  production: true,
  name: 'production',
  apiUrl: 'https://api.trading-optimizer.com/api/v1',
  wsUrl: 'wss://api.trading-optimizer.com',

  // Application configuration
  app: {
    name: 'Trading Strategy Optimizer',
    version: '2.0.0',
    environment: 'production'
  },

  // API configuration
  api: {
    baseUrl: 'https://api.trading-optimizer.com/api/v1',
    timeout: 30000,
    retries: 3,
    retryDelay: 1000
  },

  // WebSocket configuration
  websocket: {
    url: 'wss://api.trading-optimizer.com',
    reconnectInterval: 5000,
    maxReconnectAttempts: 5,
    heartbeatInterval: 30000
  },

  // Feature flags
  features: {
    enableWebSocket: true,
    enableRealTimeUpdates: true,
    enablePerformanceMonitoring: true,
    enableErrorTracking: true,
    enableAnalytics: true,
    enableDebugMode: false,
    enableServiceWorker: true,
    enablePWA: true
  },

  // Security configuration
  security: {
    enableCSP: true,
    enableHSTS: true,
    enableXSSProtection: true,
    enableRateLimiting: true,
    maxFileSize: 5 * 1024 * 1024, // 5MB
    allowedFileTypes: ['image/jpeg', 'image/png', 'text/csv']
  },

  // Monitoring configuration
  monitoring: {
    enableErrorTracking: true,
    enablePerformanceMonitoring: true,
    enableUserAnalytics: true,
    logLevel: 'warn',
    sentryDSN: '',
    analyticsTrackingId: '',
    logRocketAppId: ''
  },

  // External service URLs
  external: {
    tradingAPI: 'https://api.trading-optimizer.com/api/v1',
    websocketService: 'wss://api.trading-optimizer.com',
    healthCheck: 'https://api.trading-optimizer.com/health'
  },

  // Performance settings
  performance: {
    enableServiceWorker: true,
    enablePWA: true,
    preloadStrategy: 'demand', // Preload on demand
    bundleBudgetWarning: '1.5MB',
    bundleBudgetError: '2MB'
  },

  // UI configuration
  ui: {
    theme: 'dark',
    enableAnimations: true,
    reducedMotion: false,
    highContrast: false,
    fontSize: 'medium'
  },

  // Cache configuration
  cache: {
    enableCache: true,
    cacheTimeout: 300000, // 5 minutes
    maxCacheSize: 50 * 1024 * 1024 // 50MB
  },

  // Development tools (disabled in production)
  devTools: {
    enableReduxDevTools: false,
    enableAngularDevTools: false,
    enableDebugLogging: false
  }
};
