// ===== MAIN COMPONENTS =====

// Dashboards - Main risk management dashboard components
export * from './dashboards/index';

// ===== ORGANIZED COMPONENT GROUPS =====

// Widgets - Reusable risk monitoring components
export * from './widgets/index';

// Panels - Header and layout components
export * from './panels/index';

// ===== LEGACY COMPONENTS =====
// Kept for backward compatibility during transition
export { RiskDashboardComponent } from './dashboards/risk-dashboard.component';

// ===== TYPE EXPORTS =====
// Export all types from organized components
export type { ConnectionStatus, HeaderConfig } from './panels/index';
export type { PortfolioRisk, RiskAlert, RiskOverviewConfig } from './widgets/index';
export type { RiskMetricsConfig } from './widgets/index';
export type { RiskAlertsConfig } from './widgets/index';
export type { RiskLimits, RiskThresholdsConfig } from './widgets/index';

// ===== SERVICES =====
export { RiskCalculationService } from '../services/risk-calculation.service';
export type { PositionRisk, ComplianceRule } from '../services/risk-calculation.service';
