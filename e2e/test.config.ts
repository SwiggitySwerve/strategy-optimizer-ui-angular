import { test as baseTest } from '@playwright/test';
import { StrategyBuilderPage } from './pages/strategy-builder.page';
import { DashboardPage } from './pages/dashboard.page';
import { NavigationPage } from './pages/navigation.page';
import { TestSetupHelper } from './utils/test-setup-helper';
import { TestDataHelper } from './utils/test-data-helper';

// Extend the base test with our page objects and helpers
type TestFixtures = {
  strategyBuilder: StrategyBuilderPage;
  dashboard: DashboardPage;
  navigation: NavigationPage;
  testSetup: TestSetupHelper;
  testData: TestDataHelper;
};

// Create the extended test function
export const test = baseTest.extend<TestFixtures>({
  // Strategy Builder page object
  strategyBuilder: async ({ page }, use) => {
    const strategyBuilder = new StrategyBuilderPage(page);
    await use(strategyBuilder);
  },

  // Dashboard page object
  dashboard: async ({ page }, use) => {
    const dashboard = new DashboardPage(page);
    await use(dashboard);
  },

  // Navigation page object
  navigation: async ({ page }, use) => {
    const navigation = new NavigationPage(page);
    await use(navigation);
  },

  // Test setup helper
  testSetup: async ({ page, context }, use) => {
    const testSetup = new TestSetupHelper(page, context);
    await use(testSetup);
  },

  // Test data helper
  testData: async ({}, use) => {
    const testData = new TestDataHelper();
    await use(testData);
  }
});

// Export common test configurations
export const testConfigs = {
  // Standard test configuration
  standard: {
    mockApis: true,
    mockAuth: true,
    viewport: { width: 1280, height: 720 }
  },

  // Mobile test configuration
  mobile: {
    mockApis: true,
    mockAuth: true,
    viewport: { width: 375, height: 667 }
  },

  // Tablet test configuration
  tablet: {
    mockApis: true,
    mockAuth: true,
    viewport: { width: 768, height: 1024 }
  },

  // Performance test configuration
  performance: {
    mockApis: true,
    mockAuth: true,
    mockWebSocket: true,
    viewport: { width: 1280, height: 720 }
  },

  // Accessibility test configuration
  accessibility: {
    mockApis: true,
    mockAuth: true,
    viewport: { width: 1280, height: 720 }
  },

  // Error handling test configuration
  errorHandling: {
    mockApis: false, // Don't mock to test real error handling
    mockAuth: true,
    viewport: { width: 1280, height: 720 }
  }
};

// Export common test users
export const testUsers = {
  admin: {
    id: 'user-admin',
    email: 'admin@example.com',
    name: 'Admin User',
    role: 'admin'
  },

  premium: {
    id: 'user-premium',
    email: 'premium@example.com',
    name: 'Premium User',
    role: 'premium'
  },

  basic: {
    id: 'user-basic',
    email: 'basic@example.com',
    name: 'Basic User',
    role: 'basic'
  }
};

// Export test data fixtures
export const testFixtures = {
  // Sample strategy data
  sampleStrategy: {
    id: 'sample-strategy-1',
    name: 'Sample Trend Following Strategy',
    description: 'A sample strategy for testing purposes',
    nodes: [
      {
        id: 'node-1',
        type: 'price-data',
        label: 'Price Data',
        position: { x: 100, y: 100 }
      },
      {
        id: 'node-2',
        type: 'sma-indicator',
        label: 'SMA 20',
        position: { x: 300, y: 100 },
        properties: { period: 20 }
      },
      {
        id: 'node-3',
        type: 'threshold-condition',
        label: 'Price > SMA',
        position: { x: 500, y: 100 },
        properties: { operator: 'greater' }
      },
      {
        id: 'node-4',
        type: 'buy-signal',
        label: 'Buy Signal',
        position: { x: 700, y: 100 }
      }
    ],
    connections: [
      { from: 'node-1', to: 'node-2' },
      { from: 'node-2', to: 'node-3' },
      { from: 'node-3', to: 'node-4' }
    ]
  },

  // Sample campaign data
  sampleCampaign: {
    id: 'sample-campaign-1',
    name: 'Sample Optimization Campaign',
    description: 'A sample campaign for testing optimization features',
    strategyId: 'sample-strategy-1',
    status: 'running',
    parameters: {
      populationSize: 100,
      generations: 50,
      mutationRate: 0.1,
      crossoverRate: 0.8
    },
    results: []
  },

  // Sample results data
  sampleResults: {
    id: 'sample-results-1',
    campaignId: 'sample-campaign-1',
    strategyId: 'sample-strategy-1',
    status: 'completed',
    performance: {
      totalReturn: 25.5,
      winRate: 72.3,
      maxDrawdown: 12.8,
      sharpeRatio: 2.1,
      sortinoRatio: 1.8,
      calmarRatio: 1.9
    },
    trades: [
      {
        id: 'trade-1',
        type: 'buy',
        price: 100.50,
        quantity: 100,
        timestamp: '2024-01-15T10:00:00Z'
      },
      {
        id: 'trade-2',
        type: 'sell',
        price: 125.75,
        quantity: 100,
        timestamp: '2024-01-20T14:30:00Z'
      }
    ],
    metrics: {
      totalTrades: 2,
      winningTrades: 2,
      losingTrades: 0,
      averageWin: 25.25,
      averageLoss: 0,
      largestWin: 25.25,
      largestLoss: 0,
      profitFactor: Infinity
    }
  }
};

// Export test utilities
export class TestUtils {
  /**
   * Generate unique test ID
   */
  static generateTestId(prefix: string = 'test'): string {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Wait for element with custom timeout
   */
  static async waitForElement(
    page: any,
    selector: string,
    timeout: number = 5000
  ): Promise<boolean> {
    try {
      await page.waitForSelector(selector, { timeout });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Take screenshot with timestamp
   */
  static async takeScreenshot(page: any, name: string): Promise<void> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    await page.screenshot({
      path: `test-results/screenshots/${name}-${timestamp}.png`,
      fullPage: true
    });
  }

  /**
   * Generate random test data
   */
  static generateRandomData(type: 'string' | 'number' | 'email', length: number = 10): any {
    switch (type) {
      case 'string':
        return Math.random().toString(36).substring(2, 2 + length);
      case 'number':
        return Math.floor(Math.random() * Math.pow(10, length));
      case 'email':
        return `${this.generateRandomData('string', 8)}@test.com`;
      default:
        return this.generateRandomData('string', length);
    }
  }

  /**
   * Validate page performance
   */
  static async validatePerformance(page: any, maxLoadTime: number = 3000): Promise<{
    loadTime: number;
    isAcceptable: boolean;
  }> {
    const startTime = Date.now();
    await page.waitForLoadState('networkidle');
    const loadTime = Date.now() - startTime;

    return {
      loadTime,
      isAcceptable: loadTime <= maxLoadTime
    };
  }
}

// Export test hooks for common setup/teardown
export const testHooks = {
  /**
   * Setup authenticated user for all tests
   */
  async setupAuthenticatedUser(page: any, context: any, user = testUsers.basic) {
    const testSetup = new TestSetupHelper(page, context);
    await testSetup.setupAuthenticatedUser(user);
  },

  /**
   * Setup test environment with default configuration
   */
  async setupTestEnvironment(page: any, context: any, config = testConfigs.standard) {
    const testSetup = new TestSetupHelper(page, context);
    await testSetup.setupTestEnvironment(config);
  },

  /**
   * Setup mobile environment
   */
  async setupMobileEnvironment(page: any, context: any, device: 'mobile' | 'tablet' = 'mobile') {
    const testSetup = new TestSetupHelper(page, context);
    await testSetup.setupMobileEnvironment(device);
  },

  /**
   * Common test cleanup
   */
  async cleanupTestEnvironment(page: any, context: any) {
    const testSetup = new TestSetupHelper(page, context);
    await testSetup.cleanup();
  }
};
