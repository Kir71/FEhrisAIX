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

export const getAllLeaveTypes = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/leave-types`);
  return response;
};

export const getLeaveTypeById = async (id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/leave-types/${id}`);
  return response;
};

export const createLeaveType = async (data: object) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.post('/hr/leave-types', data);
  return response;
};

export const updateLeaveType = async (id: number, data: object) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.put(`/hr/leave-types/${id}`, data);
  return response;
};

export const deleteLeaveType = async (id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.delete(`/hr/leave-types/${id}`);
  return response;
};
