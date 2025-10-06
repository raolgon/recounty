import { useCallback } from 'react';
import { useToast, type ToastType } from '../contexts/ToastContext';

interface ToastOptions {
  duration?: number;
  message?: string;
}

export function useToastNotifications() {
  const { addToast } = useToast();

  // Success toast - 3 seconds default
  const showSuccess = useCallback((title: string, message?: string, options?: ToastOptions) => {
    return addToast('success', title, message, options?.duration);
  }, [addToast]);

  // Error toast - 5 seconds default
  const showError = useCallback((title: string, message?: string, options?: ToastOptions) => {
    return addToast('error', title, message, options?.duration);
  }, [addToast]);

  // Warning toast - 5 seconds default
  const showWarning = useCallback((title: string, message?: string, options?: ToastOptions) => {
    return addToast('warning', title, message, options?.duration);
  }, [addToast]);

  // Info toast - 4 seconds default
  const showInfo = useCallback((title: string, message?: string, options?: ToastOptions) => {
    return addToast('info', title, message, options?.duration);
  }, [addToast]);

  // Generic toast with custom type
  const showToast = useCallback((type: ToastType, title: string, message?: string, options?: ToastOptions) => {
    return addToast(type, title, message, options?.duration);
  }, [addToast]);

  // Common notification scenarios
  const notifyAttendanceSubmitted = useCallback((count: number) => {
    return showSuccess(
      'Attendance Recorded',
      `Successfully recorded ${count} attendance${count !== 1 ? 's' : ''}`
    );
  }, [showSuccess]);

  const notifyError = useCallback((operation: string, error?: string) => {
    return showError(
      `${operation} Failed`,
      error || `An error occurred while ${operation.toLowerCase()}. Please try again.`
    );
  }, [showError]);

  const notifyWarning = useCallback((title: string, message: string) => {
    return showWarning(title, message);
  }, [showWarning]);

  const notifyInfo = useCallback((title: string, message: string) => {
    return showInfo(title, message);
  }, [showInfo]);

  // Network-related notifications
  const notifyNetworkError = useCallback((operation: string = 'Operation') => {
    return showError(
      'Connection Error',
      `${operation} failed due to network issues. Please check your connection and try again.`
    );
  }, [showError]);

  const notifyOffline = useCallback(() => {
    return showWarning(
      'Offline Mode',
      'You are currently offline. Some features may be limited.'
    );
  }, [showWarning]);

  const notifyOnline = useCallback(() => {
    return showSuccess(
      'Back Online',
      'Connection restored. All features are now available.'
    );
  }, [showSuccess]);

  // Validation notifications
  const notifyValidationError = useCallback((field: string, message?: string) => {
    return showError(
      'Validation Error',
      message || `Please check the ${field} field and try again.`
    );
  }, [showError]);

  // Authentication notifications
  const notifyLoginSuccess = useCallback((userName: string) => {
    return showSuccess(
      'Welcome Back!',
      `Successfully logged in as ${userName}`
    );
  }, [showSuccess]);

  const notifyLoginError = useCallback((reason?: string) => {
    return showError(
      'Login Failed',
      reason || 'Invalid credentials. Please check your username and password.'
    );
  }, [showError]);

  const notifyLogout = useCallback(() => {
    return showInfo(
      'Logged Out',
      'You have been successfully logged out.'
    );
  }, [showInfo]);

  // Data operation notifications
  const notifySaveSuccess = useCallback((item: string) => {
    return showSuccess(
      'Saved Successfully',
      `${item} has been saved successfully.`
    );
  }, [showSuccess]);

  const notifySaveError = useCallback((item: string) => {
    return showError(
      'Save Failed',
      `Failed to save ${item}. Please try again.`
    );
  }, [showError]);

  const notifyDeleteSuccess = useCallback((item: string) => {
    return showSuccess(
      'Deleted Successfully',
      `${item} has been deleted successfully.`
    );
  }, [showSuccess]);

  const notifyDeleteError = useCallback((item: string) => {
    return showError(
      'Delete Failed',
      `Failed to delete ${item}. Please try again.`
    );
  }, [showError]);

  return {
    // Core functions
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showToast,

    // Common scenarios
    notifyAttendanceSubmitted,
    notifyError,
    notifyWarning,
    notifyInfo,

    // Network
    notifyNetworkError,
    notifyOffline,
    notifyOnline,

    // Validation
    notifyValidationError,

    // Authentication
    notifyLoginSuccess,
    notifyLoginError,
    notifyLogout,

    // Data operations
    notifySaveSuccess,
    notifySaveError,
    notifyDeleteSuccess,
    notifyDeleteError
  };
}