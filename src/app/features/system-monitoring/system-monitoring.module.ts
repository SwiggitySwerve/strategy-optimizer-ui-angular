import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// Shared Module
import { SharedModule } from '../../shared/shared.module';

// Components
import { SystemDashboardComponent } from './components/dashboards/system-dashboard.component';

const routes: Routes = [
  {
    path: '',
    component: SystemDashboardComponent,
    data: { breadcrumb: 'System Monitoring', icon: 'pi pi-desktop' }
  }
];

@NgModule({
  imports: [
    SharedModule,
    RouterModule.forChild(routes)
  ],
  exports: [
    RouterModule
  ]
})
export class SystemMonitoringModule { }