import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';

import {
  AiStrategyService,
  GeneratedStrategy,
  OptimizationGoals,
  OptimizationResult,
  StrategyTemplate
} from '../../../../core/services/ai-strategy.service';
import { MarketDataPoint, StrategyGenerationRequest } from './ai-strategy-builder.types';
import { GeneratedStrategiesListComponent } from './generated-strategies-list.component';
import { OptimizationResultsDialogComponent } from './optimization-results-dialog.component';
import { StrategyDetailsComponent } from './strategy-details.component';
import { StrategyGenerationFormComponent } from './strategy-generation-form.component';

@Component({
  selector: 'app-ai-strategy-builder',
  standalone: true,
  imports: [
    CommonModule,
    StrategyGenerationFormComponent,
    GeneratedStrategiesListComponent,
    StrategyDetailsComponent,
    OptimizationResultsDialogComponent
  ],
  templateUrl: './ai-strategy-builder.component.html',
  styleUrls: ['./ai-strategy-builder.component.css']
})
export class AiStrategyBuilderComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();

  isGenerating = false;
  generationProgress = 0;
  generationStatus = '';

  availableTemplates: StrategyTemplate[] = [];
  generatedStrategies: GeneratedStrategy[] = [];
  selectedStrategy: GeneratedStrategy | null = null;

  showOptimizationDialog = false;
  optimizationResult: OptimizationResult | null = null;

  constructor(private readonly aiStrategyService: AiStrategyService) {}

  ngOnInit(): void {
    this.loadTemplates();
    this.loadGeneratedStrategies();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  generateStrategy(request: StrategyGenerationRequest): void {
    const progressInterval = this.startGenerationProgress();

    switch (request.method) {
      case 'template':
        if (!request.templateId) {
          this.handleGenerationFailure(progressInterval, 'Please select a template to generate a strategy.');
          return;
        }
        this.aiStrategyService
          .generateStrategyFromTemplate(request.templateId)
          .pipe(takeUntil(this.destroy$))
          .subscribe(strategy =>
            this.handleGenerationSuccess(progressInterval, 'Strategy generated successfully!', strategy)
          );
        break;

      case 'genetic': {
        const marketData = this.generateSampleMarketData();
        this.aiStrategyService
          .generateStrategyUsingGeneticAlgorithm(50, 100, marketData)
          .pipe(takeUntil(this.destroy$))
          .subscribe(strategy =>
            this.handleGenerationSuccess(progressInterval, 'Genetic algorithm completed!', strategy)
          );
        break;
      }

      case 'ml': {
        const marketConditions = {
          volatility: request.volatility,
          trend: request.trend,
          marketCap: 'large' as const,
          sector: 'technology',
          timeframe: 'daily'
        };
        this.aiStrategyService
          .generateStrategyFromScratch(marketConditions)
          .pipe(takeUntil(this.destroy$))
          .subscribe(strategy =>
            this.handleGenerationSuccess(progressInterval, 'ML strategy generated!', strategy)
          );
        break;
      }

      default:
        this.handleGenerationFailure(progressInterval, 'Strategy generation method not implemented yet.');
        break;
    }
  }

  selectStrategy(strategy: GeneratedStrategy): void {
    this.selectedStrategy = strategy;
  }

  optimizeStrategy(): void {
    if (!this.selectedStrategy) {
      return;
    }

    const optimizationGoals: OptimizationGoals = {
      maximizeReturn: true,
      minimizeRisk: true,
      maximizeSharpeRatio: true,
      ensureRobustness: true,
      targetRiskLevel: 'medium'
    };

    this.aiStrategyService
      .optimizeStrategy(this.selectedStrategy.strategy, optimizationGoals)
      .pipe(takeUntil(this.destroy$))
      .subscribe(result => {
        this.optimizationResult = result;
        this.showOptimizationDialog = true;
      });
  }

  validateStrategy(): void {
    if (!this.selectedStrategy) {
      return;
    }

    this.aiStrategyService
      .validateStrategy(this.selectedStrategy.strategy)
      .pipe(takeUntil(this.destroy$))
      .subscribe(validation => {
        console.log('Strategy validation:', validation);
      });
  }

  saveStrategy(): void {
    if (!this.selectedStrategy) {
      return;
    }

    console.log('Saving strategy:', this.selectedStrategy);
  }

  clearSelectedStrategy(): void {
    this.selectedStrategy = null;
  }

  private loadTemplates(): void {
    this.aiStrategyService
      .getStrategyTemplates()
      .pipe(takeUntil(this.destroy$))
      .subscribe(templates => {
        this.availableTemplates = templates;
      });
  }

  private loadGeneratedStrategies(): void {
    this.aiStrategyService
      .getGeneratedStrategies()
      .pipe(takeUntil(this.destroy$))
      .subscribe(strategies => {
        this.generatedStrategies = strategies;
      });
  }

  private startGenerationProgress(): ReturnType<typeof setInterval> {
    this.isGenerating = true;
    this.generationProgress = 0;
    this.generationStatus = 'Initializing strategy generation...';

    return setInterval(() => {
      this.generationProgress = Math.min(90, this.generationProgress + Math.random() * 15);
    }, 200);
  }

  private handleGenerationSuccess(
    progressInterval: ReturnType<typeof setInterval>,
    status: string,
    strategy: GeneratedStrategy
  ): void {
    clearInterval(progressInterval);
    this.isGenerating = false;
    this.generationProgress = 100;
    this.generationStatus = status;
    this.selectedStrategy = strategy;

    setTimeout(() => {
      this.generationProgress = 0;
      this.generationStatus = '';
    }, 2000);
  }

  private handleGenerationFailure(progressInterval: ReturnType<typeof setInterval>, status: string): void {
    clearInterval(progressInterval);
    this.isGenerating = false;
    this.generationProgress = 0;
    this.generationStatus = status;

    setTimeout(() => {
      this.generationStatus = '';
    }, 2000);
  }

  private generateSampleMarketData(): MarketDataPoint[] {
    const data: MarketDataPoint[] = [];
    let price = 100;

    for (let index = 0; index < 1000; index++) {
      price *= 1 + (Math.random() - 0.5) * 0.02;
      data.push({
        date: new Date(Date.now() - (1000 - index) * 24 * 60 * 60 * 1000),
        price,
        volume: Math.floor(Math.random() * 1_000_000) + 100_000
      });
    }

    return data;
  }
}
