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

export interface EmployeeManagementReportParams {
  company_id?: number;
  branch_id?: number;
  department_id?: number;
  division_id?: number;
  employment_type_id?: number;
  job_title_id?: number;
  employee_status?: 'all' | 'active' | 'inactive';
  search?: string;
  page?: number;
  limit?: number;
  trend_months?: number;
  upcoming_days?: number;
  leave_year?: number;
  discipline_year?: number;
}

export interface EmployeeManagementDistributionItem {
  id: number | null;
  code?: string | null;
  name: string;
  total_employees: number;
  active_employees: number;
  inactive_employees: number;
  share_percentage: number;
}

export interface EmployeeManagementLifecycleItem {
  status: string;
  label: string;
  total_employees: number;
  share_percentage: number;
}

export interface EmployeeManagementTrendItem {
  month_key: string;
  month_label: string;
  joiners: number;
  confirmations: number;
  resignations: number;
}

export interface EmployeeManagementSpotlightItem {
  id: number;
  employee_no: string;
  employee_name: string;
  branch_name?: string | null;
  department_name?: string | null;
  division_name?: string | null;
  job_title?: string | null;
  joined_date?: string | null;
  probation_end_date?: string | null;
  days_to_probation_end?: number | null;
  tenure_years?: number | null;
  manager_name?: string | null;
}

export interface EmployeeManagementChildCounts {
  below18: number;
  spm: number;
  cert: number;
  diploma_degree: number;
  graduated: number;
  dependent: number;
  dependent_spm: number;
  dependent_cert: number;
  dependent_diploma_degree: number;
  dependent_graduated: number;
}

export interface EmployeeManagementChildItem {
  full_name?: string | null;
  nric?: string | null;
  date_of_birth?: string | null;
  education_code?: string | null;
  is_dependent?: boolean;
  is_disabled?: boolean;
}

export interface EmployeeManagementLeaveCategoryItem {
  leave_type_id?: number | null;
  leave_type_code?: string | null;
  leave_type_name?: string | null;
  is_paid?: boolean | null;
  max_consecutive_days?: number | null;
  requires_medical_cert?: boolean | null;
  entitled_days?: number | null;
  used_days?: number | null;
  ell_used_days?: number | null;
  balance_days?: number | null;
  display?: string | null;
}

export interface EmployeeManagementLeaveTypeItem {
  id: number | null;
  code?: string | null;
  description?: string | null;
  is_paid?: boolean | null;
  max_consecutive_days?: number | null;
  requires_medical_cert?: boolean | null;
  is_active?: boolean | null;
}

export interface EmployeeManagementLeaveSummary {
  year: number;
  by_code?: Record<string, EmployeeManagementLeaveCategoryItem>;
  items?: EmployeeManagementLeaveCategoryItem[];
  absence?: EmployeeManagementLeaveCategoryItem | null;
  annual?: EmployeeManagementLeaveCategoryItem | null;
  medical?: EmployeeManagementLeaveCategoryItem | null;
  hospitalization?: EmployeeManagementLeaveCategoryItem | null;
  compassionate?: EmployeeManagementLeaveCategoryItem | null;
  marriage?: EmployeeManagementLeaveCategoryItem | null;
  hajj?: EmployeeManagementLeaveCategoryItem | null;
  paternity?: EmployeeManagementLeaveCategoryItem | null;
  maternity?: EmployeeManagementLeaveCategoryItem | null;
  meeting_seminar?: EmployeeManagementLeaveCategoryItem | null;
}

export interface EmployeeManagementDisciplineSummary {
  year: number;
  total: number;
  monthly_data: Record<string, number[]>;
  all_years?: Array<{
    year: number;
    total: number;
    monthly_data?: Record<string, number[]>;
  }>;
}

export interface EmployeeManagementEmployeeItem {
  id: number;
  company_id: number | null;
  company_code?: string | null;
  company_name?: string | null;
  employee_no: string;
  first_name?: string | null;
  last_name?: string | null;
  employee_name: string;
  email?: string | null;
  employee_status: boolean;
  lifecycle_status: string;
  lifecycle_status_label: string;
  joined_date?: string | null;
  confirmed_date?: string | null;
  probation_end_date?: string | null;
  resigned_date?: string | null;
  retired_date?: string | null;
  tenure_years?: number | null;
  tenure_days?: number | null;
  days_to_probation_end?: number | null;
  days_to_resignation?: number | null;
  manager_employee_no?: string | null;
  manager_name?: string | null;
  employment_type_id?: number | null;
  employment_type?: string | null;
  job_title_id?: number | null;
  job_title?: string | null;
  department_id?: number | null;
  department_code?: string | null;
  department_name?: string | null;
  division_id?: number | null;
  division_code?: string | null;
  division_name?: string | null;
  branch_id?: number | null;
  branch_code?: string | null;
  branch_name?: string | null;
  region_id?: number | null;
  region_code?: string | null;
  region_name?: string | null;
  gender_id?: number | null;
  gender?: string | null;
  dob?: string | null;
  nric_no?: string | null;
  mobile_no?: string | null;
  no_of_children?: number | null;
  spouse_name?: string | null;
  spouse_nric?: string | null;
  spouse_working_status?: string | null;
  spouse_company?: string | null;
  spouse_income_tax?: string | null;
  family_dependent_count?: number | null;
  religion?: string | null;
  marital_status?: string | null;
  img_url?: string | null;
  tax_no?: string | null;
  job_title_grade_level?: string | null;
  children?: EmployeeManagementChildItem[];
  child_counts?: EmployeeManagementChildCounts;
  leave_summary?: EmployeeManagementLeaveSummary;
  discipline_summary?: EmployeeManagementDisciplineSummary;
}

export interface EmployeeManagementReportData {
  generatedAt: string;
  company: {
    id: number | null;
    code?: string | null;
    name?: string | null;
  };
  leave_types: EmployeeManagementLeaveTypeItem[];
  filtersApplied: {
    company_id: number | null;
    branch_id: number | null;
    department_id: number | null;
    division_id: number | null;
    employment_type_id: number | null;
    job_title_id: number | null;
    employee_status: 'all' | 'active' | 'inactive';
    search: string | null;
    page: number;
    limit: number;
    trend_months: number;
    upcoming_days: number;
    leave_year: number;
    discipline_year: number;
  };
  summary: {
    total_employees: number;
    active_employees: number;
    inactive_employees: number;
    serving_notice_employees: number;
    confirmed_employees: number;
    unconfirmed_employees: number;
    on_probation_employees: number;
    probation_ending_soon: number;
    joined_this_month: number;
    resigned_this_month: number;
    retired_this_month: number;
    male_employees: number;
    female_employees: number;
    unspecified_gender_employees: number;
    average_tenure_years: number;
    active_percentage: number;
    inactive_percentage: number;
    confirmed_percentage: number;
  };
  distributions: {
    by_branch: EmployeeManagementDistributionItem[];
    by_department: EmployeeManagementDistributionItem[];
    by_division: EmployeeManagementDistributionItem[];
    by_employment_type: EmployeeManagementDistributionItem[];
    by_lifecycle_status: EmployeeManagementLifecycleItem[];
  };
  trends: {
    monthly_workforce_movements: EmployeeManagementTrendItem[];
  };
  spotlight: {
    recent_joiners: EmployeeManagementSpotlightItem[];
    probation_ending_soon: EmployeeManagementSpotlightItem[];
  };
  pagination: {
    page: number;
    limit: number;
    total_records: number;
    total_pages: number;
    returned_records: number;
  };
  employees: EmployeeManagementEmployeeItem[];
}

export interface EmployeeManagementReportResponse {
  success: boolean;
  data?: EmployeeManagementReportData;
  message?: string;
  error?: string;
}

const buildQueryString = (params: EmployeeManagementReportParams) => {
  const queryParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') {
      return;
    }

    queryParams.append(key, String(value));
  });

  return queryParams.toString();
};

export const getEmployeeManagementReport = async (
  params: EmployeeManagementReportParams
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);

  const queryString = buildQueryString(params);
  const path = queryString
    ? `/hr/reports-analytics/employee-management?${queryString}`
    : '/hr/reports-analytics/employee-management';

  return api.get<EmployeeManagementReportResponse>(path);
};

export const exportEmployeeManagementReport = async (
  params: EmployeeManagementReportParams
) => {
  const authToken = storage.getItem('sso_token');
  const queryString = buildQueryString(params);
  const path = queryString
    ? `hr/reports-analytics/employee-management/export?${queryString}`
    : 'hr/reports-analytics/employee-management/export';

  return fetch(`${process.env.NEXT_PUBLIC_APP_URL}${path}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
  });
};
