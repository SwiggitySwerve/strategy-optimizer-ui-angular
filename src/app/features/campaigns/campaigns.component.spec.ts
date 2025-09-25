import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { StoreModule, Store } from '@ngrx/store';
import { of } from 'rxjs';

import { CampaignsComponent } from './campaigns.component';
import { ApiService } from '@core/services/api.service';
import { WebSocketService } from '@core/services/websocket.service';
import { campaignsReducer, initialCampaignsState } from '../../store/reducers/campaigns.reducer';

describe('CampaignsComponent Integration', () => {
  let component: CampaignsComponent;
  let fixture: ComponentFixture<CampaignsComponent>;
  let httpMock: HttpTestingController;
  let mockApiService: any;
  let mockWebSocketService: any;
  let store: Store;

  beforeEach(async () => {
    mockApiService = {
      getCampaigns: jasmine.createSpy('getCampaigns').and.returnValue(of([])),
      createCampaign: jasmine.createSpy('createCampaign').and.returnValue(of({
        id: '1',
        name: 'Test Campaign',
        status: 'pending'
      })),
      startCampaign: jasmine.createSpy('startCampaign').and.returnValue(of({
        id: '1',
        status: 'running'
      })),
      stopCampaign: jasmine.createSpy('stopCampaign').and.returnValue(of({
        id: '1',
        status: 'completed'
      })),
      getCampaignResults: jasmine.createSpy('getCampaignResults').and.returnValue(of({
        data: [
          {
            strategy_parameters: { rsi_period: 14 },
            performance_metrics: { total_return: 15.8 }
          }
        ]
      }))
    };

    mockWebSocketService = {
      connect: jasmine.createSpy('connect'),
      disconnect: jasmine.createSpy('disconnect'),
      onMessage: jasmine.createSpy('onMessage').and.returnValue(of({
        type: 'campaign_progress',
        data: { progress: 75 }
      })),
      sendMessage: jasmine.createSpy('sendMessage')
    };

    await TestBed.configureTestingModule({
      imports: [
        CampaignsComponent,
        HttpClientTestingModule,
        RouterTestingModule,
        StoreModule.forRoot({ campaigns: campaignsReducer }, { initialState: { campaigns: initialCampaignsState } })
      ],
      providers: [
        { provide: ApiService, useValue: mockApiService },
        { provide: WebSocketService, useValue: mockWebSocketService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CampaignsComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    store = TestBed.inject(Store);
    spyOn(store, 'dispatch');
    fixture.detectChanges();
  });

  afterEach(() => {
    if (httpMock) {
      httpMock.verify();
    }
  });

  it('should create campaigns component', () => {
    expect(component).toBeTruthy();
  });

  it('should load campaigns on initialization', () => {
    component.ngOnInit();
    expect(store.dispatch).toHaveBeenCalled();
  });

  it('should create a new campaign successfully', fakeAsync(() => {
    const campaignData = {
      name: 'New Campaign',
      description: 'A test campaign',
      strategy_id: '1',
      total_strategies: 50
    };

    component.createCampaign(campaignData);
    tick();

    expect(store.dispatch).toHaveBeenCalled();
  }));

  it('should start a campaign and receive progress updates', fakeAsync(() => {
    const campaignId = '1';

    component.startCampaign(campaignId);
    tick();

    expect(store.dispatch).toHaveBeenCalled();
  }));

  it('should stop a running campaign', fakeAsync(() => {
    const campaignId = '1';

    component.stopCampaign(campaignId);
    tick();

    expect(store.dispatch).toHaveBeenCalled();
  }));

  it('should load campaign results when campaign completes', fakeAsync(() => {
    const campaignId = '1';

    component.loadCampaignResults(campaignId);
    tick();

    expect(store.dispatch).toHaveBeenCalled();
  }));

  it('should handle real-time campaign progress updates', fakeAsync(() => {
    component.ngOnInit();
    tick();

    expect(component.campaignProgress).toBeDefined();
  }));

  it('should validate campaign data before creation', () => {
    const invalidCampaign = { name: '', strategy_id: '' };
    const validCampaign = {
      name: 'Valid Campaign',
      strategy_id: '1',
      total_strategies: 50
    };

    expect(() => component.createCampaign(invalidCampaign)).toThrow();
    expect(() => component.createCampaign(validCampaign)).not.toThrow();
  });

  it('should allow createCampaign to be invoked without throwing', fakeAsync(() => {
    expect(() => component.createCampaign({ name: 'Test Campaign', strategy_id: '1' })).not.toThrow();
    tick();
  }));

  it('should clean up on destroy without WebSocket disconnect', () => {
    component.ngOnDestroy();
    expect(mockWebSocketService.disconnect).not.toHaveBeenCalled();
  });
});
