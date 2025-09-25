import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'health',
    loadComponent: () => import('./health.component').then(c => c.HealthComponent)
  },
  {
    path: 'test-api',
    loadComponent: () => import('./test-api.component').then(c => c.TestApiComponent)
  },
  {
    path: 'login',
    loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthModule),
    data: { preload: false }
  },
  {
    path: 'dashboard',
    loadChildren: () => import('./features/dashboard/dashboard.module').then(m => m.DashboardModule),
    data: { preload: true, preloadDelay: 0, breadcrumb: 'Dashboard', icon: 'pi pi-home' }
  },
  {
    path: 'strategies',
    loadChildren: () => import('./features/strategy-builder/strategy-builder.module').then(m => m.StrategyBuilderModule),
    data: { preload: true, preloadDelay: 2000, breadcrumb: 'Strategies', icon: 'pi pi-sitemap' }
  },
  {
    path: 'campaigns',
    loadChildren: () => import('./features/campaigns/campaigns.module').then(m => m.CampaignsModule),
    data: { preload: true, preloadDelay: 3000, breadcrumb: 'Campaigns', icon: 'pi pi-rocket' }
  },
  {
    path: 'results',
    loadChildren: () => import('./features/results/results.module').then(m => m.ResultsModule),
    data: { preload: true, preloadDelay: 4000, breadcrumb: 'Results', icon: 'pi pi-chart-bar' }
  },
  {
    path: 'analytics',
    loadChildren: () => import('./features/analytics/analytics.module').then(m => m.AnalyticsModule),
    data: { preload: true, preloadDelay: 5000, breadcrumb: 'Analytics & AI', icon: 'pi pi-brain' }
  },
  {
    path: 'risk',
    loadChildren: () => import('./features/risk-management/risk-management.module').then(m => m.RiskManagementModule),
    data: { preload: true, preloadDelay: 1000, breadcrumb: 'Risk Management', icon: 'pi pi-shield' }
  },
  {
    path: 'monitoring',
    loadChildren: () => import('./features/system-monitoring/system-monitoring.module').then(m => m.SystemMonitoringModule),
    data: { preload: true, preloadDelay: 1000, breadcrumb: 'System Monitoring', icon: 'pi pi-desktop' }
  },
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: '/dashboard'
  }
];
