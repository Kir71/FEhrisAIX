import { create } from 'zustand';
import { useCompanyStore } from './company';
import { useRegionStore } from './region';
import { useDepartmentStore } from './department';
import { useDivisionStore } from './division';
import { useBranchStore } from './branch';
import { useRefStore } from '../ref';
import { createEmployeeCompleteProfile } from '@/services/api/employee-creation';
import { createCareerHistory as createCareerHistoryApi } from '@/services/api/career';
import { createEducationHistory as createEducationHistoryApi } from '@/services/api/education';
import { createFamilyMember as createFamilyMemberApi } from '@/services/api/family';
import { uploadEmployeeDocument as uploadEmployeeDocumentApi } from '@/services/api/documents';
import type { ApiResponse } from 'apisauce';

export interface EducationEntry {
  id: string;
  institution_name: string;
  qualification: string;   // text description / code
  field_of_study: string;
  start_date: string;
  end_date: string;
  status: string;
  grade_type: string;
  grade_value: string;
  country: string;         // country name
}

export interface CareerEntry {
  id: string;
  employer: string;
  position: string;
  employment_type: string;  // text description
  start_date: string;
  end_date: string;
  is_current: boolean;
  start_salary: string;
  end_salary: string;
  responsibilities: string;
  achievements: string;
  reason_for_leaving: string;
}

export interface FamilyMember {
  id: string;
  full_name: string;
  nric_no: string;
  date_of_birth: string;
  relationship: string;    // text description
  contact_number: string;
  occupation: string;
  employer: string;
  address: string;
  is_dependent: boolean;
  is_disable?: boolean;
  is_emergency_contact: boolean;
}

export interface EmployeeFormData {
  // Basic Information
  first_name: string;
  last_name: string;
  employeeId: string;
  nric: string;
  company: string;
  region: string;
  department: string;
  division: string;
  branch: string;
  jobTitle: string;
  corporateRanking: string;
  employmentType: string;
  joined_date: string;
  current_reporting_to: string;
  gender: string;
  email: string;
  phone: string;
  placeOfBirth: string;
  birthDate: string;
  maritalStatus: string;
  religion: string;
  race: string;
  qualification: string;
  nationality: string;

  epfNumber: string;
  socsoNumber: string;
  taxNumber: string;
  tabungHajiNumber: string;
  asnbNumber: string;

  emergencyContactName: string;
  emergencyContactRelationship: string;
  emergencyContactPhone: string;

  // Address Information
  address: string;
  country: string;
  state: string;
  city: string;
  postcode: string;

  education: EducationEntry[];
  careerHistory: CareerEntry[];
  family: FamilyMember[];

  applicationFormFile?: File | null;
  applicationFormExpiry?: string;

  leaveEntitlement?: {
    year: number;
    entitlements: Record<string, number>;
  };
}

interface EmployeeFormState {
  currentEmployee: EmployeeFormData;
  updateCurrentEmployee: (updates: Partial<EmployeeFormData>) => void;

  addEducation: (education: Omit<EducationEntry, 'id'>) => void;
  removeEducation: (id: string) => void;

  addCareer: (career: Omit<CareerEntry, 'id'>) => void;
  removeCareer: (id: string) => void;

  addFamilyMember: (member: Omit<FamilyMember, 'id'>) => void;
  removeFamilyMember: (id: string) => void;

  saveEmployee: (
    employeeData: EmployeeFormData,
    refStore?: any
  ) => Promise<ApiResponse<any>>;
  resetCurrentEmployee: () => void;
  isSubmitting: boolean;
  submitError: string | null;
  error: string | null;

  // Reference data
  countries: any[];
  states: any[];
  cities: any[];
  jobTitles: any[];
  companies: any[];
  employmentTypes: any[];
  races: any[];
  religions: any[];
  maritalStatuses: any[];
}

const initialEmployeeData: EmployeeFormData = {
  first_name: '',
  last_name: '',
  employeeId: '',
  nric: '',
  company: '',
  region: '',
  department: '',
  division: '',
  branch: '',
  jobTitle: '',
  corporateRanking: '',
  employmentType: '',
  joined_date: '',
  current_reporting_to: '',
  gender: '',
  email: '',
  phone: '',
  placeOfBirth: '',
  birthDate: '',
  maritalStatus: '',
  religion: '',
  race: '',
  qualification: '',
  nationality: '',
  emergencyContactName: '',
  emergencyContactRelationship: '',
  emergencyContactPhone: '',
  address: '',
  country: '',
  state: '',
  city: '',
  postcode: '',
  education: [],
  careerHistory: [],
  family: [],
  epfNumber: '',
  socsoNumber: '',
  taxNumber: '',
  tabungHajiNumber: '',
  asnbNumber: '',
  applicationFormFile: null,
  applicationFormExpiry: undefined,
};

export const useEmployeeFormStore = create<EmployeeFormState>((set, get) => ({
  currentEmployee: initialEmployeeData,
  isSubmitting: false,
  submitError: null,
  countries: [],
  states: [],
  cities: [],
  jobTitles: [],
  companies: [],
  employmentTypes: [],
  races: [],
  religions: [],
  maritalStatuses: [],
  error: null,

  updateCurrentEmployee: (updates) => {
    const validatedUpdates = { ...updates };

    // Validate Employee ID: only alphanumeric characters (no symbols or dashes)
    if (updates.employeeId !== undefined) {
      validatedUpdates.employeeId = updates.employeeId.replace(
        /[^a-zA-Z0-9]/g,
        ''
      );
    }

    // Validate Identification Number: only digits, max 14 characters
    if (updates.nric !== undefined) {
      // Remove all non-digit characters
      const digitsOnly = updates.nric.replace(/\D/g, '');
      // Limit to 14 digits
      validatedUpdates.nric = digitsOnly.slice(0, 14);
    }

    set((state) => ({
      currentEmployee: { ...state.currentEmployee, ...validatedUpdates },
    }));
  },

  addEducation: (education) => {
    const newEducation: EducationEntry = {
      ...education,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    };
    set((state) => ({
      currentEmployee: {
        ...state.currentEmployee,
        education: [...state.currentEmployee.education, newEducation],
      },
    }));
  },

  removeEducation: (id) => {
    set((state) => ({
      currentEmployee: {
        ...state.currentEmployee,
        education: state.currentEmployee.education.filter(
          (edu) => edu.id !== id
        ),
      },
    }));
  },

  addCareer: (career) => {
    const newCareer: CareerEntry = {
      ...career,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    };
    set((state) => ({
      currentEmployee: {
        ...state.currentEmployee,
        careerHistory: [...state.currentEmployee.careerHistory, newCareer],
      },
    }));
  },

  removeCareer: (id) => {
    set((state) => ({
      currentEmployee: {
        ...state.currentEmployee,
        careerHistory: state.currentEmployee.careerHistory.filter(
          (career) => career.id !== id
        ),
      },
    }));
  },

  addFamilyMember: (member) => {
    const newMember: FamilyMember = {
      ...member,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    };
    set((state) => ({
      currentEmployee: {
        ...state.currentEmployee,
        family: [...state.currentEmployee.family, newMember],
      },
    }));
  },

  removeFamilyMember: (id) => {
    set((state) => ({
      currentEmployee: {
        ...state.currentEmployee,
        family: state.currentEmployee.family.filter(
          (member) => member.id !== id
        ),
      },
    }));
  },

  saveEmployee: async (employeeData: EmployeeFormData, refStore?: any) => {
    set({ isSubmitting: true, submitError: null });

    try {
      const refData = refStore || useRefStore.getState();

      const companyStore = useCompanyStore.getState();
      const regionStore = useRegionStore.getState();
      const departmentStore = useDepartmentStore.getState();
      const divisionStore = useDivisionStore.getState();
      const branchStore = useBranchStore.getState();

      const findCountryId = (name: string) => {
        const country = refData.countries?.find((c: any) => c.name === name);
        return country?.id;
      };

      const findStateId = (name: string) => {
        const state = refData.states?.find((s: any) => s.name === name);
        return state?.id;
      };

      const findCityId = (name: string) => {
        const city = refData.cities?.find((c: any) => c.name === name);
        return city?.id;
      };

      const findGenderId = (code: string) => {
        const gender = refData.genders?.find((g: any) => g.code === code);
        return gender?.id || (code === 'M' ? 1 : code === 'F' ? 2 : 1);
      };

      const findJobTitleId = (description: string) => {
        const jobTitle = refData.jobTitles?.find(
          (jt: any) => jt.description === description
        );
        return jobTitle?.id;
      };

      const findCompanyId = (name: string) => {
        const company = companyStore.companies?.find((c) => c.name === name);
        return company?.id;
      };

      const findRegionId = (name: string) => {
        const region = regionStore.regions?.find((r) => r.name === name);
        return region?.id;
      };

      const findQualificationId = (name: string) => {
        const qualification = refData.qualifications?.find(
          (q: any) => q.code === name
        );
        return qualification?.id;
      };

      const findDepartmentId = (name: string) => {
        const department = departmentStore.departments?.find(
          (d) => d.name === name
        );
        return department?.id;
      };

      const findDivisionId = (name: string) => {
        const division = divisionStore.divisions?.find((d) => d.name === name);
        return division?.id;
      };

      const findBranchId = (name: string) => {
        const branch = branchStore.branches?.find((b) => b.name === name);
        return branch?.id;
      };

      const findEmploymentTypeId = (code: string) => {
        const empType = refData.employmentTypes?.find(
          (et: any) => et.code === code
        );
        return empType?.id;
      };

      const findNationalityId = (name: string) => {
        const nationality = refData.countries?.find(
          (c: any) => c.name === name
        );
        return nationality?.id;
      };

      const findRaceId = (code: string) => {
        const race = refData.races?.find((r: any) => r.code === code);
        return race?.id;
      };

      const findReligionId = (code: string) => {
        const religion = refData.religions?.find((r: any) => r.code === code);
        return religion?.id;
      };

      const findMaritalStatusId = (code: string) => {
        const maritalStatus = refData.maritalStatuses?.find(
          (ms: any) => ms.code === code
        );
        return maritalStatus?.id;
      };

      const emergencyContacts =
        employeeData.emergencyContactName &&
          employeeData.emergencyContactName.trim() !== ''
          ? [
            {
              contact_name: employeeData.emergencyContactName,
              relationship: employeeData.emergencyContactRelationship,
              contact_no: employeeData.emergencyContactPhone,
              is_primary: true,
              priority_order: 1,
            },
          ]
          : [];

      const payload: any = {
        company_id: findCompanyId(employeeData.company),
        employee_no: employeeData.employeeId,
        first_name: employeeData.first_name,
        last_name: employeeData.last_name,
        email: "",
        joined_date: employeeData.joined_date && employeeData.joined_date.trim() ? employeeData.joined_date : null,
        employee_status: true,
        current_reporting_to: employeeData.current_reporting_to
          ? Number.parseInt(employeeData.current_reporting_to)
          : null,
        personalInfo: {
          mobile_no: employeeData.phone,
          personal_email: employeeData.email,
          address: employeeData.address,
          postal: employeeData.postcode,
          city_id: findCityId(employeeData.city),
          state_id: findStateId(employeeData.state),
          country_id: findCountryId(employeeData.country),
          dob: employeeData.birthDate && employeeData.birthDate.trim() ? employeeData.birthDate : null,
          gender_id: findGenderId(employeeData.gender),
          nric_no: employeeData.nric,
          race_id: findRaceId(employeeData.race),
          religion_id: findReligionId(employeeData.religion),
          marital_status_id: findMaritalStatusId(employeeData.maritalStatus),
          nationality_id: findNationalityId(employeeData.nationality),
          place_of_birth: employeeData.placeOfBirth || null,
        },
        employmentInfo: {
          employment_type_id: findEmploymentTypeId(employeeData.employmentType),
          job_title_id: findJobTitleId(employeeData.jobTitle),
          division_id: findDivisionId(employeeData.division),
          department_id: findDepartmentId(employeeData.department),
          branch_id: findBranchId(employeeData.branch),
          region_id: findRegionId(employeeData.region),
          qualification_id:
            findQualificationId(employeeData.qualification) || null,
          epf_no: employeeData.epfNumber || null,
          socso_no: employeeData.socsoNumber || null,
          tax_no: employeeData.taxNumber || null,
          tabung_haji_no: employeeData.tabungHajiNumber || null,
          asnb_no: employeeData.asnbNumber || null,
        },
        emergencyContacts,
      };

      // Add document metadata if OCR file exists
      // const ocrFile = (employeeData as any).applicationFormFile as File | undefined;
      // const ocrFileExpiry = (employeeData as any).applicationFormExpiry as string | undefined;

      // if (ocrFile) {
      //   payload.documents = [
      //     {
      //       document_type: 'EMPLOYMENT_APPLICATION',
      //       document_no: employeeData.employeeId || 'N/A',
      //       issue_date: new Date().toISOString().split('T')[0],
      //       expiry_date: ocrFileExpiry || null,
      //       document_url: ocrFile.name,
      //       notes: 'Uploaded from OCR interview form',
      //     },
      //   ];
      //   console.log('[Employee Form] Documents added to payload:', payload.documents);
      // } else {
      //   console.log('[Employee Form] No OCR file found in form state');
      // }

      if (employeeData.leaveEntitlement) {
        payload.leaveEntitlement = employeeData.leaveEntitlement;
      }

      // ── Data Completeness Validation ────────────────────────────────────────
      const dataValidation = {
        basicInfo: {
          first_name: !!employeeData.first_name,
          last_name: !!employeeData.last_name,
          employeeId: !!employeeData.employeeId,
          company: !!employeeData.company,
          joined_date: !!employeeData.joined_date,
        },
        personalInfo: {
          nric: !!employeeData.nric,
          birthDate: !!employeeData.birthDate,
          gender: !!employeeData.gender,
          phone: !!employeeData.phone,
          address: !!employeeData.address,
          placeOfBirth: !!employeeData.placeOfBirth,
        },
        employmentInfo: {
          region: !!employeeData.region,
          branch: !!employeeData.branch,
          department: !!employeeData.department,
          jobTitle: !!employeeData.jobTitle,
        },
        demographicInfo: {
          race: !!employeeData.race,
          religion: !!employeeData.religion,
          maritalStatus: !!employeeData.maritalStatus,
        },
        financialIds: {
          epfNumber: !!employeeData.epfNumber,
          socsoNumber: !!employeeData.socsoNumber,
          taxNumber: !!employeeData.taxNumber,
          tabungHajiNumber: !!employeeData.tabungHajiNumber,
          asnbNumber: !!employeeData.asnbNumber,
        },
        relatedRecords: {
          education: employeeData.education?.length > 0,
          careerHistory: employeeData.careerHistory?.length > 0,
          family: employeeData.family?.length > 0,
          emergencyContact: !!employeeData.emergencyContactName,
        },
      };

      console.log('[Employee Form] Data Completeness Check:', dataValidation);
      console.log('[Employee Form] Payload being sent:', JSON.stringify(payload, null, 2));

      // Just send JSON, no file
      const response = await createEmployeeCompleteProfile(payload);

      if (response.ok && response.data) {
        const employeeId: number = (response.data as any).data.employee.basicInfo.id;

        // ── Post-creation: career history ─────────────────────────────────────
        for (const career of employeeData.careerHistory) {
          const empTypeId = career.employment_type
            ? refData.employmentTypes?.find(
              (et: any) => et.description === career.employment_type
            )?.id || null
            : null;

          const parseSalary = (val: string) => {
            if (!val) return null;
            const num = Number(val.replace(/[^0-9.]/g, ''));
            return isNaN(num) ? null : Math.round(num * 100);
          };

          const careerPayload: any = {
            employee_id: employeeId,
            is_internal: false,
            external_company_name: career.employer || '',
            custom_job_title: career.position || '',
            employment_type_id: empTypeId,
            start_date: career.start_date && career.start_date.trim() ? career.start_date : null,
            end_date: career.end_date && career.end_date.trim() ? career.end_date : null,
            is_current: career.is_current ?? false,
            start_salary: parseSalary(career.start_salary),
            end_salary: parseSalary(career.end_salary),
            responsibilities: career.responsibilities || '',
            achievements: career.achievements || '',
            reason_for_leaving: career.reason_for_leaving || null,
          };
          try { await createCareerHistoryApi(employeeId, careerPayload); } catch { /* non-fatal */ }
        }

        // ── Post-creation: education history ─────────────────────────────────
        for (const edu of employeeData.education) {
          const qualId =
            refData.qualifications?.find(
              (q: any) =>
                q.description === edu.qualification ||
                q.code === edu.qualification
            )?.id || null;
          const countryId =
            refData.countries?.find((c: any) => c.name === edu.country)?.id ||
            null;

          const eduPayload: any = {
            institution_name: edu.institution_name || '',
            country_id: countryId,
            qualification_id: qualId,
            field_of_study: edu.field_of_study || '',
            start_date: edu.start_date && edu.start_date.trim() ? edu.start_date : null,
            end_date: edu.end_date && edu.end_date.trim() ? edu.end_date : null,
            status: edu.status || null,
            grade_type: edu.grade_type || null,
            grade_value: edu.grade_value || null,
          };
          try { await createEducationHistoryApi(employeeId, eduPayload); } catch { /* non-fatal */ }
        }

        // ── Post-creation: family members ─────────────────────────────────────
        for (const member of employeeData.family) {
          const relId =
            refData.relationships?.find(
              (r: any) =>
                r.description?.toLowerCase() ===
                (member.relationship || '').toLowerCase()
            )?.id || null;

          const familyPayload: any = {
            nric: member.nric_no ? member.nric_no.replace(/-/g, '') : undefined,
            relationship_id: relId,
            full_name: member.full_name || '',
            phone_number: member.contact_number || undefined,
            occupation: member.occupation || undefined,
            employer: member.employer || undefined,
            address: member.address || undefined,
            date_of_birth: member.date_of_birth && member.date_of_birth.trim() ? member.date_of_birth : undefined,
            is_dependent: member.is_dependent ?? false,
            is_emergency_contact: member.is_emergency_contact ?? false,
          };
          try { await createFamilyMemberApi(employeeId, familyPayload); } catch { /* non-fatal */ }
        }

        // ── Post-creation: application form document upload ──────────────────
        if (employeeData.applicationFormFile) {
          try {
            const docFormData = new FormData();
            docFormData.append('document', employeeData.applicationFormFile);
            docFormData.append('document_type', 'EMPLOYMENT_APPLICATION');
            docFormData.append('document_no', employeeData.employeeId || '');
            docFormData.append('issue_date', new Date().toISOString().split('T')[0]);
            if (employeeData.applicationFormExpiry) {
              docFormData.append('expiry_date', employeeData.applicationFormExpiry);
            }
            docFormData.append('notes', 'Uploaded from OCR interview form');
            await uploadEmployeeDocumentApi(employeeId, docFormData);
          } catch {
            // non-fatal — employee is created, document upload failure shouldn't roll back
            console.warn('[saveEmployee] Document upload failed, but employee was created successfully');
          }
        }

        get().resetCurrentEmployee();
        set({ isSubmitting: false });
      } else {
        set({ isSubmitting: false });
      }
      return response;
    } catch (error) {
      console.error(' Error in saveEmployee:', error);
      set({
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
        isSubmitting: false,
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

  resetCurrentEmployee: () => {
    set({
      currentEmployee: initialEmployeeData,
      submitError: null,
    });
  },
}));
