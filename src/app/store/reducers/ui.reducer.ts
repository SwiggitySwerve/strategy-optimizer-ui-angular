import { createReducer, on } from '@ngrx/store';
import { UiState, initialAppState } from '../app.state';
import * as UiActions from '../actions/ui.actions';

// Export UiState type
export type { UiState };

// Initial UI State
const initialUiState: UiState = initialAppState.ui;

// Helper function to generate unique IDs
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const uiReducer = createReducer(
  initialUiState,

  // Loading Actions
  on(UiActions.setLoading, (state, { loading }) => ({
    ...state,
    loading
  })),

  // Sidebar Actions
  on(UiActions.toggleSidebar, (state) => ({
    ...state,
    sidebarCollapsed: !state.sidebarCollapsed
  })),

  on(UiActions.setSidebarCollapsed, (state, { collapsed }) => ({
    ...state,
    sidebarCollapsed: collapsed
  })),

  // Theme Actions
  on(UiActions.setTheme, (state, { theme }) => ({
    ...state,
    theme
  })),

  on(UiActions.toggleTheme, (state) => ({
    ...state,
    theme: state.theme === 'light' ? 'dark' : 'light' as 'light' | 'dark'
  })),

  // Notification Actions
  on(UiActions.addNotification, (state, { notification }) => ({
    ...state,
    notifications: [
      ...state.notifications,
      {
        ...notification,
        id: generateId(),
        timestamp: new Date().toISOString(),
        read: false
      }
    ]
  })),

  on(UiActions.removeNotification, (state, { id }) => ({
    ...state,
    notifications: state.notifications.filter(notification => notification.id !== id)
  })),

  on(UiActions.markNotificationAsRead, (state, { id }) => ({
    ...state,
    notifications: state.notifications.map(notification =>
      notification.id === id ? { ...notification, read: true } : notification
    )
  })),

  on(UiActions.clearAllNotifications, (state) => ({
    ...state,
    notifications: []
  })),

  // Complex Notification Actions
  on(UiActions.showSuccessMessage, (state, { title, message, duration = 5000 }) => ({
    ...state,
    notifications: [
      ...state.notifications,
      {
        id: generateId(),
        type: 'success' as const,
        title,
        message,
        timestamp: new Date().toISOString(),
        read: false,
        autoHide: true,
        duration
      }
    ]
  })),

  on(UiActions.showErrorMessage, (state, { title, message, duration = 7000 }) => ({
    ...state,
    notifications: [
      ...state.notifications,
      {
        id: generateId(),
        type: 'error' as const,
        title,
        message,
        timestamp: new Date().toISOString(),
        read: false,
        autoHide: true,
        duration
      }
    ]
  })),

  on(UiActions.showWarningMessage, (state, { title, message, duration = 6000 }) => ({
    ...state,
    notifications: [
      ...state.notifications,
      {
        id: generateId(),
        type: 'warning' as const,
        title,
        message,
        timestamp: new Date().toISOString(),
        read: false,
        autoHide: true,
        duration
      }
    ]
  })),

  on(UiActions.showInfoMessage, (state, { title, message, duration = 5000 }) => ({
    ...state,
    notifications: [
      ...state.notifications,
      {
        id: generateId(),
        type: 'info' as const,
        title,
        message,
        timestamp: new Date().toISOString(),
        read: false,
        autoHide: true,
        duration
      }
    ]
  })),

  // Modal Actions
  on(UiActions.openModal, (state, { modalId }) => ({
    ...state,
    activeModal: modalId
  })),

  on(UiActions.closeModal, (state) => ({
    ...state,
    activeModal: null
  })),

  on(UiActions.setActiveModal, (state, { modalId }) => ({
    ...state,
    activeModal: modalId
  })),

  // Breadcrumb Actions
  on(UiActions.setBreadcrumbs, (state, { breadcrumbs }) => ({
    ...state,
    breadcrumbs
  })),

  on(UiActions.addBreadcrumb, (state, { breadcrumb }) => ({
    ...state,
    breadcrumbs: [...state.breadcrumbs, breadcrumb]
  })),

  on(UiActions.removeBreadcrumb, (state, { index }) => {
    if (index !== undefined) {
      return {
        ...state,
        breadcrumbs: state.breadcrumbs.filter((_, i) => i !== index)
      };
    } else {
      // Remove last breadcrumb
      return {
        ...state,
        breadcrumbs: state.breadcrumbs.slice(0, -1)
      };
    }
  }),

  on(UiActions.clearBreadcrumbs, (state) => ({
    ...state,
    breadcrumbs: []
  })),

  // Layout Actions
  on(UiActions.setViewportSize, (state, { width, height }) => ({
    ...state,
    // Store viewport info if needed for responsive behavior
  })),

  on(UiActions.setMobileLayout, (state, { isMobile }) => ({
    ...state,
    // Handle mobile-specific state changes
  })),

  // Accessibility Actions
  on(UiActions.setHighContrast, (state, { enabled }) => ({
    ...state,
    // Handle high contrast mode
  })),

  on(UiActions.setReducedMotion, (state, { enabled }) => ({
    ...state,
    // Handle reduced motion preferences
  })),

  // Reset Action
  on(UiActions.resetUiState, () => initialUiState)
);