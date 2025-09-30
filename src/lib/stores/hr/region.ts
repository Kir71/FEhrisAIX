import {
  getAllRegions,
  getRegionById,
  createRegion,
  updateRegion,
  deleteRegion,
} from '@/services/api/region';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

interface Region {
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
  company_name: string;
  company_code: string;
}

interface RegionListObject {
  status: string;
  results: number;
  data: {
    regions: Region[];
  };
}

interface RegionDetailObject {
  status: string;
  data: {
    region: Region;
  };
}

interface CreateRegionPayload {
  code: string;
  name: string;
  description?: string;
  company_id: number;
  is_active?: boolean;
}

interface UpdateRegionPayload {
  code?: string;
  name?: string;
  description?: string;
  is_active?: boolean;
}

interface RegionState {
  regions: Region[];
  selectedRegion: Region | null;
  loading: boolean;
  error: string | null;

  // Actions
  getAllRegions: () => Promise<void>;
  getRegionById: (id: number) => Promise<ApiResponse<any>>;
  createRegion: (data: CreateRegionPayload) => Promise<ApiResponse<any>>;
  updateRegion: (
    id: number,
    data: UpdateRegionPayload
  ) => Promise<ApiResponse<any>>;
  deleteRegion: (id: number) => Promise<ApiResponse<any>>;
  clearError: () => void;
  resetSelectedRegion: () => void;
}

export const useRegionStore = create<RegionState>((set, get) => ({
  regions: [],
  selectedRegion: null,
  loading: false,
  error: null,

  getAllRegions: async () => {
    set({ loading: true, error: null });
    try {
      const response = await getAllRegions();
      if (response.ok) {
        const fullResponse = response.data as RegionListObject;
        set({
          regions: fullResponse.data.regions,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch regions',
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

  getRegionById: async (id: number): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getRegionById(id);
      if (response.ok) {
        const fullResponse = response.data as RegionDetailObject;
        set({
          selectedRegion: fullResponse.data.region,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch region details',
          loading: false,
        });
      }
      return response;
    } catch (error) {
      set({
        selectedRegion: null,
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
            'An unexpected error occurred while fetching region details.',
        },
      } as ApiResponse<any>;
    }
  },

  createRegion: async (data: CreateRegionPayload) => {
    set({ loading: true, error: null });
    try {
      const response = await createRegion(data);
      if (response.ok) {
        // Refresh the regions list
        get().getAllRegions();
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
          message: 'An unexpected error occurred while creating region.',
        },
      } as ApiResponse<any>;
    }
  },

  updateRegion: async (id: number, data: UpdateRegionPayload) => {
    set({ loading: true, error: null });
    try {
      const response = await updateRegion(id, data);
      if (response.ok) {
        // Refresh the regions list
        get().getAllRegions();
        // Update selected region if it's the one being updated
        if (get().selectedRegion?.id === id) {
          get().getRegionById(id);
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
          message: 'An unexpected error occurred while updating region.',
        },
      } as ApiResponse<any>;
    }
  },

  deleteRegion: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const response = await deleteRegion(id);
      if (response.ok) {
        // Refresh the regions list
        get().getAllRegions();
        // Clear selected region if it's the one being deleted
        if (get().selectedRegion?.id === id) {
          set({ selectedRegion: null });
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
          message: 'An unexpected error occurred while deleting region.',
        },
      } as ApiResponse<any>;
    }
  },

  clearError: () => {
    set({ error: null });
  },

  resetSelectedRegion: () => {
    set({ selectedRegion: null });
  },
}));
