import {
  getEmployeeWorkModel,
  assignWorkModel,
  updateEmployeeWorkModel,
  deleteEmployeeWorkModel,
} from '@/services/api/work-model-assignment';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

export interface WorkModelAssignment {
  id: number;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number;
  employee_id: number;
  work_model_id: number;
  policy_id: number;
  start_date: string;
  end_date: string | null;
  custom_config: {
    reason?: string;
    onsite_days?: number;
    remote_days?: number;
    onsite_schedule?: string[];
    approved_by_manager?: boolean;
  } | null;
  is_active: boolean;
  status: string;
  approved_by: number | null;
  approved_at: string | null;
  approval_notes: string | null;
  notes: string | null;
  work_model_code: string;
  work_model_name: string;
  policy_name: string;
  policy_hybrid_config: any | null;
  policy_remote_config: any | null;
  policy_onsite_config: any | null;
}

interface WorkModelAssignmentListObject {
  status: string;
  results: number;
  data: {
    assignments: WorkModelAssignment[];
  };
}

interface AssignWorkModelPayload {
  work_model_id: number;
  policy_id: number;
  start_date: string;
  end_date: string | null;
  custom_config?: {
    onsite_days?: number;
    remote_days?: number;
    onsite_schedule?: string[];
    reason?: string;
    approved_by_manager?: boolean;
  };
  status: string;
  notes?: string;
}

interface UpdateWorkModelPayload {
  end_date?: string | null;
  status?: string;
  notes?: string;
  custom_config?: {
    onsite_days?: number;
    remote_days?: number;
    onsite_schedule?: string[];
    reason?: string;
    approved_by_manager?: boolean;
  };
}

interface WorkModelAssignmentState {
  assignments: WorkModelAssignment[];
  loading: boolean;
  error: string | null;

  // Actions
  getEmployeeWorkModel: (userId: number) => Promise<void>;
  assignWorkModel: (
    userId: number,
    data: AssignWorkModelPayload
  ) => Promise<ApiResponse<any>>;
  updateEmployeeWorkModel: (
    userId: number,
    assignmentId: number,
    data: UpdateWorkModelPayload
  ) => Promise<ApiResponse<any>>;
  deleteEmployeeWorkModel: (
    userId: number,
    assignmentId: number
  ) => Promise<ApiResponse<any>>;
  clearError: () => void;
}

export const useWorkModelAssignmentStore = create<WorkModelAssignmentState>(
  (set, get) => ({
    assignments: [],
    loading: false,
    error: null,

    getEmployeeWorkModel: async (userId: number) => {
      set({ loading: true, error: null });
      try {
        const response = await getEmployeeWorkModel(userId);
        if (response.ok) {
          const fullResponse = response.data as WorkModelAssignmentListObject;
          set({
            assignments: fullResponse.data.assignments,
            loading: false,
          });
        } else {
          set({
            error: 'Failed to fetch work model assignments',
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

    assignWorkModel: async (userId: number, data: AssignWorkModelPayload) => {
      set({ loading: true, error: null });
      try {
        const response = await assignWorkModel(userId, data);
        if (response.ok) {
          // Refresh the assignments list
          get().getEmployeeWorkModel(userId);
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
            message: 'An unexpected error occurred while assigning work model.',
          },
        } as ApiResponse<any>;
      }
    },

    updateEmployeeWorkModel: async (
      userId: number,
      assignmentId: number,
      data: UpdateWorkModelPayload
    ) => {
      set({ loading: true, error: null });
      try {
        const response = await updateEmployeeWorkModel(
          userId,
          assignmentId,
          data
        );
        if (response.ok) {
          // Refresh the assignments list
          get().getEmployeeWorkModel(userId);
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
              'An unexpected error occurred while updating work model assignment.',
          },
        } as ApiResponse<any>;
      }
    },

    deleteEmployeeWorkModel: async (userId: number, assignmentId: number) => {
      set({ loading: true, error: null });
      try {
        const response = await deleteEmployeeWorkModel(userId, assignmentId);
        if (response.ok) {
          // Refresh the assignments list
          get().getEmployeeWorkModel(userId);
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
              'An unexpected error occurred while deleting work model assignment.',
          },
        } as ApiResponse<any>;
      }
    },

    clearError: () => {
      set({ error: null });
    },
  })
);
