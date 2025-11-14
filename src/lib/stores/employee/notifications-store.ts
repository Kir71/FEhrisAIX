import {
  getNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllAsRead,
  deleteNotification,
  getNotificationPreferences,
  updateNotificationPreferences,
} from '@/services/api/notifications';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

export interface Notification {
  id: number;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number | null;
  employee_id: number;
  notification_type: string;
  title: string;
  message: string;
  priority_level: string;
  related_entity_type: string;
  related_entity_id: number;
  action_url: string;
  is_read: boolean;
  read_at: string | null;
  expires_at: string | null;
  metadata: {
    approver_id?: number;
    approver_name?: string;
    rejection_reason?: string;
    leave_type?: string;
    end_date?: string;
    start_date?: string;
    employee_id?: number;
    employee_name?: string;
  };
}

interface NotificationListObject {
  status: string;
  notifications: Notification[];
  total: number;
  page: number;
  totalPages: number;
}

interface UnreadCountObject {
  status: string;
  data: {
    unread_count: number;
  };
}

interface NotificationPreferencesPayload {
  notification_type: string;
  in_app_enabled: boolean;
  email_enabled: boolean;
}

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;

  // Actions
  getNotifications: (employee_id: number) => Promise<void>;
  getUnreadCount: (employee_id: number) => Promise<void>;
  markNotificationAsRead: (
    notification_id: number,
    employee_id: number
  ) => Promise<ApiResponse<any>>;
  markAllAsRead: (employee_id: number) => Promise<ApiResponse<any>>;
  deleteNotification: (
    notification_id: number,
    employee_id: number
  ) => Promise<ApiResponse<any>>;
  getNotificationPreferences: (
    employee_id: number
  ) => Promise<ApiResponse<any>>;
  updateNotificationPreferences: (
    employee_id: number,
    data: NotificationPreferencesPayload
  ) => Promise<ApiResponse<any>>;
  clearError: () => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: null,

  getNotifications: async (employee_id: number) => {
    set({ loading: true, error: null });
    try {
      const response = await getNotifications(employee_id);
      if (response.ok) {
        const fullResponse = response.data as NotificationListObject;
        const unreadCount = fullResponse.notifications.filter(
          (n) => n.read_at === null
        ).length;
        set({
          notifications: fullResponse.notifications,
          unreadCount: unreadCount,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch notifications',
          loading: false,
        });
      }
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
        loading: false,
      });
    }
  },

  getUnreadCount: async (employee_id: number) => {
    try {
      const response = await getUnreadCount(employee_id);
      if (response.ok) {
        const fullResponse = response.data as UnreadCountObject;
        set({
          unreadCount: fullResponse.data.unread_count,
        });
      }
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
    }
  },

  markNotificationAsRead: async (
    notification_id: number,
    employee_id: number
  ): Promise<ApiResponse<any>> => {
    try {
      const response = await markNotificationAsRead(
        notification_id,
        employee_id
      );
      if (response.ok) {
        set((state) => ({
          notifications: state.notifications.map((notification) =>
            notification.id === notification_id
              ? {
                  ...notification,
                  is_read: true,
                  read_at: new Date().toISOString(),
                }
              : notification
          ),
          unreadCount: state.notifications.filter((n) =>
            n.id === notification_id ? false : n.read_at === null
          ).length,
        }));
      }
      return response;
    } catch (error) {
      return {
        ok: false,
        status: 500,
        data: {
          status: 'error',
          message:
            'An unexpected error occurred while marking notification as read.',
        },
      } as ApiResponse<any>;
    }
  },

  markAllAsRead: async (employee_id: number): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await markAllAsRead(employee_id);
      if (response.ok) {
        get().getNotifications(employee_id);
        set({ unreadCount: 0 });
      }
      set({ loading: false });
      return response;
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
        loading: false,
      });
      return {
        ok: false,
        status: 500,
        data: {
          status: 'error',
          message:
            'An unexpected error occurred while marking all notifications as read.',
        },
      } as ApiResponse<any>;
    }
  },

  deleteNotification: async (
    notification_id: number,
    employee_id: number
  ): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await deleteNotification(notification_id, employee_id);
      if (response.ok) {
        set((state) => ({
          notifications: state.notifications.filter(
            (notification) => notification.id !== notification_id
          ),
          unreadCount: state.notifications.filter(
            (n) => n.id !== notification_id && n.read_at === null
          ).length,
        }));
      }
      set({ loading: false });
      return response;
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
        loading: false,
      });
      return {
        ok: false,
        status: 500,
        data: {
          status: 'error',
          message: 'An unexpected error occurred while deleting notification.',
        },
      } as ApiResponse<any>;
    }
  },

  getNotificationPreferences: async (
    employee_id: number
  ): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getNotificationPreferences(employee_id);
      set({ loading: false });
      return response;
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
        loading: false,
      });
      return {
        ok: false,
        status: 500,
        data: {
          status: 'error',
          message:
            'An unexpected error occurred while fetching notification preferences.',
        },
      } as ApiResponse<any>;
    }
  },

  updateNotificationPreferences: async (
    employee_id: number,
    data: NotificationPreferencesPayload
  ): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await updateNotificationPreferences(employee_id, data);
      set({ loading: false });
      return response;
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
        loading: false,
      });
      return {
        ok: false,
        status: 500,
        data: {
          status: 'error',
          message:
            'An unexpected error occurred while updating notification preferences.',
        },
      } as ApiResponse<any>;
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));
