import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AnalyticsDashboardComponent } from './components/analytics-dashboard.component';
import { AiStrategyBuilderComponent } from './components/ai-strategy-builder/ai-strategy-builder.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    component: AnalyticsDashboardComponent,
    data: { breadcrumb: 'Analytics Dashboard', icon: 'pi pi-chart-bar' }
  },
  {
    path: 'ai-strategy',
    component: AiStrategyBuilderComponent,
    data: { breadcrumb: 'AI Strategy Builder', icon: 'pi pi-brain' }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AnalyticsRoutingModule { }
