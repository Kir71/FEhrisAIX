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

export const getEmployeeEducationHistory = async (employeeId: number) => {
  const token = storage.getItem('sso_token');
  return await api.get(
    `/hr/employee/${employeeId}/education-history`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
};

export const getEducationHistoryById = async (id: number) => {
  const token = storage.getItem('sso_token');
  return await api.get(
    `/hr/education-history/${id}`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
};

export const createEducationHistory = async (employeeId: number, data: any) => {
  const token = storage.getItem('sso_token');
  return await api.post(`/hr/employee/${employeeId}/education-history`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const updateEducationHistory = async (id: number, data: any) => {
  const token = storage.getItem('sso_token');
  return await api.put(`/hr/education-history/${id}`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const deleteEducationHistory = async (id: number) => {
  const token = storage.getItem('sso_token');
  return await api.delete(
    `/hr/education-history/${id}`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
};
