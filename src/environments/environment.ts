// Development environment configuration for Angular Trading Optimizer UI
export const environment = {
  production: false,
  name: 'development',
  apiUrl: 'http://localhost:3000/api/v1',
  wsUrl: 'ws://localhost:3000',

  // Application configuration
  app: {
    name: 'Trading Strategy Optimizer',
    version: '1.0.0',
    environment: 'development'
  },

  // API configuration
  api: {
    baseUrl: 'http://localhost:3000/api/v1',
    timeout: 10000,
    retries: 1,
    retryDelay: 1000
  },

  // WebSocket configuration
  websocket: {
    url: 'ws://localhost:3000',
    reconnectInterval: 3000,
    maxReconnectAttempts: 3,
    heartbeatInterval: 30000
  },

  // Feature flags
  features: {
    enableWebSocket: true,
    enableRealTimeUpdates: true,
    enablePerformanceMonitoring: false,
    enableErrorTracking: false,
    enableAnalytics: false,
    enableDebugMode: true,
    enableServiceWorker: false,
    enablePWA: false,
    enableAuthentication: false, // MVP: Disable authentication
    enableMvpMode: true // MVP: Enable MVP mode
  },

  // Development tools (enabled in development)
  devTools: {
    enableReduxDevTools: true,
    enableAngularDevTools: true,
    enableDebugLogging: true
  }
};
