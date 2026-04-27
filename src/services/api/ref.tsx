import storage from '@/components/utils/storageUtils';
import useAuthStore from '@/lib/stores/global/user';
import { create } from 'apisauce';

const api = create({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Logout user when receive 401 / error
api.addResponseTransform((response) => {
  if (response.status === 401) {
    window.location.href = process.env.NEXT_PUBLIC_SIGNOUT_URL ||
    'https://sso.jurunilai.com?signout=Y';
    useAuthStore.getState().logout();
  }
});

// Get all countries
export const getCountries = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/countries');
  return response;
};

// Get country by ID
export const getCountryById = async (id: string) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/countries/${id}`);
  return response;
};

// Get all states
export const getStates = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/states');
  return response;
};

// Get state by ID
export const getStateById = async (id: string) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/states/${id}`);
  return response;
};

// Get all cities
export const getCities = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/cities');
  return response;
};

// Get cities by state
export const getCitiesByState = async (id: string) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/states/${id}/cities`);
  return response;
};

// Get all genders
export const getGenders = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/genders');
  return response;
};

// Get all races
export const getRaces = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/races');
  return response;
};

// Get all religions
export const getReligions = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/religions');
  return response;
};

// Get all marital statuses
export const getMaritalStatuses = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/marital-statuses');
  return response;
};

// Get all employment types
export const getEmploymentTypes = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/employment-types');
  return response;
};

// Get all job titles
export const getJobTitles = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/job-titles');
  return response;
};

// Get job title by ID
export const getJobTitleById = async (id: string) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/job-titles/${id}`);
  return response;
};

// Get all Education Levels
export const getEducationLevels = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/educations');
  return response;
};

// Get all qualifications
export const getQualifications = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/qualifications');
  return response;
};

// Get qualification by ID
export const getQualificationById = async (id: string) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/qualifications/${id}`);
  return response;
};

// Get all movement types
export const getMovementTypes = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/employee-movement-types');
  return response;
};

// Get movement type by ID
export const getMovementTypeById = async (id: string) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/employee-movement-types/${id}`);
  return response;
};

// Get HR dashboard data
export const getHrDashboard = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/dashboard');
  return response;
};

// Get all relationships
export const getAllRelationships = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/relationships');
  return response;
};
