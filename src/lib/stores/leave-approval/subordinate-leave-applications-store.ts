import {
  getSubordinateLeaveApplications,
  approveLeaveApplication,
  rejectLeaveApplication,
  withdrawLeaveApplication,
  cancelLeaveApplication,
} from '@/services/api/subordinate-leave-applications';
import type { LeaveApplication } from '@/services/api/leave-applications';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

interface SubordinateLeaveApplicationsResponse {
  status: string;
  data: {
    is_hr_officer?: boolean;
    leave_applications: LeaveApplication[];
    pagination: {
      total: number;
      limit: number;
      offset: number;
      total_pages: number;
    };
    hr_pending_approvals?: {
      is_hr_officer?: boolean;
      leave_applications: LeaveApplication[];
      pagination: {
        total: number;
        limit: number;
        offset: number;
        total_pages: number;
      };
    };
  };
}

interface ReviewLeaveResponse {
  status: string;
  message: string;
  data: {
    leave_application: LeaveApplication;
  };
}

interface SubordinateLeaveApplicationsState {
  leaveApplications: LeaveApplication[];
  loading: boolean;
  error: string | null;
  pagination: {
    total: number;
    limit: number;
    offset: number;
    total_pages: number;
  } | null;
  managerId: number | null;
  isHrOfficer: boolean;

  // Actions
  getSubordinateLeaveApplications: (employeeId: number) => Promise<void>;
  approveLeaveApplication: (
    leaveId: number,
    comments: string,
    hrEditData?: {
      leave_type_id: number;
      hr_edit_remarks: string;
    }
  ) => Promise<ApiResponse<any>>;
  rejectLeaveApplication: (
    leaveId: number,
    comments: string
  ) => Promise<ApiResponse<any>>;
  withdrawLeaveApplication: (
    leaveId: number,
    reason: string
  ) => Promise<ApiResponse<any>>;
  cancelLeaveApplication: (
    leaveId: number,
    reason: string
  ) => Promise<ApiResponse<any>>;
  clearError: () => void;
}

export const useSubordinateLeaveApplicationsStore =
  create<SubordinateLeaveApplicationsState>((set, get) => ({
    leaveApplications: [],
    loading: false,
    error: null,
    pagination: null,
    managerId: null,
    isHrOfficer: false,

    getSubordinateLeaveApplications: async (employeeId: number) => {
      set({ loading: true, error: null, managerId: employeeId });
      try {
        const response = await getSubordinateLeaveApplications(employeeId);
        if (response.ok) {
          const fullResponse =
            response.data as SubordinateLeaveApplicationsResponse;

          // Combine subordinate leave applications and HR pending approvals
          const subordinateApps = fullResponse.data.leave_applications || [];
          const hrApps =
            fullResponse.data.hr_pending_approvals?.leave_applications || [];
          const combinedApps = [...subordinateApps, ...hrApps];

          // Combine pagination totals
          const subordinatePagination = fullResponse.data.pagination;
          const hrPagination =
            fullResponse.data.hr_pending_approvals?.pagination;
          const totalRecords =
            subordinatePagination.total + (hrPagination?.total || 0);

          // Check is_hr_officer from either location
          const isHrOfficer =
            fullResponse.data.is_hr_officer ||
            fullResponse.data.hr_pending_approvals?.is_hr_officer ||
            false;

          set({
            leaveApplications: combinedApps,
            pagination: {
              ...subordinatePagination,
              total: totalRecords,
            },
            isHrOfficer: isHrOfficer,
            loading: false,
          });
        } else {
          set({
            error: 'Failed to fetch subordinate leave applications',
            loading: false,
          });
        }
      } catch (error) {
        console.error('Error fetching subordinate leave applications:', error);
        set({
          error:
            error instanceof Error ? error.message : 'Unknown error occurred',
          loading: false,
        });
      }
    },

    approveLeaveApplication: async (
      leaveId: number,
      comments: string,
      hrEditData?: {
        leave_type_id: number;
        hr_edit_remarks: string;
      }
    ) => {
      set({ loading: true, error: null });
      try {
        const response = await approveLeaveApplication(
          leaveId,
          comments,
          hrEditData
        );
        if (response.ok) {
          const managerId = get().managerId;
          if (managerId) {
            await get().getSubordinateLeaveApplications(managerId);
          }
        }
        set({ loading: false });
        return response;
      } catch (error) {
        console.error('Error approving:', error);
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
              'An unexpected error occurred while approving leave application.',
          },
        } as ApiResponse<any>;
      }
    },

    rejectLeaveApplication: async (leaveId: number, comments: string) => {
      set({ loading: true, error: null });
      try {
        const response = await rejectLeaveApplication(leaveId, comments);
        if (response.ok) {
          const managerId = get().managerId;
          if (managerId) {
            await get().getSubordinateLeaveApplications(managerId);
          }
        }
        set({ loading: false });
        return response;
      } catch (error) {
        console.error('Error rejecting:', error);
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
              'An unexpected error occurred while rejecting leave application.',
          },
        } as ApiResponse<any>;
      }
    },

    withdrawLeaveApplication: async (leaveId: number, reason: string) => {
      set({ loading: true, error: null });
      try {
        const response = await withdrawLeaveApplication(leaveId, reason);
        if (response.ok) {
          const managerId = get().managerId;
          if (managerId) {
            await get().getSubordinateLeaveApplications(managerId);
          }
        }
        set({ loading: false });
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
              'An unexpected error occurred while withdrawing leave application.',
          },
        } as ApiResponse<any>;
      }
    },

    cancelLeaveApplication: async (leaveId: number, reason: string) => {
      set({ loading: true, error: null });
      try {
        const response = await cancelLeaveApplication(leaveId, reason);
        if (response.ok) {
          const managerId = get().managerId;
          if (managerId) {
            await get().getSubordinateLeaveApplications(managerId);
          }
        }
        set({ loading: false });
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
              'An unexpected error occurred while canceling leave application.',
          },
        } as ApiResponse<any>;
      }
    },

    clearError: () => {
      set({ error: null });
    },
  }));