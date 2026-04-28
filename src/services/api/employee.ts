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
    window.location.href = process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
    useAuthStore.getState().logout();
  }
});

export interface Manager {
  id: number;
  employee_no: string;
  full_name: string;
  first_name: string;
  last_name: string;
  job_title: string | null;
  department_name: string | null;
  division_name: string | null;
  branch_name: string | null;
}

export const getAllEmployees = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/employees`);
  return response;
};

export const getAllActiveEmployees = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/employees/active`);
  return response;
};

export const getEmployeeById = async (id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/employee/${id}`);
  return response;
};

export const createEmployee = async (data: object) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.post('/hr/employees', data);
  return response;
};

export const updateEmployee = async (id: number, data: object) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.put(`/hr/employee/${id}`, data);
  return response;
};

export const updateEmployeeEmployement = async (id: number, data: object) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.put(`/hr/employee/${id}/employment`, data);
  return response;
};

export const deleteEmployee = async (id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.delete(`/hr/employee/${id}`);
  return response;
};

export const getEmployeeCompleteProfile = async (id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/employee/${id}/complete-profile`);
  return response;
};

export const getEmployeePersonal = async (id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/employee/${id}/personal`);
  return response;
};

export const updateEmployeePersonal = async (id: number, data: object) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.put(`/hr/employee/${id}/personal`, data);
  return response;
};

export const getEmergencyContacts = async (id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/employee/${id}/emergency-contacts`);
  return response;
};

export const updateEmergencyContact = async (
  employeeId: number,
  contactId: number,
  data: object
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.put(
    `/hr/employee/${employeeId}/emergency-contacts/${contactId}`,
    data
  );
  return response;
};

export const getManagersList = async (companyId: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(
    `/hr/employees/managers?company_id=${companyId}`
  );
  return response;
};

export const getEmployeeAttendance = async (employee_no: string) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/attendance/${employee_no}`);
  return response;
};

export const getEmployeeDisciplineWarningLetters = async (
  employeeId: string,
  year: string
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(
    `/hr/employees/${employeeId}/discipline/warning-letters?year=${year}`
  );
  return response;
};
