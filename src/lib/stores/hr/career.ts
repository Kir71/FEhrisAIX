import { create } from 'zustand';
import type { ApiResponse } from 'apisauce';
import {
  getEmployeeCareerHistory,
  getCurrentPosition,
  getCareerHistoryById,
  createCareerHistory,
  updateCareerHistory,
  setAsCurrentPosition,
  deleteCareerHistory,
} from '@/services/api/career';

interface CareerHistory {
  id: number;
  employee_id: number;
  company_id: number | null;
  external_company_name: string | null;
  department_external: string | null;
  division_external: string | null;
  // Keep typo key for backward compatibility if backend still returns it.
  dvision_external?: string | null;
  branch_external: string | null;
  job_title_id: number | null;
  custom_job_title: string | null;
  employment_type_id: number;
  work_model_id: number;
  department_id: number | null;
  division_id: number | null;
  branch_id: number | null;
  start_salary: bigint | null;
  end_salary: bigint | null;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  is_internal: boolean;
  responsibilities: string;
  achievements: string;
  reason_for_leaving: string | null;
  created_at: string;
  updated_at: string;
  company_name: string | null;
  company_code: string | null;
  job_title: string | null;
  grade_level: string | null;
  employment_type: string;
  work_model: string;
  work_model_code: string;
  department_name: string | null;
  department_code: string | null;
  division_name: string | null;
  division_code: string | null;
  branch_name: string | null;
  branch_code: string | null;
  employee_no?: string;
  first_name?: string;
  last_name?: string;
}

interface CareerHistoryListObject {
  status: string;
  results: number;
  data: {
    careerHistory: CareerHistory[];
  };
}

interface CareerHistoryDetailObject {
  status: string;
  data: {
    careerHistory: CareerHistory;
  };
}

interface CurrentPositionObject {
  status: string;
  data: {
    currentPosition: CareerHistory;
  };
}

interface CareerHistoryCreateObject {
  status: string;
  message: string;
  data: {
    careerHistory: CareerHistory;
  };
}

interface CareerStore {
  careerHistory: CareerHistory[];
  currentPosition: CareerHistory | null;
  selectedCareer: CareerHistory | null;
  loading: boolean;
  error: string | null;

  getEmployeeCareerHistory: (employeeId: number) => Promise<ApiResponse<any>>;
  getCurrentPosition: (employeeId: number) => Promise<ApiResponse<any>>;
  getCareerHistoryById: (id: number) => Promise<ApiResponse<any>>;
  createCareerHistory: (
    employeeId: number,
    data: any
  ) => Promise<ApiResponse<any>>;
  updateCareerHistory: (id: number, data: any) => Promise<ApiResponse<any>>;
  setAsCurrentPosition: (
    id: number,
    employeeId: number
  ) => Promise<ApiResponse<any>>;
  deleteCareerHistory: (
    id: number,
    employeeId: number
  ) => Promise<ApiResponse<any>>;
}

export const useCareerStore = create<CareerStore>((set, get) => ({
  careerHistory: [],
  currentPosition: null,
  selectedCareer: null,
  loading: false,
  error: null,

  getEmployeeCareerHistory: async (employeeId: number) => {
    set({ loading: true, error: null });
    try {
      const response = await getEmployeeCareerHistory(employeeId);
      if (response.ok && response.data) {
        const data = response.data as CareerHistoryListObject;
        set({ careerHistory: data.data.careerHistory, loading: false });
      } else {
        set({ loading: false, error: 'Failed to fetch career history' });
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

  getCurrentPosition: async (employeeId: number) => {
    set({ loading: true, error: null });
    try {
      const response = await getCurrentPosition(employeeId);
      if (response.ok && response.data) {
        const data = response.data as CurrentPositionObject;
        set({ currentPosition: data.data.currentPosition, loading: false });
      } else {
        set({ loading: false, error: 'Failed to fetch current position' });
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

  getCareerHistoryById: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const response = await getCareerHistoryById(id);
      if (response.ok && response.data) {
        const data = response.data as CareerHistoryDetailObject;
        set({ selectedCareer: data.data.careerHistory, loading: false });
      } else {
        set({ loading: false, error: 'Failed to fetch career details' });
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

  createCareerHistory: async (employeeId: number, data: any) => {
    set({ loading: true, error: null });
    try {
      const response = await createCareerHistory(employeeId, data);
      if (response.ok) {
        await get().getEmployeeCareerHistory(employeeId);
      } else {
        set({ loading: false, error: 'Failed to create career history' });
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

  updateCareerHistory: async (id: number, data: any) => {
    set({ loading: true, error: null });
    try {
      const response = await updateCareerHistory(id, data);
      if (response.ok && response.data) {
        const responseData = response.data as CareerHistoryCreateObject;
        const employeeId = responseData.data.careerHistory.employee_id;
        await get().getEmployeeCareerHistory(employeeId);
      } else {
        set({ loading: false, error: 'Failed to update career history' });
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

  setAsCurrentPosition: async (id: number, employeeId: number) => {
    set({ loading: true, error: null });
    try {
      const response = await setAsCurrentPosition(id);
      if (response.ok) {
        await get().getEmployeeCareerHistory(employeeId);
        await get().getCurrentPosition(employeeId);
      } else {
        set({ loading: false, error: 'Failed to set as current position' });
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

  deleteCareerHistory: async (id: number, employeeId: number) => {
    set({ loading: true, error: null });
    try {
      const response = await deleteCareerHistory(id);
      if (response.ok) {
        await get().getEmployeeCareerHistory(employeeId);
      } else {
        set({ loading: false, error: 'Failed to delete career history' });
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
