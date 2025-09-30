'use client';

import type React from 'react';
import { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Edit,
  Trash2,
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
import { useDivisionStore } from '@/lib/stores/hr/division';
import { useCompanyStore } from '@/lib/stores/hr/company';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { toast } from 'sonner';

interface Division {
  id: number;
  name: string;
  code: string;
  description: string | null;
  company_id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export default function DivisionPage() {
  const router = useRouter();
  const {
    divisions,
    loading,
    error,
    getAllDivisions,
    createDivision,
    updateDivision,
    deleteDivision,
  } = useDivisionStore();
  const { companies, getAllCompanies } = useCompanyStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingDivision, setEditingDivision] = useState<Division | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    company_id: '',
    is_active: true,
  });
  const [selectedCompany, setSelectedCompany] = useState<string>('');

  useEffect(() => {
    getAllDivisions();
    getAllCompanies();
  }, [getAllDivisions, getAllCompanies]);

  const filteredDivisions = divisions.filter((division) => {
    const matchesSearch =
      division.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      division.code.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCompany =
      selectedCompany === '' ||
      division.company_id.toString() === selectedCompany;

    return matchesSearch && matchesCompany;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        company_id: Number.parseInt(formData.company_id),
      };
      if (editingDivision) {
        await updateDivision(editingDivision.id, payload);
        toast.success('Success', {
          description: 'Division has been updated successfully.',
        });
      } else {
        await createDivision(payload);
        toast.success('Success', {
          description: 'Division has been created successfully.',
        });
      }
      setShowForm(false);
      setEditingDivision(null);
      setFormData({
        name: '',
        code: '',
        description: '',
        company_id: '',
        is_active: true,
      });
    } catch (error) {
      console.error('Error saving division:', error);
      toast.error('Error', {
        description: 'Failed to save division. Please try again.',
      });
    }
  };

  const handleEdit = (division: Division) => {
    setEditingDivision(division);
    setFormData({
      name: division.name,
      code: division.code,
      description: division.description || '',
      company_id: division.company_id.toString(),
      is_active: division.is_active,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this division?')) {
      try {
        const response = await deleteDivision(id);
        if (response.ok) {
          toast.success('Success', {
            description: 'Division has been deleted successfully.',
          });
        } else {
          toast.error('Error', {
            description:
              response.data?.message ||
              'Failed to delete division. Please try again.',
          });
        }
      } catch (error) {
        console.error('Error deleting division:', error);
        toast.error('Error', {
          description: 'Failed to delete division. Please try again.',
        });
      }
    }
  };

  const handleBack = () => {
    router.push('/admin');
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
                className="bg-red-600 hover:bg-red-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Division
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
                  placeholder="Search divisions..."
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
          <div className="bg-white rounded-lg border border-gray-200 overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Division
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Code
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Company
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-4 text-center text-gray-500"
                    >
                      Loading...
                    </td>
                  </tr>
                ) : filteredDivisions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-4 text-center text-gray-500"
                    >
                      No divisions found
                    </td>
                  </tr>
                ) : (
                  filteredDivisions.map((division) => (
                    <tr key={division.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {division.name}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {division.code}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {companies.find((c) => c.id === division.company_id)
                          ?.name || 'Unknown'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-xs truncate">
                          {division.description || 'No description'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            division.is_active
                              ? 'bg-blue-100 text-blue-600'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {division.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEdit(division)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(division.id)}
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
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="w-full max-w-md bg-white rounded-lg shadow-lg">
            <div className="p-4 border-b">
              <h3 className="text-lg font-semibold">
                {editingDivision ? 'Edit Division' : 'Add Division'}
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  >
                    <option value="">Select a company</option>
                    {companies.map((company) => (
                      <option key={company.id} value={company.id}>
                        {company.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Division Name *</Label>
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
                  <Label htmlFor="code">Division Code *</Label>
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
                    Toggle to set division as active or inactive
                  </p>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowForm(false);
                      setEditingDivision(null);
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
                  <Button type="submit" className="bg-red-600 hover:bg-red-700">
                    {editingDivision ? 'Update' : 'Create'}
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
