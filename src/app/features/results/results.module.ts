import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';

// Shared Module
import { SharedModule } from '../../shared/shared.module';
import { resultsDriftFeatureKey, resultsDriftReducer } from './state/drift.reducer';
import { ResultsDriftEffects } from './state/drift.effects';

const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/results-dashboard.component').then(m => m.ResultsDashboardComponent),
    data: { breadcrumb: 'Dashboard', icon: 'pi pi-chart-line' }
  },
  {
    path: 'campaign/:campaignId',
    loadComponent: () => import('./components/results-dashboard.component').then(m => m.ResultsDashboardComponent),
    data: { breadcrumb: 'Campaign Results', icon: 'pi pi-eye' }
  },
  {
    path: 'overview',
    loadComponent: () => import('./components/results.component').then(m => m.ResultsComponent),
    data: { breadcrumb: 'Overview', icon: 'pi pi-list' }
  },
  {
    path: 'charts',
    loadComponent: () => import('./components/results-charts.component').then(m => m.ResultsChartsComponent),
    data: { breadcrumb: 'Charts', icon: 'pi pi-chart-bar' }
  }
];

@NgModule({
  imports: [
    SharedModule,
    RouterModule.forChild(routes),
    StoreModule.forFeature(resultsDriftFeatureKey, resultsDriftReducer),
    EffectsModule.forFeature([ResultsDriftEffects])
  ],
  exports: [
    RouterModule
  ]
})
export class ResultsModule { }
