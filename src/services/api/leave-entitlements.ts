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

export interface LeaveEntitlementItem {
  id: number;
  employee_id: number;
  employee_name: string;
  employee_no: string;
  year: number;
  leave_type_id: number;
  leave_type_code: string;
  leave_type_name: string;
  is_paid: boolean;
  entitled_days: string;
  created_at: string;
  updated_at: string;
}

export interface LeaveEntitlementDetail {
  leave_type_id: number;
  leave_type_name: string;
  is_paid: boolean;
  max_consecutive_days: number;
  entitled_days: number;
}

export interface LeaveEntitlementDetailWithMetadata
  extends LeaveEntitlementDetail {
  id: number;
  leave_type_code: string;
  created_at: string;
  updated_at: string;
}

export interface BatchCreateLeaveEntitlementsPayload {
  year: number;
  employee_ids: number[];
  overwrite: boolean;
}

export interface BatchCreateEmployeeResult {
  employee_id: number;
  employee_no: string;
  employee_name: string;
  entitlements_created: number;
  balances_initialized: number;
  summary: Record<string, number>;
}

export interface BatchCreateLeaveEntitlementsResponse {
  status: string;
  message: string;
  data: {
    year: number;
    mode: string;
    total_employees: number;
    successful: number;
    failed: number;
    results: {
      success: BatchCreateEmployeeResult[];
      failed: any[];
    };
  };
}

export interface BulkCreateLeaveEntitlementsPayload {
  year: number;
  company_id: number;
  overwrite: boolean;
}

export interface BulkCreateLeaveEntitlementsResponse {
  status: string;
  message: string;
  data: {
    total_employees: number;
    successful: number;
    failed: number;
    results: {
      success: any[];
      failed: any[];
    };
  };
}

export const getAllLeaveEntitlements = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/leave-entitlements`);
  return response;
};

export const getLeaveEntitlementById = async (
  employeeId: number,
  year: number
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(
    `/hr/leave-entitlements/employee/${employeeId}/year/${year}`
  );
  return response;
};

export const updateLeaveEntitlement = async (
  employeeId: number,
  year: number,
  data: { entitlements: Record<string, number> }
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.put(
    `/hr/leave-entitlements/employee/${employeeId}/year/${year}`,
    data
  );
  return response;
};

export const deleteLeaveEntitlement = async (
  employeeId: number,
  year: number
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.delete(
    `/hr/leave-entitlements/employee/${employeeId}/year/${year}`
  );
  return response;
};

export const batchCreateLeaveEntitlements = async (
  data: BatchCreateLeaveEntitlementsPayload
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.post(`/hr/leave-entitlements/bulk`, data);
  return response;
};

export const bulkCreateLeaveEntitlements = async (
  data: BulkCreateLeaveEntitlementsPayload
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.post(`/hr/leave-entitlements/bulk`, data);
  return response;
};
