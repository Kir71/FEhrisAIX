import { getDocumentTypes } from '@/services/api/documents';
import { create } from 'zustand';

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
  status: string;
  results: number;
  data: {
    documentTypes: DocumentType[];
  };
}

interface DocumentTypeStore {
  documentTypes: DocumentType[];
  loading: boolean;
  error: string | null;

  getAll: () => Promise<void>;
  create: (data: DocumentTypePayload) => Promise<void>;
  update: (id: number, data: DocumentTypePayload) => Promise<void>;
  delete: (id: number) => Promise<void>;
}

export const useDocumentTypeStore = create<DocumentTypeStore>((set) => ({
  documentTypes: [],
  loading: false,
   error: null,

  getAll: async () => {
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

  create: async (payload) => {
    await fetch('/api/hr/document-types', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },

  update: async (id, payload) => {
    await fetch(`/api/hr/document-types/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },

  delete: async (id) => {
    await fetch(`/api/hr/document-types/${id}`, {
      method: 'DELETE',
    });

    set((state) => ({
      documentTypes: state.documentTypes.filter((d) => d.id !== id),
    }));
  },
}));