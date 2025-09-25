
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { CommonModule, AsyncPipe } from '@angular/common';

import * as CampaignsActions from '../../../store/actions/campaigns.actions';
import * as CampaignsSelectors from '../../../store/selectors/campaigns.selectors';
import { AppState } from '../../../store/app.state';
import { SharedModule } from '../../../shared/shared.module';

@Component({
  selector: 'app-campaigns',
  standalone: true,
  imports: [
    CommonModule,
    AsyncPipe,
    SharedModule
  ],
  template: `
    <div class="min-h-screen bg-trading-gray-50">
      <!-- Header -->
      <header class="bg-white shadow-sm border-b border-trading-gray-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between items-center py-4">
            <div class="flex items-center">
              <h1 class="text-2xl font-bold text-trading-gray-900">Optimization Campaigns</h1>
            </div>
            <div class="flex items-center space-x-4">
              <div *ngIf="isLoading$ | async" class="animate-spin rounded-full h-6 w-6 border-b-2 border-bull-600"></div>
              <p-button label="New Campaign" icon="pi pi-plus" styleClass="p-button-primary" routerLink="/campaigns/new"></p-button>
            </div>
          </div>
        </div>
      </header>

      <!-- Main Content -->
      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Stats Cards -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <p-card class="w-full">
            <ng-template pTemplate="header">
              <div class="p-4 bg-bull-50">
                <i class="pi pi-chart-line text-2xl text-bull-600"></i>
              </div>
            </ng-template>
            <ng-template pTemplate="content">
              <div class="text-center">
                <h3 class="text-3xl font-bold text-trading-gray-900 mb-2">{{ (campaignsStatus$ | async)?.total || 0 }}</h3>
                <p class="text-sm text-trading-gray-600">Total Campaigns</p>
              </div>
            </ng-template>
          </p-card>

          <p-card class="w-full">
            <ng-template pTemplate="header">
              <div class="p-4 bg-bull-50">
                <i class="pi pi-bolt text-2xl text-bull-600"></i>
              </div>
            </ng-template>
            <ng-template pTemplate="content">
              <div class="text-center">
                <h3 class="text-3xl font-bold text-bull-600 mb-2">{{ (campaignsStatus$ | async)?.activeCount || 0 }}</h3>
                <p class="text-sm text-trading-gray-600">Active Campaigns</p>
              </div>
            </ng-template>
          </p-card>

          <p-card class="w-full">
            <ng-template pTemplate="header">
              <div class="p-4 bg-bull-50">
                <i class="pi pi-check-circle text-2xl text-bull-600"></i>
              </div>
            </ng-template>
            <ng-template pTemplate="content">
              <div class="text-center">
                <h3 class="text-3xl font-bold text-trading-gray-900 mb-2">{{ completedTodayCount }}</h3>
                <p class="text-sm text-trading-gray-600">Completed Today</p>
              </div>
            </ng-template>
          </p-card>
        </div>

        <!-- Campaigns DataTable -->
        <p-card>
          <ng-template pTemplate="header">
            <div class="flex justify-between items-center p-4">
              <div>
                <h3 class="text-lg font-medium text-trading-gray-900">Campaigns</h3>
                <p class="text-sm text-trading-gray-600">Manage your optimization campaigns</p>
              </div>
              <p-button label="Export" icon="pi pi-download" styleClass="p-button-secondary"></p-button>
            </div>
          </ng-template>

          <ng-template pTemplate="content">
            <p-table
              [value]="(campaigns$ | async) || []"
              [loading]="isLoading$ | async"
              [paginator]="true"
              [rows]="10"

              sortMode="multiple"
              styleClass="p-datatable-sm"
            >
              <ng-template pTemplate="header">
                <tr>
                  <th pSortableColumn="name">
                    Campaign
                    <p-sortIcon field="name"></p-sortIcon>
                  </th>
                  <th pSortableColumn="status">
                    Status
                    <p-sortIcon field="status"></p-sortIcon>
                  </th>
                  <th pSortableColumn="progress">
                    Progress
                    <p-sortIcon field="progress"></p-sortIcon>
                  </th>
                  <th pSortableColumn="created_at">
                    Created
                    <p-sortIcon field="created_at"></p-sortIcon>
                  </th>
                  <th>Actions</th>
                </tr>
              </ng-template>

              <ng-template pTemplate="body" let-campaign>
                <tr>
                  <td>
                    <div class="flex items-center">
                      <i class="pi pi-chart-line text-bull-600 mr-3"></i>
                      <div>
                        <div class="font-medium text-trading-gray-900">{{ campaign.name }}</div>
                        <div class="text-sm text-trading-gray-600">{{ campaign.description }}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <p-tag
                      [value]="campaign.status"
                      [severity]="getStatusSeverity(campaign.status)"
                    ></p-tag>
                  </td>
                  <td>
                    <div class="flex items-center space-x-2">
                      <p-progressBar [value]="campaign.progress" styleClass="w-20"></p-progressBar>
                      <span class="text-sm text-trading-gray-600">{{ campaign.progress }}%</span>
                    </div>
                  </td>
                  <td>
                    <span class="text-sm text-trading-gray-600">{{ campaign.created_at | formatDate:'short' }}</span>
                  </td>
                  <td>
                    <div class="flex space-x-2">
                      <p-button icon="pi pi-eye" styleClass="p-button-text p-button-sm" pTooltip="View Details"></p-button>
                      <p-button icon="pi pi-pencil" styleClass="p-button-text p-button-sm" pTooltip="Edit"></p-button>
                      <p-button
                        *ngIf="campaign.status === 'running'"
                        icon="pi pi-stop"
                        styleClass="p-button-text p-button-sm p-button-danger"
                        pTooltip="Stop Campaign"
                      ></p-button>
                    </div>
                  </td>
                </tr>
              </ng-template>

              <ng-template pTemplate="emptymessage">
                <tr>
                  <td colspan="5" class="text-center py-8">
                    <div class="text-trading-gray-500">
                      <i class="pi pi-info-circle text-2xl mb-2"></i>
                      <p class="mt-2">No campaigns found. Create your first optimization campaign to get started.</p>
                    </div>
                  </td>
                </tr>
              </ng-template>

              <ng-template pTemplate="loadingbody">
                <tr>
                  <td colspan="5" class="text-center py-4">
                    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-bull-600"></div>
                  </td>
                </tr>
              </ng-template>
            </p-table>
          </ng-template>
        </p-card>
      </main>
    </div>
  `,
  styles: [`/* Campaigns component styles */`]
})
export class CampaignsComponent implements OnInit, OnDestroy {
  private store = inject(Store<AppState>);
  private route = inject(ActivatedRoute);

  campaigns$ = this.store.select(CampaignsSelectors.selectCampaigns);
  campaignsStatus$ = this.store.select(CampaignsSelectors.selectCampaignsStatus);
  isLoading$ = this.store.select(CampaignsSelectors.selectIsLoading);
  campaignProgress: any = { progress: 0 };
  completedTodayCount = 0;

  ngOnInit(): void {
    // Load campaigns on component initialization
    this.store.dispatch(CampaignsActions.loadCampaigns({}));

    // Calculate completed today count (mock data for now)
    this.completedTodayCount = 3;
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warning' | 'danger' | 'secondary' {
    switch (status) {
      case 'running':
        return 'info';
      case 'completed':
        return 'success';
      case 'failed':
        return 'danger';
      case 'cancelled':
        return 'warning';
      default:
        return 'secondary';
    }
  }

  // Test helper methods
  createCampaign(data: { name: string; strategy_id: string; total_strategies?: number; description?: string }): void {
    if (!data?.name || !data?.strategy_id) {
      throw new Error('Invalid campaign');
    }
    this.store.dispatch(CampaignsActions.createCampaign({ campaign: data }));
  }

  startCampaign(campaignId: string): void {
    this.store.dispatch(CampaignsActions.startCampaign({ campaignId }));
  }

  stopCampaign(campaignId: string): void {
    this.store.dispatch(CampaignsActions.stopCampaign({ campaignId }));
  }

  loadCampaignResults(campaignId: string): void {
    this.store.dispatch(CampaignsActions.loadCampaignResults({ campaignId }));
  }

  ngOnDestroy(): void {
    // Component cleanup if needed
    // No specific cleanup needed for this component
    // Method required by OnDestroy interface
    return; // Explicit return to satisfy linter
  }
}
