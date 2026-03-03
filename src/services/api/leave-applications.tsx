import storage from '@/components/utils/storageUtils';
import useAuthStore from '@/lib/stores/global/user';
import { create } from 'apisauce';

export interface LeaveApplicationDay {
  id: number;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number;
  leave_application_id: number;
  leave_date: string;
  day_type: string;
}

export interface NextApprover {
  tier_level: number;
  approver_id: number;
  approver_name: string;
  approver_type: string;
  approver_email: string;
}

export interface ApprovalHistoryItem {
  action: string;
  comments: string;
  action_at: string;
  tier_level: number;
  approver_id: number;
  approver_name: string;
}

export interface ApprovalDetails {
  is_rejected: boolean;
  total_tiers: number;
  current_tier: number;
  next_approvers: NextApprover[];
  approval_history: ApprovalHistoryItem[] | null;
  approval_progress: string;
  is_fully_approved: boolean;
  leave_application_id: number;
}

export interface LeaveApplication {
  id: number;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number;
  employee_id: number;
  leave_type_id: number;
  apply_year: number;
  start_date: string;
  end_date: string;
  total_days: string;
  is_full_day: boolean;
  leave_reason: string;
  leave_address: string;
  attachment_url: string | null;
  backup_person_id: number | null;
  status_id: number;
  applied_at: string;
  approved_at: string | null;
  approved_by: number | null;
  rejection_reason: string | null;
  working_days: string;
  leave_type_code: string;
  leave_type_name: string;
  status_code: string;
  status_name: string;
  employee_name: string;
  employee_no: string;
  backup_person_name: string | null;
  approver_name: string;
  approval_details: ApprovalDetails;
  days: LeaveApplicationDay[];
  holidays_excluded: string[];
}

export interface ApplyLeavePayload {
  employee_id: number;
  leave_type_id: number;
  start_date: string;
  end_date: string;
  day_types: string[];
  leave_reason: string;
  leave_address: string;
  backup_person_id?: number;
  attachment_url?: string;
}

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

export const getEmployeeLeaveApplications = async (employeeId: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(
    `/hr/leave-applications/employee/${employeeId}`
  );
  return response;
};

export const applyLeave = async (data: ApplyLeavePayload) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.post(`/hr/leave-applications`, data);
  return response;
};
