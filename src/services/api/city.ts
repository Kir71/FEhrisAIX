import storage from '@/components/utils/storageUtils';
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
  }
});

export interface CreateCityPayload {
  state_id: number;
  name: string;
  code?: string;
  city_code?: string;
  is_active: boolean;
}

export interface CountryPayload {
  name: string;
  code?: string;
  phone_code?: string;
  is_active: boolean;
}

export interface StatePayload {
  country_id: number;
  name: string;
  code?: string;
  is_active: boolean;
}

export const createCountry = async (data: CountryPayload) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.post('/hr/countries', data);
  return response;
};

export const updateCountry = async (id: number, data: CountryPayload) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.put(`/hr/countries/${id}`, data);
  return response;
};

export const deleteCountry = async (id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.delete(`/hr/countries/${id}`);
  return response;
};

export const createState = async (data: StatePayload) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.post('/hr/states', data);
  return response;
};

export const updateState = async (id: number, data: StatePayload) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.put(`/hr/states/${id}`, data);
  return response;
};

export const deleteState = async (id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.delete(`/hr/states/${id}`);
  return response;
};

export const createCity = async (data: CreateCityPayload) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.post('/hr/cities', data);
  return response;
};

export const updateCity = async (id: number, data: CreateCityPayload) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  let response = await api.put(`/hr/cities/${id}`, data);
  if (response.ok) return response;

  // Fallback for backends using singular resource path.
  if (response.status === 404) {
    response = await api.put(`/hr/city/${id}`, data);
    if (response.ok) return response;
  }

  // Fallback for backends that implement PATCH instead of PUT.
  if (response.status === 404 || response.status === 405) {
    response = await api.patch(`/hr/cities/${id}`, data);
    if (response.ok) return response;
    response = await api.patch(`/hr/city/${id}`, data);
  }

  return response;
};

export const getAllCities = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/cities');
  return response;
};

export const deleteCity = async (id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.delete(`/hr/cities/${id}`);
  return response;
};
