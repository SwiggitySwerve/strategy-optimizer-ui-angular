import { Injectable, inject } from '@angular/core';
import { DomSanitizer, SafeUrl, SafeResourceUrl } from '@angular/platform-browser';

@Injectable({
  providedIn: 'root'
})
export class SecurityService {
  private readonly allowedDomains = [
    'localhost:3000',
    'api.trading-optimizer.com',
    window.location.hostname
  ];

  private readonly allowedProtocols = ['https:', 'http:'];
  private sanitizer = inject(DomSanitizer);

  constructor() {
    this.initializeSecurityHeaders();
    this.setupContentSecurityPolicy();
  }

  private initializeSecurityHeaders(): void {
    // Set security headers for the document
    if (typeof document !== 'undefined') {
      // Prevent clickjacking
      this.setMetaTag('X-Frame-Options', 'DENY');

      // Prevent MIME type sniffing
      this.setMetaTag('X-Content-Type-Options', 'nosniff');

      // Enable XSS protection
      this.setMetaTag('X-XSS-Protection', '1; mode=block');

      // Referrer policy
      this.setMetaTag('Referrer-Policy', 'strict-origin-when-cross-origin');

      // Content Security Policy
      this.setContentSecurityPolicy();
    }
  }

  private setMetaTag(name: string, content: string): void {
    const existing = document.querySelector(`meta[name="${name}"]`);
    if (existing) {
      existing.setAttribute('content', content);
    } else {
      const meta = document.createElement('meta');
      meta.name = name;
      meta.content = content;
      document.head.appendChild(meta);
    }
  }

  private setContentSecurityPolicy(): void {
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://fonts.googleapis.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://fonts.gstatic.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https: blob:",
      "connect-src 'self' https://api.trading-optimizer.com wss://api.trading-optimizer.com",
      "frame-src 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "upgrade-insecure-requests"
    ].join('; ');

    this.setMetaTag('Content-Security-Policy', csp);
  }

  private setupContentSecurityPolicy(): void {
    // Additional CSP setup for development vs production
    if (this.isDevelopment()) {
      this.setupDevelopmentCSP();
    } else {
      this.setupProductionCSP();
    }
  }

  private setupDevelopmentCSP(): void {
    // More permissive CSP for development
    const devCSP = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' http://localhost:* https://fonts.googleapis.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://fonts.gstatic.com",
      "connect-src 'self' http://localhost:* wss://localhost:* https://api.trading-optimizer.com",
      "img-src 'self' data: https: blob:",
      "font-src 'self' https://fonts.gstatic.com",
      "frame-src 'none'",
      "object-src 'none'"
    ].join('; ');

    if (typeof document !== 'undefined') {
      this.setMetaTag('Content-Security-Policy', devCSP);
    }
  }

  private setupProductionCSP(): void {
    // Strict CSP for production
    const prodCSP = [
      "default-src 'self'",
      "script-src 'self' https://fonts.googleapis.com",
      "style-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com",
      "connect-src 'self' https://api.trading-optimizer.com wss://api.trading-optimizer.com",
      "img-src 'self' data: https://api.trading-optimizer.com",
      "font-src 'self' https://fonts.gstatic.com",
      "frame-src 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "upgrade-insecure-requests",
      "block-all-mixed-content"
    ].join('; ');

    if (typeof document !== 'undefined') {
      this.setMetaTag('Content-Security-Policy', prodCSP);
    }
  }

  // Public API methods
  sanitizeUrl(url: string): SafeUrl {
    return this.sanitizer.bypassSecurityTrustUrl(url);
  }

  sanitizeResourceUrl(url: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  validateDomain(url: string): boolean {
    try {
      const urlObj = new URL(url);
      return this.allowedDomains.some(domain =>
        urlObj.hostname === domain || urlObj.hostname.endsWith('.' + domain)
      );
    } catch {
      return false;
    }
  }

  validateProtocol(url: string): boolean {
    try {
      const urlObj = new URL(url);
      return this.allowedProtocols.includes(urlObj.protocol);
    } catch {
      return false;
    }
  }

  sanitizeInput(input: string): string {
    // Basic XSS prevention - remove potentially dangerous characters
    return input
      .replace(/[<>]/g, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+=/gi, '')
      .trim();
  }

  validateFileUpload(file: File): boolean {
    // Validate file type and size
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'application/pdf',
      'text/csv'
    ];

    const maxSize = 5 * 1024 * 1024; // 5MB

    return allowedTypes.includes(file.type) && file.size <= maxSize;
  }

  generateSecureToken(): string {
    // Generate a cryptographically secure random token
    const array = new Uint8Array(32);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(array);
    } else {
      // Fallback for environments without crypto API
      for (let i = 0; i < array.length; i++) {
        array[i] = Math.floor(Math.random() * 256);
      }
    }

    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  hashSensitiveData(data: string): string {
    // Simple hash for non-cryptographic purposes (e.g., cache keys)
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(36);
  }

  validatePasswordStrength(password: string): {
    isValid: boolean;
    errors: string[];
    score: number;
  } {
    const errors: string[] = [];
    let score = 0;

    // Length check
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    } else if (password.length >= 12) {
      score += 25;
    } else if (password.length >= 8) {
      score += 10;
    }

    // Character variety checks
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    } else {
      score += 20;
    }

    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    } else {
      score += 20;
    }

    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    } else {
      score += 20;
    }

    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('Password must contain at least one special character');
    } else {
      score += 15;
    }

    // Common patterns check
    if (/(.)\1{2,}/.test(password)) {
      errors.push('Password should not contain repeated characters');
      score -= 10;
    }

    if (/123|abc|qwe/i.test(password)) {
      errors.push('Password should not contain common sequences');
      score -= 10;
    }

    return {
      isValid: errors.length === 0,
      errors,
      score: Math.max(0, score)
    };
  }

  setupSecureLocalStorage(): void {
    // Override localStorage methods to add encryption for sensitive data
    const originalSetItem = localStorage.setItem;
    const originalGetItem = localStorage.getItem;

    localStorage.setItem = (key: string, value: string) => {
      if (this.isSensitiveKey(key)) {
        const encrypted = this.simpleEncrypt(value);
        originalSetItem.call(localStorage, key, encrypted);
      } else {
        originalSetItem.call(localStorage, key, value);
      }
    };

    localStorage.getItem = (key: string) => {
      const value = originalGetItem.call(localStorage, key);
      if (value && this.isSensitiveKey(key)) {
        return this.simpleDecrypt(value);
      }
      return value;
    };
  }

  private isSensitiveKey(key: string): boolean {
    const sensitiveKeys = ['auth_token', 'refresh_token', 'user_data'];
    return sensitiveKeys.some(sensitiveKey => key.includes(sensitiveKey));
  }

  private simpleEncrypt(text: string): string {
    // Simple XOR encryption for demonstration (use proper encryption in production)
    const key = 'trading-optimizer-key';
    let result = '';
    for (let i = 0; i < text.length; i++) {
      result += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
    }
    return btoa(result);
  }

  private simpleDecrypt(encrypted: string): string {
    // Simple XOR decryption for demonstration (use proper decryption in production)
    try {
      const decoded = atob(encrypted);
      const key = 'trading-optimizer-key';
      let result = '';
      for (let i = 0; i < decoded.length; i++) {
        result += String.fromCharCode(decoded.charCodeAt(i) ^ key.charCodeAt(i % key.length));
      }
      return result;
    } catch {
      return encrypted; // Return as-is if decryption fails
    }
  }

  private isDevelopment(): boolean {
    return typeof window !== 'undefined' &&
           (window.location.hostname === 'localhost' ||
            window.location.hostname === '127.0.0.1');
  }

  // Rate limiting for API calls
  private apiCallTimestamps: Map<string, number[]> = new Map();
  private readonly rateLimitWindow = 60000; // 1 minute
  private readonly maxRequestsPerWindow = 100;

  checkRateLimit(endpoint: string): boolean {
    const now = Date.now();
    const timestamps = this.apiCallTimestamps.get(endpoint) || [];

    // Remove timestamps outside the window
    const validTimestamps = timestamps.filter(timestamp =>
      now - timestamp < this.rateLimitWindow
    );

    // Check if under the limit
    if (validTimestamps.length >= this.maxRequestsPerWindow) {
      return false;
    }

    // Add current timestamp
    validTimestamps.push(now);
    this.apiCallTimestamps.set(endpoint, validTimestamps);

    return true;
  }

  // Input validation helpers
  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email) && email.length <= 254;
  }

  validateURL(url: string): boolean {
    try {
      const urlObj = new URL(url);
      return this.allowedProtocols.includes(urlObj.protocol) &&
             this.validateDomain(url);
    } catch {
      return false;
    }
  }

  escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}
