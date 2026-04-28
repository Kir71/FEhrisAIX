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
     window.location.href = process.env.NEXT_PUBLIC_SIGNOUT_URL ||
    'https://sso.jurunilai.com?signout=Y';

    useAuthStore.getState().logout();
  }
});

interface GetDocumentTypesParams {
  category?: string;
  is_active?: 'true' | 'false' | 'all';
}

export const getDocumentTypes = async (params?: GetDocumentTypesParams) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/document-types`, params);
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

export const getEmployeeDocuments = async (employeeId: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/hr/employee/${employeeId}/documents`);
  return response;
};

export const uploadEmployeeDocument = async (
  employeeId: number,
  formData: FormData
): Promise<ApiResponse<any>> => {
  const authToken = storage.getItem('sso_token');
  const baseURL = (process.env.NEXT_PUBLIC_APP_URL || '').replace(/\/+$/, ''); // Remove trailing slashes

  try {
    const response = await fetch(
      `${baseURL}/hr/employee/${employeeId}/documents/upload`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${authToken}`,
          // Don't set Content-Type - let browser set it with boundary for FormData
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
          data?.message || 'Server error occurred'
        ) as any,
      };
    }
  } catch (error) {
    return {
      ok: false as const,
      status: 500,
      data: undefined,
      problem: 'NETWORK_ERROR' as const,
      originalError: error as any,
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


//Document Type Management

export const createDocumentTypes = async (data: object) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.post('/hr/document-types/create', data);
  return response;
};

export const updateDocumentTypes = async (data: object, id:number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.put(`/hr/document-types/update/`+id, data);
  return response;
};

export const deleteDocumentTypes = async (id:number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.delete(`/hr/document-types/delete/`+id);
  return response;
};
