import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { AiStrategyAnalysisService } from './ai-strategy/ai-strategy-analysis.service';
import { AiStrategyGenerationService } from './ai-strategy/ai-strategy-generation.service';
import { AiStrategyOptimizationService } from './ai-strategy/ai-strategy-optimization.service';
import { AiStrategyTemplateService } from './ai-strategy/ai-strategy-template.service';
import { AiStrategyValidationService } from './ai-strategy/ai-strategy-validation.service';
import {
  GeneratedStrategy,
  MarketConditions,
  MarketDataPoint,
  OptimizationGoals,
  OptimizationResult,
  PerformanceAnalysis,
  StrategyCustomizations,
  StrategyTemplate,
  StrategyValidation
} from './ai-strategy/ai-strategy.types';

@Injectable({
  providedIn: 'root'
})
export class AiStrategyService {
  constructor(
    private readonly templateService: AiStrategyTemplateService,
    private readonly generationService: AiStrategyGenerationService,
    private readonly optimizationService: AiStrategyOptimizationService,
    private readonly validationService: AiStrategyValidationService,
    private readonly analysisService: AiStrategyAnalysisService
  ) {}

  getStrategyTemplates(): Observable<StrategyTemplate[]> {
    return this.templateService.getStrategyTemplates();
  }

  getStrategyTemplatesByCategory(category: StrategyTemplate['category']): Observable<StrategyTemplate[]> {
    return this.templateService.getStrategyTemplatesByCategory(category);
  }

  getStrategyTemplateById(id: string): Observable<StrategyTemplate | null> {
    return this.templateService.getStrategyTemplateById(id);
  }

  generateStrategyFromTemplate(
    templateId: string,
    customizations?: StrategyCustomizations
  ): Observable<GeneratedStrategy> {
    return this.generationService.generateStrategyFromTemplate(templateId, customizations);
  }

  generateStrategyFromScratch(marketConditions: MarketConditions): Observable<GeneratedStrategy> {
    return this.generationService.generateStrategyFromScratch(marketConditions);
  }

  generateStrategyUsingGeneticAlgorithm(
    populationSize: number,
    generations: number,
    marketData: MarketDataPoint[]
  ): Observable<GeneratedStrategy> {
    return this.generationService.generateStrategyUsingGeneticAlgorithm(populationSize, generations, marketData);
  }

  getGeneratedStrategies(): Observable<GeneratedStrategy[]> {
    return this.generationService.getGeneratedStrategies();
  }

  optimizeStrategy(strategy: StrategyTemplate, optimizationGoals: OptimizationGoals): Observable<OptimizationResult> {
    return this.optimizationService.optimizeStrategy(strategy, optimizationGoals);
  }

  getOptimizationResults(): Observable<OptimizationResult[]> {
    return this.optimizationService.getOptimizationResults();
  }

  validateStrategy(strategy: StrategyTemplate): Observable<StrategyValidation> {
    return this.validationService.validateStrategy(strategy);
  }

  analyzeStrategyPerformance(
    strategy: StrategyTemplate,
    historicalData: MarketDataPoint[]
  ): Observable<PerformanceAnalysis> {
    return this.analysisService.analyzeStrategyPerformance(strategy, historicalData);
  }
}

export type {
  StrategyTemplate,
  StrategyParameter,
  NumberStrategyParameter,
  BooleanStrategyParameter,
  StringStrategyParameter,
  SelectStrategyParameter,
  StrategyNode,
  StrategyConnection,
  GeneratedStrategy,
  OptimizationGoals,
  OptimizationResult,
  StrategyImprovement,
  OptimizationPerformance,
  OptimizedParameter,
  StrategyPerformancePrediction,
  MarketConditions,
  MarketDataPoint,
  StrategyValidation,
  ValidationIssue,
  RiskAssessment,
  RiskFactor,
  PerformanceAnalysis,
  BacktestResults,
  RiskMetrics,
  RobustnessAnalysis,
  MarketConditionAnalysis,
  StrategyCustomizations,
  StrategyGenerationMethod,
  StrategyParameterType,
  StrategyParameterValue,
  StrategyCategory,
  StrategyComplexity,
  StrategyRiskLevel,
  StrategyTemplateProvider
} from './ai-strategy/ai-strategy.types';

