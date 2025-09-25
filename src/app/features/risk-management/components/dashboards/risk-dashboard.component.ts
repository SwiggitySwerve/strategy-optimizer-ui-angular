import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { Subject, combineLatest } from 'rxjs';
import { takeUntil, map } from 'rxjs/operators';

import { AppState } from '../../../../store/app.state';
import * as UiActions from '../../../../store/actions/ui.actions';

import { RiskDashboardHeaderComponent, ConnectionStatus } from './risk-dashboard-header.component';
import { PortfolioRiskWidgetComponent, PortfolioRisk } from './portfolio-risk-widget.component';
import { RiskMetricsGridComponent } from './risk-metrics-grid.component';
import { RiskAlertsComponent, RiskAlert } from './risk-alerts.component';
import { RiskThresholdsComponent, RiskLimits } from './risk-thresholds.component';
import { SharedModule } from '../../../../shared/shared.module';
import { DataTableComponent, TableColumn, TableAction } from '../../../../shared/components/data-display/data-table.component';
import { RiskCalculationService, PositionRisk, ComplianceRule } from '../../services/risk-calculation.service';

@Component({
  selector: 'app-risk-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RiskDashboardHeaderComponent,
    PortfolioRiskWidgetComponent,
    RiskMetricsGridComponent,
    RiskAlertsComponent,
    RiskThresholdsComponent,
    SharedModule,
    DataTableComponent
  ],
  providers: [RiskCalculationService],
  template: `
    <div class="risk-dashboard">
      <!-- Header -->
      <app-risk-dashboard-header
        [connectionStatus]="connectionStatus"
        (refresh)="onRefreshData()"
      ></app-risk-dashboard-header>

      <!-- Risk Overview Cards -->
      <app-portfolio-risk-widget
        [portfolioRisk]="portfolioRisk"
      ></app-portfolio-risk-widget>

      <!-- Main Content Grid -->
      <div class="dashboard-content">
        <!-- Left Column -->
        <div class="content-left">
          <!-- Portfolio Risk Chart -->
          <app-risk-metrics-grid
            [chartData]="chartData"
            [config]="metricsConfig"
            (exportRiskReport)="onExportRiskReport()"
          ></app-risk-metrics-grid>

          <!-- Risk Alerts -->
          <app-risk-alerts
            [riskAlerts]="riskAlerts"
            [config]="alertsConfig"
            (acknowledgeAlert)="onAcknowledgeAlert($event)"
          ></app-risk-alerts>
        </div>

        <!-- Right Column -->
        <div class="content-right">
          <!-- Position Risk Table -->
          <div class="positions-section">
            <div class="section-header">
              <h3>Position Risk Analysis</h3>
              <div class="section-actions">
                <button class="btn btn-sm btn-outline" (click)="addSamplePosition()">
                  <i class="pi pi-plus"></i>
                  Add Sample
                </button>
              </div>
            </div>
            <app-data-table
              [data]="positionRisks"
              [columns]="positionColumns"
              [rowActions]="positionActions"
              [showPagination]="true"
              [defaultPageSize]="10"
              [title]="'Current Positions'"
              [subtitle]="'Real-time position risk monitoring'"
            ></app-data-table>
          </div>

          <!-- Compliance Rules -->
          <div class="compliance-section">
            <div class="section-header">
              <h3>Compliance Rules</h3>
              <div class="section-actions">
                <button class="btn btn-sm btn-outline" (click)="addComplianceRule()">
                  <i class="pi pi-plus"></i>
                  Add Rule
                </button>
              </div>
            </div>
            <div class="rules-list">
              <div
                *ngFor="let rule of complianceRules"
                class="rule-item"
                [class]="'rule-' + rule.category"
              >
                <div class="rule-header">
                  <div class="rule-info">
                    <h4 class="rule-name">{{ rule.name }}</h4>
                    <span class="rule-category">{{ rule.category | titlecase }}</span>
                  </div>
                  <div class="rule-status">
                    <label class="toggle-switch">
                      <input
                        type="checkbox"
                        [checked]="rule.enabled"
                        (change)="toggleRule(rule.id, $event)"
                      >
                      <span class="toggle-slider"></span>
                    </label>
                  </div>
                </div>
                <p class="rule-description">{{ rule.description }}</p>
                <div class="rule-conditions">
                  <strong>Conditions:</strong>
                  <ul>
                    <li *ngFor="let condition of rule.conditions">
                      {{ condition.field | titlecase }} {{ formatOperator(condition.operator) }} {{ condition.value }}
                    </li>
                  </ul>
                </div>
                <div class="rule-actions">
                  <strong>Actions:</strong>
                  <ul>
                    <li *ngFor="let action of rule.actions">
                      {{ action.type | titlecase }}
                    </li>
                  </ul>
                </div>
                <div class="rule-priority">
                  Priority: {{ rule.priority }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Risk Limits Configuration -->
      <app-risk-thresholds
        [riskLimits]="riskLimits"
        [config]="thresholdsConfig"
        (saveRiskLimits)="onSaveRiskLimits()"
        (resetRiskLimits)="onResetRiskLimits()"
      ></app-risk-thresholds>
    </div>
  `,
  styles: [`
    .risk-dashboard {
      padding: 24px;
      max-width: 1600px;
      margin: 0 auto;
    }

    .dashboard-content {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 32px;
      margin-bottom: 32px;
    }

    .positions-section,
    .compliance-section {
      background: white;
      border-radius: 12px;
      box-shadow: var(--shadow-sm);
      overflow: hidden;
      margin-bottom: 32px;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      border-bottom: 1px solid var(--neutral-200);
      background: var(--neutral-50);
    }

    .section-header h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: var(--neutral-900);
    }

    .section-actions {
      display: flex;
      gap: 8px;
    }

    .btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px;
      border: 1px solid var(--neutral-300);
      border-radius: 6px;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      transition: all var(--transition-fast);
      background: white;
      color: var(--neutral-700);
    }

    .btn:hover {
      background: var(--neutral-50);
      border-color: var(--neutral-400);
    }

    .btn-outline {
      background: transparent;
      border-color: var(--neutral-300);
    }

    .btn-outline:hover {
      background: var(--neutral-50);
      border-color: var(--neutral-400);
    }

    .rules-list {
      padding: 24px;
      max-height: 400px;
      overflow-y: auto;
    }

    .rule-item {
      padding: 20px;
      border: 1px solid var(--neutral-200);
      border-radius: 8px;
      margin-bottom: 16px;
      background: var(--neutral-50);
    }

    .rule-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }

    .rule-name {
      margin: 0 0 4px 0;
      font-size: 16px;
      font-weight: 600;
    }

    .rule-category {
      font-size: 12px;
      color: var(--neutral-600);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .toggle-switch {
      position: relative;
      display: inline-block;
      width: 50px;
      height: 24px;
    }

    .toggle-switch input {
      opacity: 0;
      width: 0;
      height: 0;
    }

    .toggle-slider {
      position: absolute;
      cursor: pointer;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: var(--neutral-300);
      transition: 0.4s;
      border-radius: 24px;
    }

    .toggle-slider:before {
      position: absolute;
      content: "";
      height: 18px;
      width: 18px;
      left: 3px;
      bottom: 3px;
      background-color: white;
      transition: 0.4s;
      border-radius: 50%;
    }

    input:checked + .toggle-slider {
      background-color: var(--success-500);
    }

    input:checked + .toggle-slider:before {
      transform: translateX(26px);
    }

    .rule-description {
      margin-bottom: 16px;
      color: var(--neutral-700);
    }

    .rule-conditions,
    .rule-actions {
      margin-bottom: 12px;
    }

    .rule-conditions ul,
    .rule-actions ul {
      margin: 8px 0 0 0;
      padding-left: 20px;
    }

    .rule-priority {
      font-size: 12px;
      color: var(--neutral-600);
      font-weight: 500;
    }

    /* Responsive Design */
    @media (max-width: 1200px) {
      .dashboard-content {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 768px) {
      .risk-dashboard {
        padding: 16px;
      }

      .section-header {
        padding: 16px 20px;
      }

      .rules-list {
        padding: 20px;
      }

      .rule-item {
        padding: 16px;
      }
    }
  `]
})
export class RiskDashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private riskCalculationService = inject(RiskCalculationService);
  private store = inject(Store<AppState>);

  // Component state
  riskLimits: RiskLimits = this.riskCalculationService['getDefaultRiskLimits']();
  positionRisks: PositionRisk[] = [];
  portfolioRisk: PortfolioRisk | null = null;
  riskAlerts: RiskAlert[] = [];
  complianceRules: ComplianceRule[] = [];
  chartData: any[] = [];

  // Configuration objects
  headerConfig = {
    showConnectionStatus: true,
    showRefreshButton: true,
    showExportButton: false
  };

  portfolioConfig = {
    showCriticalAlerts: true,
    showWarnings: true,
    showDailyReturn: true,
    showDrawdown: true,
    showPortfolioValue: true,
    showVolatility: true
  };

  metricsConfig = {
    showExportButton: true,
    showControls: true,
    chartHeight: 300
  };

  alertsConfig = {
    showAcknowledgeAll: true,
    showClearButton: true,
    maxHeight: '400px'
  };

  thresholdsConfig = {
    showSaveButton: true,
    showResetButton: true,
    showAdvancedOptions: false
  };

  // Table configurations
  positionColumns: TableColumn[] = [
    { key: 'symbol', label: 'Symbol', sortable: true, filterable: true },
    { key: 'currentPosition', label: 'Position', sortable: true, type: 'number', align: 'right' },
    { key: 'marketValue', label: 'Market Value', sortable: true, type: 'currency', align: 'right' },
    { key: 'unrealizedPnl', label: 'Unrealized P&L', sortable: true, type: 'currency', align: 'right' },
    { key: 'riskExposure', label: 'Risk Exposure', sortable: true, type: 'currency', align: 'right' },
    { key: 'stopLossPrice', label: 'Stop Loss', sortable: true, type: 'currency', align: 'right' },
    { key: 'lastUpdate', label: 'Last Update', sortable: true, type: 'date' }
  ];

  positionActions: TableAction[] = [
    {
      label: 'View Details',
      icon: 'pi pi-eye',
      action: (row: any) => this.viewPositionDetails(row),
      style: 'primary'
    },
    {
      label: 'Close Position',
      icon: 'pi pi-times',
      action: (row: any) => this.closePosition(row),
      style: 'danger'
    }
  ];

  get connectionStatus(): ConnectionStatus {
    return {
      connected: true,
      status: 'connected',
      label: 'Connected',
      color: 'var(--success-300)'
    };
  }

  ngOnInit(): void {
    this.initializeSubscriptions();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeSubscriptions(): void {
    // Subscribe to risk service data
    combineLatest([
      this.riskCalculationService.riskLimits,
      this.riskCalculationService.positionRisks,
      this.riskCalculationService.portfolioRisk,
      this.riskCalculationService.riskAlerts,
      this.riskCalculationService.complianceRules
    ]).pipe(
      takeUntil(this.destroy$)
    ).subscribe((data: [any, any, any, any, any]) => {
      const [limits, positions, portfolio, alerts, rules] = data;
      this.riskLimits = limits;
      this.positionRisks = positions || [];
      this.portfolioRisk = portfolio;
      this.riskAlerts = alerts || [];
      this.complianceRules = rules || [];
      this.chartData = this.riskCalculationService.getPortfolioChartData();
    });
  }

  // Event handlers
  onRefreshData(): void {
    this.riskCalculationService.refreshData();
    
    this.store.dispatch(UiActions.showNotification({
      notification: {
        type: 'info',
        title: 'Data Refresh',
        message: 'Refreshing risk management data...',
        autoClose: true,
        duration: 2000
      }
    }));
  }

  onExportData(): void {
    this.onExportRiskReport();
  }

  onExportRiskReport(): void {
    this.store.dispatch(UiActions.showNotification({
      notification: {
        type: 'info',
        title: 'Export Started',
        message: 'Generating risk management report...',
        autoClose: true,
        duration: 2000
      }
    }));
  }

  onCardClick(event: { type: string; value: any }): void {
    console.log('Card clicked:', event);
  }

  onAcknowledgeAlert(alertId: string): void {
    this.riskCalculationService.acknowledgeAlert(alertId);
  }

  onClearAlert(alertId: string): void {
    this.riskCalculationService.clearAlert(alertId);
  }

  onAcknowledgeAllAlerts(): void {
    this.riskAlerts.forEach(alert => {
      if (!alert.acknowledged) {
        this.riskCalculationService.acknowledgeAlert(alert.id);
      }
    });
  }

  onSaveRiskLimits(): void {
    this.riskCalculationService.updateRiskLimits(this.riskLimits);
    
    this.store.dispatch(UiActions.showNotification({
      notification: {
        type: 'success',
        title: 'Risk Limits Updated',
        message: 'Risk limits have been saved successfully',
        autoClose: true,
        duration: 3000
      }
    }));
  }

  onResetRiskLimits(): void {
    this.riskLimits = this.riskCalculationService['getDefaultRiskLimits']();
    
    this.store.dispatch(UiActions.showNotification({
      notification: {
        type: 'info',
        title: 'Risk Limits Reset',
        message: 'Risk limits have been reset to default values',
        autoClose: true,
        duration: 3000
      }
    }));
  }

  // Position management
  addSamplePosition(): void {
    const samplePositions = [
      {
        symbol: 'MSFT',
        currentPosition: 800,
        averagePrice: 300.00,
        marketValue: 240000,
        unrealizedPnl: 15000,
        marginRequired: 24000,
        riskExposure: 240000,
        stopLossPrice: 270.00,
        takeProfitPrice: 330.00
      }
    ];

    samplePositions.forEach(pos => {
      this.riskCalculationService.addPosition(pos);
    });
  }

  viewPositionDetails(position: PositionRisk): void {
    console.log('Viewing position details:', position);
    // Implementation would show position details modal
  }

  closePosition(position: PositionRisk): void {
    if (confirm(`Are you sure you want to close the position in ${position.symbol}?`)) {
      this.riskCalculationService.removePosition(position.symbol);
      
      this.store.dispatch(UiActions.showNotification({
        notification: {
          type: 'success',
          title: 'Position Closed',
          message: `Position in ${position.symbol} has been closed`,
          autoClose: true,
          duration: 3000
        }
      }));
    }
  }

  // Compliance rules
  toggleRule(ruleId: string, event: Event): void {
    const enabled = (event.target as HTMLInputElement).checked;
    this.riskCalculationService.updateComplianceRule(ruleId, { enabled });
  }

  addComplianceRule(): void {
    console.log('Adding compliance rule');
    // Implementation would show add rule modal
  }

  // Utility methods
  formatOperator(op: string): string {
    return (op || '').replaceAll('_', ' ');
  }
}
