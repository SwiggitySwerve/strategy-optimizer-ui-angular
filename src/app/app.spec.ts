import { provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';
import { RouterModule } from '@angular/router';
import { App } from '@app/app';
import { importProvidersFrom } from '@angular/core';
import { SharedModule } from './shared/shared.module';
import { Store } from '@ngrx/store';
import { provideAnimations } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import * as UiSelectors from './store/selectors/ui.selectors';
import * as AuthSelectors from './store/selectors/auth.selectors';
import * as StrategiesSelectors from './store/selectors/strategies.selectors';
import * as CampaignsSelectors from './store/selectors/campaigns.selectors';
import * as ResultsSelectors from './store/selectors/results.selectors';

describe('App', () => {
	beforeEach(async () => {
		// Initialize Angular testing environment for Jest
		try {
			TestBed.initTestEnvironment(BrowserDynamicTestingModule, platformBrowserDynamicTesting());
		} catch (error) {
			// Ignore error if already initialized
		}
		const mockStore = {
			dispatch: jasmine.createSpy('dispatch'),
			select: jasmine.createSpy('select').and.callFake((selector: any) => {
				if (selector === UiSelectors.selectActiveNotifications) return of([]);
				if (selector === AuthSelectors.selectUser) return of(null);
				// navigation badge selectors → numbers
				if (
					selector === StrategiesSelectors.selectStrategyNotifications ||
					selector === CampaignsSelectors.selectCampaignNotifications ||
					selector === ResultsSelectors.selectResultNotifications ||
					selector === UiSelectors.selectRiskNotifications ||
					selector === UiSelectors.selectSystemNotifications
				) {
					return of(0);
				}
				return of([]);
			})
		} as any;
		await TestBed.configureTestingModule({
			imports: [
				RouterModule.forRoot([]),
				App
			],
			providers: [
				provideZoneChangeDetection(),
				provideAnimations(),
				importProvidersFrom(SharedModule),
				{ provide: Store, useValue: mockStore }
			]
		}).compileComponents();
	});

	it('should create the app', () => {
		const fixture = TestBed.createComponent(App);
		const app = fixture.componentInstance;
		expect(app).toBeTruthy();
	});

	it('should render main navigation', () => {
		const fixture = TestBed.createComponent(App);
		fixture.detectChanges();
		const compiled = fixture.nativeElement as HTMLElement;
		expect(compiled.querySelector('app-main-navigation')).toBeTruthy();
	});
});
