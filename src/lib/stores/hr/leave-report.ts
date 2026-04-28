import {
  getMonthlyLeaveReport,
  exportMonthlyLeaveReport,
  type MonthlyLeaveReportParams,
} from '@/services/api/leave-report';
import { create } from 'zustand';

// Types
interface ReportPeriod {
  year: number;
  month: number;
  month_name: string;
  start_date: string;
  end_date: string;
}

interface BranchInfo {
  id: number;
  code: string;
  name: string;
}

interface StatusSummary {
  status_id: number;
  status_code: string;
  status: string;
  count: number;
  total_days: number;
}

interface LeaveTypeSummary {
  leave_type_id: number;
  leave_type_code: string;
  leave_type: string;
  count: number;
  total_days: number;
}

interface DepartmentSummary {
  department_id: number | null;
  department_code: string | null;
  department_name: string | null;
  count: number;
  total_days: number;
}

interface DivisionSummary {
  division_id: number | null;
  division_code: string | null;
  division_name: string | null;
  count: number;
  total_days: number;
}

interface BranchSummary {
  branch_id: number | null;
  branch_code: string | null;
  branch_name: string | null;
  count: number;
  total_days: number;
}

interface EmployeeSummary {
  employee_id: number;
  employee_no: string;
  employee_name: string;
  department_id: number | null;
  department_code: string | null;
  department_name: string | null;
  division_id: number | null;
  division_code: string | null;
  division_name: string | null;
  total_applications: number;
  total_days: number;
}

interface LeaveDetail {
  id: number;
  employee_id: number;
  employee_no: string;
  employee_name: string;
  department_id: number | null;
  department_code: string | null;
  department_name: string | null;
  division_id: number | null;
  division_code: string | null;
  division_name: string | null;
  leave_type_id: number;
  leave_type_code: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  total_days: number;
  status_id: number;
  status_code: string;
  status: string;
  applied_at: string;
  approved_at: string | null;
  approved_by: number | null;
  approved_by_name: string | null;
  leave_reason: string | null;
  day_type: string;
}

interface Summary {
  total_applications: number;
  total_days: number;
  by_status: StatusSummary[];
  by_leave_type: LeaveTypeSummary[];
  by_department: DepartmentSummary[];
  by_division: DivisionSummary[];
  by_employee: EmployeeSummary[];
  by_branch: BranchSummary[];
}

interface FiltersApplied {
  employee_id: number | null;
  leave_type_id: number | null;
  status_id: number | null;
}

interface ReportData {
  report_period: ReportPeriod;
  branch: BranchInfo;
  filters_applied: FiltersApplied;
  summary: Summary;
  details: LeaveDetail[];
}

interface LeaveReportState {
  reportData: ReportData | null;
  loading: boolean;
  error: string | null;
  exporting: boolean;

  // Actions
  fetchMonthlyLeaveReport: (params: MonthlyLeaveReportParams) => Promise<void>;
  exportReport: (params: MonthlyLeaveReportParams) => Promise<void>;
  clearReport: () => void;
  clearError: () => void;
}

export const useLeaveReportStore = create<LeaveReportState>((set) => ({
  reportData: null,
  loading: false,
  error: null,
  exporting: false,

  fetchMonthlyLeaveReport: async (params: MonthlyLeaveReportParams) => {
    set({ loading: true, error: null });
    try {
      const response = await getMonthlyLeaveReport(params);
      if (response.ok) {
        const fullResponse = response.data as { success: boolean; data: ReportData };
        set({
          reportData: fullResponse.data,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch leave report',
          loading: false,
        });
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        loading: false,
      });
    }
  },

  exportReport: async (params: MonthlyLeaveReportParams) => {
    set({ exporting: true, error: null });
    try {
      const response = await exportMonthlyLeaveReport(params);

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;

        // Extract filename from Content-Disposition header or use default
        const contentDisposition = response.headers.get('Content-Disposition');
        let filename = `Leave_Report_${params.year}_${String(params.month).padStart(2, '0')}.xlsx`;

        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
          if (filenameMatch) {
            filename = filenameMatch[1];
          }
        }

        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);

        set({ exporting: false });
      } else {
        set({
          error: 'Failed to export report',
          exporting: false,
        });
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        exporting: false,
      });
    }
  },

  clearReport: () => {
    set({ reportData: null, error: null });
  },

  clearError: () => {
    set({ error: null });
  },
}));