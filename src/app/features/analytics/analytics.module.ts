import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnalyticsRoutingModule } from './analytics-routing.module';

// Components
import { AnalyticsDashboardComponent } from './components/analytics-dashboard.component';
import { AiStrategyBuilderComponent } from './components/ai-strategy-builder/ai-strategy-builder.component';

// Services
import { AnalyticsService } from '../../core/services/analytics.service';
import { AiStrategyService } from '../../core/services/ai-strategy.service';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    AnalyticsRoutingModule,
    AnalyticsDashboardComponent,
    AiStrategyBuilderComponent
  ],
  providers: [
    AnalyticsService,
    AiStrategyService
  ]
})
export class AnalyticsModule { }
