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

export interface LeaveTypeTrendParams {
  year: number;
  branch_id: number;
  department_id?: number;
  division_id?: number;
  employee_id?: number;
  leave_type_id?: number;
  status_id?: number;
}

export interface LeaveTypeTrendSeriesItem {
  leave_type_id?: number | null;
  leave_type_code?: string | null;
  leave_type: string;
  total_days: number;
  applications?: number;
}

export interface LeaveTypeTrendMonthItem {
  month: number;
  month_label: string;
  leave_types: LeaveTypeTrendSeriesItem[];
}

export interface LeaveTypeTrendData {
  year: number;
  months: LeaveTypeTrendMonthItem[];
}

export interface LeaveTypeTrendResponse {
  success: boolean;
  data?: LeaveTypeTrendData;
  message?: string;
  error?: string;
}

const buildLeaveReportQueryString = (
  params: MonthlyLeaveReportParams | LeaveTypeTrendParams,
  includeMonth = true
) => {
  const queryParams = new URLSearchParams();
  queryParams.append('year', params.year.toString());

  if (includeMonth && 'month' in params) {
    queryParams.append('month', params.month.toString());
  }

  queryParams.append('branch_id', params.branch_id.toString());

  if (params.department_id) {
    queryParams.append('department_id', params.department_id.toString());
  }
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

  return queryParams.toString();
};

export const getMonthlyLeaveReport = async (params: MonthlyLeaveReportParams) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);

  const queryString = buildLeaveReportQueryString(params);
  const response = await api.get(`/hr/reports/monthly-leave?${queryString}`);
  return response;
};

export const getLeaveTypeTrendReport = async (params: LeaveTypeTrendParams) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);

  const queryString = buildLeaveReportQueryString(params, false);
  return api.get<LeaveTypeTrendResponse>(
    `/hr/reports/monthly-leave/leave-type-trend?${queryString}`
  );
};

export const exportMonthlyLeaveReport = async (params: MonthlyLeaveReportParams) => {
  const authToken = storage.getItem('sso_token');
  const queryString = buildLeaveReportQueryString(params);
  
  // For file download, we need to use fetch directly
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_APP_URL}hr/reports/monthly-leave/export?${queryString}`,
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${authToken}`,
      },
    }
  );
  
  return response;
};
