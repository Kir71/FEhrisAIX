import { getCelebrationsByBranch } from '@/services/api/celebrations';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

export interface Celebration {
  id: number;
  employee_no: string;
  first_name: string;
  last_name: string;
  dob: string;
  img_url: string | null;
  birth_month: string;
  birth_day: string;
  job_title: string;
  branch_name: string;
  department_name: string;
  division_name: string;
  region_name: string;
  state_name: string;
  days_until_birthday: number;
  current_age: number;
  next_birthday_date: string;
}

export interface Anniversary {
  id: number;
  employee_no: string;
  first_name: string;
  last_name: string;
  join_date: string;
  img_url: string | null;
  join_month: string;
  join_day: string;
  job_title: string;
  branch_name: string;
  department_name: string;
  division_name: string;
  region_name: string;
  state_name: string;
  days_until_anniversary: number;
  years_of_service: number;
  next_anniversary_date: string;
}

export interface CelebrationsData {
  branch_id: number;
  birthdays: {
    count: number;
    celebrations: Celebration[];
  };
  anniversaries: {
    count: number;
    celebrations: Anniversary[];
  };
}

interface CelebrationsResponse {
  status: string;
  data: CelebrationsData;
}

interface CelebrationsState {
  celebrations: CelebrationsData | null;
  loading: boolean;
  error: string | null;

  // Actions
  getCelebrationsByBranch: (branchId: number) => Promise<ApiResponse<unknown>>;
  clearError: () => void;
  resetCelebrations: () => void;
}

export const useCelebrationsStore = create<CelebrationsState>((set) => ({
  celebrations: null,
  loading: false,
  error: null,

  getCelebrationsByBranch: async (
    branchId: number
  ): Promise<ApiResponse<unknown>> => {
    set({ loading: true, error: null });
    try {
      const response = await getCelebrationsByBranch(branchId);
      if (response.ok) {
        const fullResponse = response.data as CelebrationsResponse;
        set({
          celebrations: fullResponse.data,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch celebrations',
          loading: false,
        });
      }
      return response;
    } catch (error) {
      set({
        celebrations: null,
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
        loading: false,
      });
      return {
        ok: false,
        status: 500,
      } as ApiResponse<unknown>;
    }
  },

  clearError: () => {
    set({ error: null });
  },

  resetCelebrations: () => {
    set({ celebrations: null });
  },
}));
