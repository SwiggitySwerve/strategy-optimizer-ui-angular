import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// Shared Module
import { SharedModule } from '../../shared/shared.module';

// Components
import { RiskDashboardComponent } from './components/dashboards/risk-dashboard.component';

const routes: Routes = [
  {
    path: '',
    component: RiskDashboardComponent,
    data: { breadcrumb: 'Risk Management', icon: 'pi pi-shield' }
  }
];

@NgModule({
  imports: [
    SharedModule,
    RouterModule.forChild(routes),
    RiskDashboardComponent
  ],
  declarations: [],
  exports: [RouterModule]
})
export class RiskManagementModule { }