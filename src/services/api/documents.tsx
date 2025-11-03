import storage from '@/components/utils/storageUtils';
import useAuthStore from '@/lib/stores/global/user';
import { create } from 'apisauce';
import type { ApiResponse } from 'apisauce';

const api = create({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Logout user when receive 401 / error
api.addResponseTransform((response) => {
  if (response.status === 401) {
    window.location.href = 'https://sso.jurunilai.com/';
    useAuthStore.getState().logout();
  }
});

export const getDocumentTypes = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/document-types`);
  return response;
};

export const getDocumentTypeByCode = async (code: string) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/document-types/${code}`);
  return response;
};

export const getEmployeeDocumentById = async (
  employeeId: number,
  documentId: number
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(
    `/hr/employee/${employeeId}/document/${documentId}`
  );
  return response;
};

export const getDocumentDownloadUrl = async (
  employeeId: number,
  documentId: number
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(
    `/hr/employee/${employeeId}/document/${documentId}/download`
  );
  return response;
};

export const uploadEmployeeDocument = async (
  employeeId: number,
  formData: FormData
): Promise<ApiResponse<any>> => {
  const authToken = storage.getItem('sso_token');

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL}/hr/employee/${employeeId}/documents/upload`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${authToken}`,
          // Don't set Content-Type - let browser set it with boundary
        },
        body: formData,
      }
    );

    const data = await response.json();

    if (response.ok) {
      return {
        ok: true as const,
        status: response.status,
        data: data,
        problem: null,
        originalError: null,
      };
    } else {
      return {
        ok: false as const,
        status: response.status,
        data: undefined,
        problem: 'SERVER_ERROR' as const,
        originalError: new Error(
          data?.message || `Server error: ${response.status}`
        ) as any,
      };
    }
  } catch (error) {
    console.error('Upload error:', error);
    return {
      ok: false as const,
      status: 500,
      data: undefined,
      problem: 'NETWORK_ERROR' as const,
      originalError: (error instanceof Error
        ? error
        : new Error('Failed to upload document')) as any,
    };
  }
};

export const deleteEmployeeDocument = async (
  employeeId: number,
  documentId: number
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.delete(
    `/hr/employee/${employeeId}/document/${documentId}`
  );
  return response;
};
