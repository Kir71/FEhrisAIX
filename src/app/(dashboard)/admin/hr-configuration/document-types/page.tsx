'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useDocumentTypeStore, DocumentType } from '@/lib/stores/hr/employee-documents';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

export default function DocumentTypePage() {
  const { documentTypes, loading, getAll, create, update, deleteDocType } =
    useDocumentTypeStore();


  const [selectedDocumentType, setDocumentType] =
    useState<DocumentType | null>(null);
  const DOCUMENT_CATEGORIES = [
    'STATUTORY',
    'EMPLOYMENT',
    'LEAVE',
    'TRAINING',
    'CLAIMS',
    'OTHER',
  ] as const;
  type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

  const FILE_TYPE_OPTIONS = [
    { label: 'PDF', value: 'pdf' },
    { label: 'JPG', value: 'jpg' },
    { label: 'JPEG', value: 'jpeg' },
    { label: 'PNG', value: 'png' },
    { label: 'DOC', value: 'doc' },
    { label: 'DOCX', value: 'docx' },
    { label: 'XLS', value: 'xls' },
    { label: 'XLSX', value: 'xlsx' },
  ] as const;


  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<DocumentType | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [form, setForm] = useState({
    code: '',
    name: '',
    category: '' as DocumentCategory,
    description: '',
    requires_expiry: false,
    requires_document_no: false,
    is_mandatory: false,
    allowed_file_types: ['pdf', 'jpg', 'jpeg', 'png'],
    max_file_size: 10485760,
    is_active: true,
    sort_order: 0,
  });
  useEffect(() => {
    getAll();
  }, []);

  const filteredDocumentTypes = documentTypes.filter((documentType) => {
    const normalizedSearch = searchTerm.toLowerCase();

    return (
      documentType.code.toLowerCase().includes(normalizedSearch) ||
      documentType.name.toLowerCase().includes(normalizedSearch) ||
      documentType.category.toLowerCase().includes(normalizedSearch) ||
      (documentType.description || '').toLowerCase().includes(normalizedSearch)
    );
  });

  const sortedDocumentTypes = [...filteredDocumentTypes].sort(
    (a: DocumentType, b: DocumentType) => a.sort_order - b.sort_order
  );
  const totalPages = Math.ceil(sortedDocumentTypes.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedDocumentTypes = sortedDocumentTypes.slice(startIndex, startIndex + itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, itemsPerPage]);

  const resetForm = () => {
    setForm({
      code: '',
      name: '',
      category: '' as DocumentCategory,
      description: '',
      requires_expiry: false,
      requires_document_no: false,
      is_mandatory: false,
      allowed_file_types: ['pdf', 'jpg', 'jpeg', 'png'],
      max_file_size: 10485760,
      is_active: true,
      sort_order: 0,

    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (form.allowed_file_types.length === 0) {
      toast.error('Error', {
        description: 'Select at least one allowed file type',
      });
      return;
    }

    if (editing) {
      const result: any = await update(editing.id, form);

      if (result.success) {
        toast.success('Success', {
          description: result.message,
        });

        setShowForm(false);
        setEditing(null);
        resetForm();
      } else {
        toast.error('Error', {
          description: result.message,
        });
      }

    } else {

      const result: any = await create(form);

      if (result.success) {
        toast.success('Success', {
          description: result.message,
        });

        setShowForm(false);
        setEditing(null);
        resetForm();
      } else {
        toast.error('Error', {
          description: result.message,
        });
      }

    }




  };

  const handleEdit = (row: DocumentType) => {
    if (form.allowed_file_types.length === 0) {
      toast.error('Error', {
        description: 'Select at least one allowed file type',
      });
      return;
    }

    // if(form.sort_order === documentTypes.find(dt => dt.sort_order === form.sort_order)?.sort_order)
    // {
    //    toast.error('Error', {
    //     description: 'Sequence already exist',
    //   });
    //   return;
    // }

    setEditing(row);
    setForm({
      code: row.code,
      name: row.name,
      category: row.category as DocumentCategory,
      description: row.description || '',
      requires_expiry: row.requires_expiry,
      requires_document_no: row.requires_document_no,
      is_mandatory: row.is_mandatory,
      allowed_file_types: row.allowed_file_types,
      max_file_size: row.max_file_size,
      is_active: row.is_active,
      sort_order: row.sort_order,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {


    const result: any = await deleteDocType(id);

    if (result.success) {
      toast.success('Success', {
        description: result.message,
      });

      setShowForm(false);
      setEditing(null);
      resetForm();
    } else {
      toast.error('Error', {
        description: result.message,
      });
    }
    if (form.allowed_file_types.length === 0) {
      toast.error('Error', {
        description: 'Select at least one allowed file type',
      });
      return;
    }

    setShowForm(false);
    setEditing(null);
    resetForm();
  };
  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Document Types</h1>
          <p className="text-sm text-slate-600 mt-1">Manage document type configurations and validation rules</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700 gap-2">
          <Plus className="w-4 h-4" />
          Add Document Type
        </Button>
      </div>

      {/* Content Card */}
      <div className="border border-slate-200 bg-white rounded-lg" style={{ overflow: 'clip' }}>
        {/* Sticky Filters and Pagination Header */}
        <div className="sticky top-14 z-40 bg-white">
          {/* Filters */}
          <div className="p-6 border-b border-slate-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                type="text"
                placeholder="Search document types..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-9 text-sm"
              />
            </div>
          </div>

          {/* Pagination Info */}
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-3 gap-4">
            <span className="text-xs text-slate-600">
              {sortedDocumentTypes.length === 0
                ? '0 items'
                : `${startIndex + 1}–${Math.min(
                    startIndex + itemsPerPage,
                    sortedDocumentTypes.length
                  )} of ${sortedDocumentTypes.length}`}
            </span>
            <div className="flex items-center gap-2 ml-auto">
              <select
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 bg-white hover:bg-slate-50 transition-colors"
              >
                <option value={5}>5 per page</option>
                <option value={10}>10 per page</option>
                <option value={15}>15 per page</option>
                <option value={20}>20 per page</option>
                <option value={50}>50 per page</option>
              </select>
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`px-2 py-1 text-xs font-medium border rounded transition-colors ${
                        pageNum === currentPage
                          ? 'bg-slate-100 border-slate-300 text-slate-900'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages || totalPages === 0}
                className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sort Order</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-gray-500">Loading...</td>
                </tr>
              ) : sortedDocumentTypes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-gray-500">No document types found</td>
                </tr>
              ) : (
                paginatedDocumentTypes.map((row: DocumentType) => (
                  <tr key={row.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{row.sort_order}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{row.code}</td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{row.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{row.category}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        row.is_active ? 'bg-blue-100 text-blue-600' : 'bg-red-100 text-red-800'
                      }`}>
                        {row.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleEdit(row)} 
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => {
                            setDocumentType(row);
                            setIsDeleteDialogOpen(true);
                          }} 
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Document Type Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editing ? 'Edit Document Type' : 'Add Document Type'}
            </DialogTitle>
            <DialogDescription>
              Configure document type settings and validation rules
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} id="doctype-form" className="space-y-6 py-4">
                {/* CODE + NAME */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Code *</Label>
                    <Input
                      required
                      value={form.code}
                      onChange={(e) => setForm({ ...form, code: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Name *</Label>
                    <Input
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                </div>

                {/* CATEGORY */}
                <div className="space-y-2">
                  <Label>Category *</Label>
                  <Select
                    value={form.category}
                    onValueChange={(value) => setForm({ ...form, category: value as DocumentCategory })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {DOCUMENT_CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* ALLOWED FILE TYPES */}
                <div className="space-y-2">
                  <Label>Allowed File Types *</Label>
                  <Card>
                    <CardContent className="p-4">
                      <div className="grid grid-cols-6 gap-2">
                        {FILE_TYPE_OPTIONS.map((type) => {
                          const checked = form.allowed_file_types.includes(type.value);
                          return (
                            <label
                              key={type.value}
                              className="flex items-center gap-2 text-sm cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setForm({
                                      ...form,
                                      allowed_file_types: Array.from(
                                        new Set([...form.allowed_file_types, type.value])
                                      ),
                                    });
                                  } else {
                                    setForm({
                                      ...form,
                                      allowed_file_types: form.allowed_file_types.filter(
                                        (t) => t !== type.value
                                      ),
                                    });
                                  }
                                }}
                              />
                              {type.label}
                            </label>
                          );
                        })}
                      </div>
                      <p className="mt-3 text-xs text-slate-600">Select file formats allowed for this document type</p>
                    </CardContent>
                  </Card>
                </div>

                {/* SORT ORDER */}
                <div className="space-y-2">
                  <Label>Sort Order</Label>
                  <Input
                    type="text"
                    inputMode="numeric"
                    placeholder="Sort order"
                    value={form.sort_order ?? 0}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === '') {
                        setForm({ ...form, sort_order: 0 });
                        return;
                      }
                      if (/^\d+$/.test(value)) {
                        setForm({ ...form, sort_order: Number(value) });
                      }
                    }}
                    onBlur={() => {
                      if (form.sort_order == null) {
                        setForm({ ...form, sort_order: 0 });
                      }
                    }}
                  />
                  <p className="text-xs text-slate-600">Lower number appears first</p>
                </div>

                {/* DESCRIPTION */}
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>

                {/* FLAGS */}
                <div className="grid grid-cols-2 gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.requires_expiry}
                      onChange={(e) => setForm({ ...form, requires_expiry: e.target.checked })}
                    />
                    <span className="text-sm">Requires Expiry</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.requires_document_no}
                      onChange={(e) => setForm({ ...form, requires_document_no: e.target.checked })}
                    />
                    <span className="text-sm">Requires Document No</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_mandatory}
                      onChange={(e) => setForm({ ...form, is_mandatory: e.target.checked })}
                    />
                    <span className="text-sm">Mandatory</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_active}
                      onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    />
                    <span className="text-sm">Active</span>
                  </label>
                </div>

          </form>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowForm(false);
                setEditing(null);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="doctype-form"
              disabled={
                form.allowed_file_types.length === 0 ||
                !form.code ||
                !form.name ||
                !form.category
              }
              className="bg-blue-600 hover:bg-blue-700"
            >
              {editing ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Document Type</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <span className="font-semibold">{selectedDocumentType?.name}</span>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDelete(Number(selectedDocumentType?.id))}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
