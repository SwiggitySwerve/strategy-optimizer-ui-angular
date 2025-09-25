/* Dashboard Components Index - Export all dashboard components and interfaces */

// ===== MAIN COMPONENTS =====
export { DashboardComponent } from './controls/dashboard.component';

// ===== ORGANIZED COMPONENT GROUPS =====

// Layout - Layout and structural components
export * from './layout/index';

// Metrics - Performance and metrics components (temporarily disabled)

// Widgets - Reusable dashboard components
export * from './widgets/index';

// Charts - Data visualization components
export * from './charts/index';

// Panels - Header and layout components
export * from './panels/index';

// ===== UTILITIES =====
export { dashboardAnimations } from './dashboard.animations';
export { dashboardStyles } from './dashboard.styles';

// ===== INTERFACES =====
export type { DashboardHeaderData } from './panels/index';
export type { MetricCard } from './panels/index';
export type { Strategy } from './widgets/index';
export type { Campaign } from './widgets/index';
export type { TimeRangeOption, PerformanceData } from './charts/index';
export type { SystemMetrics } from './widgets/index';
