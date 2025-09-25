import { Page, BrowserContext, test } from '@playwright/test';
import { ApiMockHelper } from './api-mock-helper';

/**
 * Test Setup Helper - Provides common test setup and configuration utilities
 */
export class TestSetupHelper {
  private page: Page;
  private context: BrowserContext;
  private apiMock: ApiMockHelper;

  constructor(page: Page, context: BrowserContext) {
    this.page = page;
    this.context = context;
    this.apiMock = new ApiMockHelper(page);
  }

  /**
   * Setup test environment with common configurations
   */
  async setupTestEnvironment(options: {
    mockApis?: boolean;
    mockAuth?: boolean;
    mockWebSocket?: boolean;
    viewport?: { width: number; height: number };
    locale?: string;
    timezone?: string;
  } = {}): Promise<void> {
    const {
      mockApis = true,
      mockAuth = true,
      mockWebSocket = false,
      viewport,
      locale = 'en-US',
      timezone = 'America/New_York'
    } = options;

    // Set viewport if specified
    if (viewport) {
      await this.page.setViewportSize(viewport);
    }

    // Set locale and timezone
    await this.context.addCookies([{
      name: 'locale',
      value: locale,
      url: 'http://localhost:4200'
    }]);

    // Mock APIs if requested
    if (mockApis) {
      await this.apiMock.mockStrategyApis();
      await this.apiMock.mockCampaignApis();
      await this.apiMock.mockResultsApis();
      await this.apiMock.mockExternalApis();
    }

    // Mock authentication if requested
    if (mockAuth) {
      await this.apiMock.mockAuthApis();
    }

    // Mock WebSocket if requested
    if (mockWebSocket) {
      await this.apiMock.mockWebSocket();
    }

    // Set default timeouts
    this.page.setDefaultTimeout(30000);
    this.page.setDefaultNavigationTimeout(30000);
  }

  /**
   * Setup authenticated user session
   */
  async setupAuthenticatedUser(user: {
    id: string;
    email: string;
    name: string;
    role?: string;
  } = {
    id: 'user-1',
    email: 'test@example.com',
    name: 'Test User',
    role: 'user'
  }): Promise<void> {
    // Mock login API
    await this.apiMock.mockApiEndpoint('/api/auth/login', {
      token: 'mock-jwt-token',
      user,
      expiresIn: 3600
    }, { method: 'POST' });

    // Mock user profile API
    await this.apiMock.mockApiEndpoint('/api/auth/me', user);

    // Set auth cookie
    await this.context.addCookies([{
      name: 'auth_token',
      value: 'mock-jwt-token',
      url: 'http://localhost:4200',
      httpOnly: false
    }]);

    // Navigate to app (should auto-login)
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Setup mobile test environment
   */
  async setupMobileEnvironment(device: 'mobile' | 'tablet' = 'mobile'): Promise<void> {
    const viewports = {
      mobile: { width: 375, height: 667 },
      tablet: { width: 768, height: 1024 }
    };

    await this.page.setViewportSize(viewports[device]);
    await this.page.setUserAgent(
      device === 'mobile'
        ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15'
        : 'Mozilla/5.0 (iPad; CPU OS 14_0 like Mac OS X) AppleWebKit/605.1.15'
    );
  }

  /**
   * Setup test data
   */
  async setupTestData(data: {
    strategies?: any[];
    campaigns?: any[];
    results?: any[];
  }): Promise<void> {
    if (data.strategies) {
      await this.apiMock.mockApiEndpoint('/api/strategies', {
        data: data.strategies,
        total: data.strategies.length,
        page: 1,
        limit: 10
      });
    }

    if (data.campaigns) {
      await this.apiMock.mockApiEndpoint('/api/campaigns', {
        data: data.campaigns,
        total: data.campaigns.length,
        page: 1,
        limit: 10
      });
    }

    if (data.results) {
      await this.apiMock.mockApiEndpoint('/api/results', {
        data: data.results,
        total: data.results.length,
        page: 1,
        limit: 10
      });
    }
  }

  /**
   * Setup error scenarios for testing
   */
  async setupErrorScenarios(scenarios: {
    networkErrors?: string[];
    apiErrors?: Array<{ url: string; status: number; message: string }>;
    validationErrors?: any[];
  }): Promise<void> {
    if (scenarios.networkErrors) {
      for (const url of scenarios.networkErrors) {
        await this.apiMock.mockNetworkError(url);
      }
    }

    if (scenarios.apiErrors) {
      for (const error of scenarios.apiErrors) {
        await this.apiMock.mockApiEndpoint(error.url, {
          error: 'API Error',
          message: error.message,
          status: error.status
        }, error.status);
      }
    }
  }

  /**
   * Setup performance monitoring
   */
  async setupPerformanceMonitoring(): Promise<void> {
    // Enable performance observer
    await this.page.addScriptTag({
      content: `
        window.performanceMarks = [];
        window.performanceMeasures = [];

        // Monitor navigation timing
        window.addEventListener('load', () => {
          const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
          window.performanceMarks.push({
            name: 'page_load',
            startTime: navigation.loadEventEnd - navigation.loadEventStart
          });
        });

        // Monitor API calls
        const originalFetch = window.fetch;
        window.fetch = function(...args) {
          const startTime = performance.now();
          return originalFetch.apply(this, args).then(response => {
            const duration = performance.now() - startTime;
            window.performanceMarks.push({
              name: 'api_call',
              url: args[0],
              duration
            });
            return response;
          });
        };
      `
    });
  }

  /**
   * Take performance measurements
   */
  async measurePerformance(): Promise<{
    pageLoadTime: number;
    apiCalls: Array<{ url: string; duration: number }>;
    totalApiTime: number;
  }> {
    const marks = await this.page.evaluate(() => (window as any).performanceMarks || []);

    const apiCalls = marks.filter((mark: any) => mark.name === 'api_call');
    const pageLoad = marks.find((mark: any) => mark.name === 'page_load');

    return {
      pageLoadTime: pageLoad?.startTime || 0,
      apiCalls: apiCalls.map((call: any) => ({
        url: call.url,
        duration: call.duration
      })),
      totalApiTime: apiCalls.reduce((total: number, call: any) => total + call.duration, 0)
    };
  }

  /**
   * Setup accessibility testing
   */
  async setupAccessibilityTesting(): Promise<void> {
    // Inject axe-core for accessibility testing
    await this.page.addScriptTag({
      url: 'https://cdn.jsdelivr.net/npm/axe-core@4.7.0/axe.min.js'
    });
  }

  /**
   * Run accessibility audit
   */
  async runAccessibilityAudit(): Promise<any> {
    return await this.page.evaluate(async () => {
      if (!(window as any).axe) {
        throw new Error('axe-core not loaded. Call setupAccessibilityTesting() first.');
      }

      const results = await (window as any).axe.run();
      return {
        violations: results.violations.length,
        violationsList: results.violations.map((v: any) => ({
          id: v.id,
          description: v.description,
          help: v.help,
          impact: v.impact,
          nodes: v.nodes.length
        }))
      };
    });
  }

  /**
   * Setup visual regression testing
   */
  async setupVisualRegression(): Promise<void> {
    // Ensure consistent viewport and settings
    await this.page.setViewportSize({ width: 1280, height: 720 });
    await this.page.emulateMedia({ media: 'screen' });

    // Wait for fonts to load
    await this.page.evaluate(() => {
      return document.fonts.ready;
    });
  }

  /**
   * Take screenshot with consistent naming
   */
  async takeScreenshot(name: string): Promise<void> {
    await this.page.screenshot({
      path: `test-results/screenshots/${name}-${Date.now()}.png`,
      fullPage: true
    });
  }

  /**
   * Setup test cleanup
   */
  async cleanup(): Promise<void> {
    await this.apiMock.removeAllMocks();
    await this.context.clearCookies();
    await this.context.clearPermissions();
  }

  /**
   * Get API mock helper instance
   */
  getApiMock(): ApiMockHelper {
    return this.apiMock;
  }

  /**
   * Wait for application to be ready
   */
  async waitForAppReady(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForFunction(() => {
      return !document.querySelector('.loading-spinner') &&
             !document.querySelector('[data-loading="true"]');
    });
  }

  /**
   * Setup test user preferences
   */
  async setupUserPreferences(preferences: Record<string, any>): Promise<void> {
    await this.page.evaluate((prefs) => {
      localStorage.setItem('user_preferences', JSON.stringify(prefs));
    }, preferences);
  }

  /**
   * Get test configuration
   */
  getTestConfig(): {
    baseUrl: string;
    timeouts: {
      navigation: number;
      action: number;
      expectation: number;
    };
  } {
    return {
      baseUrl: 'http://localhost:4200',
      timeouts: {
        navigation: 30000,
        action: 10000,
        expectation: 5000
      }
    };
  }
}
