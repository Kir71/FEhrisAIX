import storage from '@/components/utils/storageUtils';
import useAuthStore from '@/lib/stores/global/user';
import { create } from 'apisauce';

const api = create({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

//Logout user when receive 401 / error
api.addResponseTransform((response) => {
  if (response.status === 401) {
    window.location.href = 'https://sso.jurunilai.com/';
    useAuthStore.getState().logout();
  }
});

// Countries
export const getCountries = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/countries');
  return response;
};

export const getCountryById = async (id: string) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/countries/${id}`);
  return response;
};

// States
export const getStates = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/states');
  return response;
};

export const getStateById = async (id: string) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/states/${id}`);
  return response;
};

// Cities
export const getCities = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/cities');
  return response;
};

export const getCitiesByState = async (id: string) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/cities/state/${id}`);
  return response;
};

// Genders
export const getGenders = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/genders');
  return response;
};

// Races
export const getRaces = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/races');
  return response;
};

// Religions
export const getReligions = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/religions');
  return response;
};

// Marital Statuses
export const getMaritalStatuses = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/marital-statuses');
  return response;
};

// Employment Types
export const getEmploymentTypes = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/employment-types');
  return response;
};

// Job Titles
export const getJobTitles = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/job-titles');
  return response;
};

export const getJobTitleById = async (id: string) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/job-titles/${id}`);
  return response;
};

// Qualifications
export const getQualifications = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/qualifications');
  return response;
};

export const getQualificationById = async (id: string) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/qualifications/${id}`);
  return response;
};

// Movement Types
export const getMovementTypes = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/movement-types');
  return response;
};

export const getMovementTypeById = async (id: string) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/movement-types/${id}`);
  return response;
};

// Dashboard
export const getHrDashboard = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/dashboard');
  return response;
};
