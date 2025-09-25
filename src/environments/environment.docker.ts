// Docker environment configuration for Angular Trading Optimizer UI
export const environment = {
  production: true,
  name: 'docker',
  apiUrl: 'http://localhost:3000/api/v1',
  wsUrl: 'ws://localhost:3000',

  // Application configuration
  app: {
    name: 'Trading Strategy Optimizer',
    version: '2.0.0',
    environment: 'docker'
  },

  // API configuration
  api: {
    baseUrl: 'http://localhost:3000/api/v1',
    timeout: 30000,
    retries: 3,
    retryDelay: 1000
  },

  // WebSocket configuration
  websocket: {
    url: 'ws://localhost:3000',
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
    enableAnalytics: false, // Disabled in Docker by default
    enableDebugMode: false,
    enableServiceWorker: false
  },

  // Security configuration
  security: {
    enableCSP: true,
    enableHSTS: false, // Not needed for Docker
    enableXSSProtection: true,
    enableRateLimiting: true,
    maxFileSize: 5 * 1024 * 1024, // 5MB
    allowedFileTypes: ['image/jpeg', 'image/png', 'text/csv']
  },

  // Monitoring configuration
  monitoring: {
    enableErrorTracking: true,
    enablePerformanceMonitoring: true,
    enableUserAnalytics: false,
    logLevel: 'warn',
    sentryDSN: '',
    analyticsTrackingId: ''
  },

  // External service URLs
  external: {
    tradingAPI: 'http://host.docker.internal:3000/api/v1',
    websocketService: 'ws://host.docker.internal:3000',
    healthCheck: 'http://localhost:3000/health'
  },

  // Performance settings
  performance: {
    enableServiceWorker: false,
    enablePWA: false,
    preloadStrategy: 'aggressive', // Preload all routes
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
