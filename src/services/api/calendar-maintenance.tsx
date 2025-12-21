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
    window.location.href =  process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
    useAuthStore.getState().logout();
  }
});

// Constants
const MALAYSIA_COUNTRY_ID = 1;

// Get all holidays with optional filters
export const getAllHolidays = async (params?: {
  state_id?: string;
  branch_id?: string;
  year?: string;
  is_active?: boolean;
  holiday_type?: string;
  page?: number;
  limit?: number;
}) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);

  const queryParams = new URLSearchParams();
  queryParams.append('country_id', MALAYSIA_COUNTRY_ID.toString()); // Always Malaysia
  if (params?.state_id) queryParams.append('state_id', params.state_id);
  if (params?.branch_id) queryParams.append('branch_id', params.branch_id);
  if (params?.year) queryParams.append('year', params.year);
  if (params?.is_active !== undefined)
    queryParams.append('is_active', params.is_active.toString());
  if (params?.holiday_type)
    queryParams.append('holiday_type', params.holiday_type);
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.limit) queryParams.append('limit', params.limit.toString());

  const response = await api.get(
    `/hr/calendar-maintenance?${queryParams.toString()}`
  );
  return response;
};

// Get holiday by ID
export const getHolidayById = async (id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/calendar-maintenance/${id}`);
  return response;
};

// Create new holiday
export const createHoliday = async (data: object) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  // Always set country_id to Malaysia (1)
  const payload = { ...data, country_id: MALAYSIA_COUNTRY_ID };
  const response = await api.post('/hr/calendar-maintenance', payload);
  return response;
};

// Update existing holiday
export const updateHoliday = async (id: number, data: object) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.put(`/hr/calendar-maintenance/${id}`, data);
  return response;
};

// Delete holiday
export const deleteHoliday = async (id: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.delete(`/hr/calendar-maintenance/${id}`);
  return response;
};

// Get holidays by year
export const getHolidaysByYear = async (year: string, stateId?: string) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);

  const queryParams = new URLSearchParams({
    country_id: MALAYSIA_COUNTRY_ID.toString(),
  });
  if (stateId) queryParams.append('state_id', stateId);

  const response = await api.get(
    `/hr/calendar-maintenance/year/${year}?${queryParams.toString()}`
  );
  return response;
};

// Get holidays in date range
export const getHolidaysInRange = async (
  startDate: string,
  endDate: string,
  stateId?: string,
  branchId?: string
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);

  const queryParams = new URLSearchParams({
    country_id: MALAYSIA_COUNTRY_ID.toString(),
  });
  if (stateId) queryParams.append('state_id', stateId);
  if (branchId) queryParams.append('branch_id', branchId);

  const response = await api.get(
    `/hr/calendar-maintenance/range/${startDate}/${endDate}?${queryParams.toString()}`
  );
  return response;
};

// Check if date is holiday
export const checkIsHoliday = async (
  date: string,
  stateId?: string,
  branchId?: string
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);

  const queryParams = new URLSearchParams({
    country_id: MALAYSIA_COUNTRY_ID.toString(),
  });
  if (stateId) queryParams.append('state_id', stateId);
  if (branchId) queryParams.append('branch_id', branchId);

  const response = await api.get(
    `/hr/calendar-maintenance/check/${date}?${queryParams.toString()}`
  );
  return response;
};

// Calculate working days
export const calculateWorkingDays = async (data: {
  startDate: string;
  endDate: string;
  state_id?: number | null;
  branch_id?: number | null;
}) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  // Always set country_id to Malaysia (1)
  const payload = { ...data, country_id: MALAYSIA_COUNTRY_ID };
  const response = await api.post(
    '/hr/calendar-maintenance/calculate-working-days',
    payload
  );
  return response;
};

// Get countries (Malaysia only, for reference)
export const getCountries = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/countries');
  return response;
};

// Get states for Malaysia
export const getStates = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/states`);
  return response;
};

// Get branches
export const getBranches = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/hr/branches');
  return response;
};

// Get recurrence patterns
export const getRefRecurrencePattern = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(
    '/hr/calendar-maintenance/reference/recurrence_patterns'
  );
  return response;
};

// Get holiday types
export const getRefHolidayTypes = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(
    '/hr/calendar-maintenance/reference/holiday_types'
  );
  return response;
};

// Bulk create holidays
export const bulkCreateHolidays = async (data: {
  holiday_date: string;
  holiday_name: string;
  holiday_type_id: number;
  description?: string;
  state_ids: (number | null)[];  // [null] for Federal, [1,2,3] for states
  is_recurring?: boolean;
  recurrence_pattern_id?: number | null;
  is_active?: boolean;
}) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  
  // Always set country_id to Malaysia (1)
  const payload = { ...data, country_id: MALAYSIA_COUNTRY_ID };
  const response = await api.post('/hr/calendar-maintenance/bulk', payload);
  return response;
};
