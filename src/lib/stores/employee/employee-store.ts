import { create } from 'zustand';

export interface Education {
  id: string;
  degree: string;
  institution: string;
  field: string;
  gpa: string;
  startYear: string;
  endYear: string;
}

export interface Career {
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
}

export interface Employee {
  id?: string;
  fullName: string;
  employeeId: string;
  gender?: 'Male' | 'Female' | 'Other';
  email?: string;
  phone?: string;
  placeOfBirth?: string;
  birthDate?: string;
  bloodType?: string;
  maritalStatus?: 'Single' | 'Married' | 'Divorced' | 'Widowed';
  religion?: string;
  race?: string;
  qualification?: string;
  address?: string;
  nationality?: string;
  postcode?: string;
  province?: string;
  district?: string;
  emergencyContactName?: string;
  emergencyContactRelationship?: string;
  emergencyContactPhone?: string;
  education?: Education[];
  careerHistory?: Career[];
  family?: FamilyMember[];
}

interface EmployeeStore {
  employees: Employee[];
  currentEmployee: Employee;
  updateCurrentEmployee: (updates: Partial<Employee>) => void;
  addEducation: (education: Omit<Education, 'id'>) => void;
  removeEducation: (id: string) => void;
  addCareer: (career: Omit<Career, 'id'>) => void;
  removeCareer: (id: string) => void;
  addFamilyMember: (member: Omit<FamilyMember, 'id'>) => void;
  removeFamilyMember: (id: string) => void;
  saveEmployee: () => void;
  resetCurrentEmployee: () => void;
  getEmployeeById: (id: string) => Employee | undefined;
}

const initialEmployee: Employee = {
  fullName: '',
  employeeId: '',
  education: [],
  careerHistory: [],
  family: [],
};

export const useEmployeeStore = create<EmployeeStore>((set, get) => ({
  employees: [
    // Sample employee data
    {
      id: '1',
      fullName: 'Sarah Johnson',
      employeeId: '52379841650329I7',
      gender: 'Female',
      email: 'sarah.johnson@email.com',
      phone: '+60127934621',
      placeOfBirth: 'Malaysia',
      birthDate: '1995-04-25',
      bloodType: 'AB',
      maritalStatus: 'Married',
      religion: 'Catholic',
      race: 'Malay',
      qualification: 'Professional',
      address: 'Kuala Lumpur',
      nationality: 'Malaysian',
      emergencyContactName: 'John Doe',
      emergencyContactRelationship: 'Husband',
      emergencyContactPhone: '+60132535462',
      education: [
        {
          id: '1',
          degree: 'Master Degree - Universiti Malaya',
          institution: 'Universiti Malaya',
          field: 'Master of Informatics Engineering',
          gpa: '3.5',
          startYear: '2017',
          endYear: '2019',
        },
        {
          id: '2',
          degree: 'Bachelor Degree - Kolej Poly-Tech Mara',
          institution: 'Kolej Poly-Tech Mara',
          field: 'Bachelor of Informatics Engineering',
          gpa: '3.5',
          startYear: '2013',
          endYear: '2017',
        },
      ],
      careerHistory: [
        {
          id: '1',
          position: 'Product Designer',
          company: 'Aix Insight Sdn Bhd',
          employmentType: 'Full Time',
          workType: 'Onsite',
          startDate: '2023-01-01',
          endDate: '',
          isCurrent: true,
        },
        {
          id: '2',
          position: 'UI/UX Designer',
          company: 'JomKaki',
          employmentType: 'Full Time',
          workType: 'Remote',
          startDate: '2020-06-01',
          endDate: '2022-12-01',
          isCurrent: false,
        },
        {
          id: '3',
          position: 'UI Designer',
          company: 'Masjidi',
          employmentType: 'Internship',
          workType: 'Onsite',
          startDate: '2020-04-01',
          endDate: '2020-06-01',
          isCurrent: false,
        },
      ],
      family: [
        { id: '1', type: 'Father', name: 'William Johnson' },
        { id: '2', type: 'Mother', name: 'Elizabeth Johnson' },
        { id: '3', type: 'Siblings', name: 'Emily Johnson' },
        { id: '4', type: 'Siblings', name: 'David Johnson' },
        { id: '5', type: 'Husband', name: 'John Doe' },
        { id: '6', type: 'Children', name: 'Olivia Doe' },
      ],
    },
  ],
  currentEmployee: initialEmployee,
  updateCurrentEmployee: (updates) =>
    set((state) => ({
      currentEmployee: { ...state.currentEmployee, ...updates },
    })),
  addEducation: (education) =>
    set((state) => ({
      currentEmployee: {
        ...state.currentEmployee,
        education: [
          ...(state.currentEmployee.education || []),
          { ...education, id: Date.now().toString() },
        ],
      },
    })),
  removeEducation: (id) =>
    set((state) => ({
      currentEmployee: {
        ...state.currentEmployee,
        education: state.currentEmployee.education?.filter((e) => e.id !== id),
      },
    })),
  addCareer: (career) =>
    set((state) => ({
      currentEmployee: {
        ...state.currentEmployee,
        careerHistory: [
          ...(state.currentEmployee.careerHistory || []),
          { ...career, id: Date.now().toString() },
        ],
      },
    })),
  removeCareer: (id) =>
    set((state) => ({
      currentEmployee: {
        ...state.currentEmployee,
        careerHistory: state.currentEmployee.careerHistory?.filter(
          (c) => c.id !== id
        ),
      },
    })),
  addFamilyMember: (member) =>
    set((state) => ({
      currentEmployee: {
        ...state.currentEmployee,
        family: [
          ...(state.currentEmployee.family || []),
          { ...member, id: Date.now().toString() },
        ],
      },
    })),
  removeFamilyMember: (id) =>
    set((state) => ({
      currentEmployee: {
        ...state.currentEmployee,
        family: state.currentEmployee.family?.filter((f) => f.id !== id),
      },
    })),
  saveEmployee: () =>
    set((state) => {
      const newEmployee = {
        ...state.currentEmployee,
        id: state.currentEmployee.id || Date.now().toString(),
      };
      const existingIndex = state.employees.findIndex(
        (e) => e.id === newEmployee.id
      );

      if (existingIndex >= 0) {
        // Update existing employee
        const updatedEmployees = [...state.employees];
        updatedEmployees[existingIndex] = newEmployee;
        return { employees: updatedEmployees };
      } else {
        // Add new employee
        return { employees: [...state.employees, newEmployee] };
      }
    }),
  resetCurrentEmployee: () => set({ currentEmployee: initialEmployee }),
  getEmployeeById: (id) => get().employees.find((e) => e.id === id),
}));
