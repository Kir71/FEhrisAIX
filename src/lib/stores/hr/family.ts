import {
  getEmployeeFamilyMembers,
  getFamilyMemberById,
  createFamilyMember,
  updateFamilyMember,
  deleteFamilyMember,
} from '@/services/api/family';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

export interface FamilyMember {
  id: number;
  employee_id: number;
  nric?: string | null;
  tin_no?: string | null;
  relationship_id: number;
  full_name: string;
  phone_number: string | null;
  occupation: string | null;
  employer?: string | null;
  educationlevel_id?: number | null;
  education_level_name?: string;
  address: string | null;
  date_of_birth: string | null;
  is_dependent: boolean;
  is_disabled: boolean;
  is_emergency_contact: boolean;
  created_at?: string;
  updated_at?: string;
  relationship_code?: string;
  relationship_name?: string;
  employee_no?: string;
  first_name?: string;
  last_name?: string;
}

interface FamilyMemberListObject {
  status: string;
  results: number;
  data: {
    familyMembers: FamilyMember[];
  };
}

interface FamilyMemberDetailObject {
  status: string;
  data: {
    familyMember: FamilyMember;
  };
}


interface CreateFamilyMemberPayload {
  nric?: string;
  tin_no?: string;
  relationship_id: number;
  full_name: string;
  phone_number?: string;
  occupation?: string;
  employer?:string;
  educationlevel_id?: number;
  address?: string;
  date_of_birth?: string;
  is_dependent: boolean;
  is_disabled: boolean;
  is_emergency_contact: boolean;
}

interface UpdateFamilyMemberPayload {
  nric?: string;
  tin_no?: string;
  relationship_id?: number;
  full_name?: string;
  phone_number?: string;
  occupation?: string;
  employer?: string;
  educationlevel_id?: number;
  address?: string;
  date_of_birth?: string;
  is_dependent?: boolean;
  is_disabled?: boolean;
  is_emergency_contact?: boolean;
}

interface FamilyMemberState {
  familyMembers: FamilyMember[];
  selectedFamilyMember: FamilyMember | null;
  loading: boolean;
  error: string | null;

  // Actions
  getEmployeeFamilyMembers: (userId: number) => Promise<void>;
  getFamilyMemberById: (id: number) => Promise<ApiResponse<any>>;
  createFamilyMember: (
    userId: number,
    data: CreateFamilyMemberPayload
  ) => Promise<ApiResponse<any>>;
  updateFamilyMember: (
    id: number,
    data: UpdateFamilyMemberPayload
  ) => Promise<ApiResponse<any>>;
  deleteFamilyMember: (id: number) => Promise<ApiResponse<any>>;
  clearError: () => void;
  resetSelectedFamilyMember: () => void;
}

export const useFamilyMemberStore = create<FamilyMemberState>((set, get) => ({
  familyMembers: [],
  selectedFamilyMember: null,
  loading: false,
  error: null,

  getEmployeeFamilyMembers: async (userId: number) => {
    set({ loading: true, error: null });
    try {
      const response = await getEmployeeFamilyMembers(userId);
      if (response.ok) {
        const fullResponse = response.data as FamilyMemberListObject;
        set({
          familyMembers: fullResponse.data.familyMembers,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch family members',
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

  getFamilyMemberById: async (id: number): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getFamilyMemberById(id);
      if (response.ok) {
        const fullResponse = response.data as FamilyMemberDetailObject;
        set({
          selectedFamilyMember: fullResponse.data.familyMember,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch family member details',
          loading: false,
        });
      }
      return response;
    } catch (error) {
      set({
        selectedFamilyMember: null,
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
            'An unexpected error occurred while fetching family member details.',
        },
      } as ApiResponse<any>;
    }
  },

  createFamilyMember: async (
    userId: number,
    data: CreateFamilyMemberPayload
  ) => {
    set({ loading: true, error: null });
    try {
      const response = await createFamilyMember(userId, data);
      if (response.ok) {
        // Refresh the family members list
        get().getEmployeeFamilyMembers(userId);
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
          message: 'An unexpected error occurred while creating family member.',
        },
      } as ApiResponse<any>;
    }
  },

  updateFamilyMember: async (id: number, data: UpdateFamilyMemberPayload) => {
    set({ loading: true, error: null });
    try {
      const response = await updateFamilyMember(id, data);
      if (response.ok) {
        // Update selected family member if it's the one being updated
        if (get().selectedFamilyMember?.id === id) {
          get().getFamilyMemberById(id);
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
          message: 'An unexpected error occurred while updating family member.',
        },
      } as ApiResponse<any>;
    }
  },

  deleteFamilyMember: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const response = await deleteFamilyMember(id);
      if (response.ok) {
        // Clear selected family member if it's the one being deleted
        if (get().selectedFamilyMember?.id === id) {
          set({ selectedFamilyMember: null });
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
          message: 'An unexpected error occurred while deleting family member.',
        },
      } as ApiResponse<any>;
    }
  },

  clearError: () => {
    set({ error: null });
  },

  resetSelectedFamilyMember: () => {
    set({ selectedFamilyMember: null });
  },
}));
