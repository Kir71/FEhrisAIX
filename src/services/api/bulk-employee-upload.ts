import storage from '@/components/utils/storageUtils';
import useAuthStore from '@/lib/stores/global/user';
import { create } from 'apisauce';

const api = create({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.addResponseTransform((response) => {
  if (response.status === 401) {
    window.location.href =
      process.env.NEXT_PUBLIC_SIGNOUT_URL || 'https://sso.jurunilai.com?signout=Y';
    useAuthStore.getState().logout();
  }
});

export type BulkUploadCategory = 'Employee' | 'Family Member';

export interface BulkUploadPayloadRow {
  row_no: number;
  raw_excel_data: Record<string, string>;
  complete_profile_payload?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface BulkUploadRequestPayload {
  category: BulkUploadCategory;
  records: BulkUploadPayloadRow[];
  file_name: string;
}

const BULK_EMPLOYEE_ENDPOINT =
  process.env.NEXT_PUBLIC_BULK_EMPLOYEE_UPLOAD_ENDPOINT || '/hr/employee/bulkEmployee';
const BULK_FAMILY_ENDPOINT =
  process.env.NEXT_PUBLIC_BULK_FAMILY_UPLOAD_ENDPOINT || '/hr/family-members/bulkEmployee';

export const submitBulkUpload = async (payload: BulkUploadRequestPayload) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);

  const endpoint =
    payload.category === 'Employee' ? BULK_EMPLOYEE_ENDPOINT : BULK_FAMILY_ENDPOINT;

  const response = await api.post(endpoint, payload);
  return response;
};
