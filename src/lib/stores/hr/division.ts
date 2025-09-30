import {
  getAllDivisions,
  getDivisionById,
  createDivision,
  updateDivision,
  deleteDivision,
} from '@/services/api/division';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

interface Division {
  id: number;
  code: string;
  name: string;
  description: string | null;
  company_id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  created_by?: number | null;
  updated_by?: number | null;
}

interface DivisionListObject {
  status: string;
  results: number;
  data: {
    divisions: Division[];
  };
}

interface DivisionDetailObject {
  status: string;
  data: {
    division: Division;
  };
}

interface CreateDivisionPayload {
  code: string;
  name: string;
  description?: string;
  company_id: number;
  is_active?: boolean;
}

interface UpdateDivisionPayload {
  code?: string;
  name?: string;
  description?: string;
  is_active?: boolean;
}

interface DivisionState {
  divisions: Division[];
  selectedDivision: Division | null;
  loading: boolean;
  error: string | null;

  // Actions
  getAllDivisions: () => Promise<void>;
  getDivisionById: (id: number) => Promise<ApiResponse<any>>;
  createDivision: (data: CreateDivisionPayload) => Promise<ApiResponse<any>>;
  updateDivision: (
    id: number,
    data: UpdateDivisionPayload
  ) => Promise<ApiResponse<any>>;
  deleteDivision: (id: number) => Promise<ApiResponse<any>>;
  clearError: () => void;
  resetSelectedDivision: () => void;
}

export const useDivisionStore = create<DivisionState>((set, get) => ({
  divisions: [],
  selectedDivision: null,
  loading: false,
  error: null,

  getAllDivisions: async () => {
    set({ loading: true, error: null });
    try {
      const response = await getAllDivisions();
      if (response.ok) {
        const fullResponse = response.data as DivisionListObject;
        set({
          divisions: fullResponse.data.divisions,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch divisions',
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

  getDivisionById: async (id: number): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getDivisionById(id);
      if (response.ok) {
        const fullResponse = response.data as DivisionDetailObject;
        set({
          selectedDivision: fullResponse.data.division,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch division details',
          loading: false,
        });
      }
      return response;
    } catch (error) {
      set({
        selectedDivision: null,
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
            'An unexpected error occurred while fetching division details.',
        },
      } as ApiResponse<any>;
    }
  },

  createDivision: async (data: CreateDivisionPayload) => {
    set({ loading: true, error: null });
    try {
      const response = await createDivision(data);
      if (response.ok) {
        // Refresh the divisions list
        get().getAllDivisions();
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
          message: 'An unexpected error occurred while creating division.',
        },
      } as ApiResponse<any>;
    }
  },

  updateDivision: async (id: number, data: UpdateDivisionPayload) => {
    set({ loading: true, error: null });
    try {
      const response = await updateDivision(id, data);
      if (response.ok) {
        // Refresh the divisions list
        get().getAllDivisions();
        // Update selected division if it's the one being updated
        if (get().selectedDivision?.id === id) {
          get().getDivisionById(id);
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
          message: 'An unexpected error occurred while updating division.',
        },
      } as ApiResponse<any>;
    }
  },

  deleteDivision: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const response = await deleteDivision(id);
      if (response.ok) {
        // Refresh the divisions list
        get().getAllDivisions();
        // Clear selected division if it's the one being deleted
        if (get().selectedDivision?.id === id) {
          set({ selectedDivision: null });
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
          message: 'An unexpected error occurred while deleting division.',
        },
      } as ApiResponse<any>;
    }
  },

  clearError: () => {
    set({ error: null });
  },

  resetSelectedDivision: () => {
    set({ selectedDivision: null });
  },
}));
