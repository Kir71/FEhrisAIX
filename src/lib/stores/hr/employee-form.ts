import { create } from 'zustand';
import { useCompanyStore } from './company';
import { useRegionStore } from './region';
import { useDepartmentStore } from './department';
import { useDivisionStore } from './division';
import { useBranchStore } from './branch';
import { createEmployeeCompleteProfile } from '@/services/api/employee-creation';
import { ApiResponse } from 'apisauce';

// Employee form data interfaces
export interface EducationEntry {
  id: string;
  degree: string;
  institution: string;
  field: string;
  gpa: string;
  startYear: string;
  endYear: string;
}

export interface CareerEntry {
  id: string;
  position: string;
  company: string;
  employmentType: 'Full Time' | 'Part Time' | 'Contract' | 'Internship';
  workType: 'Onsite' | 'Remote' | 'Hybrid';
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}

export interface FamilyMember {
  id: string;
  type: 'Father' | 'Mother' | 'Siblings' | 'Husband' | 'Wife' | 'Children';
  name: string;
  relationship: string;
  phoneNumber: string;
  occupation: string;
  address: string;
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
  employmentType: string;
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

  saveEmployee: (employeeData: EmployeeFormData) => Promise<ApiResponse<any>>;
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
  employmentType: '',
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

  error: null,

  updateCurrentEmployee: (updates) => {
    set((state) => ({
      currentEmployee: { ...state.currentEmployee, ...updates },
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

  saveEmployee: async (employeeData: EmployeeFormData) => {
    set({ isSubmitting: true, submitError: null });

    try {
      const refStore = get();

      const companyStore = useCompanyStore.getState();
      const regionStore = useRegionStore.getState();
      const departmentStore = useDepartmentStore.getState();
      const divisionStore = useDivisionStore.getState();
      const branchStore = useBranchStore.getState();

      const findCountryId = (name: string) => {
        const country = refStore.countries?.find((c) => c.name === name);
        return country?.id;
      };

      const findStateId = (name: string) => {
        const state = refStore.states?.find((s) => s.name === name);
        return state?.id;
      };

      const findCityId = (name: string) => {
        const city = refStore.cities?.find((c) => c.name === name);
        return city?.id;
      };

      const findGenderId = (code: string) => {
        return code === 'M' ? 1 : code === 'F' ? 2 : 1;
      };

      const findJobTitleId = (description: string) => {
        const jobTitle = refStore.jobTitles?.find(
          (jt) => jt.description === description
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
        const empType = refStore.employmentTypes?.find(
          (et) => et.code === code
        );
        return empType?.id;
      };

      const findNationalityId = (name: string) => {
        const nationality = refStore.countries?.find((c) => c.name === name);
        return nationality?.id;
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
        email: employeeData.email,
        joined_date: new Date().toISOString().split('T')[0], // Default to today
        employee_status: true,
        personalInfo: {
          mobile_no: employeeData.phone,
          address: employeeData.address,
          postal: employeeData.postcode,
          city_id: findCityId(employeeData.city),
          state_id: findStateId(employeeData.state),
          country_id: findCountryId(employeeData.country),
          dob: employeeData.birthDate,
          gender_id: findGenderId(employeeData.gender),
          nric_no: employeeData.nric,
          nationality_id: findNationalityId(employeeData.nationality),
        },
        employmentInfo: {
          employment_type_id: findEmploymentTypeId(employeeData.employmentType),
          job_title_id: findJobTitleId(employeeData.jobTitle),
          division_id: findDivisionId(employeeData.division),
          department_id: findDepartmentId(employeeData.department),
          branch_id: findBranchId(employeeData.branch),
          region_id: findRegionId(employeeData.region),
        },
        emergencyContacts,
      };

      console.log('Payload trigger', payload);

      const response = await createEmployeeCompleteProfile(payload);

      if (response.ok && response.data) {
        console.log('Employee created successfully:', response.data);
        get().resetCurrentEmployee();
        set({ isSubmitting: false });
      }
      return response;
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
      });
      return {
        ok: false,
        status: 500,
        data: {
          status: 'error',
          message: 'An unexpected error occurred while deleting branch.',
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
