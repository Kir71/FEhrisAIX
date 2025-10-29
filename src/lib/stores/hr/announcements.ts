import {
  getAllAnnouncements,
  getAnnouncementById,
  getActiveAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from '@/services/api/announcements';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

export interface Announcement {
  id: number;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number;
  company_id: number;
  title: string;
  description: string;
  img_url: string;
  date_release: string;
  date_expiry: string;
  is_active: boolean;
  priority_level: string;
  target_audience: string;
  company_name?: string;
  created_by_name?: string;
  seconds_since_release?: string;
}

interface AnnouncementListObject {
  status: string;
  results: number;
  total?: number;
  data: {
    announcements: Announcement[];
  };
}

interface AnnouncementDetailObject {
  status: string;
  data: {
    announcement: Announcement;
  };
}

interface CreateAnnouncementPayload {
  company_id: number;
  title: string;
  description: string;
  img_url?: string;
  date_release: string;
  date_expiry: string;
  priority_level: string;
  target_audience: string;
  is_active?: boolean;
}

interface UpdateAnnouncementPayload {
  title?: string;
  description?: string;
  img_url?: string;
  date_release?: string;
  date_expiry?: string;
  priority_level?: string;
  target_audience?: string;
  is_active?: boolean;
}

interface AnnouncementState {
  announcements: Announcement[];
  activeAnnouncements: Announcement[];
  selectedAnnouncement: Announcement | null;
  loading: boolean;
  error: string | null;

  // Actions
  getAllAnnouncements: () => Promise<void>;
  getAnnouncementById: (id: number) => Promise<ApiResponse<any>>;
  getActiveAnnouncements: () => Promise<void>;
  createAnnouncement: (
    data: CreateAnnouncementPayload
  ) => Promise<ApiResponse<any>>;
  updateAnnouncement: (
    id: number,
    data: UpdateAnnouncementPayload
  ) => Promise<ApiResponse<any>>;
  deleteAnnouncement: (id: number) => Promise<ApiResponse<any>>;
  clearError: () => void;
  resetSelectedAnnouncement: () => void;
}

export const useAnnouncementStore = create<AnnouncementState>((set, get) => ({
  announcements: [],
  activeAnnouncements: [],
  selectedAnnouncement: null,
  loading: false,
  error: null,

  getAllAnnouncements: async () => {
    set({ loading: true, error: null });
    try {
      const response = await getAllAnnouncements();
      if (response.ok) {
        const fullResponse = response.data as AnnouncementListObject;
        set({
          announcements: fullResponse.data.announcements,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch announcements',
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

  getAnnouncementById: async (id: number): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getAnnouncementById(id);
      if (response.ok) {
        const fullResponse = response.data as AnnouncementDetailObject;
        set({
          selectedAnnouncement: fullResponse.data.announcement,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch announcement details',
          loading: false,
        });
      }
      return response;
    } catch (error) {
      set({
        selectedAnnouncement: null,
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
            'An unexpected error occurred while fetching announcement details.',
        },
      } as ApiResponse<any>;
    }
  },

  getActiveAnnouncements: async () => {
    set({ loading: true, error: null });
    try {
      const response = await getActiveAnnouncements();
      if (response.ok) {
        const fullResponse = response.data as AnnouncementListObject;
        set({
          activeAnnouncements: fullResponse.data.announcements,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch active announcements',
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

  createAnnouncement: async (data: CreateAnnouncementPayload) => {
    set({ loading: true, error: null });
    try {
      const response = await createAnnouncement(data);
      if (response.ok) {
        // Refresh the announcements list
        get().getAllAnnouncements();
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
          message: 'An unexpected error occurred while creating announcement.',
        },
      } as ApiResponse<any>;
    }
  },

  updateAnnouncement: async (id: number, data: UpdateAnnouncementPayload) => {
    set({ loading: true, error: null });
    try {
      const response = await updateAnnouncement(id, data);
      if (response.ok) {
        // Refresh the announcements list
        get().getAllAnnouncements();
        // Update selected announcement if it's the one being updated
        if (get().selectedAnnouncement?.id === id) {
          get().getAnnouncementById(id);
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
          message: 'An unexpected error occurred while updating announcement.',
        },
      } as ApiResponse<any>;
    }
  },

  deleteAnnouncement: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const response = await deleteAnnouncement(id);
      if (response.ok) {
        // Refresh the announcements list
        get().getAllAnnouncements();
        // Clear selected announcement if it's the one being deleted
        if (get().selectedAnnouncement?.id === id) {
          set({ selectedAnnouncement: null });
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
          message: 'An unexpected error occurred while deleting announcement.',
        },
      } as ApiResponse<any>;
    }
  },

  clearError: () => {
    set({ error: null });
  },

  resetSelectedAnnouncement: () => {
    set({ selectedAnnouncement: null });
  },
}));
