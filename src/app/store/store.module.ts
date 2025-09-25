import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';

// Reducers
import { authReducer } from './reducers/auth.reducer';
import { strategiesReducer } from './reducers/strategies.reducer';
import { campaignsReducer } from './reducers/campaigns.reducer';
import { resultsReducer } from './reducers/results.reducer';
import { uiReducer } from './reducers/ui.reducer';
import { dashboardReducer } from './reducers/dashboard.reducer';
import { catalogReducer } from './reducers/catalog.reducer';

// Effects
import { AuthEffects } from './effects/auth.effects';
import { StrategiesEffects } from './effects/strategies.effects';
import { CampaignsEffects } from './effects/campaigns.effects';
import { ResultsEffects } from './effects/results.effects';
import { CatalogEffects } from './effects/catalog.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forRoot({
      auth: authReducer,
      strategies: strategiesReducer,
      campaigns: campaignsReducer,
      results: resultsReducer,
      ui: uiReducer,
      dashboard: dashboardReducer,
      catalog: catalogReducer
    }, {
      runtimeChecks: {
        strictStateImmutability: true,
        strictActionImmutability: true,
        strictStateSerializability: true,
        strictActionSerializability: true,
        strictActionWithinNgZone: true,
        strictActionTypeUniqueness: true,
      }
    }),
    EffectsModule.forRoot([
      AuthEffects,
      StrategiesEffects,
      CampaignsEffects,
      ResultsEffects,
      CatalogEffects
    ]),
    StoreRouterConnectingModule.forRoot({
      stateKey: 'router'
    }),
    StoreDevtoolsModule.instrument({
      maxAge: 25,
      logOnly: false,
      autoPause: true,
      trace: false,
      traceLimit: 75,
      connectInZone: true
    })
  ],
  exports: [
    StoreModule,
    EffectsModule,
    StoreRouterConnectingModule,
    StoreDevtoolsModule
  ]
})
export class AppStoreModule { }
