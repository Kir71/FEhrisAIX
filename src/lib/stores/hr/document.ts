import {
  getDocumentTypes,
  getDocumentTypeByCode,
  getEmployeeDocumentById,
  getDocumentDownloadUrl,
  uploadEmployeeDocument,
  deleteEmployeeDocument,
  getEmployeeDocuments,
} from '@/services/api/documents';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';

export interface DocumentType {
  id: number;
  code: string;
  name: string;
  category: string;
  description: string;
  requires_expiry: boolean;
  requires_document_no: boolean;
  is_mandatory: boolean;
  allowed_file_types: string[];
  max_file_size: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  created_by: number | null;
  updated_by: number | null;
}

export interface EmployeeDocument {
  id: number;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number;
  employee_id: number;
  document_type: string;
  document_no: string | null;
  issue_date: string | null;
  expiry_date: string | null;
  document_url: string;
  is_active: boolean;
  version_number: number;
  notes: string | null;
  document_category: string;
  file_name: string;
  file_size: string;
  file_type: string;
  uploaded_by: number;
  uploaded_at: string;
  is_verified: boolean;
  verified_by: number | null;
  verified_at: string | null;
  tags: string[];
  document_type_id: number | null;
}

interface DocumentTypesListObject {
  status: string;
  results: number;
  data: {
    documentTypes: DocumentType[];
  };
}

interface DocumentTypeDetailObject {
  status: string;
  data: {
    document_type: DocumentType;
  };
}

interface EmployeeDocumentDetailObject {
  status: string;
  data: {
    document: EmployeeDocument;
  };
}

interface EmployeeDocumentsListObject {
  status: string;
  results: number;
  data: {
    documents: EmployeeDocument[];
  };
}

interface UploadDocumentPayload {
  document: File;
  document_type: string;
  document_no?: string;
  issue_date?: string;
  expiry_date?: string;
  notes?: string;
  tags?: string[];
}

interface DocumentState {
  documentTypes: DocumentType[];
  selectedDocumentType: DocumentType | null;
  selectedDocument: EmployeeDocument | null;
  employeeDocuments: EmployeeDocument[];
  loading: boolean;
  error: string | null;

  // Actions
  getDocumentTypes: () => Promise<void>;
  getDocumentTypeByCode: (code: string) => Promise<ApiResponse<any>>;
  getEmployeeDocuments: (employeeId: number) => Promise<void>;
  getEmployeeDocumentById: (
    employeeId: number,
    documentId: number
  ) => Promise<ApiResponse<any>>;
  getDocumentDownloadUrl: (
    employeeId: number,
    documentId: number
  ) => Promise<ApiResponse<any>>;
  uploadEmployeeDocument: (
    employeeId: number,
    payload: UploadDocumentPayload
  ) => Promise<ApiResponse<any>>;
  deleteEmployeeDocument: (
    employeeId: number,
    documentId: number
  ) => Promise<ApiResponse<any>>;
  clearError: () => void;
  resetSelectedDocument: () => void;
  resetSelectedDocumentType: () => void;
}

export const useDocumentStore = create<DocumentState>((set, get) => ({
  documentTypes: [],
  selectedDocumentType: null,
  selectedDocument: null,
  employeeDocuments: [],
  loading: false,
  error: null,

  getDocumentTypes: async () => {
    set({ loading: true, error: null });
    try {
      const response = await getDocumentTypes();
      if (response.ok) {
        const fullResponse = response.data as DocumentTypesListObject;
        set({
          documentTypes: fullResponse.data.documentTypes,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch document types',
          loading: false,
        });
      }
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
        loading: false,
      });
    }
  },

  getDocumentTypeByCode: async (code: string): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getDocumentTypeByCode(code);
      if (response.ok) {
        const fullResponse = response.data as DocumentTypeDetailObject;
        set({
          selectedDocumentType: fullResponse.data.document_type,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch document type details',
          loading: false,
        });
      }
      return response;
    } catch (error) {
      set({
        selectedDocumentType: null,
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
        loading: false,
      });
      return {
        ok: false,
        problem: 'NETWORK_ERROR',
        originalError:
          error instanceof Error ? error : new Error('Unknown error'),
        data: undefined,
      } as ApiResponse<any>;
    }
  },

  getEmployeeDocuments: async (employeeId: number) => {
    set({ loading: true, error: null });
    try {
      const response = await getEmployeeDocuments(employeeId);
      if (response.ok) {
        const fullResponse = response.data as EmployeeDocumentsListObject;
        set({
          employeeDocuments: fullResponse.data.documents,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch employee documents',
          loading: false,
        });
      }
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
        loading: false,
      });
    }
  },

  getEmployeeDocumentById: async (
    employeeId: number,
    documentId: number
  ): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getEmployeeDocumentById(employeeId, documentId);
      if (response.ok) {
        const fullResponse = response.data as EmployeeDocumentDetailObject;
        set({
          selectedDocument: fullResponse.data.document,
          loading: false,
        });
      } else {
        set({
          error: 'Failed to fetch document details',
          loading: false,
        });
      }
      return response;
    } catch (error) {
      set({
        selectedDocument: null,
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
        loading: false,
      });
      return {
        ok: false,
        problem: 'NETWORK_ERROR',
        originalError:
          error instanceof Error ? error : new Error('Unknown error'),
        data: undefined,
      } as ApiResponse<any>;
    }
  },

  getDocumentDownloadUrl: async (
    employeeId: number,
    documentId: number
  ): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await getDocumentDownloadUrl(employeeId, documentId);
      set({ loading: false });
      return response;
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
        loading: false,
      });
      return {
        ok: false,
        problem: 'NETWORK_ERROR',
        originalError:
          error instanceof Error ? error : new Error('Unknown error'),
        data: undefined,
      } as ApiResponse<any>;
    }
  },

  uploadEmployeeDocument: async (
    employeeId: number,
    payload: UploadDocumentPayload
  ): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      // Create FormData
      const formData = new FormData();
      formData.append('document', payload.document);
      formData.append('document_type', payload.document_type);

      if (payload.document_no) {
        formData.append('document_no', payload.document_no);
      }
      if (payload.issue_date) {
        formData.append('issue_date', payload.issue_date);
      }
      if (payload.expiry_date) {
        formData.append('expiry_date', payload.expiry_date);
      }
      if (payload.notes) {
        formData.append('notes', payload.notes);
      }
      if (payload.tags && payload.tags.length > 0) {
        formData.append('tags', JSON.stringify(payload.tags));
      }

      const response = await uploadEmployeeDocument(employeeId, formData);

      set({ loading: false });
      return response;
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
        loading: false,
      });
      return {
        ok: false,
        problem: 'NETWORK_ERROR',
        originalError:
          error instanceof Error ? error : new Error('Unknown error'),
        data: undefined,
      } as ApiResponse<any>;
    }
  },

  deleteEmployeeDocument: async (
    employeeId: number,
    documentId: number
  ): Promise<ApiResponse<any>> => {
    set({ loading: true, error: null });
    try {
      const response = await deleteEmployeeDocument(employeeId, documentId);
      if (response.ok) {
        // Clear selected document if it's the one being deleted
        if (get().selectedDocument?.id === documentId) {
          set({ selectedDocument: null });
        }
      }
      set({ loading: false });
      return response;
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
        loading: false,
      });
      return {
        ok: false,
        problem: 'NETWORK_ERROR',
        originalError:
          error instanceof Error ? error : new Error('Unknown error'),
        data: undefined,
      } as ApiResponse<any>;
    }
  },

  clearError: () => {
    set({ error: null });
  },

  resetSelectedDocument: () => {
    set({ selectedDocument: null });
  },

  resetSelectedDocumentType: () => {
    set({ selectedDocumentType: null });
  },
}));
