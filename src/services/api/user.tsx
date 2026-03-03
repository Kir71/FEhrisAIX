import storage from '@/components/utils/storageUtils';
import useAuthStore from '@/lib/stores/global/user';
import { create } from 'apisauce';

const api = create({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

//Logout user when receive 401 / error
api.addResponseTransform((response) => {
  if (response.status === 401) {
    window.location.href = process.env.NEXT_PUBLIC_SIGNOUT_URL ||
    'https://sso.jurunilai.com?signout=Y';
    useAuthStore.getState().logout();
  }
});

export const getUserDetailsSpecificId = async (id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/vims/users/${id}`);
  return response;
};

export const getAllUsers = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/vims/users');
  return response;
};

export const updateUserDetails = async (data: object, id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.put(`/vims/users/${id}`, data);
  return response;
};

export const createNewUser = async (data: object) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.post('/vims/users', data);
  return response;
};

export const deleteUserSpecific = async (id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.delete(`/vims/users/${id}`);
  return response;
};

export const getEmpHrisRole = async (id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/employee/${id}/role`);
  return response;
};

export const getEmpSystemHrisAccessByUsername = async (username: string) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/employee/system-access/${username}`);
  return response;
};
