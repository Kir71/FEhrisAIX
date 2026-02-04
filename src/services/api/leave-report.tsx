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

export interface MonthlyLeaveReportParams {
  year: number;
  month: number;
  branch_id: number;
  department_id?: number;
  division_id?: number;
  employee_id?: number;
  leave_type_id?: number;
  status_id?: number;
}

export const getMonthlyLeaveReport = async (params: MonthlyLeaveReportParams) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  
  const queryParams = new URLSearchParams();
  queryParams.append('year', params.year.toString());
  queryParams.append('month', params.month.toString());
  queryParams.append('branch_id', params.branch_id.toString());
  
  // Add department_id if provided
  if (params.department_id) {
    queryParams.append('department_id', params.department_id.toString());
  }
  // Add division_id if provided
  if (params.division_id) {
    queryParams.append('division_id', params.division_id.toString());
  }
  if (params.employee_id) {
    queryParams.append('employee_id', params.employee_id.toString());
  }
  if (params.leave_type_id) {
    queryParams.append('leave_type_id', params.leave_type_id.toString());
  }
  if (params.status_id) {
    queryParams.append('status_id', params.status_id.toString());
  }
  
  const response = await api.get(`/hr/reports/monthly-leave?${queryParams.toString()}`);
  return response;
};

export const exportMonthlyLeaveReport = async (params: MonthlyLeaveReportParams) => {
  const authToken = storage.getItem('sso_token');
  
  const queryParams = new URLSearchParams();
  queryParams.append('year', params.year.toString());
  queryParams.append('month', params.month.toString());
  queryParams.append('branch_id', params.branch_id.toString());
  
  // Add department_id if provided
  if (params.department_id) {
    queryParams.append('department_id', params.department_id.toString());
  }
  // Add division_id if provided
  if (params.division_id) {
    queryParams.append('division_id', params.division_id.toString());
  }
  if (params.employee_id) {
    queryParams.append('employee_id', params.employee_id.toString());
  }
  if (params.leave_type_id) {
    queryParams.append('leave_type_id', params.leave_type_id.toString());
  }
  if (params.status_id) {
    queryParams.append('status_id', params.status_id.toString());
  }
  
  // For file download, we need to use fetch directly
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_APP_URL}hr/reports/monthly-leave/export?${queryParams.toString()}`,
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${authToken}`,
      },
    }
  );
  
  return response;
};