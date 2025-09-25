// ===== MAIN COMPONENTS =====
export { StrategyBuilderComponent } from './strategy-builder.component';
export { StrategyBuilderHeaderComponent } from './strategy-builder-header.component';
export { StrategyBuilderFooterComponent } from './strategy-builder-footer.component';
export { StrategyBuilderLayoutComponent } from './strategy-builder-layout.component';
export { StrategiesDirectoryComponent } from './strategies-directory.component';
export { StrategyCardComponent } from './strategy-card.component';
export { StrategySearchBarComponent } from './strategy-search-bar.component';
export { StrategySidebarComponent } from './strategy-sidebar.component';
export { CanvasCommandDockComponent } from './canvas-command-dock.component';
export { CanvasQuickSettingsComponent } from './canvas-quick-settings.component';

// ===== ORGANIZED COMPONENT GROUPS =====

// Actions - Strategy action controls and UI
export * from './actions/index';

// Backtesting - Strategy backtesting and analysis
export * from './backtesting/index';

// Data Preview - Data visualization and analysis
export * from './data-preview/index';

// Validation - Strategy validation and error checking
export * from './validation/index';

// Panels - Various panels and sidebars
export * from './panels/index';

// Modals - Dialog and modal windows
export * from './modals/index';

// Canvas - Flow canvas and node system (already well-organized)
export * from './flow-canvas/index';

// ===== TYPE EXPORTS =====
export type { StrategyInfo, HeaderActions } from './strategy-builder-header.component';
export type { StrategyStats, FooterActions } from './strategy-builder-footer.component';
export type * from './strategy-builder.types';
