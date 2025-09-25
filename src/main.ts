import 'zone.js';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient, withInterceptorsFromDi, HTTP_INTERCEPTORS } from '@angular/common/http';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { provideRouterStore, routerReducer } from '@ngrx/router-store';
import { isDevMode } from '@angular/core';
import { AuthEffects } from './app/store/effects/auth.effects';
import { StrategiesEffects } from './app/store/effects/strategies.effects';
import { CampaignsEffects } from './app/store/effects/campaigns.effects';
import { ResultsEffects } from './app/store/effects/results.effects';
import { App } from './app/app';
import { provideRouter } from '@angular/router';
import { routes } from './app/app-routing-module';
import { appReducer } from './app/store/app.reducer';
import { AuthInterceptor } from './app/core/interceptors/auth.interceptor';
import { ErrorInterceptor } from './app/core/interceptors/error.interceptor';
import { API_URL, WS_URL } from './app/core/tokens';
import { environment } from './environments/environment';


bootstrapApplication(App, {
	providers: [
		provideAnimations(),
		provideHttpClient(withInterceptorsFromDi()),
		provideStore(appReducer),
		provideRouterStore(),
		provideEffects(AuthEffects, StrategiesEffects, CampaignsEffects, ResultsEffects),
		provideStoreDevtools({
			maxAge: 25,
			logOnly: !isDevMode()
		}),
		{ provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
		{ provide: HTTP_INTERCEPTORS, useClass: ErrorInterceptor, multi: true },
		{ provide: API_URL, useValue: environment.apiUrl },
		{ provide: WS_URL, useValue: environment.wsUrl },
		provideRouter(routes)
	]
}).catch(err => console.error(err));
