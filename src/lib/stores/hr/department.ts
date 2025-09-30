import {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getDepartmentsByDivision,
  getDivisionsByDepartment,
  getAllDivisionDepartments,
} from '@/services/api/department';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

interface Department {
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
}

interface DepartmentWithDivisionLink extends Department {
  linked_at?: string;
  link_active?: boolean;
}

interface DivisionWithDepartmentLink {
  id: number;
  code: string;
  name: string;
  description: string | null;
  is_active: boolean;
  linked_at: string;
  link_active: boolean;
}

interface DivisionDepartmentLink {
  id: number;
  division_id: number;
  department_id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  division_name: string;
  division_code: string;
  department_name: string;
  department_code: string;
}

interface DepartmentListObject {
  status: string;
  results: number;
  data: {
    departments: Department[];
  };
}

interface DepartmentDetailObject {
  status: string;
  data: {
    department: Department;
  };
}

interface DepartmentsByDivisionObject {
  status: string;
  results: number;
  data: {
    divisionId: number;
    departments: DepartmentWithDivisionLink[];
  };
}

interface DivisionsByDepartmentObject {
  status: string;
  results: number;
  data: {
    departmentId: number;
    divisions: DivisionWithDepartmentLink[];
  };
}

interface DivisionDepartmentsObject {
  status: string;
  results: number;
  data: {
    divisionDepartments: DivisionDepartmentLink[];
  };
}

interface CreateDepartmentPayload {
  code: string;
  name: string;
  description?: string;
  company_id: number;
  is_active?: boolean;
}

interface UpdateDepartmentPayload {
  code?: string;
  name?: string;
  description?: string;
  is_active?: boolean;
}

interface DepartmentState {
  departments: Department[];
  selectedDepartment: Department | null;
  departmentsByDivision: DepartmentWithDivisionLink[];
  divisionsByDepartment: DivisionWithDepartmentLink[];
  divisionDepartmentLinks: DivisionDepartmentLink[];
  loading: boolean;
  error: string | null;

  // Actions
  getAllDepartments: () => Promise<void>;
  getDepartmentById: (id: number) => Promise<ApiResponse<any>>;
  createDepartment: (
    data: CreateDepartmentPayload
  ) => Promise<ApiResponse<any>>;
  updateDepartment: (
    id: number,
    data: UpdateDepartmentPayload
  ) => Promise<ApiResponse<any>>;
  deleteDepartment: (id: number) => Promise<ApiResponse<any>>;
  getDepartmentsByDivision: (divisionId: number) => Promise<void>;
  getDivisionsByDepartment: (departmentId: number) => Promise<void>;
  getAllDivisionDepartments: () => Promise<void>;
  clearError: () => void;
  resetSelectedDepartment: () => void;
}

export const useDepartmentStore = create<DepartmentState>((set, get) => ({
  departments: [],
  selectedDepartment: null,
  departmentsByDivision: [],
  divisionsByDepartment: [],
  divisionDepartmentLinks: [],
  loading: false,
  error: null,

  getAllDepartments: async () => {
    set({ loading: true, error: null });
    try {
      const response = await getAllDepartments();
      if (response.ok) {
        const fullResponse = response.data as DepartmentListObject;
        set({
          departments: fullResponse.data.departments,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch departments',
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

  getDepartmentById: async (id: number): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getDepartmentById(id);
      if (response.ok) {
        const fullResponse = response.data as DepartmentDetailObject;
        set({
          selectedDepartment: fullResponse.data.department,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch department details',
          loading: false,
        });
      }
      return response;
    } catch (error) {
      set({
        selectedDepartment: null,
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
            'An unexpected error occurred while fetching department details.',
        },
      } as ApiResponse<any>;
    }
  },

  createDepartment: async (data: CreateDepartmentPayload) => {
    set({ loading: true, error: null });
    try {
      const response = await createDepartment(data);
      if (response.ok) {
        // Refresh the departments list
        get().getAllDepartments();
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
          message: 'An unexpected error occurred while creating department.',
        },
      } as ApiResponse<any>;
    }
  },

  updateDepartment: async (id: number, data: UpdateDepartmentPayload) => {
    set({ loading: true, error: null });
    try {
      const response = await updateDepartment(id, data);
      if (response.ok) {
        // Refresh the departments list
        get().getAllDepartments();
        // Update selected department if it's the one being updated
        if (get().selectedDepartment?.id === id) {
          get().getDepartmentById(id);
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
          message: 'An unexpected error occurred while updating department.',
        },
      } as ApiResponse<any>;
    }
  },

  deleteDepartment: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const response = await deleteDepartment(id);
      if (response.ok) {
        // Refresh the departments list
        get().getAllDepartments();
        // Clear selected department if it's the one being deleted
        if (get().selectedDepartment?.id === id) {
          set({ selectedDepartment: null });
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
          message: 'An unexpected error occurred while deleting department.',
        },
      } as ApiResponse<any>;
    }
  },

  getDepartmentsByDivision: async (divisionId: number) => {
    set({ loading: true, error: null });
    try {
      const response = await getDepartmentsByDivision(divisionId);
      if (response.ok) {
        const fullResponse = response.data as DepartmentsByDivisionObject;
        set({
          departmentsByDivision: fullResponse.data.departments,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch departments by division',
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

  getDivisionsByDepartment: async (departmentId: number) => {
    set({ loading: true, error: null });
    try {
      const response = await getDivisionsByDepartment(departmentId);
      if (response.ok) {
        const fullResponse = response.data as DivisionsByDepartmentObject;
        set({
          divisionsByDepartment: fullResponse.data.divisions,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch divisions by department',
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

  getAllDivisionDepartments: async () => {
    set({ loading: true, error: null });
    try {
      const response = await getAllDivisionDepartments();
      if (response.ok) {
        const fullResponse = response.data as DivisionDepartmentsObject;
        set({
          divisionDepartmentLinks: fullResponse.data.divisionDepartments,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch division-department links',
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

  clearError: () => {
    set({ error: null });
  },

  resetSelectedDepartment: () => {
    set({ selectedDepartment: null });
  },
}));
