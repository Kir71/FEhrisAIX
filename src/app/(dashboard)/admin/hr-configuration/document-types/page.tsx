'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useDocumentTypeStore, DocumentType } from '@/lib/stores/hr/employee-documents';
import { useDocumentStore } from '@/lib/stores/hr/document';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';


export default function DocumentTypePage() {
  const { documentTypes, loading, getAll, create, update, delete: remove } =
    useDocumentTypeStore();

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
  }, [getAll]);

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
      alert('Select at least one allowed file type');
      return;
    }

    if (editing) {
      await update(editing.id, form);
    } else {
      await create(form);
    }

    setShowForm(false);
    setEditing(null);
    resetForm();
    getAll();
  };

  const handleEdit = (row: DocumentType) => {
    if (form.allowed_file_types.length === 0) {
      alert('Select at least one allowed file type');
      return;
    }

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

  return (
    <div className="p-6 bg-white">
      <div className="flex justify-between mb-6">
        <h2 className="text-xl font-semibold">Document Types</h2>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Document Type
        </Button>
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
            ) : documentTypes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-4">No data</TableCell>
              </TableRow>
            ) : (
              documentTypes.sort((a: any, b: any) => a.sort_order - b.sort_order).map((row: any) => (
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
                    <button onClick={() => remove(row.id)}>
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* FORM MODAL */}
      {showForm && (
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
                  type="number"
                  min={0}
                  value={form.sort_order}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      sort_order: Number(e.target.value),
                    })
                  }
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
    </div>
  );
}