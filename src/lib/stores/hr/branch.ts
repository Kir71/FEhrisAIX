import {
  getAllBranches,
  getBranchById,
  createBranch,
  updateBranch,
  deleteBranch,
} from '@/services/api/branch';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

interface Branch {
  id: number;
  code: string;
  name: string;
  description: string | null;
  company_id: number;
  region_id: number;
  state_id: number | null;
  address: string | null;
  contact_no: string | null;
  email: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  created_by?: number | null;
  updated_by?: number | null;
  company_name: string;
  company_code: string;
  region_name: string;
  region_code: string;
  state_name?: string;
}

interface BranchListObject {
  status: string;
  results: number;
  data: {
    branches: Branch[];
  };
}

interface BranchDetailObject {
  status: string;
  data: {
    branch: Branch;
  };
}

interface CreateBranchPayload {
  code: string;
  name: string;
  description?: string;
  company_id: number;
  region_id: number;
  state_id?: number | null;
  address?: string;
  contact_no?: string;
  email?: string;
  is_active?: boolean;
}

interface UpdateBranchPayload {
  code?: string;
  name?: string;
  description?: string;
  region_id?: number;
  state_id?: number | null;
  address?: string;
  contact_no?: string;
  email?: string;
  is_active?: boolean;
}

interface BranchState {
  branches: Branch[];
  selectedBranch: Branch | null;
  loading: boolean;
  error: string | null;

  // Actions
  getAllBranches: () => Promise<void>;
  getBranchById: (id: number) => Promise<ApiResponse<any>>;
  createBranch: (data: CreateBranchPayload) => Promise<ApiResponse<any>>;
  updateBranch: (
    id: number,
    data: UpdateBranchPayload
  ) => Promise<ApiResponse<any>>;
  deleteBranch: (id: number) => Promise<ApiResponse<any>>;
  clearError: () => void;
  resetSelectedBranch: () => void;
}

export const useBranchStore = create<BranchState>((set, get) => ({
  branches: [],
  selectedBranch: null,
  loading: false,
  error: null,

  getAllBranches: async () => {
    set({ loading: true, error: null });
    try {
      const response = await getAllBranches();
      if (response.ok) {
        const fullResponse = response.data as BranchListObject;
        set({
          branches: fullResponse.data.branches,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch branches',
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

  getBranchById: async (id: number): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getBranchById(id);
      if (response.ok) {
        const fullResponse = response.data as BranchDetailObject;
        set({
          selectedBranch: fullResponse.data.branch,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch branch details',
          loading: false,
        });
      }
      return response;
    } catch (error) {
      set({
        selectedBranch: null,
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
            'An unexpected error occurred while fetching branch details.',
        },
      } as ApiResponse<any>;
    }
  },

  createBranch: async (data: CreateBranchPayload) => {
    set({ loading: true, error: null });
    try {
      const response = await createBranch(data);
      if (response.ok) {
        // Refresh the branches list
        get().getAllBranches();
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
          message: 'An unexpected error occurred while creating branch.',
        },
      } as ApiResponse<any>;
    }
  },

  updateBranch: async (id: number, data: UpdateBranchPayload) => {
    set({ loading: true, error: null });
    try {
      const response = await updateBranch(id, data);
      if (response.ok) {
        // Refresh the branches list
        get().getAllBranches();
        // Update selected branch if it's the one being updated
        if (get().selectedBranch?.id === id) {
          get().getBranchById(id);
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
          message: 'An unexpected error occurred while updating branch.',
        },
      } as ApiResponse<any>;
    }
  },

  deleteBranch: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const response = await deleteBranch(id);
      if (response.ok) {
        // Refresh the branches list
        get().getAllBranches();
        // Clear selected branch if it's the one being deleted
        if (get().selectedBranch?.id === id) {
          set({ selectedBranch: null });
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
          message: 'An unexpected error occurred while deleting branch.',
        },
      } as ApiResponse<any>;
    }
  },

  clearError: () => {
    set({ error: null });
  },

  resetSelectedBranch: () => {
    set({ selectedBranch: null });
  },
}));
