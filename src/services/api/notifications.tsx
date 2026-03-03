import storage from '@/components/utils/storageUtils';
import useAuthStore from '@/lib/stores/global/user';
import { create } from 'apisauce';

const api = create({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Logout user when receive 401 / error
api.addResponseTransform((response) => {
  if (response.status === 401) {
    window.location.href = process.env.NEXT_PUBLIC_SIGNOUT_URL ||
    'https://sso.jurunilai.com?signout=Y';
    useAuthStore.getState().logout();
  }
});

export const getNotifications = async (employee_id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/notifications/employee/${employee_id}`);
  return response;
};

export const getUnreadCount = async (employee_id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(
    `/hr/notifications/unread-count/employee/${employee_id}`
  );
  return response;
};

export const markNotificationAsRead = async (
  notification_id: number,
  employee_id: number
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.patch(
    `/hr/notifications/${notification_id}/employee/${employee_id}/read`
  );
  return response;
};

export const markAllAsRead = async (employee_id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.patch(
    `/hr/notifications/read-all/employee/${employee_id}`
  );
  return response;
};

export const deleteNotification = async (
  notification_id: number,
  employee_id: number
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.delete(
    `/hr/notifications/${notification_id}/employee/${employee_id}`
  );
  return response;
};

export const getNotificationPreferences = async (employee_id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(
    `/hr/notifications/preferences/employee/${employee_id}`
  );
  return response;
};

export const updateNotificationPreferences = async (
  employee_id: number,
  data: object
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.put(
    `/hr/notifications/preferences/employee/${employee_id}`,
    data
  );
  return response;
};
