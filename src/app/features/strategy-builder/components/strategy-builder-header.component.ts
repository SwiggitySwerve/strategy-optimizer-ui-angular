import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../shared/shared.module';

export interface StrategyInfo {
  name: string;
  description?: string;
}

export interface HeaderActions {
  onSaveDraft: () => void;
  onCreateCampaign: () => void;
  onPublishStrategy: () => void;
}

@Component({
  selector: 'app-strategy-builder-header',
  standalone: true,
  imports: [CommonModule, SharedModule],
  template: `
    <header class="builder-header">
      <div class="header-content">
        <div class="header-left">
          <div class="header-breadcrumb">
            <i class="pi pi-home"></i>
            <span>Strategy Builder</span>
            <span *ngIf="strategy">/ {{ strategy.name }}</span>
          </div>
          <div class="header-strategy-info" *ngIf="strategy">
            <h1>{{ strategy.name }}</h1>
            <p *ngIf="strategy.description">{{ strategy.description }}</p>
          </div>
        </div>

        <div class="header-actions">
          <div *ngIf="isLoading" class="loading-indicator">
            <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
            <span>Saving...</span>
          </div>

          <p-button
            label="Save Draft"
            icon="pi pi-save"
            styleClass="p-button-secondary p-button-sm"
            (onClick)="onSaveDraft()"
          ></p-button>

          <p-button
            label="Create Campaign"
            icon="pi pi-rocket"
            styleClass="p-button-success p-button-sm"
            (onClick)="onCreateCampaign()"
          ></p-button>

          <p-button
            label="Publish Strategy"
            icon="pi pi-upload"
            styleClass="p-button-primary p-button-sm"
            (onClick)="onPublishStrategy()"
          ></p-button>
        </div>
      </div>
    </header>
  `,
  styleUrls: ['./strategy-builder-header.component.css']
})
export class StrategyBuilderHeaderComponent {
  @Input() strategy?: StrategyInfo;
  @Input() isLoading = false;
  @Output() saveDraft = new EventEmitter<void>();
  @Output() createCampaign = new EventEmitter<void>();
  @Output() publishStrategy = new EventEmitter<void>();

  onSaveDraft(): void {
    this.saveDraft.emit();
  }

  onCreateCampaign(): void {
    this.createCampaign.emit();
  }

  onPublishStrategy(): void {
    this.publishStrategy.emit();
  }
}
