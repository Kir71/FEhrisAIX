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
) => {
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

    return {
      ok: response.ok,
      status: response.status,
      data: data,
    };
  } catch (error) {
    console.error('Upload error:', error);
    return {
      ok: false,
      status: 500,
      data: {
        status: 'error',
        message: 'Failed to upload document',
      },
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
