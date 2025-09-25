import { createSelector, createFeatureSelector } from '@ngrx/store';
import { UiState } from '../reducers/ui.reducer';

// Feature selector
export const selectUiState = createFeatureSelector<UiState>('ui');

// Basic selectors
export const selectGlobalLoading = createSelector(
  selectUiState,
  (state: UiState) => state.globalLoading
);

export const selectLoadingMessage = createSelector(
  selectUiState,
  (state: UiState) => state.loadingMessage
);

export const selectSidebarCollapsed = createSelector(
  selectUiState,
  (state: UiState) => state.sidebarCollapsed
);

export const selectActiveModal = createSelector(
  selectUiState,
  (state: UiState) => state.activeModal
);

export const selectModalData = createSelector(
  selectUiState,
  (state: UiState) => state.modalData
);

export const selectNotifications = createSelector(
  selectUiState,
  (state: UiState) => state.notifications
);

export const selectTheme = createSelector(
  selectUiState,
  (state: UiState) => state.theme
);

export const selectLanguage = createSelector(
  selectUiState,
  (state: UiState) => state.language
);

export const selectLayout = createSelector(
  selectUiState,
  (state: UiState) => state.layout
);

export const selectErrors = createSelector(
  selectUiState,
  (state: UiState) => state.errors
);

// Derived selectors
export const selectActiveNotifications = createSelector(
  selectNotifications,
  (notifications) => notifications.filter(n => !n.autoClose || n.duration)
);

export const selectNotificationsByType = (type: string) => createSelector(
  selectNotifications,
  (notifications) => notifications.filter(n => n.type === type)
);

export const selectActiveErrors = createSelector(
  selectErrors,
  (errors) => errors?.filter(e => !e.dismissed) || []
);

export const selectErrorsByType = (type: string) => createSelector(
  selectErrors,
  (errors) => errors?.filter(e => e.type === type && !e.dismissed) || []
);

// Layout-specific selectors
export const selectShowDataPins = createSelector(
  selectLayout,
  (layout) => layout?.showDataPins ?? false
);

export const selectGridSize = createSelector(
  selectLayout,
  (layout) => layout?.gridSize ?? 20
);

export const selectZoomLevel = createSelector(
  selectLayout,
  (layout) => layout?.zoomLevel ?? 1
);

export const selectMiniMapOpen = createSelector(
  selectLayout,
  (layout) => layout?.miniMapOpen ?? false
);

export const selectLegendOpen = createSelector(
  selectLayout,
  (layout) => layout?.legendOpen ?? false
);

// UI state combinations
export const selectUiStatus = createSelector(
  selectUiState,
  (state: UiState) => ({
    globalLoading: state.globalLoading,
    hasActiveModal: !!state.activeModal,
    sidebarCollapsed: state.sidebarCollapsed,
    theme: state.theme,
    language: state.language
  })
);

export const selectModalState = createSelector(
  selectActiveModal,
  selectModalData,
  (activeModal, modalData) => ({
    isOpen: !!activeModal,
    modalId: activeModal,
    data: modalData
  })
);

// Notification count selectors for navigation badges
export const selectDashboardNotifications = createSelector(
  selectNotifications,
  (notifications) => notifications.filter(n => n.context === 'dashboard' || !n.context).length
);

export const selectRiskNotifications = createSelector(
  selectNotifications,
  (notifications) => notifications.filter(n => n.context === 'risk').length
);

export const selectSystemNotifications = createSelector(
  selectNotifications,
  (notifications) => notifications.filter(n => n.context === 'system').length
);

// Favorites
export const selectFavoriteTemplateLabels = createSelector(
  selectUiState,
  (state: UiState) => state.favoriteTemplateLabels || tryLoadFavorites()
);

function tryLoadFavorites(): string[] {
  try {
    const raw = localStorage.getItem('favoriteTemplateLabels');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}