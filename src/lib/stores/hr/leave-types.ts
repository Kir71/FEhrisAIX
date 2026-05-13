import {
  getAllLeaveTypes,
  getLeaveTypeById,
  createLeaveType,
  updateLeaveType,
  deleteLeaveType,
} from '@/services/api/leave-types';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

interface LeaveType {
  id: number;
  code: string;
  description: string;
  is_paid: boolean;
  is_consecutive?: boolean;
  requires_consecutive_days?: boolean;
  max_consecutive_days: number;
  requires_medical_cert: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  created_by?: number | null;
  updated_by?: number | null;
}

interface LeaveTypeListObject {
  status: string;
  results: number;
  data: {
    leaveTypes: LeaveType[];
  };
}

interface LeaveTypeDetailObject {
  status: string;
  data: {
    leaveType: LeaveType;
  };
}

interface CreateLeaveTypePayload {
  code: string;
  description: string;
  is_paid?: boolean;
  max_consecutive_days?: number;
  requires_medical_cert?: boolean;
  is_active?: boolean;
}

interface UpdateLeaveTypePayload {
  code?: string;
  description?: string;
  is_paid?: boolean;
  is_consecutive?: boolean;
  requires_consecutive_days?: boolean;
  max_consecutive_days?: number;
  requires_medical_cert?: boolean;
  is_active?: boolean;
}

interface LeaveTypeState {
  leaveTypes: LeaveType[];
  selectedLeaveType: LeaveType | null;
  loading: boolean;
  error: string | null;

  // Actions
  getAllLeaveTypes: () => Promise<void>;
  getLeaveTypeById: (id: number) => Promise<ApiResponse<any>>;
  createLeaveType: (data: CreateLeaveTypePayload) => Promise<ApiResponse<any>>;
  updateLeaveType: (
    id: number,
    data: UpdateLeaveTypePayload
  ) => Promise<ApiResponse<any>>;
  deleteLeaveType: (id: number) => Promise<ApiResponse<any>>;
  clearError: () => void;
  resetSelectedLeaveType: () => void;
}

export const useLeaveTypeStore = create<LeaveTypeState>((set, get) => ({
  leaveTypes: [],
  selectedLeaveType: null,
  loading: false,
  error: null,

  getAllLeaveTypes: async () => {
    set({ loading: true, error: null });
    try {
      const response = await getAllLeaveTypes();
      if (response.ok) {
        const fullResponse = response.data as LeaveTypeListObject;
        const normalizedLeaveTypes = fullResponse.data.leaveTypes.map((item) => ({
          ...item,
          is_consecutive:
            item.is_consecutive ??
            item.requires_consecutive_days ??
            (item.max_consecutive_days || 0) > 0,
        }));
        set({
          leaveTypes: normalizedLeaveTypes,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch leave types',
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

  getLeaveTypeById: async (id: number): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getLeaveTypeById(id);
      if (response.ok) {
        const fullResponse = response.data as LeaveTypeDetailObject;
        const leaveType = fullResponse.data.leaveType;
        const normalizedLeaveType = {
          ...leaveType,
          is_consecutive:
            leaveType.is_consecutive ??
            leaveType.requires_consecutive_days ??
            (leaveType.max_consecutive_days || 0) > 0,
        };
        set({
          selectedLeaveType: normalizedLeaveType,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch leave type details',
          loading: false,
        });
      }
      return response;
    } catch (error) {
      set({
        selectedLeaveType: null,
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
            'An unexpected error occurred while fetching leave type details.',
        },
      } as ApiResponse<any>;
    }
  },

  createLeaveType: async (data: CreateLeaveTypePayload) => {
    set({ loading: true, error: null });
    try {
      const response = await createLeaveType(data);
      if (response.ok) {
        // Refresh the leave types list
        get().getAllLeaveTypes();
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
          message: 'An unexpected error occurred while creating leave type.',
        },
      } as ApiResponse<any>;
    }
  },

  updateLeaveType: async (id: number, data: UpdateLeaveTypePayload) => {
    set({ loading: true, error: null });
    try {
      const response = await updateLeaveType(id, data);
      if (response.ok) {
        // Refresh the leave types list
        get().getAllLeaveTypes();
        // Update selected leave type if it's the one being updated
        if (get().selectedLeaveType?.id === id) {
          get().getLeaveTypeById(id);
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
          message: 'An unexpected error occurred while updating leave type.',
        },
      } as ApiResponse<any>;
    }
  },

  deleteLeaveType: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const response = await deleteLeaveType(id);
      if (response.ok) {
        // Refresh the leave types list
        get().getAllLeaveTypes();
        // Clear selected leave type if it's the one being deleted
        if (get().selectedLeaveType?.id === id) {
          set({ selectedLeaveType: null });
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
          message: 'An unexpected error occurred while deleting leave type.',
        },
      } as ApiResponse<any>;
    }
  },

  clearError: () => {
    set({ error: null });
  },

  resetSelectedLeaveType: () => {
    set({ selectedLeaveType: null });
  },
}));
