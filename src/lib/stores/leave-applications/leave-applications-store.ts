import {
  getEmployeeLeaveApplications,
  applyLeave,
  type LeaveApplication,
  type ApplyLeavePayload,
} from '@/services/api/leave-applications';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

interface LeaveApplicationListObject {
  status: string;
  results: number;
  data: {
    leaveApplications: LeaveApplication[];
  };
}

interface LeaveApplicationDetailObject {
  status: string;
  message: string;
  data: {
    leave_application: LeaveApplication;
  };
}

interface LeaveApplicationState {
  leaveApplications: LeaveApplication[];
  selectedLeaveApplication: LeaveApplication | null;
  loading: boolean;
  error: string | null;

  // Actions
  getEmployeeLeaveApplications: (employeeId: number) => Promise<void>;
  applyLeave: (data: ApplyLeavePayload) => Promise<ApiResponse<any>>;
  clearError: () => void;
  resetSelectedLeaveApplication: () => void;
}

export const useLeaveApplicationStore = create<LeaveApplicationState>(
  (set, get) => ({
    leaveApplications: [],
    selectedLeaveApplication: null,
    loading: false,
    error: null,

    getEmployeeLeaveApplications: async (employeeId: number) => {
      set({ loading: true, error: null });
      try {
        const response = await getEmployeeLeaveApplications(employeeId);
        if (response.ok) {
          const fullResponse = response.data as LeaveApplicationListObject;
          set({
            leaveApplications: fullResponse.data.leaveApplications,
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

    applyLeave: async (data: ApplyLeavePayload) => {
      set({ loading: true, error: null });
      try {
        const response = await applyLeave(data);
        if (response.ok) {
          const fullResponse = response.data as LeaveApplicationDetailObject;
          set({
            selectedLeaveApplication: fullResponse.data.leave_application,
            loading: false,
          });
          // Refresh the leave applications list if employee_id is available
          if (data.employee_id) {
            get().getEmployeeLeaveApplications(data.employee_id);
          }
        } else {
          set({
            error: 'Failed to submit leave application',
            loading: false,
          });
        }
        return response;
      } catch (error) {
        set({
          error:
            error instanceof Error ? error.message : 'Unknown error occurred',
          loading: false,
        });
        return {
          ok: false,
          status: 500,
          data: {
            status: 'error',
            message:
              'An unexpected error occurred while submitting leave application.',
          },
        } as ApiResponse<any>;
      }
    },

    clearError: () => {
      set({ error: null });
    },

    resetSelectedLeaveApplication: () => {
      set({ selectedLeaveApplication: null });
    },
  })
);
