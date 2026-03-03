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
      const response: any = await getDocumentTypes();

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

      if (response.ok && response.data.success) {
        set({ loading: false, successMsg: response.data.message });
        return { success: true, message: response.data.message };
      }

      set({
        error: response.data?.message || 'Failed to create document type',
        loading: false,
      });
      return { success: false, message: response.data?.message };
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

      if (response.ok && response.data.success) {
        set({ loading: false, successMsg: response.data.message });
        return { success: true, message: response.data.message };
      }

      set({
        error: response.data?.message || 'Failed to update document type',
        loading: false,
      });
      return { success: false, message: response.data?.message };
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

      if (response.ok && response.data.success) {
        set({ loading: false, successMsg: response.data.message });
        return { success: true, message: response.data.message };
      }

      set({
        error: response.data?.message || 'Failed to delete document type',
        loading: false,
      });
      return { success: false, message: response.data?.message };
    } catch (e: any) {
      set({ error: e.message || 'Unexpected error', loading: false });
      return { success: false, message: e.message };
    }
  },
}));