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

// Get all family members for an employee
export const getEmployeeFamilyMembers = async (userId: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/employee/${userId}/family-members`);
  return response;
};

// Get family member by ID
export const getFamilyMemberById = async (id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/family-members/${id}`);
  return response;
};

// Create family member
export const createFamilyMember = async (userId: number, data: any) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.post(
    `/hr/employee/${userId}/family-members`,
    data
  );
  return response;
};

// Update family member
export const updateFamilyMember = async (id: number, data: any) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.put(`/hr/family-members/${id}`, data);
  return response;
};

// Delete family member
export const deleteFamilyMember = async (id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.delete(`/hr/family-members/${id}`);
  return response;
};
