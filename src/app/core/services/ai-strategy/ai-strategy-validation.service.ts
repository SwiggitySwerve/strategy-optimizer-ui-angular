import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import {
  RiskAssessment,
  RiskFactor,
  StrategyTemplate,
  StrategyValidation,
  ValidationIssue
} from './ai-strategy.types';

@Injectable({
  providedIn: 'root'
})
export class AiStrategyValidationService {
  validateStrategy(strategy: StrategyTemplate): Observable<StrategyValidation> {
    const issues = this.identifyIssues(strategy);
    const validation: StrategyValidation = {
      strategyId: strategy.id,
      isValid: issues.length === 0,
      score: this.calculateScore(strategy),
      issues,
      recommendations: this.generateRecommendations(strategy),
      riskAssessment: this.assessStrategyRisk(strategy)
    };

    return of(validation);
  }

  private identifyIssues(strategy: StrategyTemplate): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    strategy.parameters.forEach(parameter => {
      if (parameter.type === 'number' && (parameter.defaultValue < parameter.min || parameter.defaultValue > parameter.max)) {
        issues.push({
          severity: 'high',
          type: 'parameter',
          message: `${parameter.name} value ${parameter.defaultValue} is outside valid range [${parameter.min}, ${parameter.max}]`,
          suggestion: `Adjust ${parameter.name} to be within the valid range`
        });
      }
    });

    if (strategy.complexity === 'complex' && strategy.riskLevel === 'high') {
      issues.push({
        severity: 'medium',
        type: 'risk',
        message: 'High complexity combined with high risk level may lead to overfitting',
        suggestion: 'Consider simplifying the strategy or reducing risk parameters'
      });
    }

    return issues;
  }

  private generateRecommendations(strategy: StrategyTemplate): string[] {
    const recommendations: string[] = [];

    if (strategy.complexity === 'simple') {
      recommendations.push('Consider adding more sophisticated indicators for better signal quality.');
    }

    if (strategy.riskLevel === 'high') {
      recommendations.push('Implement additional risk management measures to mitigate drawdowns.');
    }

    if (strategy.expectedReturn < 0.1) {
      recommendations.push('Strategy may benefit from parameter optimization to improve expected return.');
    }

    if (strategy.parameters.length === 0) {
      recommendations.push('Define strategy parameters to support optimization and validation workflows.');
    }

    return recommendations;
  }

  private assessStrategyRisk(strategy: StrategyTemplate): RiskAssessment {
    const riskFactors: RiskFactor[] = [
      {
        factor: 'Parameter Sensitivity',
        level: strategy.complexity === 'complex' ? 'high' : 'medium',
        description: 'Strategy performance sensitivity to parameter changes'
      },
      {
        factor: 'Market Condition Dependency',
        level: strategy.category === 'trend' ? 'high' : 'medium',
        description: 'Strategy dependency on specific market conditions'
      },
      {
        factor: 'Overfitting Risk',
        level: strategy.complexity === 'complex' ? 'high' : 'low',
        description: 'Risk of strategy performing well in backtest but poorly in live trading'
      }
    ];

    const overallRisk: RiskAssessment['overallRisk'] =
      strategy.riskLevel === 'high' || strategy.complexity === 'complex'
        ? 'high'
        : strategy.riskLevel === 'medium'
        ? 'medium'
        : 'low';

    const mitigationStrategies = [
      'Implement walk-forward analysis for parameter optimization',
      'Use multiple market conditions for validation',
      'Apply risk management overlays',
      'Schedule regular strategy reviews and adjustments'
    ];

    return {
      overallRisk,
      riskFactors,
      mitigationStrategies
    };
  }

  private calculateScore(strategy: StrategyTemplate): number {
    const returnScore = strategy.expectedReturn * 50;
    const riskScore = strategy.riskLevel === 'low' ? 30 : strategy.riskLevel === 'medium' ? 20 : 10;
    const complexityScore = strategy.complexity === 'medium' ? 20 : strategy.complexity === 'simple' ? 15 : 10;

    return Number((returnScore + riskScore + complexityScore).toFixed(2));
  }
}

