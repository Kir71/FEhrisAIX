import {
  getCountries,
  getCountryById,
  getStates,
  getStateById,
  getCities,
  getCitiesByState,
  getGenders,
  getRaces,
  getReligions,
  getMaritalStatuses,
  getEmploymentTypes,
  getJobTitles,
  getJobTitleById,
  getQualifications,
  getEducationLevels,
  getQualificationById,
  getMovementTypes,
  getMovementTypeById,
  getHrDashboard,
  getAllRelationships,
} from '@/services/api/ref';
import { create } from 'zustand';

interface ApiResponse<T> {
  ok: boolean;
  data: {
    data: T;
  };
}

interface CountriesResponse {
  countries: Country[];
}

interface StatesResponse {
  states: State[];
}

interface CitiesResponse {
  cities: City[];
}

interface GendersResponse {
  genders: Gender[];
}

interface RacesResponse {
  races: Race[];
}

interface ReligionsResponse {
  religions: Religion[];
}

interface MaritalStatusesResponse {
  marital_statuses: MaritalStatus[];
}

interface EmploymentTypesResponse {
  employment_types: EmploymentType[];
}

interface JobTitlesResponse {
  jobTitles: JobTitle[];
}

interface QualificationsResponse {
  qualifications: Qualification[];
}

interface EducationLevelsResponse {
  educations: Educationlevels[];
}

interface MovementTypesResponse {
  employee_movement_types: MovementType[];
}

interface Relationship {
  id: number;
  code: string;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface RelationshipsResponse {
  relationships: Relationship[];
}

interface Country {
  id: number;
  code: string;
  name: string;
  phone_code: string;
  is_active: boolean;
  created_at: string;
}

interface State {
  id: number;
  country_id: number;
  code: string;
  name: string;
  is_active: boolean;
  created_at: string;
  country_name: string;
  country_code: string;
}

interface City {
  id: number;
  state_id: number;
  code: string;
  name: string;
  is_active: boolean;
  created_at: string;
  state_name: string;
  state_code: string;
  country_name: string;
  country_code: string;
}

interface Gender {
  id: number;
  code: string;
  description: string;
  is_active: boolean;
}

interface Race {
  id: number;
  code: string;
  description: string;
  is_active: boolean;
}

interface Religion {
  id: number;
  code: string;
  description: string;
  is_active: boolean;
}

interface MaritalStatus {
  id: number;
  code: string;
  description: string;
  is_active: boolean;
}

interface EmploymentType {
  id: number;
  code: string;
  description: string;
  is_active: boolean;
}

interface JobTitle {
  id: number;
  code: string;
  description: string;
  grade_level: string | null;
  is_active: boolean;
}

interface Qualification {
  id: number;
  code: string;
  description: string;
  level: string;
  is_active: boolean;
}

interface Educationlevels {
  id: number;
  code: string;
  description: string;
  level: string;
  is_active: boolean;
}

interface MovementType {
  id: number;
  code: string;
  description: string;
  is_active: boolean;
}

interface DashboardData {
  empStatistics: {
    Total_Employees: number;
    Total_Resigned_Employees: number;
    Total_Male_Employees: number;
    Total_Female_Employees: number;
  };
}

interface RefState {
  countries: Country[];
  states: State[];
  cities: City[];
  genders: Gender[];
  races: Race[];
  religions: Religion[];
  maritalStatuses: MaritalStatus[];
  employmentTypes: EmploymentType[];
  jobTitles: JobTitle[];
  qualifications: Qualification[];
  educations: Educationlevels[];
  movementTypes: MovementType[];
  relationships: Relationship[];
  dashboardData: DashboardData | null;
  isLoading: boolean;
  error: string | null;

  // Reset functions
  resetRef: () => void;

  // Fetch functions
  getFnCountries: () => Promise<void>;
  getFnCountryById: (id: string) => Promise<void>;
  getFnStates: () => Promise<void>;
  getFnStateById: (id: string) => Promise<void>;
  getFnCities: () => Promise<void>;
  getFnCitiesByState: (id: string) => Promise<void>;
  getFnGenders: () => Promise<void>;
  getFnRaces: () => Promise<void>;
  getFnReligions: () => Promise<void>;
  getFnMaritalStatuses: () => Promise<void>;
  getFnEmploymentTypes: () => Promise<void>;
  getFnJobTitles: () => Promise<void>;
  getFnJobTitleById: (id: string) => Promise<void>;
  getFnQualifications: () => Promise<void>;
  getFnQualificationById: (id: string) => Promise<void>;
  getFnEducationLevel: () => Promise<void>;
  getFnMovementTypes: () => Promise<void>;
  getFnMovementTypeById: (id: string) => Promise<void>;
  getFnHrDashboard: () => Promise<void>;
  getFnRelationships: () => Promise<void>;
}

export const useRefStore = create<RefState>((set, get) => ({
  countries: [],
  states: [],
  cities: [],
  genders: [],
  races: [],
  religions: [],
  maritalStatuses: [],
  employmentTypes: [],
  jobTitles: [],
  qualifications: [],
  educations: [],
  movementTypes: [],
  relationships: [],
  dashboardData: null,
  isLoading: false,
  error: null,

  resetRef: () => {
    set({
      countries: [],
      states: [],
      cities: [],
      genders: [],
      races: [],
      religions: [],
      maritalStatuses: [],
      employmentTypes: [],
      jobTitles: [],
      qualifications: [],
      educations: [],
      movementTypes: [],
      relationships: [],
      dashboardData: null,
      error: null,
    });
  },

  getFnCountries: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = (await getCountries()) as ApiResponse<CountriesResponse>;
      if (res.ok) {
        set({
          countries: res.data.data.countries,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: 'Failed to fetch countries data',
          countries: [],
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: `Error fetching countries: ${error}`,
        countries: [],
      });
    }
  },

  getFnCountryById: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const res = (await getCountryById(id)) as ApiResponse<any>;
      if (res.ok) {
        set({
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: 'Failed to fetch country data',
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: `Error fetching country: ${error}`,
      });
    }
  },

  getFnStates: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = (await getStates()) as ApiResponse<StatesResponse>;
      if (res.ok) {
        set({
          states: res.data.data.states,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: 'Failed to fetch states data',
          states: [],
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: `Error fetching states: ${error}`,
        states: [],
      });
    }
  },

  getFnStateById: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const res = (await getStateById(id)) as ApiResponse<any>;
      if (res.ok) {
        set({
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: 'Failed to fetch state data',
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: `Error fetching state: ${error}`,
      });
    }
  },

  getFnCities: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = (await getCities()) as ApiResponse<CitiesResponse>;
      if (res.ok) {
        set({
          cities: res.data.data.cities,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: 'Failed to fetch cities data',
          cities: [],
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: `Error fetching cities: ${error}`,
        cities: [],
      });
    }
  },

  getFnCitiesByState: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const res = (await getCitiesByState(id)) as ApiResponse<CitiesResponse>;
      if (res.ok) {
        set({
          cities: res.data.data.cities,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: 'Failed to fetch cities by state data',
          cities: [],
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: `Error fetching cities by state: ${error}`,
        cities: [],
      });
    }
  },

  getFnGenders: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = (await getGenders()) as ApiResponse<GendersResponse>;
      if (res.ok) {
        set({
          genders: res.data.data.genders,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: 'Failed to fetch genders data',
          genders: [],
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: `Error fetching genders: ${error}`,
        genders: [],
      });
    }
  },

  getFnRaces: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = (await getRaces()) as ApiResponse<RacesResponse>;
      if (res.ok) {
        set({
          races: res.data.data.races,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: 'Failed to fetch races data',
          races: [],
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: `Error fetching races: ${error}`,
        races: [],
      });
    }
  },

  getFnReligions: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = (await getReligions()) as ApiResponse<ReligionsResponse>;
      if (res.ok) {
        set({
          religions: res.data.data.religions,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: 'Failed to fetch religions data',
          religions: [],
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: `Error fetching religions: ${error}`,
        religions: [],
      });
    }
  },

  getFnMaritalStatuses: async () => {
    set({ isLoading: true, error: null });
    try {
      const res =
        (await getMaritalStatuses()) as ApiResponse<MaritalStatusesResponse>;
      if (res.ok) {
        set({
          maritalStatuses: res.data.data.marital_statuses,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: 'Failed to fetch marital statuses data',
          maritalStatuses: [],
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: `Error fetching marital statuses: ${error}`,
        maritalStatuses: [],
      });
    }
  },

  getFnEmploymentTypes: async () => {
    set({ isLoading: true, error: null });
    try {
      const res =
        (await getEmploymentTypes()) as ApiResponse<EmploymentTypesResponse>;
      if (res.ok) {
        set({
          employmentTypes: res.data.data.employment_types,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: 'Failed to fetch employment types data',
          employmentTypes: [],
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: `Error fetching employment types: ${error}`,
        employmentTypes: [],
      });
    }
  },

  getFnJobTitles: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = (await getJobTitles()) as ApiResponse<JobTitlesResponse>;
      if (res.ok) {
        set({
          jobTitles: res.data.data.jobTitles,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: 'Failed to fetch job titles data',
          jobTitles: [],
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: `Error fetching job titles: ${error}`,
        jobTitles: [],
      });
    }
  },

  getFnJobTitleById: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const res = (await getJobTitleById(id)) as ApiResponse<any>;
      if (res.ok) {
        set({
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: 'Failed to fetch job title data',
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: `Error fetching job title: ${error}`,
      });
    }
  },

  getFnQualifications: async () => {
    set({ isLoading: true, error: null });
    try {
      const res =
        (await getQualifications()) as ApiResponse<QualificationsResponse>;
      if (res.ok) {
        set({
          qualifications: res.data.data.qualifications,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: 'Failed to fetch qualifications data',
          qualifications: [],
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: `Error fetching qualifications: ${error}`,
        qualifications: [],
      });
    }
  },

  getFnEducationLevel: async () => {
    set({ isLoading: true, error: null });
    try {
      const res =
        (await getEducationLevels()) as ApiResponse<EducationLevelsResponse>;
      if (res.ok) {
        set({
          educations: res.data.data.educations,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: 'Failed to fetch education level data',
          educations: [],
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: `Error fetching education: ${error}`,
        educations: [],
      });
    }
  },

  getFnQualificationById: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const res = (await getQualificationById(id)) as ApiResponse<any>;
      if (res.ok) {
        set({
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: 'Failed to fetch qualification data',
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: `Error fetching qualification: ${error}`,
      });
    }
  },

  getFnMovementTypes: async () => {
    set({ isLoading: true, error: null });
    try {
      const res =
        (await getMovementTypes()) as ApiResponse<MovementTypesResponse>;
      if (res.ok) {
        set({
          movementTypes: res.data.data.employee_movement_types,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: 'Failed to fetch movement types data',
          movementTypes: [],
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: `Error fetching movement types: ${error}`,
        movementTypes: [],
      });
    }
  },

  getFnMovementTypeById: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const res = (await getMovementTypeById(id)) as ApiResponse<any>;
      if (res.ok) {
        set({
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: 'Failed to fetch movement type data',
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: `Error fetching movement type: ${error}`,
      });
    }
  },

  getFnHrDashboard: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = (await getHrDashboard()) as ApiResponse<DashboardData>;
      if (res.ok) {
        set({
          dashboardData: res.data.data,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: 'Failed to fetch dashboard data',
          dashboardData: null,
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: `Error fetching dashboard: ${error}`,
        dashboardData: null,
      });
    }
  },

  getFnRelationships: async () => {
    set({ isLoading: true, error: null });
    try {
      const res =
        (await getAllRelationships()) as ApiResponse<RelationshipsResponse>;
      if (res.ok) {
        set({
          relationships: res.data.data.relationships,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: 'Failed to fetch relationships data',
          relationships: [],
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: `Error fetching relationships: ${error}`,
        relationships: [],
      });
    }
  },
}));
