import {
  getAllWorkModels,
  getWorkModelById,
  createWorkModel,
  updateWorkModel,
  deleteWorkModel,
} from '@/services/api/work-models';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

export interface WorkModel {
  id: number;
  name: string;
  code: string;
  description: string | null;
  is_active: boolean;
  employee_count?: string;
  created_at: string;
  updated_at: string;
}

interface WorkModelListObject {
  status: string;
  results: number;
  data: {
    workModels: WorkModel[];
  };
}

interface WorkModelDetailObject {
  status: string;
  data: {
    workModel: WorkModel;
  };
}

interface CreateWorkModelPayload {
  name: string;
  code: string;
  description: string;
  is_active?: boolean;
}

interface UpdateWorkModelPayload {
  name?: string;
  code?: string;
  description?: string;
  is_active?: boolean;
}

interface WorkModelState {
  workModels: WorkModel[];
  selectedWorkModel: WorkModel | null;
  loading: boolean;
  error: string | null;

  // Actions
  getAllWorkModels: () => Promise<void>;
  getWorkModelById: (id: number) => Promise<ApiResponse<any>>;
  createWorkModel: (data: CreateWorkModelPayload) => Promise<ApiResponse<any>>;
  updateWorkModel: (
    id: number,
    data: UpdateWorkModelPayload
  ) => Promise<ApiResponse<any>>;
  deleteWorkModel: (id: number) => Promise<ApiResponse<any>>;
  clearError: () => void;
  resetSelectedWorkModel: () => void;
}

export const useWorkModelStore = create<WorkModelState>((set, get) => ({
  workModels: [],
  selectedWorkModel: null,
  loading: false,
  error: null,

  getAllWorkModels: async () => {
    set({ loading: true, error: null });
    try {
      const response = await getAllWorkModels();
      if (response.ok) {
        const fullResponse = response.data as WorkModelListObject;
        set({
          workModels: fullResponse.data.workModels,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch work models',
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

  getWorkModelById: async (id: number): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getWorkModelById(id);
      if (response.ok) {
        const fullResponse = response.data as WorkModelDetailObject;
        set({
          selectedWorkModel: fullResponse.data.workModel,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch work model details',
          loading: false,
        });
      }
      return response;
    } catch (error) {
      set({
        selectedWorkModel: null,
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
            'An unexpected error occurred while fetching work model details.',
        },
      } as ApiResponse<any>;
    }
  },

  createWorkModel: async (data: CreateWorkModelPayload) => {
    set({ loading: true, error: null });
    try {
      const response = await createWorkModel(data);
      if (response.ok) {
        // Refresh the work models list
        get().getAllWorkModels();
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
          message: 'An unexpected error occurred while creating work model.',
        },
      } as ApiResponse<any>;
    }
  },

  updateWorkModel: async (id: number, data: UpdateWorkModelPayload) => {
    set({ loading: true, error: null });
    try {
      const response = await updateWorkModel(id, data);
      if (response.ok) {
        // Refresh the work models list
        get().getAllWorkModels();
        // Update selected work model if it's the one being updated
        if (get().selectedWorkModel?.id === id) {
          get().getWorkModelById(id);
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
          message: 'An unexpected error occurred while updating work model.',
        },
      } as ApiResponse<any>;
    }
  },

  deleteWorkModel: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const response = await deleteWorkModel(id);
      if (response.ok) {
        // Refresh the work models list
        get().getAllWorkModels();
        // Clear selected work model if it's the one being deleted
        if (get().selectedWorkModel?.id === id) {
          set({ selectedWorkModel: null });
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
          message: 'An unexpected error occurred while deleting work model.',
        },
      } as ApiResponse<any>;
    }
  },

  clearError: () => {
    set({ error: null });
  },

  resetSelectedWorkModel: () => {
    set({ selectedWorkModel: null });
  },
}));
