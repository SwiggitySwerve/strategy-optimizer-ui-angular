import { test } from './test.config';
import { expect } from '@playwright/test';

test.describe('API Integration - End-to-End Connectivity', () => {
  test.beforeEach(async ({ testSetup }) => {
    await testSetup.setupTestEnvironment({
      mockApis: false, // Test real API connectivity
      mockAuth: true
    });
  });

  test.describe('Strategy Management API', () => {
    test('should successfully create a strategy via API', async ({ page, testData }) => {
      // Navigate to strategy builder
      await page.goto('/strategy-builder');

      // Create a strategy
      const strategyName = testData.generateStrategyName('API Test Strategy');
      const strategyData = testData.generateRandomValidStrategy();

      // Fill out strategy form
      await page.fill('[data-testid="strategy-name-input"]', strategyName);
      await page.fill('[data-testid="strategy-description-input"]', strategyData.name);

      // Add nodes via UI
      for (const node of strategyData.nodes.slice(0, 3)) { // Test with first 3 nodes
        await page.click('[data-testid="add-node-btn"]');
        await page.click(`[data-node-type="${node.type}"]`);
        await page.click('.canvas-container'); // Place on canvas
      }

      // Save strategy
      await page.click('[data-testid="save-strategy-btn"]');

      // Verify API response
      const response = await page.waitForResponse('/api/strategies');
      expect(response.status()).toBe(201);

      const responseData = await response.json();
      expect(responseData).toHaveProperty('id');
      expect(responseData.name).toBe(strategyName);
      expect(responseData).toHaveProperty('createdAt');
      expect(responseData).toHaveProperty('updatedAt');
    });

    test('should retrieve strategies list via API', async ({ page }) => {
      // Navigate to strategies page
      await page.goto('/strategies');

      // Wait for API call to complete
      const response = await page.waitForResponse('/api/strategies');
      expect(response.status()).toBe(200);

      const responseData = await response.json();
      expect(responseData).toHaveProperty('data');
      expect(Array.isArray(responseData.data)).toBe(true);

      // Verify UI displays the data
      await expect(page.locator('.strategy-item')).toHaveCountGreaterThan(0);
    });

    test('should update strategy via API', async ({ page, testData }) => {
      // First create a strategy
      await page.goto('/strategy-builder');
      const strategyName = testData.generateStrategyName('Update Test');
      await page.fill('[data-testid="strategy-name-input"]', strategyName);
      await page.click('[data-testid="save-strategy-btn"]');

      const createResponse = await page.waitForResponse('/api/strategies');
      const createdStrategy = await createResponse.json();

      // Update the strategy
      const updatedName = strategyName + ' (Updated)';
      await page.fill('[data-testid="strategy-name-input"]', updatedName);
      await page.click('[data-testid="save-strategy-btn"]');

      // Verify update API call
      const updateResponse = await page.waitForResponse((response) => {
        return response.url().includes(`/api/strategies/${createdStrategy.id}`) &&
               response.request().method() === 'PUT';
      });
      expect(updateResponse.status()).toBe(200);

      const updatedData = await updateResponse.json();
      expect(updatedData.name).toBe(updatedName);
      expect(updatedData.updatedAt).not.toBe(updatedData.createdAt);
    });

    test('should delete strategy via API', async ({ page, testData }) => {
      // Create a strategy first
      await page.goto('/strategy-builder');
      const strategyName = testData.generateStrategyName('Delete Test');
      await page.fill('[data-testid="strategy-name-input"]', strategyName);
      await page.click('[data-testid="save-strategy-btn"]');

      const createResponse = await page.waitForResponse('/api/strategies');
      const createdStrategy = await createResponse.json();

      // Delete the strategy
      await page.click('[data-testid="delete-strategy-btn"]');
      await page.click('[data-testid="confirm-delete-btn"]'); // Confirm deletion

      // Verify delete API call
      const deleteResponse = await page.waitForResponse((response) => {
        return response.url().includes(`/api/strategies/${createdStrategy.id}`) &&
               response.request().method() === 'DELETE';
      });
      expect(deleteResponse.status()).toBe(204);
    });
  });

  test.describe('Campaign Management API', () => {
    test('should create optimization campaign via API', async ({ page, testData }) => {
      // Navigate to campaigns page
      await page.goto('/campaigns');

      // Click create campaign button
      await page.click('[data-testid="create-campaign-btn"]');

      // Fill campaign details
      const campaignName = testData.generateStrategyName('API Campaign');
      await page.fill('[data-testid="campaign-name-input"]', campaignName);
      await page.fill('[data-testid="campaign-description-input"]', 'Test campaign via API');

      // Select strategy
      await page.click('[data-testid="strategy-selector"]');
      await page.click('.strategy-option:first-child');

      // Configure optimization parameters
      await page.fill('[data-testid="population-size-input"]', '50');
      await page.fill('[data-testid="generations-input"]', '25');

      // Start campaign
      await page.click('[data-testid="start-campaign-btn"]');

      // Verify API calls
      const createResponse = await page.waitForResponse('/api/campaigns');
      expect(createResponse.status()).toBe(201);

      const campaignData = await createResponse.json();
      expect(campaignData.name).toBe(campaignName);
      expect(campaignData.status).toBe('running');
    });

    test('should monitor campaign progress via API', async ({ page }) => {
      // Navigate to running campaign
      await page.goto('/campaigns');

      // Wait for campaign status updates
      const statusResponse = await page.waitForResponse((response) => {
        return response.url().includes('/api/campaigns/') &&
               response.request().method() === 'GET';
      });
      expect(statusResponse.status()).toBe(200);

      const statusData = await statusResponse.json();
      expect(statusData).toHaveProperty('status');
      expect(statusData).toHaveProperty('progress');

      // Verify UI reflects API data
      await expect(page.locator('.campaign-status')).toBeVisible();
      await expect(page.locator('.progress-bar')).toBeVisible();
    });
  });

  test.describe('Results Analysis API', () => {
    test('should retrieve optimization results via API', async ({ page }) => {
      // Navigate to results page
      await page.goto('/results');

      // Wait for results API call
      const resultsResponse = await page.waitForResponse('/api/results');
      expect(resultsResponse.status()).toBe(200);

      const resultsData = await resultsResponse.json();
      expect(resultsData).toHaveProperty('data');
      expect(Array.isArray(resultsData.data)).toBe(true);

      // Verify results are displayed
      await expect(page.locator('.result-item')).toHaveCountGreaterThan(0);
    });

    test('should export results via API', async ({ page }) => {
      // Navigate to specific result
      await page.goto('/results');

      // Click export button
      await page.click('[data-testid="export-results-btn"]');

      // Verify export API call
      const exportResponse = await page.waitForResponse((response) => {
        return response.url().includes('/api/results/export');
      });
      expect(exportResponse.status()).toBe(200);

      // Verify file download
      const download = await page.waitForEvent('download');
      expect(download.suggestedFilename()).toMatch(/\.(csv|json|pdf)$/);
    });

    test('should compare multiple results via API', async ({ page }) => {
      // Select multiple results for comparison
      await page.goto('/results');

      await page.click('.result-checkbox:first-child');
      await page.click('.result-checkbox:nth-child(2)');

      // Click compare button
      await page.click('[data-testid="compare-results-btn"]');

      // Verify comparison API call
      const compareResponse = await page.waitForResponse((response) => {
        return response.url().includes('/api/results/compare');
      });
      expect(compareResponse.status()).toBe(200);

      const comparisonData = await compareResponse.json();
      expect(comparisonData).toHaveProperty('comparison');
      expect(comparisonData).toHaveProperty('metrics');
    });
  });

  test.describe('Real-time Data API', () => {
    test('should receive real-time market data via WebSocket', async ({ page }) => {
      // Navigate to live trading view
      await page.goto('/live-trading');

      // Wait for WebSocket connection
      const wsConnection = await page.waitForEvent('websocket');

      // Verify WebSocket is connected
      expect(wsConnection.url()).toContain('ws://');

      // Wait for market data message
      const wsMessage = await page.waitForEvent('websocket');
      const messageData = JSON.parse(wsMessage.text());

      expect(messageData).toHaveProperty('type');
      expect(messageData).toHaveProperty('data');

      // Verify UI updates with real-time data
      await expect(page.locator('.live-price')).toBeVisible();
      await expect(page.locator('.price-change')).toBeVisible();
    });

    test('should handle WebSocket reconnection', async ({ page }) => {
      // Navigate to live view
      await page.goto('/live-trading');

      // Wait for initial connection
      await page.waitForEvent('websocket');

      // Simulate connection loss (by blocking WebSocket)
      await page.route('ws://**', route => route.abort());

      // Wait for reconnection attempt
      await page.waitForTimeout(5000);

      // Verify connection status shows reconnecting
      await expect(page.locator('.connection-status')).toContainText('reconnecting');

      // Restore WebSocket connection
      await page.unroute('ws://**');

      // Wait for reconnection
      await page.waitForTimeout(3000);

      // Verify connection is restored
      await expect(page.locator('.connection-status')).toContainText('connected');
    });
  });

  test.describe('Authentication API', () => {
    test('should handle login via API', async ({ page }) => {
      // Navigate to login page
      await page.goto('/login');

      // Fill login form
      await page.fill('[data-testid="email-input"]', 'test@example.com');
      await page.fill('[data-testid="password-input"]', 'password123');

      // Submit login
      await page.click('[data-testid="login-btn"]');

      // Verify login API call
      const loginResponse = await page.waitForResponse('/api/auth/login');
      expect(loginResponse.status()).toBe(200);

      const loginData = await loginResponse.json();
      expect(loginData).toHaveProperty('token');
      expect(loginData).toHaveProperty('user');

      // Verify redirect to dashboard
      await expect(page).toHaveURL(/.*dashboard.*/);
    });

    test('should handle logout via API', async ({ page }) => {
      // Assume user is logged in
      await page.goto('/dashboard');

      // Click logout
      await page.click('[data-testid="logout-btn"]');

      // Verify logout API call
      const logoutResponse = await page.waitForResponse('/api/auth/logout');
      expect(logoutResponse.status()).toBe(200);

      // Verify redirect to login
      await expect(page).toHaveURL(/.*login.*/);
    });

    test('should handle token refresh via API', async ({ page }) => {
      // Navigate to protected route
      await page.goto('/dashboard');

      // Wait for token refresh call (if token is near expiry)
      const refreshResponse = await page.waitForResponse('/api/auth/refresh', { timeout: 10000 }).catch(() => null);

      if (refreshResponse) {
        expect(refreshResponse.status()).toBe(200);
        const refreshData = await refreshResponse.json();
        expect(refreshData).toHaveProperty('token');
      }
    });
  });

  test.describe('Error Handling API', () => {
    test('should handle API errors gracefully', async ({ page }) => {
      // Navigate to strategies page
      await page.goto('/strategies');

      // Mock API error
      await page.route('/api/strategies', route => {
        route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Internal Server Error' })
        });
      });

      // Reload page to trigger error
      await page.reload();

      // Verify error handling
      await expect(page.locator('.error-message')).toBeVisible();
      await expect(page.locator('.retry-btn')).toBeVisible();
    });

    test('should handle network errors', async ({ page }) => {
      // Navigate to dashboard
      await page.goto('/dashboard');

      // Mock network failure
      await page.route('/api/**', route => route.abort());

      // Try to perform action that requires API
      await page.click('[data-testid="refresh-btn"]');

      // Verify offline/network error handling
      await expect(page.locator('.network-error')).toBeVisible();
      await expect(page.locator('.offline-indicator')).toBeVisible();
    });

    test('should handle authentication errors', async ({ page }) => {
      // Navigate to protected route
      await page.goto('/strategy-builder');

      // Mock auth error
      await page.route('/api/strategies', route => {
        route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Unauthorized' })
        });
      });

      // Try to save strategy
      await page.click('[data-testid="save-strategy-btn"]');

      // Verify redirect to login
      await expect(page).toHaveURL(/.*login.*/);
    });
  });

  test.describe('Performance API', () => {
    test('should handle API response times within acceptable limits', async ({ page }) => {
      const startTime = Date.now();

      // Navigate to page that loads data
      await page.goto('/strategies');

      // Wait for API response
      await page.waitForResponse('/api/strategies');

      const loadTime = Date.now() - startTime;

      // Verify response time is acceptable (< 3 seconds)
      expect(loadTime).toBeLessThan(3000);
    });

    test('should handle concurrent API requests efficiently', async ({ page }) => {
      // Navigate to dashboard that loads multiple data types
      await page.goto('/dashboard');

      // Wait for multiple API responses
      const responses = [];
      responses.push(await page.waitForResponse('/api/strategies'));
      responses.push(await page.waitForResponse('/api/campaigns'));
      responses.push(await page.waitForResponse('/api/results'));

      // Verify all responses are successful
      for (const response of responses) {
        expect(response.status()).toBe(200);
      }

      // Verify UI loads all data sections
      await expect(page.locator('.strategies-section')).toBeVisible();
      await expect(page.locator('.campaigns-section')).toBeVisible();
      await expect(page.locator('.results-section')).toBeVisible();
    });
  });
});
