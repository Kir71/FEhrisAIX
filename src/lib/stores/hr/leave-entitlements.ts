import {
  getAllLeaveEntitlements,
  getLeaveEntitlementById,
  updateLeaveEntitlement,
  deleteLeaveEntitlement,
  type LeaveEntitlementItem,
  type LeaveEntitlementDetail,
  type LeaveEntitlementDetailWithMetadata,
} from '@/services/api/leave-entitlements';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

interface LeaveEntitlementsListResponse {
  status: string;
  message: string;
  data: {
    entitlements: LeaveEntitlementItem[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalRecords: number;
      recordsPerPage: number;
    };
  };
}

interface LeaveEntitlementByIdResponse {
  status: string;
  message: string;
  data: {
    employee: {
      id: number;
      first_name: string;
      last_name: string;
      employee_no: string;
    };
    year: number;
    entitlements: Record<string, LeaveEntitlementDetail>;
    entitlements_array: LeaveEntitlementDetailWithMetadata[];
    total_entitled_days: number;
  };
}

interface UpdateLeaveEntitlementPayload {
  entitlements: Record<string, number>;
}

interface LeaveEntitlementState {
  entitlements: LeaveEntitlementItem[];
  selectedEntitlement: LeaveEntitlementByIdResponse['data'] | null;
  loading: boolean;
  error: string | null;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    recordsPerPage: number;
  } | null;

  // Actions
  getAllLeaveEntitlements: () => Promise<void>;
  getLeaveEntitlementById: (
    employeeId: number,
    year: number
  ) => Promise<ApiResponse<any>>;
  updateLeaveEntitlement: (
    employeeId: number,
    year: number,
    data: UpdateLeaveEntitlementPayload
  ) => Promise<ApiResponse<any>>;
  deleteLeaveEntitlement: (
    employeeId: number,
    year: number
  ) => Promise<ApiResponse<any>>;
  clearError: () => void;
  resetSelectedEntitlement: () => void;
}

export const useLeaveEntitlementStore = create<LeaveEntitlementState>(
  (set, get) => ({
    entitlements: [],
    selectedEntitlement: null,
    loading: false,
    error: null,
    pagination: null,

    getAllLeaveEntitlements: async () => {
      set({ loading: true, error: null });
      try {
        const response = await getAllLeaveEntitlements();
        if (response.ok) {
          const fullResponse = response.data as LeaveEntitlementsListResponse;
          set({
            entitlements: fullResponse.data.entitlements,
            pagination: fullResponse.data.pagination,
            loading: false,
          });
        } else {
          set({
            error: 'Failed to fetch leave entitlements',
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

    getLeaveEntitlementById: async (
      employeeId: number,
      year: number
    ): Promise<ApiResponse<any>> => {
      set({ loading: true, error: null });
      try {
        const response = await getLeaveEntitlementById(employeeId, year);
        if (response.ok) {
          const fullResponse = response.data as LeaveEntitlementByIdResponse;
          set({
            selectedEntitlement: fullResponse.data,
            loading: false,
          });
        } else {
          set({
            error: 'Failed to fetch leave entitlement details',
            loading: false,
          });
        }
        return response;
      } catch (error) {
        set({
          selectedEntitlement: null,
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
              'An unexpected error occurred while fetching leave entitlement details.',
          },
        } as ApiResponse<any>;
      }
    },

    updateLeaveEntitlement: async (
      employeeId: number,
      year: number,
      data: UpdateLeaveEntitlementPayload
    ) => {
      set({ loading: true, error: null });
      try {
        const response = await updateLeaveEntitlement(employeeId, year, data);
        if (response.ok) {
          // Refresh the selected entitlement
          get().getLeaveEntitlementById(employeeId, year);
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
              'An unexpected error occurred while updating leave entitlement.',
          },
        } as ApiResponse<any>;
      }
    },

    deleteLeaveEntitlement: async (employeeId: number, year: number) => {
      set({ loading: true, error: null });
      try {
        const response = await deleteLeaveEntitlement(employeeId, year);
        if (response.ok) {
          // Refresh the entitlements list
          get().getAllLeaveEntitlements();
          // Clear selected entitlement
          set({ selectedEntitlement: null });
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
              'An unexpected error occurred while deleting leave entitlement.',
          },
        } as ApiResponse<any>;
      }
    },

    clearError: () => {
      set({ error: null });
    },

    resetSelectedEntitlement: () => {
      set({ selectedEntitlement: null });
    },
  })
);
