import { create } from 'zustand';
import type { ApiResponse } from 'apisauce';
import { getDashboardStats } from '@/services/api/dashboard';

export interface EmpStatistics {
  Total_Employees: number;
  Total_Active_Employees: number;
  Total_Resigned_Employees: number;
  Total_Male_Employees: number;
  Total_Female_Employees: number;
  Active_Percentage: number;
  Resigned_Percentage: number;
  Male_Percentage: number;
  Female_Percentage: number;
}

export interface DashboardStats {
  empStatistics: EmpStatistics;
}

interface DashboardStatsResponse {
  status: string;
  data: DashboardStats;
}

interface DashboardState {
  stats: DashboardStats | null;
  loading: boolean;
  error: string | null;
  getDashboardStats: () => Promise<void>;
  clearError: () => void;
  resetStats: () => void;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  stats: null,
  loading: false,
  error: null,
  getDashboardStats: async () => {
    set({ loading: true, error: null });

    try {
      const response = await getDashboardStats();

      if (response.ok && response.data) {
        const dashboardResponse =
          response as ApiResponse<DashboardStatsResponse>;
        const dashboardData = dashboardResponse.data?.data;

        if (dashboardData) {
          set({
            stats: dashboardData,
            loading: false,
            error: null,
          });
        } else {
          set({
            loading: false,
            error: 'No dashboard data received',
          });
        }
      } else {
        set({
          loading: false,
          error: 'Failed to fetch dashboard statistics',
        });
      }
    } catch (error) {
      console.error('Dashboard stats fetch error:', error);
      set({
        loading: false,
        error:
          error instanceof Error
            ? error.message
            : 'An unexpected error occurred while fetching dashboard statistics',
      });
    }
  },

  clearError: () => {
    set({ error: null });
  },

  resetStats: () => {
    set({
      stats: null,
      loading: false,
      error: null,
    });
  },
}));
