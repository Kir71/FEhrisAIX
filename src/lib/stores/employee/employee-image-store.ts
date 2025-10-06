import { create } from 'zustand';
import type { ApiResponse } from 'apisauce';
import {
  uploadEmployeeImage,
  deleteEmployeeImage,
} from '@/services/api/employee-image';

interface UploadImageObject {
  status: string;
  data: {
    img_url: string;
    employee_id: string;
  };
}

interface DeleteImageObject {
  status: string;
  message: string;
}

interface EmployeeImageState {
  isUploading: boolean;
  isDeleting: boolean;
  error: string | null;
  uploadEmployeeImage: (id: number, image: File) => Promise<ApiResponse<any>>;
  deleteEmployeeImage: (id: number) => Promise<ApiResponse<any>>;
  clearError: () => void;
}

export const useEmployeeImageStore = create<EmployeeImageState>((set) => ({
  isUploading: false,
  isDeleting: false,
  error: null,

  uploadEmployeeImage: async (
    id: number,
    image: File
  ): Promise<ApiResponse<any>> => {
    set({ isUploading: true, error: null });
    try {
      const formData = new FormData();
      formData.append('image', image);

      const response = await uploadEmployeeImage(id, formData);

      if (response.ok) {
        set({ isUploading: false });
      } else {
        set({
          isUploading: false,
          error: 'Failed to upload employee image',
        });
      }
      return response;
    } catch (error) {
      set({
        isUploading: false,
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
      });
      return {
        ok: false,
        status: 500,
        data: {
          status: 'error',
          message:
            'An unexpected error occurred while uploading employee image.',
        },
      } as ApiResponse<any>;
    }
  },

  deleteEmployeeImage: async (id: number): Promise<ApiResponse<any>> => {
    set({ isDeleting: true, error: null });
    try {
      const response = await deleteEmployeeImage(id);

      if (response.ok) {
        set({ isDeleting: false });
      } else {
        set({
          isDeleting: false,
          error: 'Failed to delete employee image',
        });
      }
      return response;
    } catch (error) {
      set({
        isDeleting: false,
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
      });
      return {
        ok: false,
        status: 500,
        data: {
          status: 'error',
          message:
            'An unexpected error occurred while deleting employee image.',
        },
      } as ApiResponse<any>;
    }
  },

  clearError: () => set({ error: null }),
}));
