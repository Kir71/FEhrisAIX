import {
  getEmployeeRole,
  getEmployeesByRole,
  type EmployeeRole,
  type EmployeeByRole,
} from '@/services/api/roles';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

interface EmployeeRoleObject {
  status: string;
  data: {
    employee: EmployeeRole;
  };
}

interface EmployeesByRoleObject {
  status: string;
  results: number;
  role_code: string;
  data: {
    employees: EmployeeByRole[];
  };
}

interface RoleState {
  employeeRole: EmployeeRole | null;
  employeesByRole: EmployeeByRole[];
  loading: boolean;
  error: string | null;

  // Actions
  getEmployeeRole: (employeeId: number) => Promise<ApiResponse<any>>;
  getEmployeesByRole: (roleCode: number) => Promise<ApiResponse<any>>;
  clearError: () => void;
  resetEmployeeRole: () => void;
  resetEmployeesByRole: () => void;
}

export const useRoleStore = create<RoleState>((set, get) => ({
  employeeRole: null,
  employeesByRole: [],
  loading: false,
  error: null,

  getEmployeeRole: async (employeeId: number): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getEmployeeRole(employeeId);
      if (response.ok) {
        const fullResponse = response.data as EmployeeRoleObject;
        set({
          employeeRole: fullResponse.data.employee,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch employee role',
          loading: false,
        });
      }
      return response;
    } catch (error) {
      set({
        employeeRole: null,
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
        loading: false,
      });
      return {
        ok: false,
        status: 500,
        data: {
          status: 'error',
          message: 'An unexpected error occurred while fetching employee role.',
        },
      } as ApiResponse<any>;
    }
  },

  getEmployeesByRole: async (roleCode: number): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getEmployeesByRole(roleCode);
      if (response.ok) {
        const fullResponse = response.data as EmployeesByRoleObject;
        set({
          employeesByRole: fullResponse.data.employees,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch employees by role',
          loading: false,
        });
      }
      return response;
    } catch (error) {
      set({
        employeesByRole: [],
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
            'An unexpected error occurred while fetching employees by role.',
        },
      } as ApiResponse<any>;
    }
  },

  clearError: () => {
    set({ error: null });
  },

  resetEmployeeRole: () => {
    set({ employeeRole: null });
  },

  resetEmployeesByRole: () => {
    set({ employeesByRole: [] });
  },
}));
