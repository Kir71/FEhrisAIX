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

export interface EmployeeRole {
  employee_id: number;
  employee_no: string;
  first_name: string;
  last_name: string;
  email: string;
  role_id: number;
  role_name: string;
  role_code: string;
  role_description: string;
  role_assigned_at: string;
  last_login_at: string | null;
}

export interface EmployeeByRole {
  id: number;
  employee_no: string;
  first_name: string;
  last_name: string;
  email: string;
  employee_status: boolean;
  company_name: string;
  department_name: string;
  role_name: string;
  role_code: string;
  last_login_at: string | null;
  is_locked: boolean;
}

export const getEmployeeRole = async (employeeId: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/employee/${employeeId}/role`);
  return response;
};

export const getEmployeesByRole = async (roleCode: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/employees/role/${roleCode}`);
  return response;
};
