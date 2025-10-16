import { create } from 'zustand';
import type { ApiResponse } from 'apisauce';
import { getEmployeeAttendance } from '@/services/api/employee';

interface CheckInOut {
  punch_time: string;
  time?: string;
  punch_state_display: string;
  verify_type_display: string;
  terminal_alias: string;
  department: string;
}

interface DailyAttendance {
  date: string;
  total_punches: number;
  working_hours?: string | null;
  check_in: CheckInOut;
  check_out: CheckInOut | null;
}

interface AttendanceData {
  attendance_id: string;
  first_name: string;
  employee_no: string;
  period: string;
  year: number;
  dateRange: {
    startDate: string;
    endDate: string;
    daysInRange: number;
  };
  total_days: number;
  total_records: number;
  daily_attendance: DailyAttendance[] | Record<string, DailyAttendance>;
}

interface AttendanceResponseObject {
  success: boolean;
  data?: AttendanceData;
  message?: string;
}

interface AttendanceStore {
  attendanceData: AttendanceData | null;
  loading: boolean;
  error: string | null;
  getEmployeeAttendance: (employeeNo: string) => Promise<ApiResponse<any>>;
  clearAttendance: () => void;
}

export const useAttendanceStore = create<AttendanceStore>((set) => ({
  attendanceData: null,
  loading: false,
  error: null,

  getEmployeeAttendance: async (employeeNo: string): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getEmployeeAttendance(employeeNo);
      
      if (response.ok) {
        const fullResponse = response.data as AttendanceResponseObject;
        set({
          attendanceData: fullResponse.data || null,
          loading: false,
        });
      } else {
        const errorResponse = response.data as AttendanceResponseObject;
        set({
          error: errorResponse.message || 'Failed to fetch attendance data',
          loading: false,
          attendanceData: null
        });
      }
      
      return response;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        loading: false,
        attendanceData: null
      });
      return {
        ok: false,
        status: 500,
        data: {
          success: false,
          message: 'An unexpected error occurred while fetching attendance data.',
        },
      } as ApiResponse<any>;
    }
  },

  clearAttendance: () => {
    set({ attendanceData: null, error: null, loading: false });
  },
}));