import { createAction, props } from '@ngrx/store';
import { Notification, Breadcrumb } from '../app.state';

// Loading Actions
export const setLoading = createAction(
  '[UI] Set Loading',
  props<{ loading: boolean }>()
);

// Sidebar Actions
export const toggleSidebar = createAction(
  '[UI] Toggle Sidebar'
);

export const setSidebarCollapsed = createAction(
  '[UI] Set Sidebar Collapsed',
  props<{ collapsed: boolean }>()
);

// Theme Actions
export const setTheme = createAction(
  '[UI] Set Theme',
  props<{ theme: 'light' | 'dark' }>()
);

export const toggleTheme = createAction(
  '[UI] Toggle Theme'
);

// Notification Actions
export const addNotification = createAction(
  '[UI] Add Notification',
  props<{ notification: Omit<Notification, 'id' | 'timestamp' | 'read'> }>()
);

export const removeNotification = createAction(
  '[UI] Remove Notification',
  props<{ id: string }>()
);

export const markNotificationAsRead = createAction(
  '[UI] Mark Notification as Read',
  props<{ id: string }>()
);

export const clearAllNotifications = createAction(
  '[UI] Clear All Notifications'
);

// Modal Actions
export const openModal = createAction(
  '[UI] Open Modal',
  props<{ modalId: string }>()
);

export const closeModal = createAction(
  '[UI] Close Modal'
);

export const setActiveModal = createAction(
  '[UI] Set Active Modal',
  props<{ modalId: string | null }>()
);

// Breadcrumb Actions
export const setBreadcrumbs = createAction(
  '[UI] Set Breadcrumbs',
  props<{ breadcrumbs: Breadcrumb[] }>()
);

export const addBreadcrumb = createAction(
  '[UI] Add Breadcrumb',
  props<{ breadcrumb: Breadcrumb }>()
);

export const removeBreadcrumb = createAction(
  '[UI] Remove Breadcrumb',
  props<{ index?: number }>()
);

export const clearBreadcrumbs = createAction(
  '[UI] Clear Breadcrumbs'
);

// UI State Reset
export const resetUiState = createAction(
  '[UI] Reset UI State'
);

// Complex UI Actions
export const showNotification = createAction(
  '[UI] Show Notification',
  props<{ notification: Omit<Notification, 'id' | 'timestamp' | 'read'> }>()
);

export const showSuccessMessage = createAction(
  '[UI] Show Success Message',
  props<{ title: string; message: string; duration?: number }>()
);

export const showErrorMessage = createAction(
  '[UI] Show Error Message',
  props<{ title: string; message: string; duration?: number }>()
);

export const showWarningMessage = createAction(
  '[UI] Show Warning Message',
  props<{ title: string; message: string; duration?: number }>()
);

export const showInfoMessage = createAction(
  '[UI] Show Info Message',
  props<{ title: string; message: string; duration?: number }>()
);

// Layout Actions
export const setViewportSize = createAction(
  '[UI] Set Viewport Size',
  props<{ width: number; height: number }>()
);

export const setMobileLayout = createAction(
  '[UI] Set Mobile Layout',
  props<{ isMobile: boolean }>()
);

// Navigation Actions
export const navigateTo = createAction(
  '[UI] Navigate To',
  props<{ path: string; queryParams?: any }>()
);

export const goBack = createAction(
  '[UI] Go Back'
);

export const goForward = createAction(
  '[UI] Go Forward'
);

// Focus Management
export const setFocus = createAction(
  '[UI] Set Focus',
  props<{ elementId: string }>()
);

export const clearFocus = createAction(
  '[UI] Clear Focus'
);

// Accessibility Actions
export const announceToScreenReader = createAction(
  '[UI] Announce to Screen Reader',
  props<{ message: string; priority?: 'polite' | 'assertive' }>()
);

export const setHighContrast = createAction(
  '[UI] Set High Contrast',
  props<{ enabled: boolean }>()
);

export const setReducedMotion = createAction(
  '[UI] Set Reduced Motion',
  props<{ enabled: boolean }>()
);

// Export all actions as a union type for reducers
export type UiActions =
  | ReturnType<typeof setLoading>
  | ReturnType<typeof toggleSidebar>
  | ReturnType<typeof setSidebarCollapsed>
  | ReturnType<typeof setTheme>
  | ReturnType<typeof toggleTheme>
  | ReturnType<typeof addNotification>
  | ReturnType<typeof removeNotification>
  | ReturnType<typeof markNotificationAsRead>
  | ReturnType<typeof clearAllNotifications>
  | ReturnType<typeof openModal>
  | ReturnType<typeof closeModal>
  | ReturnType<typeof setActiveModal>
  | ReturnType<typeof setBreadcrumbs>
  | ReturnType<typeof addBreadcrumb>
  | ReturnType<typeof removeBreadcrumb>
  | ReturnType<typeof clearBreadcrumbs>
  | ReturnType<typeof resetUiState>
  | ReturnType<typeof showNotification>
  | ReturnType<typeof showSuccessMessage>
  | ReturnType<typeof showErrorMessage>
  | ReturnType<typeof showWarningMessage>
  | ReturnType<typeof showInfoMessage>
  | ReturnType<typeof setViewportSize>
  | ReturnType<typeof setMobileLayout>
  | ReturnType<typeof navigateTo>
  | ReturnType<typeof goBack>
  | ReturnType<typeof goForward>
  | ReturnType<typeof setFocus>
  | ReturnType<typeof clearFocus>
  | ReturnType<typeof announceToScreenReader>
  | ReturnType<typeof setHighContrast>
  | ReturnType<typeof setReducedMotion>;