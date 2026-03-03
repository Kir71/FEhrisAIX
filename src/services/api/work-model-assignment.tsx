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

// Get employee work model assignments
export const getEmployeeWorkModel = async (userId: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/employee/${userId}/work-model`);
  return response;
};

// Assign work model to employee
export const assignWorkModel = async (userId: number, data: any) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.post(`/hr/employee/${userId}/work-model`, data);
  return response;
};

// Update employee work model assignment
export const updateEmployeeWorkModel = async (
  userId: number,
  assignmentId: number,
  data: any
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.put(
    `/hr/employee/${userId}/work-model/${assignmentId}`,
    data
  );
  return response;
};

// Delete employee work model assignment
export const deleteEmployeeWorkModel = async (
  userId: number,
  assignmentId: number
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.delete(
    `/hr/employee/${userId}/work-model/${assignmentId}`
  );
  return response;
};
