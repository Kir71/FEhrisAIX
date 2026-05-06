import { getStaffStatus, getAllStaffStatus } from '@/services/api/staff-status';
import { create } from 'zustand';

export interface LeaveRecord {
  leave_application_id: number;
  employee_id: number;
  employee_name: string;
  employee_no: string;
  region_id: number;
  branch_id: number;
  division_id: number;
  department_id: number;
  branch: string;
  division: string;
  department: string;
  leave_type: string;
  leave_type_code: string;
  apply_year: number;
  start_date: string;
  end_date: string;
  backup_person_name: string | null;
  backup_person_no: string | null;
  leave_status: string;
  leave_status_description: string;
  total_leave_days: string;
  img_url: string;
  day_types: string;
  leave_status_type: string;
  
}

export interface LeaveBreakdownCategory {
  count: number;
  records: LeaveRecord[];
}

export interface LeaveBreakdown {
  on_leave_today: LeaveBreakdownCategory;
  upcoming_leave: LeaveBreakdownCategory;
  past_leave: LeaveBreakdownCategory;
}

export interface StaffStatusSummary {
  total_staff: number;
  staff_on_leave_today: number;
  staff_upcoming_leave: number;
  staff_available_today: number;
  check_date: string;
  filters_applied: {
    branch_id: string | null;
    region_id: string | null;
    division_id: string | null;
    department_id: string | null;
    start_date: string | null;
    end_date: string | null;
  };
}

export interface StaffStatusData {
  summary: StaffStatusSummary;
  leave_breakdown: LeaveBreakdown;
  all_leaves: LeaveRecord[];
}

interface StaffStatusResponse {
  status: string;
  message: string;
  data: StaffStatusData;
}

interface StaffStatusState {
  staffStatus: StaffStatusData | null;
  loading: boolean;
  error: string | null;

  // Actions
  getStaffStatus: (branch_id: number) => Promise<void>;
  getAllStaffStatus: () => Promise<void>;
  clearError: () => void;
  resetStaffStatus: () => void;
}

export const useStaffStatusStore = create<StaffStatusState>((set) => ({
  staffStatus: null,
  loading: false,
  error: null,

  getStaffStatus: async (branch_id: number) => {
    set({ loading: true, error: null });
    try {
      const response = await getStaffStatus(branch_id);
      if (response.ok) {
        const fullResponse = response.data as StaffStatusResponse;
        set({
          staffStatus: fullResponse.data,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch staff status',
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

  getAllStaffStatus: async () => {
    set({ loading: true, error: null });
    try {
      const response = await getAllStaffStatus();
      if (response.ok) {
        const fullResponse = response.data as StaffStatusResponse;
        set({
          staffStatus: fullResponse.data,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch all staff status',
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

  resetStaffStatus: () => {
    set({ staffStatus: null });
  },
}));