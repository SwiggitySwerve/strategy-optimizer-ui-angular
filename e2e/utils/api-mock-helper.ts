import { Page, Request, Route } from '@playwright/test';

/**
 * API Mock Helper - Provides utilities for mocking API responses in E2E tests
 */
export class ApiMockHelper {
  private page: Page;
  private mocks: Map<string, { response: any; status?: number }> = new Map();

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Mock a specific API endpoint
   */
  async mockApiEndpoint(
    url: string | RegExp,
    response: any,
    status: number = 200
  ): Promise<void> {
    this.mocks.set(url.toString(), { response, status });

    await this.page.route(url, (route: Route) => {
      route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify(response)
      });
    });
  }

  /**
   * Mock strategy-related API endpoints
   */
  async mockStrategyApis(): Promise<void> {
    // Mock GET /api/strategies
    await this.mockApiEndpoint('/api/strategies', {
      data: [
        {
          id: 'strategy-1',
          name: 'Test Strategy 1',
          description: 'Mock strategy for testing',
          status: 'active',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 'strategy-2',
          name: 'Test Strategy 2',
          description: 'Another mock strategy',
          status: 'draft',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ],
      total: 2,
      page: 1,
      limit: 10
    });

    // Mock POST /api/strategies
    await this.mockApiEndpoint('/api/strategies', (route: Route) => {
      const request = route.request();
      const postData = request.postDataJSON();

      route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          id: `strategy-${Date.now()}`,
          ...postData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        })
      });
    }, { method: 'POST' });

    // Mock PUT /api/strategies/:id
    await this.mockApiEndpoint(/\/api\/strategies\/[^/]+$/, (route: Route) => {
      const request = route.request();
      const postData = request.postDataJSON();
      const url = request.url();
      const id = url.split('/').pop();

      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id,
          ...postData,
          updatedAt: new Date().toISOString()
        })
      });
    }, { method: 'PUT' });

    // Mock DELETE /api/strategies/:id
    await this.mockApiEndpoint(/\/api\/strategies\/[^/]+$/, (route: Route) => {
      route.fulfill({
        status: 204,
        contentType: 'application/json',
        body: ''
      });
    }, { method: 'DELETE' });
  }

  /**
   * Mock campaign-related API endpoints
   */
  async mockCampaignApis(): Promise<void> {
    // Mock GET /api/campaigns
    await this.mockApiEndpoint('/api/campaigns', {
      data: [
        {
          id: 'campaign-1',
          name: 'Test Campaign 1',
          description: 'Mock campaign for testing',
          status: 'running',
          strategyId: 'strategy-1',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ],
      total: 1,
      page: 1,
      limit: 10
    });

    // Mock POST /api/campaigns
    await this.mockApiEndpoint('/api/campaigns', (route: Route) => {
      const request = route.request();
      const postData = request.postDataJSON();

      route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          id: `campaign-${Date.now()}`,
          ...postData,
          status: 'created',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        })
      });
    }, { method: 'POST' });
  }

  /**
   * Mock results API endpoints
   */
  async mockResultsApis(): Promise<void> {
    // Mock GET /api/results
    await this.mockApiEndpoint('/api/results', {
      data: [
        {
          id: 'result-1',
          campaignId: 'campaign-1',
          strategyId: 'strategy-1',
          status: 'completed',
          performance: {
            totalReturn: 15.5,
            winRate: 68.5,
            maxDrawdown: 8.2,
            sharpeRatio: 1.8
          },
          trades: [
            {
              id: 'trade-1',
              type: 'buy',
              price: 100.50,
              quantity: 100,
              timestamp: new Date().toISOString()
            }
          ],
          createdAt: new Date().toISOString()
        }
      ],
      total: 1,
      page: 1,
      limit: 10
    });
  }

  /**
   * Mock authentication APIs
   */
  async mockAuthApis(): Promise<void> {
    // Mock POST /api/auth/login
    await this.mockApiEndpoint('/api/auth/login', {
      token: 'mock-jwt-token',
      user: {
        id: 'user-1',
        email: 'test@example.com',
        name: 'Test User',
        role: 'user'
      },
      expiresIn: 3600
    }, { method: 'POST' });

    // Mock GET /api/auth/me
    await this.mockApiEndpoint('/api/auth/me', {
      id: 'user-1',
      email: 'test@example.com',
      name: 'Test User',
      role: 'user'
    });

    // Mock POST /api/auth/logout
    await this.mockApiEndpoint('/api/auth/logout', { success: true }, { method: 'POST' });
  }

  /**
   * Mock WebSocket connections
   */
  async mockWebSocket(): Promise<void> {
    // Mock WebSocket connection for real-time updates
    await this.page.addScriptTag({
      content: `
        window.MockWebSocket = class extends EventTarget {
          constructor(url) {
            super();
            this.url = url;
            this.readyState = 1; // OPEN

            // Simulate connection
            setTimeout(() => {
              this.dispatchEvent(new Event('open'));
            }, 100);

            // Simulate periodic updates
            this.interval = setInterval(() => {
              this.dispatchEvent(new MessageEvent('message', {
                data: JSON.stringify({
                  type: 'strategy_update',
                  data: { id: 'strategy-1', status: 'running' }
                })
              }));
            }, 5000);
          }

          send(data) {
            // Mock send - do nothing
          }

          close() {
            this.readyState = 3; // CLOSED
            clearInterval(this.interval);
            this.dispatchEvent(new Event('close'));
          }
        };

        // Override WebSocket constructor
        window.originalWebSocket = window.WebSocket;
        window.WebSocket = window.MockWebSocket;
      `
    });
  }

  /**
   * Mock network errors
   */
  async mockNetworkError(url: string | RegExp, status: number = 500): Promise<void> {
    await this.page.route(url, (route: Route) => {
      route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Network Error',
          message: 'Something went wrong',
          status
        })
      });
    });
  }

  /**
   * Mock slow network responses
   */
  async mockSlowResponse(url: string | RegExp, delay: number = 2000): Promise<void> {
    await this.page.route(url, async (route: Route) => {
      await new Promise(resolve => setTimeout(resolve, delay));
      await route.continue();
    });
  }

  /**
   * Remove all mocks
   */
  async removeAllMocks(): Promise<void> {
    await this.page.unroute('*');
    this.mocks.clear();
  }

  /**
   * Get mock response for a URL
   */
  getMockResponse(url: string): any {
    return this.mocks.get(url)?.response;
  }

  /**
   * Check if URL is mocked
   */
  isMocked(url: string): boolean {
    return this.mocks.has(url);
  }

  /**
   * Mock file upload
   */
  async mockFileUpload(url: string, response: any = { success: true }): Promise<void> {
    await this.page.route(url, (route: Route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(response)
      });
    });
  }

  /**
   * Mock external API calls (like market data)
   */
  async mockExternalApis(): Promise<void> {
    // Mock market data API
    await this.mockApiEndpoint(/.*alpha-vantage.*/, {
      'Global Quote': {
        '01. symbol': 'AAPL',
        '05. price': '150.25',
        '09. change': '+2.50',
        '10. change percent': '+1.69%'
      }
    });

    // Mock news API
    await this.mockApiEndpoint(/.*newsapi.*/, {
      status: 'ok',
      totalResults: 2,
      articles: [
        {
          title: 'Market Update',
          description: 'Latest market news',
          publishedAt: new Date().toISOString()
        }
      ]
    });
  }
}
