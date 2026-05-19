import { getAllStates, getStateById, createState, updateState, updateStateWeekend, deleteState } from '@/services/api/state';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

export interface HrState {
  id: number;
  code: string;
  name: string;
  country_id: number;
  weekend_day_1: number;
  weekend_day_2: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  country_name?: string;
  country_code?: string;
}

interface StateListObject {
  status: string;
  results: number;
  data: {
    states: HrState[];
  };
}

interface StateDetailObject {
  status: string;
  data: {
    state: HrState;
  };
}

export interface CreateStatePayload {
  code: string;
  name: string;
  country_id: number;
  weekend_day_1: number;
  weekend_day_2: number;
  is_active?: boolean;
}

export interface UpdateStatePayload {
  code?: string;
  name?: string;
  country_id?: number;
  weekend_day_1?: number;
  weekend_day_2?: number;
  is_active?: boolean;
}

interface HrStateStore {
  states: HrState[];
  selectedState: HrState | null;
  loading: boolean;
  error: string | null;

  getAllStates: () => Promise<void>;
  getStateById: (id: number) => Promise<ApiResponse<any>>;
  createState: (data: CreateStatePayload) => Promise<ApiResponse<any>>;
  updateState: (id: number, data: UpdateStatePayload) => Promise<ApiResponse<any>>;
  deleteState: (id: number) => Promise<ApiResponse<any>>;
  clearError: () => void;
  updateStateWeekend: (id: number, data: UpdateStateWeekendPayload) => Promise<ApiResponse<any>>;
}

export interface UpdateStateWeekendPayload {
  weekend_day_1?: number;
  weekend_day_2?: number;
}

export const useHrStateStore = create<HrStateStore>((set, get) => ({
  states: [],
  selectedState: null,
  loading: false,
  error: null,

  getAllStates: async () => {
    set({ loading: true, error: null });
    try {
      const response = await getAllStates();
      if (response.ok) {
        const fullResponse = response.data as StateListObject;
        set({ states: fullResponse.data.states, loading: false });
      } else {
        set({ error: 'Failed to fetch states', loading: false });
      }
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unknown error occurred', loading: false });
    }
  },

  getStateById: async (id: number): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getStateById(id);
      if (response.ok) {
        const fullResponse = response.data as StateDetailObject;
        set({ selectedState: fullResponse.data.state, loading: false });
      } else {
        set({ error: 'Failed to fetch state details', loading: false });
      }
      return response;
    } catch (error) {
      set({ selectedState: null, error: error instanceof Error ? error.message : 'Unknown error occurred', loading: false });
      return { ok: false, status: 500, data: { status: 'error', message: 'An unexpected error occurred.' } } as ApiResponse<any>;
    }
  },

  createState: async (data: CreateStatePayload) => {
    set({ loading: true, error: null });
    try {
      const response = await createState(data);
      if (response.ok) get().getAllStates();
      set({ loading: false });
      return response;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unknown error occurred', loading: false });
      return { ok: false, status: 500, data: { status: 'error', message: 'An unexpected error occurred while creating state.' } } as ApiResponse<any>;
    }
  },

  updateState: async (id: number, data: UpdateStatePayload) => {
    set({ loading: true, error: null });
    try {
      const response = await updateState(id, data);
      if (response.ok) get().getAllStates();
      set({ loading: false });
      return response;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unknown error occurred', loading: false });
      return { ok: false, status: 500, data: { status: 'error', message: 'An unexpected error occurred while updating state.' } } as ApiResponse<any>;
    }
  },

  updateStateWeekend: async (id: number, data: UpdateStateWeekendPayload) => {
    set({ loading: true, error: null });
    try {
      const response = await updateStateWeekend(id, data);
      if (response.ok) get().getAllStates();
      set({ loading: false });
      return response;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unknown error occurred', loading: false });
      return { ok: false, status: 500, data: { status: 'error', message: 'An unexpected error occurred while updating state weekend.' } } as ApiResponse<any>;
    }
  },

  deleteState: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const response = await deleteState(id);
      if (response.ok) {
        get().getAllStates();
        if (get().selectedState?.id === id) set({ selectedState: null });
      }
      set({ loading: false });
      return response;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unknown error occurred', loading: false });
      return { ok: false, status: 500, data: { status: 'error', message: 'An unexpected error occurred while deleting state.' } } as ApiResponse<any>;
    }
  },

  clearError: () => set({ error: null }),
}));
