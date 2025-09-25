import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { BehaviorSubject, Observable } from 'rxjs';
import { AppState } from '../../../store/app.state';
import * as UiActions from '../../../store/actions/ui.actions';
import { RiskAlert, ComplianceRule, PositionRisk, PortfolioRisk, RiskLimits } from './risk-management.types';

@Injectable({ providedIn: 'root' })
export class OperationalRiskService {
  private store = inject(Store<AppState>);
  private riskAlerts$ = new BehaviorSubject<RiskAlert[]>([]);
  private complianceRules$ = new BehaviorSubject<ComplianceRule[]>([]);

  readonly riskAlerts = this.riskAlerts$.asObservable();
  readonly complianceRules = this.complianceRules$.asObservable();

  constructor() {
    this.loadComplianceRules();
  }

  /**
   * Check compliance with trading rules
   */
  checkCompliance(
    positions: PositionRisk[], 
    portfolio: PortfolioRisk | null, 
    limits: RiskLimits
  ): void {
    const rules = this.complianceRules$.value.filter(r => r.enabled);

    rules.forEach(rule => {
      const violations = this.evaluateComplianceRule(rule, positions, portfolio, limits);
      
      if (violations.length > 0) {
        this.createComplianceAlert(rule, violations);
        this.executeComplianceActions(rule, violations);
      }
    });
  }

  /**
   * Evaluate a compliance rule
   */
  private evaluateComplianceRule(
    rule: ComplianceRule, 
    positions: PositionRisk[], 
    portfolio: PortfolioRisk | null, 
    limits: RiskLimits
  ): string[] {
    const violations: string[] = [];

    rule.conditions.forEach(condition => {
      let value: any;
      let threshold: any;

      // Get the field value based on condition
      switch (condition.field) {
        case 'position_size':
          value = Math.max(...positions.map(p => Math.abs(p.currentPosition)));
          threshold = limits.maxPositionSize;
          break;
        case 'drawdown':
          value = portfolio?.currentDrawdown || 0;
          threshold = limits.maxDrawdown;
          break;
        case 'daily_loss':
          value = portfolio?.dailyPnL || 0;
          threshold = -limits.maxDailyLoss;
          break;
        case 'leverage':
          value = portfolio ? portfolio.totalExposure / portfolio.totalValue : 0;
          threshold = limits.maxLeverage;
          break;
        case 'concentration':
          value = this.calculateConcentration(positions);
          threshold = limits.maxConcentration;
          break;
        default:
          return;
      }

      // Check condition
      let violated = false;
      if (condition.threshold !== undefined) {
        switch (condition.operator) {
          case 'greater_than':
            violated = value > condition.threshold;
            break;
          case 'less_than':
            violated = value < condition.threshold;
            break;
          case 'in_range':
            violated = value < condition.threshold || value > condition.threshold;
            break;
        }
      }

      if (violated) {
        violations.push(`${condition.field}: ${value} (limit: ${condition.threshold})`);
      }
    });

    return violations;
  }

  /**
   * Create compliance alert
   */
  private createComplianceAlert(rule: ComplianceRule, violations: string[]): void {
    const alert: RiskAlert = {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'critical',
      category: 'compliance',
      message: `Compliance violation in rule "${rule.name}": ${violations.join(', ')}`,
      severity: 9,
      timestamp: new Date().toISOString(),
      acknowledged: false,
      actionRequired: true,
      suggestedActions: rule.actions.map(a => a.type)
    };

    const currentAlerts = this.riskAlerts$.value;
    this.riskAlerts$.next([alert, ...currentAlerts]);

    // Show notification
    this.store.dispatch(UiActions.showNotification({
      notification: {
        type: 'error',
        title: 'Compliance Violation',
        message: alert.message,
        autoClose: false,
        actions: [{
          label: 'View Details',
          action: () => this.viewRiskAlert(alert.id),
          style: 'primary'
        }]
      }
    }));
  }

  /**
   * Execute compliance actions
   */
  private executeComplianceActions(rule: ComplianceRule, violations: string[]): void {
    rule.actions.forEach(action => {
      switch (action.type) {
        case 'block':
          this.blockTrading();
          break;
        case 'reduce':
          this.reducePositions();
          break;
        case 'close':
          this.closePositions();
          break;
        case 'notify':
          this.notifyRiskTeam(rule, violations);
          break;
      }
    });
  }

  /**
   * Generate risk alerts based on current metrics
   */
  generateRiskAlerts(
    portfolio: PortfolioRisk | null,
    positions: PositionRisk[],
    limits: RiskLimits
  ): void {
    if (!portfolio) return;

    // Check drawdown
    if (portfolio.currentDrawdown > limits.maxDrawdown * 0.8) {
      this.createRiskAlert('warning', 'portfolio', 
        `Drawdown approaching limit: ${portfolio.currentDrawdown.toFixed(2)}%`, 7);
    }

    // Check daily loss
    if (portfolio.dailyPnL < -limits.maxDailyLoss * 0.8) {
      this.createRiskAlert('warning', 'portfolio',
        `Daily loss approaching limit: $${Math.abs(portfolio.dailyPnL).toFixed(2)}`, 8);
    }

    // Check leverage
    const currentLeverage = portfolio.totalExposure / portfolio.totalValue;
    if (currentLeverage > limits.maxLeverage * 0.8) {
      this.createRiskAlert('warning', 'portfolio',
        `Leverage approaching limit: ${currentLeverage.toFixed(2)}x`, 7);
    }

    // Check individual positions
    positions.forEach(position => {
      if (Math.abs(position.currentPosition) > limits.maxPositionSize * 0.8) {
        this.createRiskAlert('warning', 'position',
          `Position size approaching limit for ${position.symbol}: ${position.currentPosition}`, 6);
      }
    });
  }

  /**
   * Create a risk alert
   */
  private createRiskAlert(type: 'warning' | 'critical' | 'info', category: string, message: string, severity: number): void {
    const alert: RiskAlert = {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      category: category as any,
      message,
      severity,
      timestamp: new Date().toISOString(),
      acknowledged: false,
      actionRequired: severity >= 7,
      suggestedActions: this.getSuggestedActions(category, severity)
    };

    const currentAlerts = this.riskAlerts$.value;
    this.riskAlerts$.next([alert, ...currentAlerts]);
  }

  /**
   * Get suggested actions for an alert
   */
  private getSuggestedActions(category: string, severity: number): string[] {
    const actions: string[] = [];

    if (severity >= 8) {
      actions.push('Close positions', 'Reduce exposure', 'Contact risk team');
    } else if (severity >= 6) {
      actions.push('Monitor closely', 'Consider reducing position');
    } else {
      actions.push('Continue monitoring');
    }

    return actions;
  }

  /**
   * Calculate concentration
   */
  private calculateConcentration(positions: PositionRisk[]): number {
    if (positions.length === 0) return 0;
    
    const totalValue = positions.reduce((sum, p) => sum + p.marketValue, 0);
    if (totalValue === 0) return 0;

    const maxPositionValue = Math.max(...positions.map(p => p.marketValue));
    return (maxPositionValue / totalValue) * 100;
  }

  /**
   * Load compliance rules
   */
  private loadComplianceRules(): void {
    const defaultRules: ComplianceRule[] = [
      {
        id: 'rule_1',
        name: 'Position Size Limit',
        description: 'Maximum position size per symbol',
        category: 'position',
        enabled: true,
        priority: 1,
        conditions: [{
          field: 'position_size',
          operator: 'greater_than',
          value: 'maxPositionSize'
        }],
        actions: [{
          type: 'block',
          parameters: {}
        }]
      },
      {
        id: 'rule_2',
        name: 'Drawdown Limit',
        description: 'Maximum portfolio drawdown',
        category: 'risk',
        enabled: true,
        priority: 1,
        conditions: [{
          field: 'drawdown',
          operator: 'greater_than',
          value: 'maxDrawdown'
        }],
        actions: [{
          type: 'reduce',
          parameters: { reduction: 0.5 }
        }]
      },
      {
        id: 'rule_3',
        name: 'Daily Loss Limit',
        description: 'Maximum daily loss',
        category: 'risk',
        enabled: true,
        priority: 1,
        conditions: [{
          field: 'daily_loss',
          operator: 'less_than',
          value: 'maxDailyLoss'
        }],
        actions: [{
          type: 'close',
          parameters: {}
        }]
      }
    ];

    this.complianceRules$.next(defaultRules);
  }

  /**
   * Acknowledge risk alert
   */
  acknowledgeAlert(alertId: string): void {
    const currentAlerts = this.riskAlerts$.value;
    const updatedAlerts = currentAlerts.map(a => 
      a.id === alertId ? { ...a, acknowledged: true } : a
    );
    this.riskAlerts$.next(updatedAlerts);
  }

  /**
   * Clear risk alert
   */
  clearAlert(alertId: string): void {
    const currentAlerts = this.riskAlerts$.value;
    const filteredAlerts = currentAlerts.filter(a => a.id !== alertId);
    this.riskAlerts$.next(filteredAlerts);
  }

  /**
   * Add compliance rule
   */
  addComplianceRule(rule: Omit<ComplianceRule, 'id'>): void {
    const newRule: ComplianceRule = {
      ...rule,
      id: `rule_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };

    const currentRules = this.complianceRules$.value;
    this.complianceRules$.next([...currentRules, newRule]);
  }

  /**
   * Update compliance rule
   */
  updateComplianceRule(ruleId: string, updates: Partial<ComplianceRule>): void {
    const currentRules = this.complianceRules$.value;
    const updatedRules = currentRules.map(r => 
      r.id === ruleId ? { ...r, ...updates } : r
    );
    this.complianceRules$.next(updatedRules);
  }

  /**
   * Remove compliance rule
   */
  removeComplianceRule(ruleId: string): void {
    const currentRules = this.complianceRules$.value;
    const filteredRules = currentRules.filter(r => r.id !== ruleId);
    this.complianceRules$.next(filteredRules);
  }

  /**
   * Get current alerts
   */
  getCurrentAlerts(): RiskAlert[] {
    return this.riskAlerts$.value;
  }

  /**
   * Get alerts by severity
   */
  getAlertsBySeverity(minSeverity: number): RiskAlert[] {
    return this.riskAlerts$.value.filter(a => a.severity >= minSeverity);
  }

  /**
   * Get alerts by category
   */
  getAlertsByCategory(category: string): RiskAlert[] {
    return this.riskAlerts$.value.filter(a => a.category === category);
  }

  /**
   * Clear all alerts
   */
  clearAllAlerts(): void {
    this.riskAlerts$.next([]);
  }

  // Action methods (simplified implementations)

  private blockTrading(): void {
    console.log('Trading blocked due to compliance violation');
    // Implementation would block new trades
  }

  private reducePositions(): void {
    console.log('Reducing positions due to compliance violation');
    // Implementation would reduce position sizes
  }

  private closePositions(): void {
    console.log('Closing positions due to compliance violation');
    // Implementation would close all positions
  }

  private notifyRiskTeam(rule: ComplianceRule, violations: string[]): void {
    console.log('Notifying risk team:', rule.name, violations);
    // Implementation would send notifications
  }

  private viewRiskAlert(alertId: string): void {
    console.log('Viewing risk alert:', alertId);
    // Implementation would show alert details
  }
}
