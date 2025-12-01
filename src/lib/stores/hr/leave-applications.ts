import { getEmployeeLeaveApplications } from '@/services/api/leave-applications';
import { create } from 'zustand';

export interface LeaveDay {
  id: number;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number;
  leave_application_id: number;
  leave_date: string;
  day_type: 'full_day' | 'half_day_am' | 'half_day_pm';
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
  backup_person_no: string | null;
  approved_by_name: string | null;
  approver_name: string;
  approval_details: ApprovalDetails;
  days: LeaveDay[];
}

interface Pagination {
  total: number;
  limit: number;
  offset: number;
  total_pages: number;
}

interface LeaveApplicationListObject {
  status: string;
  data: {
    leave_applications: LeaveApplication[];
    pagination: Pagination;
  };
}

interface LeaveApplicationState {
  leaveApplications: LeaveApplication[];
  pagination: Pagination | null;
  loading: boolean;
  error: string | null;

  // Actions
  getEmployeeLeaveApplications: (employeeId: number) => Promise<void>;
  clearError: () => void;
}

export const useLeaveApplicationStore = create<LeaveApplicationState>(
  (set) => ({
    leaveApplications: [],
    pagination: null,
    loading: false,
    error: null,

    getEmployeeLeaveApplications: async (employeeId: number) => {
      set({ loading: true, error: null });
      try {
        const response = await getEmployeeLeaveApplications(employeeId);
        if (response.ok) {
          const fullResponse = response.data as LeaveApplicationListObject;
          set({
            leaveApplications: fullResponse.data.leave_applications,
            pagination: fullResponse.data.pagination,
            loading: false,
          });
        } else {
          set({
            error: 'Failed to fetch leave applications',
            loading: false,
          });
        }
      } catch (error) {
        set({
          error:
            error instanceof Error ? error.message : 'Unknown error occurred',
          loading: false,
        });
      }
    },

    clearError: () => {
      set({ error: null });
    },
  })
);
