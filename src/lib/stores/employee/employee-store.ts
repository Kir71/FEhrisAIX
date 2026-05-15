import { create } from 'zustand';
import type { ApiResponse } from 'apisauce';
import {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeCompleteProfile,
  getEmployeePersonal,
  updateEmployeePersonal,
  getEmergencyContacts,
  updateEmergencyContact,
  getManagersList,
  updateEmployeeEmployement,
  getAllActiveEmployees
} from '@/services/api/employee';

export interface Employee {
  id: number;
  company_id: number;
  employee_no: string;
  employee_status: boolean;
  first_name: string;
  last_name: string;
  email: string;
  joined_date: string;
  confirmed_date: string | null;
  resigned_date: string | null;
  current_reporting_to: number | null;
  company_name: string;
  company_code: string;
  manager_name: string | null;
  job_title_id: number | null;
  job_title: string | null;
  job_title_grade_level: string | null;
  department_id: number | null;
  department_name: string | null;
  division_id: number | null;
  division_name: string | null;
  branch_id: number | null;
  branch_name: string | null;
  img_url: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface BasicInfo {
  id: number;
  company_id: number;
  employee_no: string;
  employee_status: boolean;
  first_name: string;
  last_name: string;
  email: string;
  joined_date: string;
  confirmed_date: string | null;
  resigned_date: string | null;
  probation_end_date: string | null;
  retired_date: string | null;
  current_reporting_to: number | null;
  created_at: string;
  updated_at: string;
  company_name: string;
  company_code: string;
  manager_name: string | null;
  manager_employee_no: string | null;
}

export interface PersonalInfo {
  id: number;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number;
  employee_id: number;
  house_tel_no: string | null;
  mobile_no: string | null;
  personal_email: string | null;
  address: string | null;
  postal: string | null;
  city_id: number | null;
  state_id: number | null;
  country_id: number | null;
  dob: string | null;
  gender_id: number | null;
  nric_no: string | null;
  race_id: number | null;
  religion_id: number | null;
  marital_status_id: number | null;
  no_of_children: number | null;
  spouse_name: string | null;
  spouse_contact_no: string | null;
  img_url: string | null;
  city_name: string | null;
  state_name: string | null;
  country_name: string | null;
  gender: string | null;
  race: string | null;
  religion: string | null;
  marital_status: string | null;
}

export interface EmploymentInfo {
  id: number;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number;
  employee_id: number;
  employment_type_id: number | null;
  job_title_id: number | null;
  qualification_id: number | null;
  division_id: number | null;
  department_id: number | null;
  branch_id: number | null;
  state_id: number | null;
  region_id: number | null;
  epf_no: string | null;
  socso_no: string | null;
  tax_no: string | null;
  tabung_haji_no: string | null;
  asnb_no: string | null;
  employment_type: string | null;
  job_title: string | null;
  job_title_grade_level: string | null;
  qualification: string | null;
  qualification_level: string | null;
  department_name: string | null;
  department_code: string | null;
  division_name: string | null;
  division_code: string | null;
  branch_name: string | null;
  branch_code: string | null;
  state_name: string | null;
  state_code: string | null;
  region_name: string | null;
  region_code: string | null;
  company_id: number;
  employee_no: string;
  employee_status: boolean;
  first_name: string;
  last_name: string;
  email: string;
  joined_date: string;
  confirmed_date: string | null;
  resigned_date: string | null;
  probation_end_date: string | null;
  retired_date: string | null;
  current_reporting_to: number | null;
  employee_created_at: string;
  employee_updated_at: string;
  company_name: string;
  company_code: string;
  manager_name: string | null;
  manager_employee_no: string | null;
  leave_calculation_earned: boolean | null;
  leave_calculation_entitlement: boolean | null;
}

export interface EmergencyContact {
  id: number;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number;
  employee_id: number;
  contact_name: string;
  relationship: string;
  contact_no: string;
  email: string | null;
  address: string | null;
  is_primary: boolean;
  priority_order: number;
}

export interface EarnedLeaveResigned {
  id: number;
  employee_id: number;
  year: number;
  leave_type_id: number;
  earned_resigned_days: string;
  created_at: string;
  updated_at: string;
}

export interface SystemAccess {
  id: number;
  employee_id: number;
  device_id: string | null;
  platform: string | null;
  enable_notification: boolean;
  last_login_at: string | null;
  login_attempts: number;
  is_locked: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  role_id: number;
  role_name: string;
  role_code: string;
  role_description: string;
}

export interface LeaveEntitlementDetail {
  leave_type_id: number;
  leave_type_name: string;
  is_paid: boolean;
  max_consecutive_days: number;
  requires_medical_cert: boolean;
  entitled_days: number;
}

export interface LeaveEntitlementItem {
  id: number;
  leave_type_id: number;
  leave_type_code: string;
  leave_type_name: string;
  is_paid: boolean;
  max_consecutive_days: number;
  requires_medical_cert: boolean;
  entitled_days: number;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number;
}

export interface LeaveEntitlement {
  year: number;
  entitlements: Record<string, LeaveEntitlementDetail>; // leave type code -> detailed object
  entitlements_array: LeaveEntitlementItem[];
  total_entitled_days: number;
}

export interface LeaveBalanceItem {
  id: number;
  employee_id: number;
  leave_type_id: number;
  year: number;
  entitled_days: number;
  used_days: number;
  pending_days: number;
  balance_days: number;
  carried_forward_days: number;
  expired_days: number;
  created_at: string;
  updated_at: string;
  leave_type_code: string;
  leave_type_name: string;
  is_paid: boolean;
}

export interface LeaveBalance {
  year: number;
  balances: Record<string, LeaveBalanceItem>; // leave type code -> balance object
  balances_array: LeaveBalanceItem[];
  total_entitled_days: number;
  total_used_days: number;
  total_balance_days: number;
}

export interface TeamMemberOnLeave {
  id: number;
  employee_no: string;
  first_name: string;
  last_name: string;
  job_title: string | null;
  department_name: string | null;
  leave_type_name: string;
  start_date: string;
  end_date: string;
  total_days: number;
  status_name: string;
  img_url: string;
  day_type: string;
}

export interface Announcement {
  id: number;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number;
  company_id: number;
  title: string;
  description: string;
  img_url: string | null;
  date_release: string;
  date_expiry: string;
  is_active: boolean;
  priority_level: string;
  target_audience: string;
  company_name: string;
  created_by_name: string;
  seconds_since_release: string;
}

export interface Birthday {
  id: number;
  employee_no: string;
  first_name: string;
  last_name: string;
  dob: string;
  img_url: string | null;
  birth_month: string;
  birth_day: string;
  job_title: string | null;
  branch_name: string | null;
  department_name: string | null;
  division_name: string | null;
  region_name: string | null;
  state_name: string | null;
  days_until_birthday: number;
  current_age: number;
  next_birthday_date: string;
}

export interface Anniversary {
  id: number;
  employee_no: string;
  first_name: string;
  last_name: string;
  joined_date: string;
  img_url: string | null;
  joined_month: string;
  joined_day: string;
  job_title: string | null;
  branch_name: string | null;
  department_name: string | null;
  division_name: string | null;
  region_name: string | null;
  state_name: string | null;
  years_of_service: number;
  days_until_anniversary: number;
  next_anniversary_date: string;
}

export interface AvailableLeaveTypeItem {
  id: number;
  leave_type_id: number;
  leave_type_code: string;
  leave_type_name: string;
  is_paid: boolean;
  max_consecutive_days: number;
  requires_medical_cert: boolean;
  entitled_days: number;
  used_days: number;
  balance_days: number;
  last_calculated_at: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface AvailableLeaveTypes {
  year: number;
  leave_types: Record<string, Omit<AvailableLeaveTypeItem, 'leave_type_code' | 'last_calculated_at' | 'created_at' | 'updated_at'>>;
  leave_types_array: AvailableLeaveTypeItem[];
  total_balance_days: number;
}

export interface CompleteEmployeeProfile {
  basicInfo: BasicInfo;
  personalInfo: PersonalInfo | null;
  employmentInfo: EmploymentInfo | null;
  documents: any[];
  emergencyContacts: EmergencyContact[];
  systemAccess: SystemAccess | null;
  careerHistory: CareerHistory[];
  educationHistory: EducationHistory[];
  familyMembers: FamilyMember[];
  earned_leave_resigned: EarnedLeaveResigned | null;
  workModelAssignments: WorkModelAssignment[];
  leaveEntitlements: LeaveEntitlement[];
  leaveBalances: LeaveBalance[];
  availableLeaveTypes: AvailableLeaveTypes | null; 
  teamMembersOnLeave: {
    count: number;
    data: TeamMemberOnLeave[];
  };
  announcements: {
    count: number;
    data: Announcement[];
  };
  celebrations: {
    birthdays: {
      count: number;
      data: Birthday[];
    };
    anniversaries: {
      count: number;
      data: Anniversary[];
    };
  };
}

export interface CreateEmployeePayload {
  company_id: number;
  employee_no: string;
  first_name: string;
  last_name: string;
  email: string;
  joined_date: string;
  confirmed_date?: string | null;
  probation_end_date?: string | null;
  current_reporting_to?: number | null;
  employee_status?: boolean;
}

export interface UpdateEmployeePayload {
  company_id?: number;
  employee_no?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  joined_date?: string;
  confirmed_date?: string | null;
  probation_end_date?: string | null;
  resigned_date?: string | null;
  retired_date?: string | null;
  current_reporting_to?: number | null;
  employee_status?: boolean;
}

export interface UpdateEmploymentInfoPayload {
  employment_type_id: number | null;
  job_title_id: number | null;
  qualification_id: number | null;
  division_id: number | null;
  department_id: number | null;
  branch_id: number | null;
  region_id: number | null;
  epf_no: string | null;
  socso_no: string | null;
  tax_no: string | null;
  tabung_haji_no: string | null;
  asnb_no: string | null;
  joined_date: string | null;
  current_reporting_to: number | null;
  leave_calculation_earned: boolean | null;
  leave_calculation_entitlement: boolean | null;
}

interface EmployeeListObject {
  status: string;
  results: number;
  data: {
    employees: Employee[];
  };
}

interface EmployeeDetailObject {
  status: string;
  data: {
    employee: Employee;
  };
}

interface CompleteProfileObject {
  status: string;
  data: {
    employee: CompleteEmployeeProfile;
  };
}

interface CareerHistoryObject {
  status: string;
  data: {
    careerHistory: CareerHistory[];
  };
}

interface EducationHistoryObject {
  status: string;
  data: {
    educationHistory: EducationHistory[];
  };
}

interface FamilyMembersObject {
  status: string;
  data: {
    familyMembers: FamilyMember[];
  };
}

interface WorkModelAssignmentsObject {
  status: string;
  data: {
    workModelAssignments: WorkModelAssignment[];
  };
}

export interface Manager {
  id: number;
  employee_no: string;
  full_name: string;
  first_name: string;
  last_name: string;
  job_title: string | null;
  department_name: string | null;
  division_name: string | null;
  branch_name: string | null;
}

interface CareerHistory {
  id: number;
  employee_id: number;
  company_id: number | null;
  external_company_name: string | null;
  department_external: string | null;
  job_title_id: number | null;
  custom_job_title: string | null;
  employment_type_id: number | null;
  work_model_id: number | null;
  department_id: number | null;
  division_id: number | null;
  branch_id: number | null;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  is_internal: boolean;
  responsibilities: string | null;
  achievements: string | null;
  reason_for_leaving: string | null;
  company_name: string | null;
  company_code: string | null;
  job_title: string | null;
  grade_level: string | null;
  employment_type: string | null;
  work_model: string | null;
  work_model_code: string | null;
  department_name: string | null;
  department_code: string | null;
  division_name: string | null;
  division_code: string | null;
  branch_name: string | null;
  branch_code: string | null;
  state_name: string | null;
  state_code: string | null;
  region_name: string | null;
  region_code: string | null;
}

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
  qualification_code: string;
  qualification_name: string;
  qualification_level: string;
  country_name: string;
  country_code: string;
}

interface FamilyMember {
  id: number;
  employee_id: number;
  relationship_id: number;
  full_name: string;
  phone_number: string | null;
  occupation: string | null;
  address: string | null;
  date_of_birth: string | null;
  is_dependent: boolean;
  is_disabled?: boolean;
  is_emergency_contact: boolean;
  relationship_code: string;
  relationship_name: string;
  nric: string | null;
}

interface WorkModelAssignment {
  id: number;
  employee_id: number;
  work_model_id: number;
  policy_id: number;
  start_date: string;
  end_date: string | null;
  custom_config: any;
  is_active: boolean;
  status: string;
  notes: string | null;
  work_model_code: string;
  work_model_name: string;
  policy_name: string;
}

interface EmployeeState {
  employees: Employee[];
  selectedEmployee: Employee | null;
  completeProfile: CompleteEmployeeProfile | null;
  earned_leave_resigned: EarnedLeaveResigned | null;
  managers: Manager[];
  loading: boolean;
  error: string | null;
  getAllEmployees: () => Promise<void>;
  getAllActiveEmployees: () => Promise<void>;
  getEmployeeById: (id: number) => Promise<ApiResponse<any>>;
  getEmployeeCompleteProfile: (id: number) => Promise<ApiResponse<any>>;
  getEmployeePersonal: (id: number) => Promise<ApiResponse<any>>;
  updateEmployeePersonal: (
    id: number,
    data: object
  ) => Promise<ApiResponse<any>>;
  getEmergencyContacts: (id: number) => Promise<ApiResponse<any>>;
  updateEmergencyContact: (
    employeeId: number,
    contactId: number,
    data: object
  ) => Promise<ApiResponse<any>>;
  createEmployee: (data: CreateEmployeePayload) => Promise<ApiResponse<any>>;
  updateEmployee: (
    id: number,
    data: UpdateEmployeePayload
  ) => Promise<ApiResponse<any>>;
  updateEmploymentInfo: (
    id: number,
    data: UpdateEmploymentInfoPayload
  ) => Promise<ApiResponse<any>>;
  updateEmploymentEmployementInfo: (
    id: number,
    data: UpdateEmploymentInfoPayload
  ) => Promise<ApiResponse<any>>;
  deleteEmployee: (id: number) => Promise<ApiResponse<any>>;
  getManagersList: (companyId: number) => Promise<void>;
  clearError: () => void;
  resetSelectedEmployee: () => void;
}

export const useEmployeeStore = create<EmployeeState>((set, get) => ({
  employees: [],
  selectedEmployee: null,
  completeProfile: null,
  managers: [],
  earned_leave_resigned: null,
  loading: false,
  error: null,

  getAllEmployees: async () => {
    set({ loading: true, error: null });
    try {
      const response = await getAllEmployees();
      if (response.ok) {
        const fullResponse = response.data as EmployeeListObject;
        set({
          employees: fullResponse.data.employees,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch employees',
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

  getAllActiveEmployees: async () => {
    set({ loading: true, error: null });
    try {
      const response = await getAllActiveEmployees();
      if (response.ok) {
        const fullResponse = response.data as EmployeeListObject;
        set({
          employees: fullResponse.data.employees,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch employees',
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

  getEmployeeById: async (id: number): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getEmployeeById(id);
      if (response.ok) {
        const fullResponse = response.data as EmployeeDetailObject;
        set({
          selectedEmployee: fullResponse.data.employee,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch employee details',
          loading: false,
        });
      }
      return response;
    } catch (error) {
      set({
        selectedEmployee: null,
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
            'An unexpected error occurred while fetching employee details.',
        },
      } as ApiResponse<any>;
    }
  },

  getEmployeeCompleteProfile: async (id: number): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getEmployeeCompleteProfile(id);
      if (response.ok) {
        const fullResponse = response.data as CompleteProfileObject;
        set({
          completeProfile: fullResponse.data.employee,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch complete employee profile',
          loading: false,
        });
      }
      return response;
    } catch (error) {
      set({
        completeProfile: null,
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
            'An unexpected error occurred while fetching complete employee profile.',
        },
      } as ApiResponse<any>;
    }
  },

  getEmployeePersonal: async (id: number): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getEmployeePersonal(id);
      if (!response.ok) {
        set({
          error: 'Failed to fetch employee personal information',
          loading: false,
        });
      } else {
        set({ loading: false });
      }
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
          message:
            'An unexpected error occurred while fetching personal information.',
        },
      } as ApiResponse<any>;
    }
  },

  updateEmployeePersonal: async (
    id: number,
    data: object
  ): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await updateEmployeePersonal(id, data);
      if (response.ok) {
        // Refresh complete profile after update
        get().getEmployeeCompleteProfile(id);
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
          message:
            'An unexpected error occurred while updating personal information.',
        },
      } as ApiResponse<any>;
    }
  },

  getEmergencyContacts: async (id: number): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getEmergencyContacts(id);
      if (!response.ok) {
        set({
          error: 'Failed to fetch emergency contacts',
          loading: false,
        });
      } else {
        set({ loading: false });
      }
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
          message:
            'An unexpected error occurred while fetching emergency contacts.',
        },
      } as ApiResponse<any>;
    }
  },

  updateEmergencyContact: async (
    employeeId: number,
    contactId: number,
    data: object
  ): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await updateEmergencyContact(
        employeeId,
        contactId,
        data
      );
      if (response.ok) {
        // Refresh complete profile after update
        get().getEmployeeCompleteProfile(employeeId);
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
          message:
            'An unexpected error occurred while updating emergency contact.',
        },
      } as ApiResponse<any>;
    }
  },

  createEmployee: async (data: CreateEmployeePayload) => {
    set({ loading: true, error: null });
    try {
      const response = await createEmployee(data);
      if (response.ok) {
        get().getAllEmployees();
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
          message: 'An unexpected error occurred while creating employee.',
        },
      } as ApiResponse<any>;
    }
  },

  updateEmployee: async (id: number, data: UpdateEmployeePayload) => {
    set({ loading: true, error: null });
    try {
      const response = await updateEmployee(id, data);
      if (response.ok) {
        get().getAllEmployees();
        if (get().selectedEmployee?.id === id) {
          get().getEmployeeById(id);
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
          message: 'An unexpected error occurred while updating employee.',
        },
      } as ApiResponse<any>;
    }
  },

  updateEmploymentInfo: async (
    id: number,
    data: UpdateEmploymentInfoPayload
  ) => {
    set({ loading: true, error: null });
    try {
      const response = await updateEmployee(id, data);
      if (response.ok) {
        // Refresh complete profile after update
        get().getEmployeeCompleteProfile(id);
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
          message:
            'An unexpected error occurred while updating employment information.',
        },
      } as ApiResponse<any>;
    }
  },

  updateEmploymentEmployementInfo: async (
    id: number,
    data: UpdateEmploymentInfoPayload
  ) => {
    set({ loading: true, error: null });
    try {
      const response = await updateEmployeeEmployement(id, data);
      if (response.ok) {
        // Refresh complete profile after update
        get().getEmployeeCompleteProfile(id);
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
          message:
            'An unexpected error occurred while updating employment information.',
        },
      } as ApiResponse<any>;
    }
  },

  deleteEmployee: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const response = await deleteEmployee(id);
      if (response.ok) {
        get().getAllEmployees();
        if (get().selectedEmployee?.id === id) {
          set({ selectedEmployee: null });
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
          message: 'An unexpected error occurred while deleting employee.',
        },
      } as ApiResponse<any>;
    }
  },

  getManagersList: async (companyId: number) => {
    set({ loading: true, error: null });
    try {
      const response = await getManagersList(companyId);
      if (response.ok) {
        const fullResponse = response.data as {
          status: string;
          results: number;
          data: { managers: Manager[] };
        };
        set({
          managers: fullResponse.data.managers,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch managers list',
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

  resetSelectedEmployee: () => {
    set({ selectedEmployee: null });
  },
}));
