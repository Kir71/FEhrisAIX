import {
  createDocumentTypes,
  deleteDocumentTypes,
  getDocumentTypes,
  updateDocumentTypes,
} from '@/services/api/documents';
import { create } from 'zustand';

/* ================= TYPES ================= */

export interface DocumentType {
  id: number;
  code: string;
  name: string;
  category: string;
  description?: string | null;
  requires_expiry: boolean;
  requires_document_no: boolean;
  is_mandatory: boolean;
  allowed_file_types: string[];
  max_file_size: number;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

interface DocumentTypePayload {
  code: string;
  name: string;
  category: string;
  description?: string;
  requires_expiry: boolean;
  requires_document_no: boolean;
  is_mandatory: boolean;
  allowed_file_types: string[];
  max_file_size: number;
  is_active: boolean;
  sort_order: number;
}

interface DocumentTypesListObject {
  data: {
    documentTypes: DocumentType[];
  };
}

interface ActionResult {
  success: boolean;
  message: string;
}

interface MutationResponse {
  success: boolean;
  message: string;
  data?: {
    documentType?: DocumentType;
    document_type?: DocumentType;
  };
}

/* ================= STORE ================= */

interface DocumentTypeStore {
  documentTypes: DocumentType[];
  loading: boolean;
  error: string | null;
  successMsg: string | null;

  getAll: () => Promise<void>;
  create: (data: DocumentTypePayload) => Promise<ActionResult>;
  update: (id: number, data: DocumentTypePayload) => Promise<ActionResult>;
  deleteDocType: (id: number) => Promise<ActionResult>;
}

export const useDocumentTypeStore = create<DocumentTypeStore>((set) => ({
  documentTypes: [],
  loading: false,
  error: null,
  successMsg: null,

  /* ========= GET ALL ========= */
  getAll: async () => {
    set({ loading: true, error: null, successMsg: null });

    try {
      const response: any = await getDocumentTypes({ is_active: 'all' });

      if (response.ok) {
        const fullResponse = response.data as DocumentTypesListObject;
        set({
          documentTypes: fullResponse.data.documentTypes,
          loading: false,
        });
      } else {
        set({ error: 'Failed to fetch document types', loading: false });
      }
    } catch (e: any) {
      set({ error: e.message || 'Unknown error', loading: false });
    }
  },

  /* ========= CREATE ========= */
  create: async (payload) => {
    set({ loading: true, error: null, successMsg: null });

    try {
      const response: any = await createDocumentTypes(payload);
      const responseData = response.data as MutationResponse | undefined;
      const createdDocumentType =
        responseData?.data?.documentType ?? responseData?.data?.document_type;

      if (response.ok && responseData?.success) {
        set((state) => ({
          documentTypes: createdDocumentType
            ? [...state.documentTypes, createdDocumentType]
            : state.documentTypes,
          loading: false,
          successMsg: responseData.message,
        }));
        return { success: true, message: responseData.message };
      }

      set({
        error: responseData?.message || 'Failed to create document type',
        loading: false,
      });
      return { success: false, message: responseData?.message || 'Failed to create document type' };
    } catch (e: any) {
      set({ error: e.message || 'Unexpected error', loading: false });
      return { success: false, message: e.message };
    }
  },

  /* ========= UPDATE ========= */
  update: async (id, payload) => {
    set({ loading: true, error: null, successMsg: null });

    try {
      const response: any = await updateDocumentTypes(payload, id);
      const responseData = response.data as MutationResponse | undefined;
      const updatedDocumentType =
        responseData?.data?.documentType ?? responseData?.data?.document_type;

      if (response.ok && responseData?.success) {
        set((state) => ({
          documentTypes: state.documentTypes.map((documentType) =>
            documentType.id === id
              ? {
                  ...documentType,
                  ...payload,
                  ...(updatedDocumentType ?? {}),
                }
              : documentType
          ),
          loading: false,
          successMsg: responseData.message,
        }));
        return { success: true, message: responseData.message };
      }

      set({
        error: responseData?.message || 'Failed to update document type',
        loading: false,
      });
      return { success: false, message: responseData?.message || 'Failed to update document type' };
    } catch (e: any) {
      set({ error: e.message || 'Unexpected error', loading: false });
      return { success: false, message: e.message };
    }
  },

  /* ========= DELETE ========= */
  deleteDocType: async (id) => {
    set({ loading: true, error: null, successMsg: null });

    try {
      const response: any = await deleteDocumentTypes(id);
      const responseData = response.data as MutationResponse | undefined;

      if (response.ok && responseData?.success) {
        set((state) => ({
          documentTypes: state.documentTypes.filter(
            (documentType) => documentType.id !== id
          ),
          loading: false,
          successMsg: responseData.message,
        }));
        return { success: true, message: responseData.message };
      }

      set({
        error: responseData?.message || 'Failed to delete document type',
        loading: false,
      });
      return { success: false, message: responseData?.message || 'Failed to delete document type' };
    } catch (e: any) {
      set({ error: e.message || 'Unexpected error', loading: false });
      return { success: false, message: e.message };
    }
  },
}));
