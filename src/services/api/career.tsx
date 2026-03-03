import { create } from 'apisauce';
import storage from '@/components/utils/storageUtils';
import useAuthStore from '@/lib/stores/global/user';

const api = create({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.addResponseTransform((response) => {
  if (response.status === 401) {
    useAuthStore.getState().logout();
    window.location.href = process.env.NEXT_PUBLIC_SIGNOUT_URL ||
    'https://sso.jurunilai.com?signout=Y';
  }
});

export const getEmployeeCareerHistory = async (employeeId: number) => {
  const token = storage.getItem('sso_token');
  return await api.get(
    `/hr/employee/${employeeId}/career-history`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
};

export const getCurrentPosition = async (employeeId: number) => {
  const token = storage.getItem('sso_token');
  return await api.get(
    `/hr/employee/${employeeId}/career-history/current`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
};

export const getCareerHistoryById = async (id: number) => {
  const token = storage.getItem('sso_token');
  return await api.get(
    `/hr/career-history/${id}`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
};

export const createCareerHistory = async (employeeId: number, data: any) => {
  const token = storage.getItem('sso_token');
  return await api.post(`/hr/employee/${employeeId}/career-history`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const updateCareerHistory = async (id: number, data: any) => {
  const token = storage.getItem('sso_token');
  return await api.put(`/hr/career-history/${id}`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const setAsCurrentPosition = async (id: number) => {
  const token = storage.getItem('sso_token');
  return await api.put(
    `/hr/career-history/${id}/set-current`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
};

export const deleteCareerHistory = async (id: number) => {
  const token = storage.getItem('sso_token');
  return await api.delete(
    `/hr/career-history/${id}`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
};
