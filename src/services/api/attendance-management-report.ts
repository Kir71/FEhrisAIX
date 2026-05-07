import storage from '@/components/utils/storageUtils';
import useAuthStore from '@/lib/stores/global/user';
import { create } from 'apisauce';

const api = create({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.addResponseTransform((response) => {
  if (response.status === 401) {
    window.location.href = process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
    useAuthStore.getState().logout();
  }
});

export interface AttendanceManagementReportBody {
  year?: number;
  month?: number;
  start_date?: string;
  end_date?: string;
  page?: number;
  per_page?: number;
  employee_id?: number;
  department_id?: number;
  branch_id?: number;
  division_id?: number;
}

export interface AttendanceManagementSummaryCards {
  total_employees: number;
  total_records: number;
  attendance_rate: number;
  punctuality_rate: number;
  late_arrivals: number;
  average_first_punch: string;
  total_working_hours?: string;
  average_working_hours_per_day?: number | string;
}

export interface AttendanceManagementPolicy {
  id: string;
  name: string;
  timezone?: string;
  work_week_start?: string;
  work_start?: string;
  work_end?: string;
  lunch_start?: string;
  lunch_end?: string;
  friday_prayer_start?: string;
  friday_prayer_end?: string;
  late_threshold?: string;
  grace_period_minutes?: number;
  work_days: string[];
  weekend_days?: string[];
}

export interface AttendanceManagementPunchItem {
  all_punches?: Array<
    | string
    | {
      id?: number | string | null;
      emp_code?: string | null;
      punch_time?: string | null;
      punch_state?: string | number | null;
      punch_state_display?: string | null;
      verify_type?: string | number | null;
      verify_type_display?: string | null;
      terminal_alias?: string | null;
      terminal_sn?: string | null;
      area_alias?: string | null;
      department?: string | null;
      work_code?: string | null;
      upload_time?: string | null;
      synced_at?: string | null;
    }
  >;
  work_date: string;
  first_punch: string | null;
  last_punch: string | null;
  working_minutes: number | null;
  late_minutes: number | null;
  status?: string | null;
  time_band?: string | null;
  leave_info?: {
    leaveType?: string | null;
  } | null;
}

export interface AttendanceManagementDetailItem {
  employee_id: number;
  employee_no: string;
  employee_name: string;
  branch_code?: string | null;
  branch_id: number | null;
  branch_name: string | null;
  division_code?: string | null;
  division_id: number | null;
  division_name: string | null;
  department_id: number | null;
  department_name: string | null;
  applied_policy_id?: string | null;
  punch_items: AttendanceManagementPunchItem[];
}

export interface AttendanceManagementReportData {
  report_period?: {
    month?: number;
    year?: number;
    start_date?: string;
    end_date?: string;
    timezone?: string;
  };
  policies?: Record<string, AttendanceManagementPolicy>;
  policy_mapping?: Record<string, string>;
  summary_cards?: AttendanceManagementSummaryCards;
  attendance_details_table?: {
    items: AttendanceManagementDetailItem[];
    pagination?: {
      page: number;
      per_page: number;
      total: number;
      total_pages: number;
    };
  };
  department_summary_table?: Array<Record<string, unknown>>;
  division_summary_table?: Array<Record<string, unknown>>;
  time_segregation_table?: Array<Record<string, unknown>>;
  late_attendance_overview_table?: {
    items: Array<Record<string, unknown>>;
  };
  late_time_summary_table?: {
    items: Array<Record<string, unknown>>;
    totals?: Record<string, unknown>;
  };
}

export interface AttendanceManagementReportResponse {
  success: boolean;
  data?: AttendanceManagementReportData;
  message?: string;
}

export interface AttendanceManagementSyncResponse {
  success: boolean;
  message?: string;
}

export interface AttendanceManagementSyncBody {
  mode?: string;
  attendanceId?: number | string;
  startTime?: string | null;
  endTime?: string | null;
  months?: number;
}

export const getAttendanceManagementReport = async (
  payload: AttendanceManagementReportBody
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);

  return api.post<AttendanceManagementReportResponse>(
    '/hr/reports/attendance/management-report',
    payload
  );
};

export const syncAttendanceManagementReport = async (
  payload: AttendanceManagementSyncBody = { mode: 'today' }
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);

  return api.post<AttendanceManagementSyncResponse>(
    'hr/reports/attendance/sync',
    payload
  );
};
