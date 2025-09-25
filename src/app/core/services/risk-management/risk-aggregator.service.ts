import { Injectable, inject, OnDestroy } from '@angular/core';
import { Observable, combineLatest, map, interval, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { WebSocketService } from '../websocket.service';
import { MarketRiskService } from './market-risk.service';
import { CreditRiskService } from './credit-risk.service';
import { OperationalRiskService } from './operational-risk.service';
import { RiskCalculationEngineService } from './risk-calculation-engine.service';
import { PositionRisk, PortfolioRisk, RiskAlert, ComplianceRule } from './risk-management.types';

@Injectable({ providedIn: 'root' })
export class RiskAggregatorService implements OnDestroy {
  private websocketService = inject(WebSocketService);
  private marketRiskService = inject(MarketRiskService);
  private creditRiskService = inject(CreditRiskService);
  private operationalRiskService = inject(OperationalRiskService);
  private riskCalculationEngine = inject(RiskCalculationEngineService);

  private destroy$ = new Subject<void>();
  private isMonitoring = false;
  private monitoringInterval: any = null;

  // Public observables
  readonly positionRisks = this.marketRiskService.positionRisks;
  readonly portfolioRisk = this.marketRiskService.portfolioRisk;
  readonly riskAlerts = this.operationalRiskService.riskAlerts;
  readonly complianceRules = this.operationalRiskService.complianceRules;
  readonly riskLimits = this.creditRiskService.riskLimits;

  constructor() {
    this.initializeService();
  }

  /**
   * Initialize the service
   */
  private initializeService(): void {
    this.startRiskMonitoring();
    this.setupWebSocketSubscriptions();
  }

  /**
   * Start real-time risk monitoring
   */
  startRiskMonitoring(): void {
    if (this.isMonitoring) return;

    this.isMonitoring = true;
    this.monitoringInterval = interval(5000).pipe(
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.updateRiskMetrics();
      this.checkCompliance();
      this.generateRiskAlerts();
    });
  }

  /**
   * Stop risk monitoring
   */
  stopRiskMonitoring(): void {
    this.isMonitoring = false;
    if (this.monitoringInterval) {
      this.monitoringInterval.unsubscribe();
      this.monitoringInterval = null;
    }
  }

  /**
   * Update risk metrics
   */
  private updateRiskMetrics(): void {
    // Update position risks
    this.marketRiskService.updatePositionRisks();
    
    // Update portfolio risk
    this.marketRiskService.updatePortfolioRisk();
    
    // Update timestamp
    const now = new Date().toISOString();
    const currentPositions = this.marketRiskService.getCurrentPositionRisks();
    const updatedPositions = currentPositions.map(p => ({ ...p, lastUpdate: now }));
    
    if (updatedPositions.length > 0) {
      this.marketRiskService['positionRisks$'].next(updatedPositions);
    }
    
    const currentPortfolio = this.marketRiskService.getCurrentPortfolioRisk();
    if (currentPortfolio) {
      this.marketRiskService['portfolioRisk$'].next({ ...currentPortfolio, lastUpdate: now });
    }
  }

  /**
   * Check compliance with trading rules
   */
  private checkCompliance(): void {
    const positions = this.marketRiskService.getCurrentPositionRisks();
    const portfolio = this.marketRiskService.getCurrentPortfolioRisk();
    const limits = this.creditRiskService.getCurrentRiskLimits();

    this.operationalRiskService.checkCompliance(positions, portfolio, limits);
  }

  /**
   * Generate risk alerts based on current metrics
   */
  private generateRiskAlerts(): void {
    const portfolio = this.marketRiskService.getCurrentPortfolioRisk();
    const positions = this.marketRiskService.getCurrentPositionRisks();
    const limits = this.creditRiskService.getCurrentRiskLimits();

    this.operationalRiskService.generateRiskAlerts(portfolio, positions, limits);
  }

  /**
   * Setup WebSocket subscriptions
   */
  private setupWebSocketSubscriptions(): void {
    // Subscribe to real-time position updates
    this.websocketService.strategyUpdates.subscribe(update => {
      // Update position risks based on strategy updates
      this.updatePositionFromStrategy(update);
    });
  }

  /**
   * Update position from strategy update
   */
  private updatePositionFromStrategy(update: any): void {
    // Implementation would update position risks based on strategy execution
    console.log('Strategy update received:', update);
  }

  /**
   * Get risk summary
   */
  getRiskSummary(): Observable<{
    portfolio: PortfolioRisk | null;
    alerts: RiskAlert[];
    compliance: { rules: ComplianceRule[]; violations: number };
  }> {
    return combineLatest([
      this.portfolioRisk,
      this.riskAlerts,
      this.complianceRules
    ]).pipe(
      map(([portfolio, alerts, rules]) => ({
        portfolio,
        alerts,
        compliance: {
          rules,
          violations: alerts.filter(a => a.category === 'compliance').length
        }
      }))
    );
  }

  /**
   * Update risk limits
   */
  updateRiskLimits(newLimits: any): void {
    this.creditRiskService.updateRiskLimits(newLimits);
  }

  /**
   * Get current risk limits
   */
  getCurrentRiskLimits(): any {
    return this.creditRiskService.getCurrentRiskLimits();
  }

  /**
   * Add new position
   */
  addPosition(position: Omit<PositionRisk, 'lastUpdate'>): void {
    this.marketRiskService.addPosition(position);
  }

  /**
   * Update position
   */
  updatePosition(symbol: string, updates: Partial<PositionRisk>): void {
    this.marketRiskService.updatePosition(symbol, updates);
  }

  /**
   * Remove position
   */
  removePosition(symbol: string): void {
    this.marketRiskService.removePosition(symbol);
  }

  /**
   * Acknowledge risk alert
   */
  acknowledgeAlert(alertId: string): void {
    this.operationalRiskService.acknowledgeAlert(alertId);
  }

  /**
   * Clear risk alert
   */
  clearAlert(alertId: string): void {
    this.operationalRiskService.clearAlert(alertId);
  }

  /**
   * Add compliance rule
   */
  addComplianceRule(rule: Omit<ComplianceRule, 'id'>): void {
    this.operationalRiskService.addComplianceRule(rule);
  }

  /**
   * Update compliance rule
   */
  updateComplianceRule(ruleId: string, updates: Partial<ComplianceRule>): void {
    this.operationalRiskService.updateComplianceRule(ruleId, updates);
  }

  /**
   * Remove compliance rule
   */
  removeComplianceRule(ruleId: string): void {
    this.operationalRiskService.removeComplianceRule(ruleId);
  }

  /**
   * Get current position risks
   */
  getCurrentPositionRisks(): PositionRisk[] {
    return this.marketRiskService.getCurrentPositionRisks();
  }

  /**
   * Get current portfolio risk
   */
  getCurrentPortfolioRisk(): PortfolioRisk | null {
    return this.marketRiskService.getCurrentPortfolioRisk();
  }

  /**
   * Get current alerts
   */
  getCurrentAlerts(): RiskAlert[] {
    return this.operationalRiskService.getCurrentAlerts();
  }

  /**
   * Get alerts by severity
   */
  getAlertsBySeverity(minSeverity: number): RiskAlert[] {
    return this.operationalRiskService.getAlertsBySeverity(minSeverity);
  }

  /**
   * Get alerts by category
   */
  getAlertsByCategory(category: string): RiskAlert[] {
    return this.operationalRiskService.getAlertsByCategory(category);
  }

  /**
   * Clear all alerts
   */
  clearAllAlerts(): void {
    this.operationalRiskService.clearAllAlerts();
  }

  /**
   * Clear all positions
   */
  clearAllPositions(): void {
    this.marketRiskService.clearPositions();
  }

  /**
   * Check position size limits
   */
  checkPositionSizeLimit(position: PositionRisk): { violated: boolean; message?: string } {
    return this.creditRiskService.checkPositionSizeLimit(position);
  }

  /**
   * Check drawdown limits
   */
  checkDrawdownLimit(currentDrawdown: number): { violated: boolean; message?: string } {
    return this.creditRiskService.checkDrawdownLimit(currentDrawdown);
  }

  /**
   * Check daily loss limits
   */
  checkDailyLossLimit(dailyPnL: number): { violated: boolean; message?: string } {
    return this.creditRiskService.checkDailyLossLimit(dailyPnL);
  }

  /**
   * Check leverage limits
   */
  checkLeverageLimit(portfolio: PortfolioRisk): { violated: boolean; message?: string } {
    return this.creditRiskService.checkLeverageLimit(portfolio);
  }

  /**
   * Check concentration limits
   */
  checkConcentrationLimit(positions: PositionRisk[]): { violated: boolean; message?: string; symbol?: string } {
    return this.creditRiskService.checkConcentrationLimit(positions);
  }

  /**
   * Check correlation limits
   */
  checkCorrelationLimit(correlationMatrix: { [symbol: string]: { [symbol: string]: number } }): { violated: boolean; message?: string; pairs?: string[] } {
    return this.creditRiskService.checkCorrelationLimit(correlationMatrix);
  }

  /**
   * Get risk limit utilization percentages
   */
  getRiskLimitUtilization(portfolio: PortfolioRisk, positions: PositionRisk[]): {
    positionSize: number;
    drawdown: number;
    dailyLoss: number;
    leverage: number;
    concentration: number;
  } {
    return this.creditRiskService.getRiskLimitUtilization(portfolio, positions);
  }

  /**
   * Cleanup on service destruction
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.stopRiskMonitoring();
  }
}
