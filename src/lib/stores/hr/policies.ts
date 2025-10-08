import {
  getAllPolicies,
  getPolicyById,
  createPolicy,
  updatePolicy,
  deletePolicy,
} from '@/services/api/policies';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

// Config interfaces for different work model types
export interface HybridConfig {
  onsite_days: number;
  remote_days: number;
  onsite_schedule: string[];
  flexible_schedule: boolean;
  core_hours: {
    start: string;
    end: string;
  };
  minimum_onsite_hours: number;
  booking_required: boolean;
  desk_assignment: string;
}

export interface RemoteConfig {
  allowed_locations: string[];
  vpn_required: boolean;
  equipment_provided: boolean;
  check_in_required: boolean;
  daily_standup: boolean;
  core_hours: {
    start: string;
    end: string;
  };
  timezone: string;
  internet_speed_requirement: string;
}

export interface OnsiteConfig {
  working_hours: {
    start: string;
    end: string;
  };
  lunch_break: number;
  flexible_hours: boolean;
  parking_provided: boolean;
  transport_allowance: boolean;
  desk_assignment: string;
  dress_code: string;
}

export interface Policy {
  id: number;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number;
  company_id: number;
  division_id: number | null;
  department_id: number | null;
  branch_id: number | null;
  work_model_id: number;
  policy_name: string;
  description: string | null;
  is_default: boolean;
  is_active: boolean;
  effective_date: string;
  end_date: string | null;
  hybrid_config: HybridConfig | null;
  remote_config: RemoteConfig | null;
  onsite_config: OnsiteConfig | null;
  notes: string | null;
  work_model_code: string;
  work_model_name: string;
  company_name: string;
  company_code: string;
  division_name: string | null;
  department_name: string | null;
  branch_name: string | null;
}

interface PolicyListObject {
  status: string;
  results: number;
  data: {
    policies: Policy[];
  };
}

interface PolicyDetailObject {
  status: string;
  data: {
    policy: Policy;
  };
}

export interface CreatePolicyPayload {
  company_id: number;
  division_id?: number;
  department_id?: number;
  branch_id?: number;
  work_model_id: number;
  policy_name: string;
  description?: string;
  is_default: boolean;
  is_active?: boolean;
  effective_date: string;
  end_date?: string;
  hybrid_config?: HybridConfig;
  remote_config?: RemoteConfig;
  onsite_config?: OnsiteConfig;
  notes?: string;
}

export interface UpdatePolicyPayload {
  policy_name?: string;
  description?: string;
  is_default?: boolean;
  is_active?: boolean;
  effective_date?: string;
  end_date?: string;
  hybrid_config?: HybridConfig;
  remote_config?: RemoteConfig;
  onsite_config?: OnsiteConfig;
  notes?: string;
}

interface PolicyState {
  policies: Policy[];
  selectedPolicy: Policy | null;
  loading: boolean;
  error: string | null;

  // Actions
  getAllPolicies: () => Promise<void>;
  getPolicyById: (id: number) => Promise<ApiResponse<any>>;
  createPolicy: (data: CreatePolicyPayload) => Promise<ApiResponse<any>>;
  updatePolicy: (
    id: number,
    data: UpdatePolicyPayload
  ) => Promise<ApiResponse<any>>;
  deletePolicy: (id: number) => Promise<ApiResponse<any>>;
  clearError: () => void;
  resetSelectedPolicy: () => void;
}

export const usePolicyStore = create<PolicyState>((set, get) => ({
  policies: [],
  selectedPolicy: null,
  loading: false,
  error: null,

  getAllPolicies: async () => {
    set({ loading: true, error: null });
    try {
      const response = await getAllPolicies();
      if (response.ok) {
        const fullResponse = response.data as PolicyListObject;
        set({
          policies: fullResponse.data.policies,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch policies',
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

  getPolicyById: async (id: number): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getPolicyById(id);
      if (response.ok) {
        const fullResponse = response.data as PolicyDetailObject;
        set({
          selectedPolicy: fullResponse.data.policy,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch policy details',
          loading: false,
        });
      }
      return response;
    } catch (error) {
      set({
        selectedPolicy: null,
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
            'An unexpected error occurred while fetching policy details.',
        },
      } as ApiResponse<any>;
    }
  },

  createPolicy: async (data: CreatePolicyPayload) => {
    set({ loading: true, error: null });
    try {
      const response = await createPolicy(data);
      if (response.ok) {
        // Refresh the policies list
        get().getAllPolicies();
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
          message: 'An unexpected error occurred while creating policy.',
        },
      } as ApiResponse<any>;
    }
  },

  updatePolicy: async (id: number, data: UpdatePolicyPayload) => {
    set({ loading: true, error: null });
    try {
      const response = await updatePolicy(id, data);
      if (response.ok) {
        // Update selected policy if it's the one being updated
        if (get().selectedPolicy?.id === id) {
          get().getPolicyById(id);
        }
        // Refresh the policies list
        get().getAllPolicies();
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
          message: 'An unexpected error occurred while updating policy.',
        },
      } as ApiResponse<any>;
    }
  },

  deletePolicy: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const response = await deletePolicy(id);
      if (response.ok) {
        // Clear selected policy if it's the one being deleted
        if (get().selectedPolicy?.id === id) {
          set({ selectedPolicy: null });
        }
        // Refresh the policies list
        get().getAllPolicies();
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
          message: 'An unexpected error occurred while deleting policy.',
        },
      } as ApiResponse<any>;
    }
  },

  clearError: () => {
    set({ error: null });
  },

  resetSelectedPolicy: () => {
    set({ selectedPolicy: null });
  },
}));
