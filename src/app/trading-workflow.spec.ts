import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { StoreModule, Store } from '@ngrx/store';
import { of, Subject } from 'rxjs';

import { ApiService } from '@core/services/api.service';
import { AuthService } from '@core/services/auth.service';
import { WebSocketService } from '@core/services/websocket.service';
import { API_URL } from '@core/tokens';

describe('Trading Workflow Integration', () => {
  let apiService: ApiService;
  let authService: AuthService;
  let webSocketService: any;
  let httpMock: HttpTestingController;
  let store: Store;
  let wsSubject: Subject<any>;

  beforeEach(async () => {
    wsSubject = new Subject<any>();
    await TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        RouterTestingModule,
        StoreModule.forRoot({})
      ],
      providers: [
        ApiService,
        AuthService,
        { provide: WebSocketService, useValue: { onMessage: () => wsSubject } },
        { provide: API_URL, useValue: 'http://localhost:3000/api/v1' }
      ]
    }).compileComponents();

    apiService = TestBed.inject(ApiService);
    authService = TestBed.inject(AuthService);
    webSocketService = TestBed.inject(WebSocketService);
    httpMock = TestBed.inject(HttpTestingController);
    store = TestBed.inject(Store);
  });

  afterEach(() => {
    if (httpMock) {
      httpMock.verify();
    }
  });

  describe('Complete Trading Workflow', () => {
    it('should execute complete trading strategy workflow', (done) => {
      // Step 1: User authentication
      const loginCredentials = {
        email: 'test@example.com',
        password: 'password123'
      };

      authService.login(loginCredentials).subscribe(user => {
        expect(user.user.email).toBe('test@example.com');

        // Step 2: Load existing strategies
        apiService.getStrategies().subscribe(strategies => {
          expect(strategies).toBeDefined();

          // Step 3: Create new strategy
          const newStrategy = {
            name: 'RSI Momentum Strategy',
            description: 'A momentum strategy based on RSI',
            strategy_type: 'rsi_mean_reversion'
          };

          apiService.createStrategy(newStrategy).subscribe(createdStrategy => {
            expect(createdStrategy.name).toBe('RSI Momentum Strategy');

            // Step 4: Create optimization campaign
            const campaignData = {
              name: 'RSI Optimization Campaign',
              description: 'Optimize RSI parameters',
              strategy_id: createdStrategy.id,
              total_strategies: 100
            };

            apiService.createCampaign(campaignData).subscribe(campaign => {
              expect(campaign.status).toBe('pending');

              // Step 5: Start campaign
              apiService.startCampaign(campaign.id).subscribe(startedCampaign => {
                expect(startedCampaign.status).toBe('running');

                // Step 6: Monitor campaign progress via WebSocket
                const progressSubscription = webSocketService.onMessage().subscribe(message => {
                  if (message.type === 'campaign_completed') {
                    progressSubscription.unsubscribe();

                    // Step 7: Load campaign results
                    apiService.getCampaignResults(campaign.id).subscribe(results => {
                      expect(results.results).toBeDefined();
                      expect(results.results.length).toBeGreaterThan(0);

                      // Step 8: Analyze best performing strategy
                      const bestResult = results.results[0];
                      expect(bestResult.performance_metrics?.total_return).toBeGreaterThan(0);

                      // Workflow completed successfully
                      done();
                    });

                    // Mock the results API call
                    const resultsReq = httpMock.expectOne(`http://localhost:3000/api/v1/results/campaigns/${campaign.id}`);
                    resultsReq.flush({
                      results: [
                        {
                          strategy_parameters: { rsi_period: 14, overbought: 70 },
                          performance_metrics: {
                            total_return: 15.8,
                            sharpe_ratio: 2.1,
                            max_drawdown: 6.2
                          }
                        }
                      ]
                    });
                  }
                });

                // Mock WebSocket completion message
                setTimeout(() => {
                  webSocketService.onMessage().next({
                    type: 'campaign_completed',
                    data: { campaignId: campaign.id }
                  });
                }, 100);
              });

              // Mock start campaign API call
              const startReq = httpMock.expectOne(`http://localhost:3000/api/v1/campaigns/${campaign.id}/start`);
              startReq.flush({ ...campaign, status: 'running' });
            });

            // Mock create campaign API call
            const campaignReq = httpMock.expectOne('http://localhost:3000/api/v1/campaigns');
            campaignReq.flush({ ...campaignData, id: 'campaign123', status: 'pending' });
          });

          // Mock create strategy API call
          const strategyReq = httpMock.expectOne('http://localhost:3000/api/v1/strategies');
          strategyReq.flush({ ...newStrategy, id: 'strategy123', created_at: new Date().toISOString() });
        });

        // Mock get strategies API call
        const strategiesReq = httpMock.expectOne('http://localhost:3000/api/v1/strategies');
        strategiesReq.flush([]);
      });

      // Mock login API call
      const loginReq = httpMock.expectOne('http://localhost:3000/api/auth/login');
      loginReq.flush({
        user: {
          id: '1',
          email: 'test@example.com',
          name: 'Test User',
          roles: ['user']
        },
        token: 'mock-jwt-token'
      });
    });

    it('should handle workflow errors gracefully', (done) => {
      spyOn(console, 'error');

      // Step 1: Attempt login with invalid credentials
      const invalidCredentials = {
        email: 'invalid@example.com',
        password: 'wrongpassword'
      };

      authService.login(invalidCredentials).subscribe({
        next: () => fail('Should have failed'),
        error: (error) => {
          expect(error.status).toBe(401);

          // Step 2: Attempt to create strategy without authentication
          const strategyData = {
            name: 'Test Strategy',
            strategy_type: 'invalid_type'
          };

          apiService.createStrategy(strategyData).subscribe({
            next: () => fail('Should have failed due to invalid strategy type'),
            error: (strategyError) => {
              expect(strategyError).toBeDefined();
              expect(console.error).toHaveBeenCalled();
              done();
            }
          });

          // Mock failed strategy creation
          const strategyReq = httpMock.expectOne('http://localhost:3000/api/v1/strategies');
          strategyReq.flush(
            { message: 'Invalid strategy type' },
            { status: 400, statusText: 'Bad Request' }
          );
        }
      });

      // Mock failed login
      const loginReq = httpMock.expectOne('http://localhost:3000/api/auth/login');
      loginReq.flush(
        { message: 'Invalid credentials' },
        { status: 401, statusText: 'Unauthorized' }
      );
    });

    it('should handle real-time updates during campaign execution', (done) => {
      jest.setTimeout(15000);
      let progressUpdates = 0;

      // Mock WebSocket progress updates
      const progressSubscription = webSocketService.onMessage().subscribe((message: any) => {
        if (message.type === 'campaign_progress') {
          progressUpdates++;
          expect(message.data.progress).toBeDefined();

          if (progressUpdates >= 3) {
            progressSubscription.unsubscribe();
            done();
          }
        }
      });

      // Simulate multiple progress updates
      setTimeout(() => {
        webSocketService.onMessage().next({
          type: 'campaign_progress',
          data: { campaignId: '1', progress: 25 }
        });
      }, 100);

      setTimeout(() => {
        webSocketService.onMessage().next({
          type: 'campaign_progress',
          data: { campaignId: '1', progress: 50 }
        });
      }, 200);

      setTimeout(() => {
        webSocketService.onMessage().next({
          type: 'campaign_progress',
          data: { campaignId: '1', progress: 75 }
        });
      }, 300);
    });
  });
});
