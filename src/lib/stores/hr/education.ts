import { create } from 'zustand';
import type { ApiResponse } from 'apisauce';
import {
  getEmployeeEducationHistory,
  getEducationHistoryById,
  createEducationHistory,
  updateEducationHistory,
  deleteEducationHistory,
} from '@/services/api/education';

interface EducationHistory {
  id: number;
  employee_id: number;
  institution_name: string;
  country_id: number;
  qualification_id: number;
  field_of_study: string;
  start_date: string;
  end_date: string;
  status: string;
  grade_type: string;
  grade_value: string;
  created_at: string;
  updated_at: string;
  qualification_code: string;
  qualification_name: string;
  qualification_level: string;
  country_name: string;
  country_code: string;
  employee_no?: string;
  first_name?: string;
  last_name?: string;
}

interface EducationHistoryListObject {
  status: string;
  results: number;
  data: {
    educationHistory: EducationHistory[];
  };
}

interface EducationHistoryDetailObject {
  status: string;
  data: {
    educationHistory: EducationHistory;
  };
}

interface EducationHistoryCreateObject {
  status: string;
  message: string;
  data: {
    educationHistory: EducationHistory;
  };
}

interface EducationStore {
  educationHistory: EducationHistory[];
  selectedEducation: EducationHistory | null;
  loading: boolean;
  error: string | null;

  getEmployeeEducationHistory: (
    employeeId: number
  ) => Promise<ApiResponse<any>>;
  getEducationHistoryById: (id: number) => Promise<ApiResponse<any>>;
  createEducationHistory: (
    employeeId: number,
    data: any
  ) => Promise<ApiResponse<any>>;
  updateEducationHistory: (id: number, data: any) => Promise<ApiResponse<any>>;
  deleteEducationHistory: (
    id: number,
    employeeId: number
  ) => Promise<ApiResponse<any>>;
}

export const useEducationStore = create<EducationStore>((set, get) => ({
  educationHistory: [],
  selectedEducation: null,
  loading: false,
  error: null,

  getEmployeeEducationHistory: async (employeeId: number) => {
    set({ loading: true, error: null });
    try {
      const response = await getEmployeeEducationHistory(employeeId);
      if (response.ok && response.data) {
        const data = response.data as EducationHistoryListObject;
        set({ educationHistory: data.data.educationHistory, loading: false });
      } else {
        set({ loading: false, error: 'Failed to fetch education history' });
      }
      return response;
    } catch (error) {
      set({ loading: false, error: 'An error occurred' });
      return {
        ok: false,
        problem: 'NETWORK_ERROR',
        data: null,
      } as ApiResponse<any>;
    }
  },

  getEducationHistoryById: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const response = await getEducationHistoryById(id);
      if (response.ok && response.data) {
        const data = response.data as EducationHistoryDetailObject;
        set({ selectedEducation: data.data.educationHistory, loading: false });
      } else {
        set({ loading: false, error: 'Failed to fetch education details' });
      }
      return response;
    } catch (error) {
      set({ loading: false, error: 'An error occurred' });
      return {
        ok: false,
        problem: 'NETWORK_ERROR',
        data: null,
      } as ApiResponse<any>;
    }
  },

  createEducationHistory: async (employeeId: number, data: any) => {
    set({ loading: true, error: null });
    try {
      const response = await createEducationHistory(employeeId, data);
      if (response.ok) {
        await get().getEmployeeEducationHistory(employeeId);
      } else {
        set({ loading: false, error: 'Failed to create education history' });
      }
      return response;
    } catch (error) {
      set({ loading: false, error: 'An error occurred' });
      return {
        ok: false,
        problem: 'NETWORK_ERROR',
        data: null,
      } as ApiResponse<any>;
    }
  },

  updateEducationHistory: async (id: number, data: any) => {
    set({ loading: true, error: null });
    try {
      const response = await updateEducationHistory(id, data);
      if (response.ok && response.data) {
        const responseData = response.data as EducationHistoryCreateObject;
        const employeeId = responseData.data.educationHistory.employee_id;
        await get().getEmployeeEducationHistory(employeeId);
      } else {
        set({ loading: false, error: 'Failed to update education history' });
      }
      return response;
    } catch (error) {
      set({ loading: false, error: 'An error occurred' });
      return {
        ok: false,
        problem: 'NETWORK_ERROR',
        data: null,
      } as ApiResponse<any>;
    }
  },

  deleteEducationHistory: async (id: number, employeeId: number) => {
    set({ loading: true, error: null });
    try {
      const response = await deleteEducationHistory(id);
      if (response.ok) {
        await get().getEmployeeEducationHistory(employeeId);
      } else {
        set({ loading: false, error: 'Failed to delete education history' });
      }
      return response;
    } catch (error) {
      set({ loading: false, error: 'An error occurred' });
      return {
        ok: false,
        problem: 'NETWORK_ERROR',
        data: null,
      } as ApiResponse<any>;
    }
  },
}));
