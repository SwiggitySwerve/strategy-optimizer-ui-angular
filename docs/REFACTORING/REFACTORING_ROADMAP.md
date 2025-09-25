# Angular UI Refactoring Roadmap

## 🎯 **Executive Summary**

This document outlines the comprehensive refactoring plan for the Angular UI codebase. We have successfully completed the initial phase of refactoring large components and now need to address the remaining critical components and services.

**Current Status**: ✅ **Phase 1-3 Complete** - Basic component refactoring done
**Next Phase**: 🔄 **Phase 4-6** - Advanced component and service refactoring

## 📊 **Refactoring Impact Summary**

| Phase | Status | Components Refactored | Lines Reduced | Impact |
|-------|--------|----------------------|---------------|---------|
| Phase 1 | ✅ Complete | TradingChart, DataTable, Notification, StrategyBuilder | 2,137 → 147 | 93% reduction |
| Phase 2 | ✅ Complete | Component integration and testing | - | Backward compatibility maintained |
| Phase 3 | ✅ Complete | Legacy component removal | - | Clean architecture achieved |
| Phase 4 | 🔄 In Progress | Campaign Wizard, Flow Canvas | - | Critical components |
| Phase 5 | ⏳ Pending | Dashboard components | - | User experience improvement |
| Phase 6 | ⏳ Pending | Service layer | - | Performance optimization |

## 🚨 **Phase 4: Critical Components (Immediate Priority)**

### **1. Campaign Wizard Component**
- **File**: `src/app/features/campaigns/components/wizard/campaign-wizard.component.ts`
- **Current Size**: 1,494 lines
- **Target Size**: < 300 lines
- **Priority**: 🔴 **CRITICAL**

#### **Refactoring Tasks:**
- [ ] **Extract Wizard Step Components**
  - [ ] Create `WizardStepBaseComponent` abstract class
  - [ ] Extract `CampaignSetupStepComponent` (200-300 lines)
  - [ ] Extract `StrategySelectionStepComponent` (200-300 lines)
  - [ ] Extract `OptimizationSettingsStepComponent` (200-300 lines)
  - [ ] Extract `ReviewLaunchStepComponent` (200-300 lines)
- [ ] **Create Wizard Orchestrator**
  - [ ] Create `WizardOrchestratorService` for step management
  - [ ] Implement step validation and navigation logic
  - [ ] Handle step state persistence
- [ ] **Extract Wizard Navigation**
  - [ ] Create `WizardNavigationComponent` for step indicators
  - [ ] Implement progress bar and step buttons
- [ ] **Separate Styles**
  - [ ] Create dedicated CSS files for each step component
  - [ ] Extract common wizard styles to shared CSS

#### **Expected Outcome:**
- **Campaign Wizard**: 1,494 → ~250 lines (83% reduction)
- **Individual Steps**: 200-300 lines each
- **Better maintainability** and **easier testing**

---

### **2. Flow Canvas Component**
- **File**: `src/app/features/strategy-builder/components/flow-canvas/flow-canvas.component.ts`
- **Current Size**: 1,285 lines
- **Target Size**: < 400 lines
- **Priority**: 🔴 **CRITICAL**

#### **Refactoring Tasks:**
- [ ] **Extract Canvas Rendering**
  - [ ] Create `CanvasRendererComponent` for drawing operations
  - [ ] Handle zoom, pan, and viewport management
  - [ ] Implement canvas grid and background
- [ ] **Extract Node Management**
  - [ ] Create `NodeManagerComponent` for node CRUD operations
  - [ ] Handle node selection, dragging, and resizing
  - [ ] Implement node templates and creation
- [ ] **Extract Connection Management**
  - [ ] Create `ConnectionManagerComponent` for edge handling
  - [ ] Handle connection validation and routing
  - [ ] Implement connection types and styles
- [ ] **Extract Interaction Handlers**
  - [ ] Create `CanvasInteractionService` for mouse/keyboard events
  - [ ] Handle context menus and shortcuts
  - [ ] Implement undo/redo functionality
- [ ] **Separate Styles**
  - [ ] Create dedicated CSS files for each component
  - [ ] Extract canvas-specific styles

#### **Expected Outcome:**
- **Flow Canvas**: 1,285 → ~350 lines (73% reduction)
- **Specialized components** for each canvas concern
- **Better performance** and **easier debugging**

---

## 🟡 **Phase 5: Dashboard Components (High Priority)**

### **3. Results Dashboard Component**
- **File**: `src/app/features/results/components/results-dashboard.component.ts`
- **Current Size**: 1,257 lines
- **Target Size**: < 300 lines
- **Priority**: 🟡 **HIGH**

#### **Refactoring Tasks:**
- [ ] **Extract Chart Components**
  - [ ] Create `ResultsChartContainerComponent` for chart management
  - [ ] Extract `PerformanceMetricsComponent` for KPIs
  - [ ] Extract `ResultsTableComponent` for data display
- [ ] **Extract Filter Components**
  - [ ] Create `ResultsFilterPanelComponent` for filtering
  - [ ] Extract `DateRangeSelectorComponent` for time selection
  - [ ] Extract `MetricSelectorComponent` for metric choice
- [ ] **Create Dashboard Orchestrator**
  - [ ] Implement `ResultsDashboardService` for data coordination
  - [ ] Handle filter state and data fetching
- [ ] **Separate Styles**
  - [ ] Create dedicated CSS files for each component

#### **Expected Outcome:**
- **Results Dashboard**: 1,257 → ~250 lines (80% reduction)
- **Reusable chart components** for other dashboards

---

### **4. System Dashboard Component**
- **File**: `src/app/features/system-monitoring/components/system-dashboard.component.ts`
- **Current Size**: 1,205 lines
- **Target Size**: < 300 lines
- **Priority**: 🟡 **HIGH**

#### **Refactoring Tasks:**
- [ ] **Extract Monitoring Widgets**
  - [ ] Create `SystemHealthWidgetComponent` for overall status
  - [ ] Extract `ResourceUsageWidgetComponent` for CPU/Memory
  - [ ] Extract `NetworkStatusWidgetComponent` for connectivity
  - [ ] Extract `ServiceStatusWidgetComponent` for individual services
- [ ] **Create Dashboard Layout**
  - [ ] Implement `WidgetGridComponent` for responsive layout
  - [ ] Create `WidgetContainerComponent` for individual widgets
- [ ] **Extract Data Services**
  - [ ] Create `SystemMetricsService` for data aggregation
  - [ ] Implement real-time updates and alerts
- [ ] **Separate Styles**
  - [ ] Create dedicated CSS files for each widget

#### **Expected Outcome:**
- **System Dashboard**: 1,205 → ~250 lines (79% reduction)
- **Reusable monitoring widgets** for other dashboards

---

### **5. Risk Dashboard Component**
- **File**: `src/app/features/risk-management/components/risk-dashboard.component.ts`
- **Current Size**: 1,196 lines
- **Target Size**: < 300 lines
- **Priority**: 🟡 **HIGH**

#### **Refactoring Tasks:**
- [ ] **Extract Risk Metrics**
  - [ ] Create `PortfolioRiskWidgetComponent` for overall risk
  - [ ] Extract `RiskMetricsGridComponent` for detailed metrics
  - [ ] Extract `RiskTrendChartComponent` for historical data
- [ ] **Extract Risk Controls**
  - [ ] Create `RiskThresholdsComponent` for limit management
  - [ ] Extract `RiskAlertsComponent` for notifications
- [ ] **Create Risk Calculation Service**
  - [ ] Implement `RiskCalculationService` for metrics
  - [ ] Handle real-time risk updates
- [ ] **Separate Styles**
  - [ ] Create dedicated CSS files for each component

#### **Expected Outcome:**
- **Risk Dashboard**: 1,196 → ~250 lines (79% reduction)
- **Reusable risk components** for other parts of the application

---

## 🔧 **Phase 6: Service Layer Refactoring (Medium Priority)**

### **6. Backtesting Service**
- **File**: `src/app/core/services/backtesting.service.ts`
- **Current Size**: 937 lines
- **Target Size**: < 300 lines
- **Priority**: 🟡 **MEDIUM**

#### **Refactoring Tasks:**
- [ ] **Split by Functionality**
  - [ ] Create `BacktestExecutionService` for test runs
  - [ ] Extract `BacktestAnalysisService` for result analysis
  - [ ] Extract `BacktestReportingService` for report generation
- [ ] **Extract Data Models**
  - [ ] Create dedicated interfaces for backtest data
  - [ ] Implement data transformation utilities
- [ ] **Create Service Orchestrator**
  - [ ] Implement `BacktestOrchestratorService` for coordination
  - [ ] Handle service communication and state management

#### **Expected Outcome:**
- **Backtesting Service**: 937 → ~250 lines (73% reduction)
- **Specialized services** for each backtesting concern

---

### **7. Performance Monitor Service**
- **File**: `src/app/core/services/performance-monitor.service.ts`
- **Current Size**: 927 lines
- **Target Size**: < 300 lines
- **Priority**: 🟡 **MEDIUM**

#### **Refactoring Tasks:**
- [ ] **Split by Monitoring Domain**
  - [ ] Create `SystemPerformanceService` for system metrics
  - [ ] Extract `ApplicationPerformanceService` for app metrics
  - [ ] Extract `DatabasePerformanceService` for DB metrics
- [ ] **Extract Alerting Logic**
  - [ ] Create `PerformanceAlertService` for threshold monitoring
  - [ ] Implement notification and escalation logic
- [ ] **Create Metrics Aggregator**
  - [ ] Implement `MetricsAggregatorService` for data collection
  - [ ] Handle data storage and retrieval

#### **Expected Outcome:**
- **Performance Monitor Service**: 927 → ~250 lines (73% reduction)
- **Domain-specific monitoring** services

---

### **8. Risk Management Service**
- **File**: `src/app/core/services/risk-management.service.ts`
- **Current Size**: 818 lines
- **Target Size**: < 300 lines
- **Priority**: 🟡 **MEDIUM**

#### **Refactoring Tasks:**
- [ ] **Split by Risk Type**
  - [ ] Create `MarketRiskService` for market-related risks
  - [ ] Extract `CreditRiskService` for credit risks
  - [ ] Extract `OperationalRiskService` for operational risks
- [ ] **Extract Calculation Engine**
  - [ ] Create `RiskCalculationEngine` for complex calculations
  - [ ] Implement risk model interfaces
- [ ] **Create Risk Aggregator**
  - [ ] Implement `RiskAggregatorService` for portfolio risk
  - [ ] Handle correlation and diversification effects

#### **Expected Outcome:**
- **Risk Management Service**: 818 → ~250 lines (69% reduction)
- **Specialized risk services** for different risk types

---

## 🎨 **Phase 7: Styling Refactoring (Low Priority)**

### **9. Animations CSS**
- **File**: `src/styles/animations.css`
- **Current Size**: 693 lines
- **Target Size**: < 200 lines
- **Priority**: 🟢 **LOW**

#### **Refactoring Tasks:**
- [ ] **Organize by Animation Type**
  - [ ] Create `animations/transitions.css` for transitions
  - [ ] Extract `animations/entrances.css` for entrance animations
  - [ ] Extract `animations/exits.css` for exit animations
  - [ ] Extract `animations/interactions.css` for interactive animations
- [ ] **Create Animation Utilities**
  - [ ] Implement CSS custom properties for common values
  - [ ] Create animation mixins and classes

#### **Expected Outcome:**
- **Animations CSS**: 693 → ~150 lines (78% reduction)
- **Better organization** and **easier maintenance**

---

### **10. Responsive CSS**
- **File**: `src/styles/responsive.css`
- **Current Size**: 531 lines
- **Target Size**: < 150 lines
- **Priority**: 🟢 **LOW**

#### **Refactoring Tasks:**
- [ ] **Organize by Breakpoint**
  - [ ] Create `responsive/mobile.css` for mobile styles
  - [ ] Extract `responsive/tablet.css` for tablet styles
  - [ ] Extract `responsive/desktop.css` for desktop styles
- [ ] **Create Responsive Utilities**
  - [ ] Implement responsive grid system
  - [ ] Create responsive typography scale

#### **Expected Outcome:**
- **Responsive CSS**: 531 → ~120 lines (77% reduction)
- **Better responsive design** organization

---

## 📋 **Implementation Timeline**

### **Week 1-2: Phase 4 (Critical Components)**
- Campaign Wizard Component refactoring
- Flow Canvas Component refactoring
- **Deliverable**: Core functionality broken into manageable pieces

### **Week 3-4: Phase 5 (Dashboard Components)**
- Results Dashboard refactoring
- System Dashboard refactoring
- Risk Dashboard refactoring
- **Deliverable**: Reusable dashboard components

### **Week 5-6: Phase 6 (Service Layer)**
- Backtesting Service refactoring
- Performance Monitor Service refactoring
- Risk Management Service refactoring
- **Deliverable**: Specialized, focused services

### **Week 7: Phase 7 (Styling)**
- Animations CSS organization
- Responsive CSS organization
- **Deliverable**: Better organized styling system

## 🎯 **Success Metrics**

### **Code Quality Metrics**
- **Component Size**: All components < 300 lines
- **Service Size**: All services < 300 lines
- **CSS File Size**: All CSS files < 200 lines
- **Test Coverage**: Maintain > 80% coverage

### **Performance Metrics**
- **Bundle Size**: Reduce by 15-20%
- **Build Time**: Maintain current build performance
- **Runtime Performance**: No degradation in user experience

### **Maintainability Metrics**
- **Cyclomatic Complexity**: Reduce by 30-40%
- **Code Duplication**: Eliminate duplicate code patterns
- **Component Reusability**: Increase reusable components by 50%

## 🚀 **Next Steps**

1. **Review and Approve** this roadmap
2. **Start with Phase 4** - Campaign Wizard Component
3. **Set up tracking** for refactoring progress
4. **Establish review process** for each completed component
5. **Monitor metrics** throughout the process

---

*This roadmap represents a comprehensive plan to transform the Angular UI codebase into a maintainable, scalable, and performant system. Each phase builds upon the previous one, ensuring a systematic approach to refactoring.*
