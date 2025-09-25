import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, timer } from 'rxjs';
import { filter, take } from 'rxjs/operators';

export interface NotificationMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: number;
  autoClose?: boolean;
  duration?: number;
  action?: {
    label: string;
    callback: () => void;
  };
  dismissible?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notifications = new BehaviorSubject<NotificationMessage[]>([]);
  private notificationIdCounter = 0;

  notifications$ = this.notifications.asObservable();

  constructor() {}

  // Show notification
  show(notification: Omit<NotificationMessage, 'id' | 'timestamp'>): string {
    const id = `notification-${++this.notificationIdCounter}`;
    const notificationWithId: NotificationMessage = {
      id,
      timestamp: Date.now(),
      dismissible: true,
      autoClose: true,
      duration: 5000,
      ...notification
    };

    const currentNotifications = this.notifications.value;
    this.notifications.next([...currentNotifications, notificationWithId]);

    // Auto-close if enabled
    if (notificationWithId.autoClose && notificationWithId.duration) {
      timer(notificationWithId.duration).pipe(take(1)).subscribe(() => {
        this.remove(id);
      });
    }

    return id;
  }

  // Remove notification
  remove(notificationId: string): void {
    const currentNotifications = this.notifications.value;
    const updatedNotifications = currentNotifications.filter(n => n.id !== notificationId);
    this.notifications.next(updatedNotifications);
  }

  // Clear all notifications
  clearAll(): void {
    this.notifications.next([]);
  }

  // Clear notifications by type
  clearByType(type: NotificationMessage['type']): void {
    const currentNotifications = this.notifications.value;
    const updatedNotifications = currentNotifications.filter(n => n.type !== type);
    this.notifications.next(updatedNotifications);
  }

  // Get current notifications
  getNotifications(): NotificationMessage[] {
    return this.notifications.value;
  }

  // Get notifications by type
  getNotificationsByType(type: NotificationMessage['type']): NotificationMessage[] {
    return this.notifications.value.filter(n => n.type === type);
  }

  // Convenience methods for different notification types
  success(title: string, message: string, options?: Partial<NotificationMessage>): string {
    return this.show({
      type: 'success',
      title,
      message,
      ...options
    });
  }

  error(title: string, message: string, options?: Partial<NotificationMessage>): string {
    return this.show({
      type: 'error',
      title,
      message,
      autoClose: false, // Errors should not auto-close
      ...options
    });
  }

  warning(title: string, message: string, options?: Partial<NotificationMessage>): string {
    return this.show({
      type: 'warning',
      title,
      message,
      ...options
    });
  }

  info(title: string, message: string, options?: Partial<NotificationMessage>): string {
    return this.show({
      type: 'info',
      title,
      message,
      ...options
    });
  }

  // Progress notifications
  private progressNotifications = new Map<string, string>();

  startProgress(title: string, message: string): string {
    const notificationId = this.show({
      type: 'info',
      title,
      message,
      autoClose: false,
      dismissible: false
    });

    this.progressNotifications.set(notificationId, title);
    return notificationId;
  }

  updateProgress(notificationId: string, message: string, progress?: number): void {
    const currentNotifications = this.notifications.value;
    const notificationIndex = currentNotifications.findIndex(n => n.id === notificationId);

    if (notificationIndex !== -1) {
      const updatedNotification = {
        ...currentNotifications[notificationIndex],
        message,
        timestamp: Date.now()
      };

      const updatedNotifications = [...currentNotifications];
      updatedNotifications[notificationIndex] = updatedNotification;
      this.notifications.next(updatedNotifications);
    }
  }

  completeProgress(notificationId: string, success: boolean = true, finalMessage?: string): void {
    const currentNotifications = this.notifications.value;
    const notificationIndex = currentNotifications.findIndex(n => n.id === notificationId);

    if (notificationIndex !== -1) {
      const notification = currentNotifications[notificationIndex];
      const updatedNotification = {
        ...notification,
        type: success ? 'success' as const : 'error' as const,
        message: finalMessage || notification.message,
        autoClose: true,
        dismissible: true,
        duration: 3000,
        timestamp: Date.now()
      };

      const updatedNotifications = [...currentNotifications];
      updatedNotifications[notificationIndex] = updatedNotification;
      this.notifications.next(updatedNotifications);

      // Auto-remove after completion
      timer(3000).pipe(take(1)).subscribe(() => {
        this.remove(notificationId);
      });

      this.progressNotifications.delete(notificationId);
    }
  }

  // Toast notifications (temporary overlay messages)
  private toastNotifications = new BehaviorSubject<{
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
    visible: boolean;
  } | null>(null);

  toast$ = this.toastNotifications.asObservable();

  showToast(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info', duration: number = 3000): void {
    this.toastNotifications.next({ message, type, visible: true });

    timer(duration).pipe(take(1)).subscribe(() => {
      this.hideToast();
    });
  }

  hideToast(): void {
    const current = this.toastNotifications.value;
    if (current) {
      this.toastNotifications.next({ ...current, visible: false });
    }
  }

  // Action required notifications
  actionRequired(
    title: string,
    message: string,
    actionLabel: string,
    actionCallback: () => void,
    options?: Partial<NotificationMessage>
  ): string {
    return this.show({
      type: 'warning',
      title,
      message,
      autoClose: false,
      action: {
        label: actionLabel,
        callback: actionCallback
      },
      ...options
    });
  }

  // Confirmation dialogs
  private confirmationRequests = new BehaviorSubject<{
    id: string;
    title: string;
    message: string;
    confirmLabel: string;
    cancelLabel: string;
    onConfirm: () => void;
    onCancel: () => void;
  } | null>(null);

  confirmation$ = this.confirmationRequests.asObservable();

  requestConfirmation(
    title: string,
    message: string,
    onConfirm: () => void,
    onCancel?: () => void,
    confirmLabel: string = 'Confirm',
    cancelLabel: string = 'Cancel'
  ): void {
    const id = `confirmation-${Date.now()}`;
    this.confirmationRequests.next({
      id,
      title,
      message,
      confirmLabel,
      cancelLabel,
      onConfirm,
      onCancel: onCancel || (() => {})
    });
  }

  confirm(id: string): void {
    const confirmation = this.confirmationRequests.value;
    if (confirmation && confirmation.id === id) {
      confirmation.onConfirm();
      this.confirmationRequests.next(null);
    }
  }

  cancelConfirmation(id: string): void {
    const confirmation = this.confirmationRequests.value;
    if (confirmation && confirmation.id === id) {
      confirmation.onCancel();
      this.confirmationRequests.next(null);
    }
  }

  // Statistics and metrics
  private stats = new BehaviorSubject<{
    totalNotifications: number;
    notificationsByType: Record<string, number>;
    oldestNotification?: number;
    newestNotification?: number;
  }>({
    totalNotifications: 0,
    notificationsByType: {}
  });

  stats$ = this.stats.asObservable();

  private updateStats(): void {
    const notifications = this.notifications.value;
    const notificationsByType: Record<string, number> = {};

    notifications.forEach(notification => {
      notificationsByType[notification.type] = (notificationsByType[notification.type] || 0) + 1;
    });

    const timestamps = notifications.map(n => n.timestamp).sort();
    const oldestNotification = timestamps.length > 0 ? timestamps[0] : undefined;
    const newestNotification = timestamps.length > 0 ? timestamps[timestamps.length - 1] : undefined;

    this.stats.next({
      totalNotifications: notifications.length,
      notificationsByType,
      oldestNotification,
      newestNotification
    });
  }

  // Initialize stats updates
  private initializeStatsUpdates(): void {
    this.notifications$.subscribe(() => {
      this.updateStats();
    });
  }

  // Export notifications (for debugging/admin)
  exportNotifications(): string {
    return JSON.stringify(this.notifications.value, null, 2);
  }

  // Import notifications (for testing/debugging)
  importNotifications(notificationsJson: string): void {
    try {
      const notifications = JSON.parse(notificationsJson);
      this.notifications.next(notifications);
    } catch (error) {
      console.error('Failed to import notifications:', error);
    }
  }
}
