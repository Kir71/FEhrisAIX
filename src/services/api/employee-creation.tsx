import storage from '@/components/utils/storageUtils';
import useAuthStore from '@/lib/stores/global/user';
import { create } from 'apisauce';

export interface CreateEmployeePayload {
  company_id: number;
  employee_no: string;
  first_name: string;
  last_name: string;
  email: string;
  joined_date: string;
  confirmed_date?: string | null;
  probation_end_date?: string;
  current_reporting_to?: number;
  employee_status: boolean;
  personalInfo: {
    house_tel_no?: string;
    mobile_no: string;
    personal_email?: string;
    address: string;
    postal: string;
    city_id: number;
    state_id: number;
    country_id: number;
    dob: string;
    gender_id: number;
    nric_no: string;
    race_id?: number;
    religion_id?: number;
    marital_status_id?: number;
    no_of_children?: number;
    spouse_name?: string;
    spouse_contact_no?: string;
    img_url?: string;
  };
  employmentInfo: {
    employment_type_id: number;
    job_title_id: number;
    qualification_id?: number;
    division_id: number;
    department_id: number;
    branch_id: number;
    region_id: number;
    epf_no?: string;
    socso_no?: string;
    tax_no?: string;
    tabung_haji_no?: string;
    asnb_no?: string;
  };
  documents?: Array<{
    document_type: string;
    document_no: string;
    issue_date: string;
    expiry_date?: string;
    document_url: string;
    version_number?: number;
    notes?: string;
  }>;
  emergencyContacts?: Array<{
    contact_name: string;
    relationship: string;
    contact_no: string;
    email?: string;
    address?: string;
    is_primary: boolean;
    priority_order: number;
  }>;
  systemAccess?: {
    role_id: number;
    password: string;
    device_id?: string;
    platform?: string;
    push_token?: string;
    enable_notification?: boolean;
  };
}

export interface CreatedEmployeeResponse {
  status: string;
  data: {
    employee: {
      basicInfo: {
        id: number;
        company_id: number;
        employee_no: string;
        employee_status: boolean;
        first_name: string;
        last_name: string;
        email: string;
        joined_date: string;
        confirmed_date?: string | null;
        resigned_date?: string | null;
        probation_end_date?: string;
        retired_date?: string | null;
        current_reporting_to?: number;
        created_at: string;
        updated_at: string;
        company_name: string;
        company_code: string;
        manager_name?: string;
        manager_employee_no?: string;
      };
      personalInfo: {
        id: number;
        employee_id: number;
        house_tel_no?: string;
        mobile_no: string;
        personal_email?: string;
        address: string;
        postal: string;
        city_id: number;
        state_id: number;
        country_id: number;
        dob: string;
        gender_id: number;
        nric_no: string;
        race_id?: number;
        religion_id?: number;
        marital_status_id?: number;
        no_of_children?: number;
        spouse_name?: string;
        spouse_contact_no?: string;
        img_url?: string;
        city_name: string;
        state_name: string;
        country_name: string;
        gender: string;
        race?: string;
        religion?: string;
        marital_status?: string;
        created_at: string;
        updated_at: string;
        created_by: number;
        updated_by: number;
      };
      employmentInfo: {
        id: number;
        employee_id: number;
        employment_type_id: number;
        job_title_id: number;
        qualification_id?: number;
        division_id: number;
        department_id: number;
        branch_id: number;
        region_id: number;
        epf_no?: string;
        socso_no?: string;
        tax_no?: string;
        tabung_haji_no?: string;
        asnb_no?: string;
        employment_type: string;
        job_title: string;
        qualification?: string;
        department_name: string;
        division_name: string;
        branch_name: string;
        region_name: string;
        created_at: string;
        updated_at: string;
        created_by: number;
        updated_by: number;
      };
      documents?: Array<{
        id: number;
        employee_id: number;
        document_type: string;
        document_no: string;
        issue_date: string;
        expiry_date?: string;
        document_url: string;
        is_active: boolean;
        version_number: number;
        notes?: string;
        created_at: string;
        updated_at: string;
        created_by: number;
        updated_by: number;
      }>;
      emergencyContacts?: Array<{
        id: number;
        employee_id: number;
        contact_name: string;
        relationship: string;
        contact_no: string;
        email?: string;
        address?: string;
        is_primary: boolean;
        priority_order: number;
        created_at: string;
        updated_at: string;
        created_by: number;
        updated_by: number;
      }>;
      systemAccess?: {
        id: number;
        employee_id: number;
        device_id?: string;
        platform?: string;
        enable_notification: boolean;
        last_login_at?: string | null;
        login_attempts: number;
        is_locked: boolean;
        created_at: string;
        updated_at: string;
      };
    };
  };
}

const api = create({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Logout user when receive 401 / error
api.addResponseTransform((response) => {
  if (response.status === 401) {
    window.location.href = process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
    useAuthStore.getState().logout();
  }
});

export const createEmployeeCompleteProfile = async (
  data: CreateEmployeePayload
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.post('/hr/employee/complete-profile', data);
  return response;
};

export const getInterviewForm = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/interview-form/download`);
  return response;
};
