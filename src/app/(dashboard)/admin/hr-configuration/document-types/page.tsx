'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, ChevronDown, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useDocumentTypeStore, DocumentType } from '@/lib/stores/hr/employee-documents';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';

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
  const [pageSize, setPageSize] = useState(10);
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
  const totalPages = Math.max(1, Math.ceil(sortedDocumentTypes.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedDocumentTypes = sortedDocumentTypes.slice(startIndex, endIndex);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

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
    <div className="p-6 bg-white">
      <div className="flex justify-between mb-6">
        <h2 className="text-xl font-semibold">Document Types</h2>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Document Type
        </Button>
      </div>

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
          <Input
            type="text"
            placeholder="Search document types..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10"
          />
        </div>
      </div>

      <div className="border rounded-lg overflow-x-auto">
        <Table className="w-full">
          <TableHeader className="bg-gray-50">
            <TableRow>
              <TableHead >Sort Order</TableHead>
              <TableHead >Code</TableHead>
              <TableHead >Name</TableHead>
              <TableHead >Category</TableHead>
              <TableHead >Active</TableHead>
              <TableHead >Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-4">Loading...</TableCell>
              </TableRow>
            ) : sortedDocumentTypes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-4">No data</TableCell>
              </TableRow>
            ) : (
              paginatedDocumentTypes.map((row: DocumentType) => (
                <TableRow key={row.id} className="border-t">
                  <TableCell className="px-4 py-2">{row.sort_order}</TableCell>
                  <TableCell className="px-4 py-2">{row.code}</TableCell>
                  <TableCell className="px-4 py-2">{row.name}</TableCell>
                  <TableCell className="px-4 py-2">{row.category}</TableCell>
                  <TableCell className="px-4 py-2">
                    <span
                      className={`px-2 py-1 text-xs rounded ${row.is_active
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                        }`}
                    >
                      {row.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </TableCell>
                  <TableCell className="px-4 py-2 flex gap-2">
                    <button onClick={() => handleEdit(row)}>
                      <Edit className="w-4 h-4 text-blue-600" />
                    </button>
                    <button onClick={() => {
                      setDocumentType(row)
                      setIsDeleteDialogOpen(true)
                    }}>
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {!loading && sortedDocumentTypes.length > 0 && (
        <div className="flex flex-col gap-4 border border-t-0 rounded-b-lg px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Rows per page</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 border-gray-300 bg-transparent"
                >
                  {pageSize} <ChevronDown className="ml-1 h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {[10, 25, 50].map((size) => (
                  <DropdownMenuItem
                    key={size}
                    onClick={() => {
                      setPageSize(size);
                      setCurrentPage(1);
                    }}
                  >
                    {size}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <span>
              Showing {startIndex + 1} to {Math.min(endIndex, sortedDocumentTypes.length)} of{' '}
              {sortedDocumentTypes.length} results
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentPage((prev) => Math.max(1, prev - 1));
                    }}
                    className={
                      safeCurrentPage === 1
                        ? 'pointer-events-none opacity-50'
                        : 'cursor-pointer'
                    }
                  />
                </PaginationItem>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNumber = i + 1;

                  if (totalPages > 5) {
                    if (safeCurrentPage <= 3) {
                      pageNumber = i + 1;
                    } else if (safeCurrentPage >= totalPages - 2) {
                      pageNumber = totalPages - 4 + i;
                    } else {
                      pageNumber = safeCurrentPage - 2 + i;
                    }
                  }

                  return (
                    <PaginationItem key={pageNumber}>
                      <PaginationLink
                        href="#"
                        isActive={pageNumber === safeCurrentPage}
                        onClick={(e) => {
                          e.preventDefault();
                          setCurrentPage(pageNumber);
                        }}
                        className="cursor-pointer"
                      >
                        {pageNumber}
                      </PaginationLink>
                    </PaginationItem>
                  );
                })}
                {totalPages > 5 && (
                  <PaginationItem>
                    <PaginationEllipsis />
                  </PaginationItem>
                )}
                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentPage((prev) => Math.min(totalPages, prev + 1));
                    }}
                    className={
                      safeCurrentPage === totalPages
                        ? 'pointer-events-none opacity-50'
                        : 'cursor-pointer'
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </div>
      )}

      {/* FORM MODAL */}
      {showForm && (
        <Dialog open={showForm}
          onOpenChange={(open) => {
            if (!open) {
              // Called when dialog is closing
              setShowForm(false);       // update your state
              setEditing(null);         // optionally reset editing
              resetForm();              // reset form values if needed
            }
          }}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editing ? 'Edit Document Type' : 'Add Document Type'}
              </DialogTitle>
              <DialogDescription>
                Configure document type settings and validation rules
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* CODE + NAME */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Code *</Label>
                  <Input
                    required
                    value={form.code}
                    onChange={(e) =>
                      setForm({ ...form, code: e.target.value })
                    }
                  />
                </div>

                <div>
                  <Label>Name *</Label>
                  <Input
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* CATEGORY */}
              <div className="space-y-2">
                <Label>Category *</Label>
                <Select
                  value={form.category}
                  onValueChange={(value) =>
                    setForm({ ...form, category: value as DocumentCategory })
                  }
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
                        const checked =
                          form.allowed_file_types.includes(type.value);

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
                                      new Set([
                                        ...form.allowed_file_types,
                                        type.value,
                                      ])
                                    ),
                                  });
                                } else {
                                  setForm({
                                    ...form,
                                    allowed_file_types:
                                      form.allowed_file_types.filter(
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

                    <p className="mt-3 text-xs text-muted-foreground">
                      Select file formats allowed for this document type
                    </p>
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

                    // allow empty (user still typing)
                    if (value === '') {
                      setForm({ ...form, sort_order: 0 });
                      return;
                    }

                    // allow only digits
                    if (/^\d+$/.test(value)) {
                      setForm({
                        ...form,
                        sort_order: Number(value),
                      });
                    }
                  }}
                  onBlur={() => {
                    // fallback default
                    if (form.sort_order == null) {
                      setForm({ ...form, sort_order: 0 });
                    }
                  }}
                />
                <p className="text-xs text-muted-foreground">
                  Lower number appears first
                </p>
              </div>

              {/* DESCRIPTION */}
              <div>
                <Label>Description</Label>
                <Textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      description: e.target.value,
                    })
                  }
                />
              </div>

              {/* FLAGS */}
              <div className="grid grid-cols-2 gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.requires_expiry}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        requires_expiry: e.target.checked,
                      })
                    }
                  />
                  Requires Expiry
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.requires_document_no}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        requires_document_no: e.target.checked,
                      })
                    }
                  />
                  Requires Document No
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_mandatory}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        is_mandatory: e.target.checked,
                      })
                    }
                  />
                  Mandatory
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        is_active: e.target.checked,
                      })
                    }
                  />
                  Active
                </label>
              </div>

              {/* ACTIONS */}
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
                  disabled={
                    form.allowed_file_types.length === 0 ||
                    !form.code ||
                    !form.name ||
                    !form.category
                  }
                >
                  {editing ? 'Update' : 'Create'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

      )}

      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{' '}
              <span className="font-semibold">
                {selectedDocumentType?.name}
              </span>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDelete(Number(selectedDocumentType?.id))}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
