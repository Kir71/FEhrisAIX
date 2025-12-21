import {
  getAllHolidays,
  getHolidayById,
  createHoliday,
  updateHoliday,
  deleteHoliday,
  getHolidaysByYear,
  getHolidaysInRange,
  checkIsHoliday,
  calculateWorkingDays,
  getCountries,
  getStates,
  getBranches,
  getRefRecurrencePattern,
  getRefHolidayTypes,
  bulkCreateHolidays,
} from '@/services/api/calendar-maintenance';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

export interface Holiday {
  id: number;
  holiday_date: string;
  holiday_year: number;
  holiday_day_of_week: number;  
  holiday_day_name: string;        
  is_weekend: boolean;           
  holiday_name: string;
  holiday_type_id: number;
  holiday_type_code: string;
  holiday_type_description: string;
  description: string | null;
  country_id: number;
  country_name?: string;
  state_id: number | null;
  state_name?: string | null;
  branch_id: number | null;
  branch_name?: string | null;
  is_recurring: boolean;
  recurrence_pattern_id: number | null;
  recurrence_pattern_code?: string;
  recurrence_pattern_description?: string;
  is_active: boolean;
  scope?: string;
  created_at: string;
  updated_at: string;
  created_by?: number | null;
  updated_by?: number | null;
  created_by_name?: string;
  updated_by_name?: string;
}

export interface Country {
  id: number;
  name: string;
  code: string;
  is_active: boolean;
}

export interface State {
  id: number;
  name: string;
  code: string;
  country_id: number;
  is_active: boolean;
}

export interface Branch {
  id: number;
  name: string;
  code: string;
  is_active: boolean;
}

export interface RecurrencePattern {
  id: number;
  code: string;
  description: string;
  is_active: boolean;
}

export interface HolidayType {
  id: number;
  code: string;
  description: string;
  is_active: boolean;
}

// Internal interfaces (not exported)
interface HolidayListObject {
  status: string;
  message: string;
  data: {
    holidays: Holiday[];
    pagination?: {
      currentPage: number;
      totalPages: number;
      totalRecords: number;
      recordsPerPage: number;
    };
  };
}

interface HolidayDetailObject {
  status: string;
  message: string;
  data: {
    holiday: Holiday;
  };
}

interface CountryListObject {
  status: string;
  data: {
    countries: Country[];
  };
}

interface StateListObject {
  status: string;
  data: {
    states: State[];
  };
}

interface BranchListObject {
  status: string;
  data: {
    branches: Branch[];
  };
}

interface RecurrencePatternListObject {
  status: string;
  results: number;
  data: {
    recurrence_patterns: RecurrencePattern[];
  };
}

interface HolidayTypeListObject {
  status: string;
  results: number;
  data: {
    holiday_types: HolidayType[];
  };
}

interface CreateHolidayPayload {
  holiday_date: string;
  holiday_name: string;
  holiday_type_id: number;
  description?: string;
  country_id?: number;
  state_id?: number | null;
  branch_id?: number | null;
  is_recurring?: boolean;
  recurrence_pattern_id?: number | null;
  is_active?: boolean;
}

interface UpdateHolidayPayload {
  holiday_date?: string;
  holiday_name?: string;
  holiday_type_id?: number;
  description?: string;
  state_id?: number | null;
  branch_id?: number | null;
  is_recurring?: boolean;
  recurrence_pattern_id?: number | null;
  is_active?: boolean;
}

interface WorkingDaysPayload {
  startDate: string;
  endDate: string;
  state_id?: number | null;
  branch_id?: number | null;
}

interface BulkCreateHolidayPayload {
  holiday_date: string;
  holiday_name: string;
  holiday_type_id: number;
  description?: string;
  state_ids: (number | null)[];
  is_recurring?: boolean;
  recurrence_pattern_id?: number | null;
  is_active?: boolean;
}

interface CalendarMaintenanceState {
  holidays: Holiday[];
  selectedHoliday: Holiday | null;
  countries: Country[];
  states: State[];
  branches: Branch[];
  recurrencePatterns: RecurrencePattern[];
  holidayTypes: HolidayType[];
  loading: boolean;
  error: string | null;

  // Holiday CRUD Actions
  getAllHolidays: (params?: {
    state_id?: string;
    branch_id?: string;
    year?: string;
    is_active?: boolean;
    holiday_type?: string;
    page?: number;
    limit?: number;
  }) => Promise<void>;
  getHolidayById: (id: number) => Promise<ApiResponse<any>>;
  createHoliday: (data: CreateHolidayPayload) => Promise<ApiResponse<any>>;
  updateHoliday: (
    id: number,
    data: UpdateHolidayPayload
  ) => Promise<ApiResponse<any>>;
  deleteHoliday: (id: number) => Promise<ApiResponse<any>>;
  bulkCreateHolidays: (data: BulkCreateHolidayPayload) => Promise<ApiResponse<any>>;

  // Reference Data Actions
  getCountries: () => Promise<void>;
  getStates: () => Promise<void>;
  getBranches: () => Promise<void>;
  getRefRecurrencePattern: () => Promise<void>;
  getRefHolidayTypes: () => Promise<void>;

  // Utility Actions
  getHolidaysByYear: (
    year: string,
    stateId?: string
  ) => Promise<ApiResponse<any>>;
  getHolidaysInRange: (
    startDate: string,
    endDate: string,
    stateId?: string,
    branchId?: string
  ) => Promise<ApiResponse<any>>;
  checkIsHoliday: (
    date: string,
    stateId?: string,
    branchId?: string
  ) => Promise<ApiResponse<any>>;
  calculateWorkingDays: (data: WorkingDaysPayload) => Promise<ApiResponse<any>>;

  // Helper Actions
  clearError: () => void;
  resetSelectedHoliday: () => void;
}

export const useCalendarMaintenanceStore = create<CalendarMaintenanceState>(
  (set, get) => ({
    holidays: [],
    selectedHoliday: null,
    countries: [],
    states: [],
    branches: [],
    recurrencePatterns: [],
    holidayTypes: [],
    loading: false,
    error: null,

    // Get all holidays with optional filters (country_id always 1)
    getAllHolidays: async (params = {}) => {
      set({ loading: true, error: null });
      try {
        const response = await getAllHolidays(params);
        if (response.ok) {
          const fullResponse = response.data as HolidayListObject;
          set({
            holidays: fullResponse.data.holidays,
            loading: false,
          });
        } else {
          set({
            error: 'Failed to fetch holidays',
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

    // Get holiday by ID
    getHolidayById: async (id: number): Promise<ApiResponse<any>> => {
      set({ loading: true, error: null });
      try {
        const response = await getHolidayById(id);
        if (response.ok) {
          const fullResponse = response.data as HolidayDetailObject;
          set({
            selectedHoliday: fullResponse.data.holiday,
            loading: false,
          });
        } else {
          set({
            error: 'Failed to fetch holiday details',
            loading: false,
          });
        }
        return response;
      } catch (error) {
        set({
          selectedHoliday: null,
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
              'An unexpected error occurred while fetching holiday details.',
          },
        } as ApiResponse<any>;
      }
    },

    // Create new holiday (country_id automatically set to 1)
    createHoliday: async (data: CreateHolidayPayload) => {
      set({ loading: true, error: null });
      try {
        const response = await createHoliday(data);
        if (response.ok) {
          get().getAllHolidays();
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
            message: 'An unexpected error occurred while creating holiday.',
          },
        } as ApiResponse<any>;
      }
    },

    // Update existing holiday
    updateHoliday: async (id: number, data: UpdateHolidayPayload) => {
      set({ loading: true, error: null });
      try {
        const response = await updateHoliday(id, data);
        if (response.ok) {
          get().getAllHolidays();
          if (get().selectedHoliday?.id === id) {
            get().getHolidayById(id);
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
            message: 'An unexpected error occurred while updating holiday.',
          },
        } as ApiResponse<any>;
      }
    },

    // Delete holiday (soft delete)
    deleteHoliday: async (id: number) => {
      set({ loading: true, error: null });
      try {
        const response = await deleteHoliday(id);
        if (response.ok) {
          get().getAllHolidays();
          if (get().selectedHoliday?.id === id) {
            set({ selectedHoliday: null });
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
            message: 'An unexpected error occurred while deleting holiday.',
          },
        } as ApiResponse<any>;
      }
    },

    // Bulk create holidays
    bulkCreateHolidays: async (data: BulkCreateHolidayPayload) => {
      set({ loading: true, error: null });
      try {
        const response = await bulkCreateHolidays(data);
        if (response.ok) {
          get().getAllHolidays();
        }
        set({ loading: false });
        return response;
      } catch (error) {
        set({
          error: error instanceof Error ? error.message : 'Unknown error occurred',
          loading: false,
        });
        return {
          ok: false,
          status: 500,
          data: {
            status: 'error',
            message: 'An unexpected error occurred while creating holidays.',
          },
        } as ApiResponse<any>;
      }
    },

    // Get countries
    getCountries: async () => {
      try {
        const response = await getCountries();
        if (response.ok) {
          const fullResponse = response.data as CountryListObject;
          set({ countries: fullResponse.data.countries });
        }
      } catch (error) {
        console.error('Error fetching countries:', error);
      }
    },

    // Get states
    getStates: async () => {
      try {
        const response = await getStates();
        if (response.ok) {
          const fullResponse = response.data as StateListObject;
          set({ states: fullResponse.data.states });
        }
      } catch (error) {
        console.error('Error fetching states:', error);
      }
    },

    // Get branches
    getBranches: async () => {
      try {
        const response = await getBranches();
        if (response.ok) {
          const fullResponse = response.data as BranchListObject;
          set({ branches: fullResponse.data.branches });
        }
      } catch (error) {
        console.error('Error fetching branches:', error);
      }
    },

    // Get recurrence patterns
    getRefRecurrencePattern: async () => {
      try {
        const response = await getRefRecurrencePattern();
        if (response.ok) {
          const fullResponse = response.data as RecurrencePatternListObject;
          set({ recurrencePatterns: fullResponse.data.recurrence_patterns });
        }
      } catch (error) {
        console.error('Error fetching recurrence patterns:', error);
      }
    },

    // Get holiday types
    getRefHolidayTypes: async () => {
      try {
        const response = await getRefHolidayTypes();
        if (response.ok) {
          const fullResponse = response.data as HolidayTypeListObject;
          set({ holidayTypes: fullResponse.data.holiday_types });
        }
      } catch (error) {
        console.error('Error fetching holiday types:', error);
      }
    },

    // Get holidays by year
    getHolidaysByYear: async (year: string, stateId?: string) => {
      try {
        const response = await getHolidaysByYear(year, stateId);
        return response;
      } catch (error) {
        return {
          ok: false,
          status: 500,
          data: {
            status: 'error',
            message: 'An unexpected error occurred while fetching holidays.',
          },
        } as ApiResponse<any>;
      }
    },

    // Get holidays in date range
    getHolidaysInRange: async (
      startDate: string,
      endDate: string,
      stateId?: string,
      branchId?: string
    ) => {
      try {
        const response = await getHolidaysInRange(
          startDate,
          endDate,
          stateId,
          branchId
        );
        return response;
      } catch (error) {
        return {
          ok: false,
          status: 500,
          data: {
            status: 'error',
            message: 'An unexpected error occurred while fetching holidays.',
          },
        } as ApiResponse<any>;
      }
    },

    // Check if date is holiday
    checkIsHoliday: async (
      date: string,
      stateId?: string,
      branchId?: string
    ) => {
      try {
        const response = await checkIsHoliday(date, stateId, branchId);
        return response;
      } catch (error) {
        return {
          ok: false,
          status: 500,
          data: {
            status: 'error',
            message: 'An unexpected error occurred while checking holiday.',
          },
        } as ApiResponse<any>;
      }
    },

    // Calculate working days
    calculateWorkingDays: async (data: WorkingDaysPayload) => {
      try {
        const response = await calculateWorkingDays(data);
        return response;
      } catch (error) {
        return {
          ok: false,
          status: 500,
          data: {
            status: 'error',
            message:
              'An unexpected error occurred while calculating working days.',
          },
        } as ApiResponse<any>;
      }
    },

    // Clear error
    clearError: () => {
      set({ error: null });
    },

    // Reset selected holiday
    resetSelectedHoliday: () => {
      set({ selectedHoliday: null });
    },
  })
);