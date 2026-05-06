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
    };
  };
}

// ── Typed OCR response shapes ─────────────────────────────────────────────────

export interface OcrEmploymentHistory {
  employer: string | null;
  position: string | null;
  department: string | null;
  employment_type: string | null;
  start_date: string | null;
  end_date: string | null;
  work_model: string | null;
  start_salary: string | null;
  end_salary: string | null;
  responsibilities: string | null;
  achievements: string | null;
  reason_for_leaving: string | null;
}

export interface OcrFamilyMember {
  name: string | null;
  nric_no: string | null;
  date_of_birth: string | null;
  relationship: string | null;
  contact_number: string | null;
  occupation: string | null;
  employer: string | null;
  tax_id: string | null;
  type: string | null; // "Dependent" | "Emergency Contact"
  education: string | null;
  address: string | null;
}

export interface OcrEmergencyContact {
  name: string | null;
  nric_no: string | null;
  date_of_birth: string | null;
  relationship: string | null;
  contact_number: string | null;
  occupation: string | null;
  employer: string | null;
  address: string | null;
}

export interface OcrReference {
  name: string | null;
  relationship: string | null;
  contact_number: string | null;
}

export interface InterviewFormOcrResult {
  // Name — parsed by Gemini
  full_name: string | null;
  first_name: string | null;
  last_name: string | null;
  patronymic_name: string | null;
  name_type: 'malay' | 'chinese' | 'single' | 'general' | 'unknown' | null;

  // Personal
  nric_no: string | null;
  date_of_birth: string | null;
  gender: string | null;
  race: string | null;
  religion: string | null;
  marital_status: string | null;
  contact_number: string | null;
  home_telephone: string | null;
  email: string | null;
  address: string | null;
  no_of_children: number | null;

  // Address components
  country: string | null;
  state: string | null;
  city: string | null;
  postcode: string | null;

  // Financial IDs
  epf_number: string | null;
  socso_number: string | null;
  tax_number: string | null;
  tabung_haji_no: string | null;
  asnb_number: string | null;

  // Employment
  employment_history: OcrEmploymentHistory[];

  // Education
  highest_qualification: string | null;
  institution: string | null;
  field_of_study: string | null;
  education_start_date: string | null;
  education_end_date: string | null;
  education_status: string | null;
  grade_type: string | null;
  grade_value: string | null;

  // Career
  career_objectives: string | null;
  availability: string | null;
  expected_salary: string | null;
  skills: string[];

  // Family & Emergency
  family_members: OcrFamilyMember[];
  emergency_contact: OcrEmergencyContact | null;
  references: OcrReference[];

  // Official use
  interview_date: string | null;
  interviewer_name: string | null;
  position_applied: string | null;
  decision: string | null;

  // Meta
  confidence: string | null;
  extractionNotes: string | null;
}

export interface OcrApiResponse {
  logId: number;
  documentType: string;
  schemaDescription: string;
  originalFilename: string | null;
  fileSize: number | null;
  ocr: {
    method: string;
    pageCount: number | null;
    totalWords: number | null;
    ocrConfidence: number | null;
    processingTime: number | null;
  };
  extractedFields: InterviewFormOcrResult;
}

// ── apisauce instance ─────────────────────────────────────────────────────────

const api = create({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.addResponseTransform((response) => {
  if (response.status === 401) {
    window.location.href = process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
    useAuthStore.getState().logout();
  }
});

// ── API functions ─────────────────────────────────────────────────────────────

export const createEmployeeCompleteProfile = async (
  data: CreateEmployeePayload,

) => {
  const authToken = storage.getItem('sso_token');
  // No file - use standard JSON API call
  api.setHeader('Authorization', `Bearer ${authToken}`);
  return await api.post('/hr/employee/complete-profile', data);
};

/**
 * Step 1: Download interview form as ArrayBuffer.
 * Uses native fetch so PDF bytes are never interpreted as JSON.
 */
export const getInterviewForm = async (): Promise<{
  ok: boolean;
  data?: ArrayBuffer;
  error?: string;
}> => {
  const authToken = storage.getItem('sso_token');

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL}hr/interview-form/download`,
      {
        method: 'GET',
        headers: { Authorization: `Bearer ${authToken}` },
      }
    );

    if (!response.ok) {
      return { ok: false, error: `Server returned ${response.status}: ${response.statusText}` };
    }

    const data = await response.arrayBuffer();
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: String(error) };
  }
};

/**
 * Step 2: Send completed interview form PDF to the shared OCR service.
 * Uses /ocr/v2/extract-structured with document_type: jb_hr_application_form
 * and use_ai: true to skip Vision API and go straight to Gemini Vision.
 */
export const processInterviewOcr = async (
  file: File
): Promise<{ ok: boolean; data?: OcrApiResponse; error?: string; errorType?: string }> => {
  const authToken = storage.getItem('sso_token');

  const formData = new FormData();
  formData.append('file', file);
  formData.append('app_name', 'HRIS');
  formData.append('document_type', 'jb_hr_application_form');
  formData.append('caller_reference_type', 'employee_onboarding');
  formData.append('save_text', 'true');
  formData.append('use_ai', 'true');

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL}ocr/v2/extract-structured`,
      {
        method: 'POST',
        headers: {
          // No Content-Type — browser sets multipart/form-data with correct boundary automatically
          Authorization: `Bearer ${authToken}`,
        },
        body: formData,
      }
    );

    const json = await response.json();

    if (!response.ok) {
      return {
        ok: false,
        error: json.message || 'OCR processing failed',
        errorType: json.error_type || 'unknown',
      };
    }

    return { ok: true, data: json.data as OcrApiResponse };
  } catch (error) {
    return { ok: false, error: String(error) };
  }
};