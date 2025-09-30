'use client';

import type React from 'react';
import { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Layers,
  ArrowLeft,
  Filter,
  Check,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useDepartmentStore } from '@/lib/stores/hr/department';
import { useCompanyStore } from '@/lib/stores/hr/company';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { toast } from 'sonner';

interface Department {
  id: number;
  name: string;
  code: string;
  description: string | null;
  company_id: number;
  is_active: boolean;
  company?: {
    id: number;
    name: string;
  };
  created_at?: string;
  updated_at?: string;
}

export default function DepartmentPage() {
  const router = useRouter();
  const {
    departments,
    loading,
    error,
    getAllDepartments,
    createDepartment,
    updateDepartment,
    deleteDepartment,
  } = useDepartmentStore();
  const { companies, getAllCompanies } = useCompanyStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(
    null
  );
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    company_id: '',
    is_active: true,
  });
  const [selectedCompany, setSelectedCompany] = useState<string>('');

  useEffect(() => {
    getAllDepartments();
    getAllCompanies();
  }, [getAllDepartments, getAllCompanies]);

  const handleBack = () => {
    router.push('/admin');
  };

  const filteredDepartments = departments.filter((department) => {
    const matchesSearch =
      department.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      department.code.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCompany =
      selectedCompany === '' ||
      department.company_id.toString() === selectedCompany;

    return matchesSearch && matchesCompany;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        code: formData.code,
        description: formData.description,
        company_id: Number.parseInt(formData.company_id),
        is_active: formData.is_active,
      };

      if (editingDepartment) {
        await updateDepartment(editingDepartment.id, payload);
        toast.success('Success', {
          description: 'Department has been updated successfully.',
        });
      } else {
        await createDepartment(payload);
        toast.success('Success', {
          description: 'Department has been created successfully.',
        });
      }
      setShowForm(false);
      setEditingDepartment(null);
      setFormData({
        name: '',
        code: '',
        description: '',
        company_id: '',
        is_active: true,
      });
    } catch (error) {
      console.error('Error saving department:', error);
      toast.error('Error', {
        description: 'Failed to save department. Please try again.',
      });
    }
  };

  const handleEdit = (department: Department) => {
    setEditingDepartment(department);
    setFormData({
      name: department.name,
      code: department.code,
      description: department.description || '',
      company_id: department.company_id.toString(),
      is_active: department.is_active,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this department?')) {
      const response = await deleteDepartment(id);
      if (response.ok) {
        toast.success('Success', {
          description: 'Department has been deleted successfully.',
        });
      } else {
        toast.error('Error', {
          description:
            response.problem ||
            'Failed to delete department. Please try again.',
        });
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                onClick={() => setShowForm(true)}
                className="bg-orange-600 hover:bg-orange-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Department
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 bg-white">
        <div className="bg-white">
          <div className="mb-6">
            <div className="flex gap-4 items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  type="text"
                  placeholder="Search departments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10"
                />
              </div>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="gap-2 bg-transparent">
                    <Filter className="h-4 w-4" />
                    Filter by Company
                    {selectedCompany && (
                      <span className="ml-1 bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full text-xs">
                        1
                      </span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-0" align="end">
                  <div className="p-4 border-b">
                    <h4 className="font-medium text-sm">Filter by Company</h4>
                  </div>
                  <div className="p-2">
                    <div className="space-y-1">
                      <button
                        onClick={() => setSelectedCompany('')}
                        className={`w-full text-left px-3 py-2 text-sm rounded-md hover:bg-gray-100 flex items-center justify-between ${
                          selectedCompany === ''
                            ? 'bg-blue-50 text-blue-600'
                            : ''
                        }`}
                      >
                        All Companies
                        {selectedCompany === '' && (
                          <Check className="h-4 w-4" />
                        )}
                      </button>
                      {companies.map((company) => (
                        <button
                          key={company.id}
                          onClick={() =>
                            setSelectedCompany(company.id.toString())
                          }
                          className={`w-full text-left px-3 py-2 text-sm rounded-md hover:bg-gray-100 flex items-center justify-between ${
                            selectedCompany === company.id.toString()
                              ? 'bg-blue-50 text-blue-600'
                              : ''
                          }`}
                        >
                          {company.name}
                          {selectedCompany === company.id.toString() && (
                            <Check className="h-4 w-4" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                  {selectedCompany && (
                    <div className="p-2 border-t">
                      <button
                        onClick={() => setSelectedCompany('')}
                        className="w-full text-center px-3 py-2 text-sm text-gray-600 hover:text-gray-800"
                      >
                        Clear Filter
                      </button>
                    </div>
                  )}
                </PopoverContent>
              </Popover>
            </div>

            {selectedCompany && (
              <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                <span>Filtered by:</span>
                <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded-full text-xs">
                  {
                    companies.find((c) => c.id.toString() === selectedCompany)
                      ?.name
                  }
                </span>
                <button
                  onClick={() => setSelectedCompany('')}
                  className="text-blue-600 hover:text-blue-800 text-xs underline"
                >
                  Clear
                </button>
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-full text-center py-8 text-gray-500">
                Loading...
              </div>
            ) : filteredDepartments.length === 0 ? (
              <div className="col-span-full text-center py-8 text-gray-500">
                No departments found
              </div>
            ) : (
              filteredDepartments.map((department) => (
                <div
                  key={department.id}
                  className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-100 rounded-lg">
                        <Layers className="w-5 h-5 text-orange-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {department.name}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {department.code}
                        </p>
                        <p className="text-xs text-gray-400">
                          {companies.find((c) => c.id === department.company_id)
                            ?.name || 'Unknown Company'}
                        </p>
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full mt-1 ${
                            department.is_active
                              ? 'bg-blue-100 text-blue-600'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {department.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(department)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(department.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {department.description && (
                    <p className="text-sm text-gray-600">
                      {department.description}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="w-full max-w-md bg-white rounded-lg shadow-lg">
            <div className="p-4 border-b">
              <h3 className="text-lg font-semibold">
                {editingDepartment ? 'Edit Department' : 'Add Department'}
              </h3>
            </div>
            <div className="p-4">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="company_id">Company *</Label>
                  <select
                    id="company_id"
                    required
                    value={formData.company_id}
                    onChange={(e) =>
                      setFormData({ ...formData, company_id: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  >
                    <option value="">Select Company</option>
                    {companies.map((company) => (
                      <option key={company.id} value={company.id}>
                        {company.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Department Name *</Label>
                  <Input
                    id="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="code">Department Code *</Label>
                  <Input
                    id="code"
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({ ...formData, code: e.target.value })
                    }
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="w-full"
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="is_active"
                      checked={formData.is_active}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, is_active: checked })
                      }
                      className="data-[state=checked]:bg-blue-600"
                    />
                    <Label htmlFor="is_active">Active Status</Label>
                  </div>
                  <p className="text-xs text-gray-500 ml-6">
                    Toggle to set department as active or inactive
                  </p>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowForm(false);
                      setEditingDepartment(null);
                      setFormData({
                        name: '',
                        code: '',
                        description: '',
                        company_id: '',
                        is_active: true,
                      });
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-orange-600 hover:bg-orange-700"
                  >
                    {editingDepartment ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
