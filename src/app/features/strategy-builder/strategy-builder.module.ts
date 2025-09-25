import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UnsavedChangesGuard } from '../../core/guards/unsaved-changes.guard';

// Shared Module
import { SharedModule } from '../../shared/shared.module';

// Components
import { BacktestingInterfaceComponent } from './components/backtesting-interface.component';
import { StrategiesDirectoryComponent } from './components/strategies-directory.component';
import { StrategiesResolver } from './resolvers/strategies.resolver';

const routes: Routes = [
          {
          path: '',
          loadComponent: () => import('./components/strategies-directory.component').then(m => m.StrategiesDirectoryComponent),
          data: { breadcrumb: 'Strategies', icon: 'pi pi-sitemap' }
        },
  {
    path: 'new',
    loadComponent: () => import('./components/strategy-builder.component').then(m => m.StrategyBuilderComponent),
    data: { breadcrumb: 'New Strategy', icon: 'pi pi-plus' }
  },
  {
    path: ':id',
    loadComponent: () => import('./components/strategy-builder.component').then(m => m.StrategyBuilderComponent),
    data: { breadcrumb: 'Strategy Builder', icon: 'pi pi-sitemap' },
    canDeactivate: [UnsavedChangesGuard]
  },
  {
    path: ':id/builder',
    loadComponent: () => import('./components/strategy-builder.component').then(m => m.StrategyBuilderComponent),
    data: { breadcrumb: 'Strategy Builder', icon: 'pi pi-sitemap' },
    canDeactivate: [UnsavedChangesGuard]
  },
  {
    path: ':id/backtest',
    loadComponent: () => import('./components/backtesting-interface.component').then(m => m.BacktestingInterfaceComponent),
    data: { breadcrumb: 'Strategy Backtesting', icon: 'pi pi-chart-line' }
  },
  {
    path: 'backtest',
    loadComponent: () => import('./components/backtesting-interface.component').then(m => m.BacktestingInterfaceComponent),
    data: { breadcrumb: 'Strategy Backtesting', icon: 'pi pi-chart-line' }
  }
];

@NgModule({
  imports: [
    SharedModule,
    RouterModule.forChild(routes),
    BacktestingInterfaceComponent
  ],
  declarations: [],
  exports: [
    RouterModule
  ]
})
export class StrategyBuilderModule { }
