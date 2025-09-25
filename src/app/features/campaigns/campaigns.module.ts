import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// Components
import { CampaignsComponent } from './components/campaigns.component';
import { CampaignWizardComponent } from './components/wizard/campaign-wizard.component';

// Shared Module
import { SharedModule } from '../../shared/shared.module';

const routes: Routes = [
  {
    path: '',
    component: CampaignsComponent,
    data: { breadcrumb: 'All Campaigns', icon: 'pi pi-list' }
  },
  {
    path: 'new',
    component: CampaignWizardComponent,
    data: { breadcrumb: 'New Campaign', icon: 'pi pi-plus' }
  },
  {
    path: 'new/:strategyId',
    component: CampaignWizardComponent,
    data: { breadcrumb: 'New Campaign', icon: 'pi pi-plus' }
  },
  {
    path: ':id',
    component: CampaignsComponent,
    data: { breadcrumb: 'Campaign Details', icon: 'pi pi-eye' }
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
export class CampaignsModule { }
