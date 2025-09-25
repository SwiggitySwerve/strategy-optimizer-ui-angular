// ===== MAIN COMPONENTS =====

// Dashboards - Main system monitoring dashboard components
export * from './dashboards/index';

// ===== ORGANIZED COMPONENT GROUPS =====

// Widgets - System status and metrics widgets
export * from './widgets/index';

// Panels - Header and control panels
export * from './panels/index';

// ===== TYPE EXPORTS =====
// Export all types from organized components
export type { SystemStatus, HeaderConfig } from './panels/index';
export type { SystemMetrics, HealthCard, SystemHealthConfig } from './widgets/index';
export type { ApplicationMetrics, MetricCard, MetricItem, ResourceUsageConfig } from './widgets/index';
export type { ServiceStatus, ServiceStatusConfig } from './widgets/index';

// ===== SERVICES =====
export { SystemMetricsService } from '../services/system-metrics.service';
export type { TradingMetrics, PerformanceReport, PerformanceAlert } from '../services/system-metrics.service';
