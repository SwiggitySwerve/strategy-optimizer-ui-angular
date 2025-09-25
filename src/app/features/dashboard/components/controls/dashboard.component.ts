import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../services/dashboard.service';
import { DashboardLayoutComponent } from '../layout/dashboard-layout.component';
import { dashboardAnimations } from '../dashboard.animations';
import { ThemeService } from '../../../../core/services/theme.service';

import { DashboardHeaderData } from '../layout/dashboard-header.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    DashboardLayoutComponent
  ],
  template: `
    <app-dashboard-layout
      [headerData]="headerData"
      [metricsCards]="dashboardService.metricsCards"
      [strategies]="(activeStrategies$ | async) || []"
      [campaigns]="(recentCampaigns$ | async) || []"
      [timeRangeOptions]="dashboardService.timeRangeOptions"
      [selectedTimeRange]="dashboardService.selectedTimeRange"
      [performanceData]="dashboardService.performanceData"
      [systemMetrics]="dashboardService.systemMetrics"
      (refresh)="onRefresh()"
      (settings)="onSettings()"
      (toggleTheme)="toggleTheme()"
      (executeStrategy)="onExecuteStrategy($event)"
      (editStrategy)="onEditStrategy($event)"
      (timeRangeChange)="onTimeRangeChange($event)"
      (exportChart)="onExportChart()">
    </app-dashboard-layout>
  `,
  styles: [`
  /* ===== DASHBOARD CONTAINER ===== */
  .dashboard-container {
    padding: 24px;
    background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
    min-height: 100vh;
  }

  /* ===== DASHBOARD HEADER ===== */
  .dashboard-header {
    position: relative;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 32px;
    padding: 32px;
    background: white;
    border-radius: 16px;
    box-shadow: 0 8px 25px rgba(0,0,0,0.1);
    overflow: hidden;
  }

  .header-background {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, #3b82f6 0%, #10b981 100%);
    border-radius: 16px;
    opacity: 0.05;
    z-index: -1;
  }

  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
  }

  .header-left {
    flex: 1;
    margin-right: 40px;
  }

  .main-title {
    margin: 0 0 8px 0;
    font-size: 32px;
    font-weight: 800;
    color: #1e293b;
    display: flex;
    align-items: center;
  }

  .title-icon {
    margin-right: 12px;
    font-size: 28px;
    color: #3b82f6;
  }

  .header-subtitle {
    font-size: 16px;
    color: #6b7280;
    font-weight: 400;
  }

  /* ===== STATUS INDICATORS ===== */
  .status-indicators {
    display: flex;
    gap: 24px;
    align-items: center;
  }

  .status-item {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    color: #374151;
    font-weight: 500;
  }

  .status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }

  .status-dot.active { background: #10b981; }
  .status-dot.warning { background: #f59e0b; }
  .status-dot.error { background: #ef4444; }

  /* ===== METRICS GRID ===== */
  .metrics-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 24px;
    margin-bottom: 32px;
  }

  .metric-card {
    background: white;
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.08);
    border: 1px solid #f1f5f9;
    transition: all 0.3s ease;
    overflow: hidden;
  }

  .metric-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 40px rgba(0,0,0,0.15);
  }

  .metric-card-inner {
    padding: 24px;
    height: 100%;
  }

  /* ===== DASHBOARD GRID ===== */
  .dashboard-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
  }

  .full-width {
    grid-column: 1 / -1;
  }

  /* ===== SECTION CARDS ===== */
  .section-card {
    background: white;
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.08);
    overflow: hidden;
    border: 1px solid #f1f5f9;
    transition: all 0.3s ease;
  }

  .section-card:hover {
    box-shadow: 0 8px 30px rgba(0,0,0,0.12);
  }

  /* ===== RESPONSIVE DESIGN ===== */
  @media (max-width: 1024px) {
    .dashboard-container {
      padding: 20px;
    }

    .dashboard-header {
      padding: 24px;
      margin-bottom: 24px;
    }

    .main-title {
      font-size: 28px;
    }

    .title-icon {
      font-size: 24px;
    }

    .header-left {
      margin-right: 24px;
    }

    .dashboard-grid {
      grid-template-columns: 1fr;
      gap: 20px;
    }

    .metrics-grid {
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 24px;
    }
  }

  @media (max-width: 768px) {
    .dashboard-container {
      padding: 16px;
    }

    .dashboard-header {
      padding: 20px;
      margin-bottom: 20px;
    }

    .header-content {
      flex-direction: column;
      gap: 16px;
      text-align: center;
    }

    .header-left {
      margin-right: 0;
    }

    .main-title {
      font-size: 24px;
      justify-content: center;
    }

    .title-icon {
      font-size: 20px;
    }

    .status-indicators {
      justify-content: center;
    }

    .dashboard-grid {
      gap: 16px;
    }

    .metrics-grid {
      grid-template-columns: 1fr;
      gap: 16px;
      margin-bottom: 20px;
    }

    .metric-card {
      max-width: 100%;
    }
  }

  @media (max-width: 480px) {
    .dashboard-container {
      padding: 12px;
    }

    .dashboard-header {
      padding: 16px;
      margin-bottom: 16px;
    }

    .main-title {
      font-size: 20px;
      flex-direction: column;
      gap: 8px;
    }

    .header-subtitle {
      font-size: 14px;
    }

    .status-indicators {
      flex-direction: column;
      gap: 12px;
    }

    .dashboard-grid {
      gap: 12px;
    }

    .metrics-grid {
      gap: 12px;
      margin-bottom: 16px;
    }
  }

  /* ===== DARK MODE SUPPORT ===== */
  :host-context([data-theme="dark"]) .dashboard-container {
    background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
  }

  :host-context([data-theme="dark"]) .dashboard-header {
    background: #334155;
    box-shadow: 0 8px 25px rgba(0,0,0,0.3);
  }

  :host-context([data-theme="dark"]) .main-title {
    color: #f1f5f9;
  }

  :host-context([data-theme="dark"]) .header-subtitle {
    color: #94a3b8;
  }

  :host-context([data-theme="dark"]) .metric-card {
    background: #334155;
    border-color: #475569;
  }

  :host-context([data-theme="dark"]) .section-card {
    background: #334155;
    border-color: #475569;
  }

  :host-context([data-theme="dark"]) .metric-card:hover,
  :host-context([data-theme="dark"]) .section-card:hover {
    box-shadow: 0 8px 30px rgba(0,0,0,0.2);
  }
`]
})
export class DashboardComponent implements OnInit, OnDestroy {
  private themeService = inject(ThemeService);
  
  constructor(public dashboardService: DashboardService) {}

  // Header data
  headerData: DashboardHeaderData = {
    title: 'Trading Strategy Dashboard',
    subtitle: 'Real-time monitoring and optimization insights',
    lastUpdateTime: new Date(),
    isLiveData: true,
    isLoading: false
  };

  // Observable streams
  isLoading$!: any;
  activeStrategies$!: any;
  recentCampaigns$!: any;
  
  // Theme state
  isDarkMode$ = this.themeService.isDarkMode$;

  ngOnInit(): void {
    // Initialize observable streams
    this.isLoading$ = this.dashboardService.isLoading$;
    this.activeStrategies$ = this.dashboardService.activeStrategies$;
    this.recentCampaigns$ = this.dashboardService.recentCampaigns$;

    this.dashboardService.initializeDashboard();
    this.updateHeaderData();
  }

  ngOnDestroy(): void {
    this.dashboardService.destroy();
  }

  private updateHeaderData(): void {
    // Update header data with real-time information
    this.headerData.lastUpdateTime = this.dashboardService.lastUpdateTime;
    this.headerData.isLoading = false;
  }

  onRefresh(): void {
    this.dashboardService.refreshDashboard();
    this.updateHeaderData();
  }

  onSettings(): void {
    // Navigate to settings or open modal
    console.log('Opening settings...');
  }

  onTimeRangeChange(timeRange: string): void {
    this.dashboardService.onTimeRangeChange(timeRange);
  }

  onExportChart(): void {
    this.dashboardService.exportChart();
  }

  onExecuteStrategy(strategyId: string): void {
    this.dashboardService.executeStrategy(strategyId);
  }

  onEditStrategy(strategyId: string): void {
    this.dashboardService.editStrategy(strategyId);
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}
