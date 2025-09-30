import {
  getAllLeaveStatuses,
  getLeaveStatusById,
  createLeaveStatus,
  updateLeaveStatus,
  deleteLeaveStatus,
} from '@/services/api/leave-statuses';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

interface LeaveStatus {
  id: number;
  code: string;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  created_by?: number | null;
  updated_by?: number | null;
}

interface LeaveStatusListObject {
  status: string;
  results: number;
  data: {
    leave_statuses: LeaveStatus[];
  };
}

interface LeaveStatusDetailObject {
  status: string;
  data: {
    leaveStatus: LeaveStatus;
  };
}

interface CreateLeaveStatusPayload {
  code: string;
  description: string;
  is_active?: boolean;
}

interface UpdateLeaveStatusPayload {
  code?: string;
  description?: string;
  is_active?: boolean;
}

interface LeaveStatusState {
  leaveStatuses: LeaveStatus[];
  selectedLeaveStatus: LeaveStatus | null;
  loading: boolean;
  error: string | null;

  // Actions
  getAllLeaveStatuses: () => Promise<void>;
  getLeaveStatusById: (id: number) => Promise<ApiResponse<any>>;
  createLeaveStatus: (
    data: CreateLeaveStatusPayload
  ) => Promise<ApiResponse<any>>;
  updateLeaveStatus: (
    id: number,
    data: UpdateLeaveStatusPayload
  ) => Promise<ApiResponse<any>>;
  deleteLeaveStatus: (id: number) => Promise<ApiResponse<any>>;
  clearError: () => void;
  resetSelectedLeaveStatus: () => void;
}

export const useLeaveStatusStore = create<LeaveStatusState>((set, get) => ({
  leaveStatuses: [],
  selectedLeaveStatus: null,
  loading: false,
  error: null,

  getAllLeaveStatuses: async () => {
    set({ loading: true, error: null });
    try {
      const response = await getAllLeaveStatuses();
      if (response.ok) {
        const fullResponse = response.data as LeaveStatusListObject;
        set({
          leaveStatuses: fullResponse.data.leave_statuses,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch leave statuses',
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

  getLeaveStatusById: async (id: number): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getLeaveStatusById(id);
      if (response.ok) {
        const fullResponse = response.data as LeaveStatusDetailObject;
        set({
          selectedLeaveStatus: fullResponse.data.leaveStatus,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch leave status details',
          loading: false,
        });
      }
      return response;
    } catch (error) {
      set({
        selectedLeaveStatus: null,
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
            'An unexpected error occurred while fetching leave status details.',
        },
      } as ApiResponse<any>;
    }
  },

  createLeaveStatus: async (data: CreateLeaveStatusPayload) => {
    set({ loading: true, error: null });
    try {
      const response = await createLeaveStatus(data);
      if (response.ok) {
        // Refresh the leave statuses list
        get().getAllLeaveStatuses();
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
          message: 'An unexpected error occurred while creating leave status.',
        },
      } as ApiResponse<any>;
    }
  },

  updateLeaveStatus: async (id: number, data: UpdateLeaveStatusPayload) => {
    set({ loading: true, error: null });
    try {
      const response = await updateLeaveStatus(id, data);
      if (response.ok) {
        // Refresh the leave statuses list
        get().getAllLeaveStatuses();
        // Update selected leave status if it's the one being updated
        if (get().selectedLeaveStatus?.id === id) {
          get().getLeaveStatusById(id);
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
          message: 'An unexpected error occurred while updating leave status.',
        },
      } as ApiResponse<any>;
    }
  },

  deleteLeaveStatus: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const response = await deleteLeaveStatus(id);
      if (response.ok) {
        // Refresh the leave statuses list
        get().getAllLeaveStatuses();
        // Clear selected leave status if it's the one being deleted
        if (get().selectedLeaveStatus?.id === id) {
          set({ selectedLeaveStatus: null });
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
          message: 'An unexpected error occurred while deleting leave status.',
        },
      } as ApiResponse<any>;
    }
  },

  clearError: () => {
    set({ error: null });
  },

  resetSelectedLeaveStatus: () => {
    set({ selectedLeaveStatus: null });
  },
}));
