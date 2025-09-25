// Security configuration for different environments
export interface SecurityConfig {
  enableCSP: boolean;
  enableHSTS: boolean;
  enableXSSProtection: boolean;
  allowedDomains: string[];
  rateLimitRequests: number;
  rateLimitWindow: number;
  passwordMinLength: number;
  passwordRequireSpecialChar: boolean;
  sessionTimeout: number;
  maxFileSize: number;
  allowedFileTypes: string[];
}

export const securityConfig: SecurityConfig = {
  // Content Security Policy
  enableCSP: true,

  // HTTP Strict Transport Security
  enableHSTS: true,

  // XSS Protection
  enableXSSProtection: true,

  // Allowed domains for API calls
  allowedDomains: [
    'localhost:3000',
    'api.trading-optimizer.com',
    'ws.trading-optimizer.com'
  ],

  // Rate limiting
  rateLimitRequests: 100,
  rateLimitWindow: 60000, // 1 minute

  // Password policy
  passwordMinLength: 8,
  passwordRequireSpecialChar: true,

  // Session management
  sessionTimeout: 3600000, // 1 hour

  // File upload restrictions
  maxFileSize: 5 * 1024 * 1024, // 5MB
  allowedFileTypes: [
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/pdf',
    'text/csv',
    'application/json'
  ]
};

// Environment-specific security configurations
export const environmentSecurityConfigs = {
  production: {
    ...securityConfig,
    enableCSP: true,
    enableHSTS: true,
    sessionTimeout: 1800000, // 30 minutes
    rateLimitRequests: 50
  },

  staging: {
    ...securityConfig,
    enableCSP: true,
    enableHSTS: false,
    sessionTimeout: 3600000, // 1 hour
    rateLimitRequests: 100
  },

  development: {
    ...securityConfig,
    enableCSP: false,
    enableHSTS: false,
    sessionTimeout: 86400000, // 24 hours
    rateLimitRequests: 500,
    allowedDomains: [
      'localhost:3000',
      '127.0.0.1:3000',
      'localhost:4200',
      'api.trading-optimizer.com'
    ]
  }
};

// Get current environment security config
export function getSecurityConfig(): SecurityConfig {
  const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
  const protocol = typeof window !== 'undefined' ? window.location.protocol : 'http:';

  if (protocol === 'https:' && hostname.includes('trading-optimizer.com')) {
    return environmentSecurityConfigs.production;
  } else if (hostname.includes('staging') || hostname.includes('dev')) {
    return environmentSecurityConfigs.staging;
  } else {
    return environmentSecurityConfigs.development;
  }
}
