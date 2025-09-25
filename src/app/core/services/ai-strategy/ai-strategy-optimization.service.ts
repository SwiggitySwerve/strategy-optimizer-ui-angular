import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';

import {
  NumberStrategyParameter,
  OptimizationGoals,
  OptimizationResult,
  OptimizedParameter,
  StrategyImprovement,
  StrategyTemplate
} from './ai-strategy.types';

@Injectable({
  providedIn: 'root'
})
export class AiStrategyOptimizationService {
  private readonly optimizationResults$ = new BehaviorSubject<OptimizationResult[]>([]);

  getOptimizationResults(): Observable<OptimizationResult[]> {
    return this.optimizationResults$.asObservable();
  }

  optimizeStrategy(strategy: StrategyTemplate, goals: OptimizationGoals): Observable<OptimizationResult> {
    const optimizedStrategy = this.optimizeStrategyParameters(strategy, goals);
    const result: OptimizationResult = {
      originalStrategy: strategy,
      optimizedStrategy,
      improvements: this.analyzeImprovements(strategy, optimizedStrategy),
      performance: {
        originalScore: this.scoreStrategy(strategy),
        optimizedScore: this.scoreStrategy(optimizedStrategy),
        improvement: this.calculateImprovement(strategy, optimizedStrategy),
        stability: this.assessStability(goals),
        robustness: this.assessRobustness(goals)
      },
      parameters: this.getOptimizedParameters(strategy, optimizedStrategy)
    };

    this.optimizationResults$.next([...this.optimizationResults$.value, result]);
    return of(result);
  }

  private optimizeStrategyParameters(strategy: StrategyTemplate, goals: OptimizationGoals): StrategyTemplate {
    return {
      ...strategy,
      parameters: strategy.parameters.map(parameter => {
        if (parameter.type !== 'number') {
          return { ...parameter };
        }

        const optimizedValue = this.findOptimalParameterValue(parameter, goals);
        return { ...parameter, defaultValue: optimizedValue };
      })
    };
  }

  private findOptimalParameterValue(parameter: NumberStrategyParameter, goals: OptimizationGoals): number {
    const baseline = parameter.defaultValue;
    const optimizationRange = (parameter.max - parameter.min) * 0.1;
    const directionalBias = goals.maximizeReturn ? 1 : goals.minimizeRisk ? -1 : 0;
    const adjustedValue = baseline + directionalBias * optimizationRange * 0.5;
    const randomizedAdjustment = (Math.random() - 0.5) * optimizationRange;

    return Math.max(parameter.min, Math.min(parameter.max, adjustedValue + randomizedAdjustment));
  }

  private analyzeImprovements(original: StrategyTemplate, optimized: StrategyTemplate): StrategyImprovement[] {
    return original.parameters.reduce<StrategyImprovement[]>((improvements, originalParameter) => {
      const optimizedParameter = optimized.parameters.find(parameter => parameter.name === originalParameter.name);
      if (!optimizedParameter || optimizedParameter.defaultValue === originalParameter.defaultValue) {
        return improvements;
      }

      improvements.push({
        type: 'parameter',
        description: `Optimized ${originalParameter.name} from ${originalParameter.defaultValue} to ${optimizedParameter.defaultValue}`,
        impact: Number((Math.random() * 15).toFixed(2)),
        confidence: Number((0.8 + Math.random() * 0.2).toFixed(2))
      });

      return improvements;
    }, []);
  }

  private scoreStrategy(strategy: StrategyTemplate): number {
    const returnScore = strategy.expectedReturn * 50;
    const riskScore = strategy.riskLevel === 'low' ? 30 : strategy.riskLevel === 'medium' ? 20 : 10;
    const complexityScore = strategy.complexity === 'medium' ? 20 : strategy.complexity === 'simple' ? 15 : 10;

    return Number((returnScore + riskScore + complexityScore).toFixed(2));
  }

  private calculateImprovement(original: StrategyTemplate, optimized: StrategyTemplate): number {
    const originalScore = this.scoreStrategy(original);
    const optimizedScore = this.scoreStrategy(optimized);

    if (originalScore === 0) {
      return 0;
    }

    return Number((((optimizedScore - originalScore) / originalScore) * 100).toFixed(2));
  }

  private assessStability(goals: OptimizationGoals): number {
    const baseStability = goals.ensureRobustness ? 0.85 : 0.75;
    return Number((baseStability + Math.random() * 0.1).toFixed(2));
  }

  private assessRobustness(goals: OptimizationGoals): number {
    const baseRobustness = goals.minimizeRisk ? 0.8 : 0.7;
    return Number((baseRobustness + Math.random() * 0.15).toFixed(2));
  }

  private getOptimizedParameters(original: StrategyTemplate, optimized: StrategyTemplate): OptimizedParameter[] {
    return original.parameters.map(originalParameter => {
      const optimizedParameter = optimized.parameters.find(parameter => parameter.name === originalParameter.name);
      const optimizedValue = optimizedParameter?.defaultValue ?? originalParameter.defaultValue;
      const improvement =
        optimizedParameter && optimizedParameter.defaultValue !== originalParameter.defaultValue
          ? Number((Math.random() * 20).toFixed(2))
          : 0;

      return {
        name: originalParameter.name,
        originalValue: originalParameter.defaultValue,
        optimizedValue,
        improvement
      };
    });
  }
}

