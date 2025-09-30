'use client';

import type React from 'react';
import { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  MapPin,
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { toast } from 'sonner';
import { useRegionStore } from '@/lib/stores/hr/region';
import { useCompanyStore } from '@/lib/stores/hr/company';

interface Region {
  id: number;
  name: string;
  code: string;
  description: string | null;
  company_id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export default function RegionPage() {
  const router = useRouter();
  const {
    regions,
    loading,
    error,
    getAllRegions,
    createRegion,
    updateRegion,
    deleteRegion,
  } = useRegionStore();
  const { companies, getAllCompanies } = useCompanyStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [editingRegion, setEditingRegion] = useState<Region | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    company_id: '',
    is_active: true,
  });

  useEffect(() => {
    getAllRegions();
    getAllCompanies();
  }, [getAllRegions, getAllCompanies]);

  const filteredRegions = regions.filter((region) => {
    const matchesSearch =
      region.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      region.code.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCompany =
      selectedCompanyId === '' ||
      region.company_id.toString() === selectedCompanyId;

    return matchesSearch && matchesCompany;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        company_id: Number.parseInt(formData.company_id),
      };
      let response;
      if (editingRegion) {
        response = await updateRegion(editingRegion.id, payload);
        if (response.ok) {
          toast.success('Success', {
            description: 'Region has been updated successfully.',
          });
        } else {
          toast.error('Error', {
            description: 'Failed to update region. Please try again.',
          });
          return;
        }
      } else {
        response = await createRegion(payload);
        if (response.ok) {
          toast.success('Success', {
            description: 'Region has been created successfully.',
          });
        } else {
          toast.error('Error', {
            description: 'Failed to create region. Please try again.',
          });
          return;
        }
      }
      setShowForm(false);
      setEditingRegion(null);
      setFormData({
        name: '',
        code: '',
        description: '',
        company_id: '',
        is_active: true,
      });
    } catch (error) {
      console.error('Error saving region:', error);
      toast.error('Error', {
        description: 'Failed to save region. Please try again.',
      });
    }
  };

  const handleEdit = (region: Region) => {
    setEditingRegion(region);
    setFormData({
      name: region.name,
      code: region.code,
      description: region.description || '',
      company_id: region.company_id.toString(),
      is_active: region.is_active,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this region?')) {
      try {
        await deleteRegion(id);
        toast.success('Success', {
          description: 'Region has been deleted successfully.',
        });
      } catch (error) {
        console.error('Error deleting region:', error);
        toast.error('Error', {
          description: 'Failed to delete region. Please try again.',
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
                className="bg-green-600 hover:bg-green-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Region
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
                  placeholder="Search regions..."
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
                    {selectedCompanyId && (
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
                        onClick={() => setSelectedCompanyId('')}
                        className={`w-full text-left px-3 py-2 text-sm rounded-md hover:bg-gray-100 flex items-center justify-between ${
                          selectedCompanyId === ''
                            ? 'bg-blue-50 text-blue-600'
                            : ''
                        }`}
                      >
                        All Companies
                        {selectedCompanyId === '' && (
                          <Check className="h-4 w-4" />
                        )}
                      </button>
                      {companies.map((company) => (
                        <button
                          key={company.id}
                          onClick={() =>
                            setSelectedCompanyId(company.id.toString())
                          }
                          className={`w-full text-left px-3 py-2 text-sm rounded-md hover:bg-gray-100 flex items-center justify-between ${
                            selectedCompanyId === company.id.toString()
                              ? 'bg-blue-50 text-blue-600'
                              : ''
                          }`}
                        >
                          {company.name}
                          {selectedCompanyId === company.id.toString() && (
                            <Check className="h-4 w-4" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                  {selectedCompanyId && (
                    <div className="p-2 border-t">
                      <button
                        onClick={() => setSelectedCompanyId('')}
                        className="w-full text-center px-3 py-2 text-sm text-gray-600 hover:text-gray-800"
                      >
                        Clear Filter
                      </button>
                    </div>
                  )}
                </PopoverContent>
              </Popover>
            </div>

            {selectedCompanyId && (
              <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                <span>Filtered by:</span>
                <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded-full text-xs">
                  {
                    companies.find((c) => c.id.toString() === selectedCompanyId)
                      ?.name
                  }
                </span>
                <button
                  onClick={() => setSelectedCompanyId('')}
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
            ) : filteredRegions.length === 0 ? (
              <div className="col-span-full text-center py-8 text-gray-500">
                No regions found
              </div>
            ) : (
              filteredRegions.map((region) => (
                <div
                  key={region.id}
                  className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <MapPin className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-gray-900">
                            {region.name}
                          </h3>
                          <span
                            className={`px-2 py-1 text-xs font-medium rounded-full ${
                              region.is_active
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {region.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500">{region.code}</p>
                        <p className="text-xs text-gray-400">
                          {companies.find((c) => c.id === region.company_id)
                            ?.name || 'Unknown Company'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(region)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(region.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {region.description && (
                    <p className="text-sm text-gray-600">
                      {region.description}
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
                {editingRegion ? 'Edit Region' : 'Add Region'}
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm h-9"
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
                  <Label htmlFor="name">Region Name *</Label>
                  <Input
                    id="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full text-sm h-9 px-3"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="code">Region Code *</Label>
                  <Input
                    id="code"
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({ ...formData, code: e.target.value })
                    }
                    className="w-full text-sm h-9 px-3"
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
                    className="w-full text-sm px-3 py-2"
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="is_active" className="text-sm font-medium">
                      Active Status
                    </Label>
                    <Switch
                      id="is_active"
                      checked={formData.is_active}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, is_active: checked })
                      }
                      className="data-[state=checked]:bg-blue-600"
                    />
                  </div>
                  <p className="text-xs text-gray-500">
                    Toggle to set region as active or inactive
                  </p>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowForm(false);
                      setEditingRegion(null);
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
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Submit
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
