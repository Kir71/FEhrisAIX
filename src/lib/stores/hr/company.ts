import {
  getAllCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany,
} from '@/services/api/company';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

interface Company {
  id: number;
  code: string;
  name: string;
  description: string | null;
  address: string | null;
  contact_no: string | null;
  email: string | null;
  website: string | null;
  registration_no: string | null;
  tax_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  created_by?: number | null;
  updated_by?: number | null;
}

interface CompanyListObject {
  status: string;
  results: number;
  data: {
    companies: Company[];
  };
}

interface CompanyDetailObject {
  status: string;
  data: {
    company: Company;
  };
}

interface CreateCompanyPayload {
  code: string;
  name: string;
  description?: string;
  address?: string;
  contact_no?: string;
  email?: string;
  website?: string;
  registration_no?: string;
  tax_id?: string;
  is_active?: boolean;
}

interface UpdateCompanyPayload {
  code?: string;
  name?: string;
  description?: string;
  address?: string;
  contact_no?: string;
  email?: string;
  website?: string;
  registration_no?: string;
  tax_id?: string;
  is_active?: boolean;
}

interface CompanyState {
  companies: Company[];
  selectedCompany: Company | null;
  loading: boolean;
  error: string | null;

  // Actions
  getAllCompanies: () => Promise<void>;
  getCompanyById: (id: number) => Promise<ApiResponse<any>>;
  createCompany: (data: CreateCompanyPayload) => Promise<ApiResponse<any>>;
  updateCompany: (
    id: number,
    data: UpdateCompanyPayload
  ) => Promise<ApiResponse<any>>;
  deleteCompany: (id: number) => Promise<ApiResponse<any>>;
  clearError: () => void;
  resetSelectedCompany: () => void;
}

export const useCompanyStore = create<CompanyState>((set, get) => ({
  companies: [],
  selectedCompany: null,
  loading: false,
  error: null,

  getAllCompanies: async () => {
    set({ loading: true, error: null });
    try {
      const response = await getAllCompanies();
      if (response.ok) {
        const fullResponse = response.data as CompanyListObject;
        set({
          companies: fullResponse.data.companies,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch companies',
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

  getCompanyById: async (id: number): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getCompanyById(id);
      if (response.ok) {
        const fullResponse = response.data as CompanyDetailObject;
        set({
          selectedCompany: fullResponse.data.company,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch company details',
          loading: false,
        });
      }
      return response;
    } catch (error) {
      set({
        selectedCompany: null,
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
            'An unexpected error occurred while fetching company details.',
        },
      } as ApiResponse<any>;
    }
  },

  createCompany: async (data: CreateCompanyPayload) => {
    set({ loading: true, error: null });
    try {
      const response = await createCompany(data);
      if (response.ok) {
        // Refresh the companies list
        get().getAllCompanies();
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
          message: 'An unexpected error occurred while creating company.',
        },
      } as ApiResponse<any>;
    }
  },

  updateCompany: async (id: number, data: UpdateCompanyPayload) => {
    set({ loading: true, error: null });
    try {
      const response = await updateCompany(id, data);
      if (response.ok) {
        // Refresh the companies list
        get().getAllCompanies();
        // Update selected company if it's the one being updated
        if (get().selectedCompany?.id === id) {
          get().getCompanyById(id);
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
          message: 'An unexpected error occurred while updating company.',
        },
      } as ApiResponse<any>;
    }
  },

  deleteCompany: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const response = await deleteCompany(id);
      if (response.ok) {
        // Refresh the companies list
        get().getAllCompanies();
        // Clear selected company if it's the one being deleted
        if (get().selectedCompany?.id === id) {
          set({ selectedCompany: null });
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
          message: 'An unexpected error occurred while deleting company.',
        },
      } as ApiResponse<any>;
    }
  },

  clearError: () => {
    set({ error: null });
  },

  resetSelectedCompany: () => {
    set({ selectedCompany: null });
  },
}));
