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
  Building2,
  ChevronDown,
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
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { toast } from 'sonner';
import { PhoneInput } from '@/components/custom/phone-input';
import { useBranchStore } from '@/lib/stores/hr/branch';
import { useCompanyStore } from '@/lib/stores/hr/company';
import { useRegionStore } from '@/lib/stores/hr/region';
import { useRefStore } from '@/lib/stores/ref/index';

interface Branch {
  id: number;
  name: string;
  code: string;
  description: string | null;
  company_id: number;
  region_id: number;
  state_id: number | null;
  address: string | null;
  contact_no: string | null;
  email: string | null;
  is_active: boolean;
  company_name?: string;
  region_name?: string;
  state_name?: string;
  created_at: string;
  updated_at: string;
}

export default function BranchPage() {
  const router = useRouter();
  const {
    branches,
    loading,
    error,
    getAllBranches,
    createBranch,
    updateBranch,
    deleteBranch,
  } = useBranchStore();
  const { companies, getAllCompanies } = useCompanyStore();
  const { regions, getAllRegions } = useRegionStore();
  const { states, getFnStates } = useRefStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');
  const [selectedRegionId, setSelectedRegionId] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [statePopoverOpen, setStatePopoverOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    company_id: '',
    region_id: '',
    state_id: '',
    address: '',
    contact_no: '',
    email: '',
    is_active: true,
  });

  useEffect(() => {
    getAllBranches();
    getAllCompanies();
    getAllRegions();
    getFnStates();
  }, [getAllBranches, getAllCompanies, getAllRegions, getFnStates]);

  const filteredRegionsForForm = regions.filter((region) => {
    if (!formData.company_id) return false;
    return region.company_id.toString() === formData.company_id;
  });

  const filteredRegionsForFilter = regions.filter((region) => {
    if (selectedCompanyId === '') return true;
    return region.company_id.toString() === selectedCompanyId;
  });

  const filteredBranches = branches.filter((branch) => {
    const matchesSearch =
      branch.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      branch.code.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCompany =
      selectedCompanyId === '' ||
      branch.company_id.toString() === selectedCompanyId;
    const matchesRegion =
      selectedRegionId === '' ||
      branch.region_id.toString() === selectedRegionId;

    return matchesSearch && matchesCompany && matchesRegion;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        company_id: Number.parseInt(formData.company_id),
        region_id: Number.parseInt(formData.region_id),
        state_id: formData.state_id ? Number.parseInt(formData.state_id) : null,
      };
      if (editingBranch) {
        const updateData = {
          name: payload.name,
          code: payload.code,
          description: payload.description,
          region_id: payload.region_id,
          state_id: payload.state_id,
          address: payload.address,
          contact_no: payload.contact_no,
          email: payload.email,
          is_active: payload.is_active,
        };
        const response = await updateBranch(editingBranch.id, updateData);
        if (response.ok) {
          toast.success('Success', {
            description: 'Branch has been updated successfully.',
          });
          setShowForm(false);
          setEditingBranch(null);
          setFormData({
            name: '',
            code: '',
            description: '',
            company_id: '',
            region_id: '',
            state_id: '',
            address: '',
            contact_no: '',
            email: '',
            is_active: true,
          });
        } else {
          toast.error('Error', {
            description:
              response.problem || 'Failed to update branch. Please try again.',
          });
        }
      } else {
        const response = await createBranch(payload);
        if (response.ok) {
          toast.success('Success', {
            description: 'Branch has been created successfully.',
          });
          setShowForm(false);
          setEditingBranch(null);
          setFormData({
            name: '',
            code: '',
            description: '',
            company_id: '',
            region_id: '',
            state_id: '',
            address: '',
            contact_no: '',
            email: '',
            is_active: true,
          });
        } else {
          toast.error('Error', {
            description: 'Failed to create branch. Please try again.',
          });
        }
      }
    } catch (error) {
      console.error('Error saving branch:', error);
      toast.error('Error', {
        description: 'Failed to save branch. Please try again.',
      });
    }
  };

  const handleEdit = (branch: Branch) => {
    setEditingBranch(branch);
    const formattedPhone = branch.contact_no
      ? branch.contact_no.replace(/\s+/g, '')
      : '';
    setFormData({
      name: branch.name,
      code: branch.code,
      description: branch.description || '',
      company_id: branch.company_id.toString(),
      region_id: branch.region_id.toString(),
      state_id: branch.state_id ? branch.state_id.toString() : '',
      address: branch.address || '',
      contact_no: formattedPhone,
      email: branch.email || '',
      is_active: branch.is_active,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this branch?')) {
      const response = await deleteBranch(id);
      if (response.ok) {
        toast.success('Success', {
          description: 'Branch has been deleted successfully.',
        });
      } else {
        toast.error('Error', {
          description:
            response.problem || 'Failed to delete branch. Please try again.',
        });
      }
    }
  };

  const handleBack = () => {
    router.push('/admin');
  };

  const handleCompanyChange = (companyId: string) => {
    setFormData({
      ...formData,
      company_id: companyId,
      region_id: '',
      state_id: '',
    });
  };

  const handleCompanyFilterChange = (companyId: string) => {
    setSelectedCompanyId(companyId);
    setSelectedRegionId('');
    setFormData({ ...formData, state_id: '' });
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
                Add Branch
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
                  placeholder="Search branches..."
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
                        onClick={() => handleCompanyFilterChange('')}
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
                            handleCompanyFilterChange(company.id.toString())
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
                        onClick={() => handleCompanyFilterChange('')}
                        className="w-full text-center px-3 py-2 text-sm text-gray-600 hover:text-gray-800"
                      >
                        Clear Filter
                      </button>
                    </div>
                  )}
                </PopoverContent>
              </Popover>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="gap-2 bg-transparent">
                    <Filter className="h-4 w-4" />
                    Filter by Region
                    {selectedRegionId && (
                      <span className="ml-1 bg-green-100 text-green-600 px-2 py-0.5 rounded-full text-xs">
                        1
                      </span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-0" align="end">
                  <div className="p-4 border-b">
                    <h4 className="font-medium text-sm">Filter by Region</h4>
                  </div>
                  <div className="p-2">
                    <div className="space-y-1">
                      <button
                        onClick={() => setSelectedRegionId('')}
                        className={`w-full text-left px-3 py-2 text-sm rounded-md hover:bg-gray-100 flex items-center justify-between ${
                          selectedRegionId === ''
                            ? 'bg-green-50 text-green-600'
                            : ''
                        }`}
                      >
                        All Regions
                        {selectedRegionId === '' && (
                          <Check className="h-4 w-4" />
                        )}
                      </button>
                      {filteredRegionsForFilter.map((region) => (
                        <button
                          key={region.id}
                          onClick={() =>
                            setSelectedRegionId(region.id.toString())
                          }
                          className={`w-full text-left px-3 py-2 text-sm rounded-md hover:bg-gray-100 flex items-center justify-between ${
                            selectedRegionId === region.id.toString()
                              ? 'bg-green-50 text-green-600'
                              : ''
                          }`}
                        >
                          {region.name}
                          {selectedRegionId === region.id.toString() && (
                            <Check className="h-4 w-4" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                  {selectedRegionId && (
                    <div className="p-2 border-t">
                      <button
                        onClick={() => setSelectedRegionId('')}
                        className="w-full text-center px-3 py-2 text-sm text-gray-600 hover:text-gray-800"
                      >
                        Clear Filter
                      </button>
                    </div>
                  )}
                </PopoverContent>
              </Popover>
            </div>

            {(selectedCompanyId || selectedRegionId) && (
              <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                <span>Filtered by:</span>
                {selectedCompanyId && (
                  <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded-full text-xs">
                    {
                      companies.find(
                        (c) => c.id.toString() === selectedCompanyId
                      )?.name
                    }
                  </span>
                )}
                {selectedRegionId && (
                  <span className="bg-green-100 text-green-600 px-2 py-1 rounded-full text-xs">
                    {
                      filteredRegionsForFilter.find(
                        (r) => r.id.toString() === selectedRegionId
                      )?.name
                    }
                  </span>
                )}
                <button
                  onClick={() => {
                    setSelectedCompanyId('');
                    setSelectedRegionId('');
                    setFormData({ ...formData, state_id: '' });
                  }}
                  className="text-blue-600 hover:text-blue-800 text-xs underline"
                >
                  Clear All
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-full text-center py-8 text-gray-500">
                Loading...
              </div>
            ) : filteredBranches.length === 0 ? (
              <div className="col-span-full text-center py-8 text-gray-500">
                No branches found
              </div>
            ) : (
              filteredBranches.map((branch) => (
                <div
                  key={branch.id}
                  className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <Building2 className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-gray-900">
                            {branch.name}
                          </h3>
                          <span
                            className={`px-2 py-1 text-xs font-medium rounded-full ${
                              branch.is_active
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {branch.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500">{branch.code}</p>
                        <div className="text-xs text-gray-400">
                          <div>{branch.company_name}</div>
                          <div>{branch.region_name}</div>
                          {branch.state_name && <div>{branch.state_name}</div>}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(branch)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(branch.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {branch.description && (
                    <p className="text-sm text-gray-600 mb-2">
                      {branch.description}
                    </p>
                  )}
                  {branch.address && (
                    <p className="text-xs text-gray-500 mb-1">
                      {branch.address}
                    </p>
                  )}
                  <div className="text-xs text-gray-500">
                    {branch.email && <div>{branch.email}</div>}
                    {branch.contact_no && <div>{branch.contact_no}</div>}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="w-full max-w-2xl bg-white rounded-lg shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b">
              <h3 className="text-lg font-semibold">
                {editingBranch ? 'Edit Branch' : 'Add Branch'}
              </h3>
            </div>
            <div className="p-4">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="company_id">Company *</Label>
                    <select
                      id="company_id"
                      required
                      value={formData.company_id}
                      onChange={(e) => handleCompanyChange(e.target.value)}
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
                    <Label htmlFor="region_id">Region *</Label>
                    <select
                      id="region_id"
                      required
                      value={formData.region_id}
                      onChange={(e) =>
                        setFormData({ ...formData, region_id: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm h-9"
                      disabled={!formData.company_id}
                    >
                      <option value="">Select a region</option>
                      {filteredRegionsForForm.map((region) => (
                        <option key={region.id} value={region.id}>
                          {region.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state_id">State</Label>
                  <Popover
                    open={statePopoverOpen}
                    onOpenChange={setStatePopoverOpen}
                  >
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-between h-9 font-normal bg-transparent"
                      >
                        <span
                          className={
                            formData.state_id
                              ? 'text-foreground'
                              : 'text-muted-foreground'
                          }
                        >
                          {formData.state_id
                            ? states.find(
                                (s) => s.id.toString() === formData.state_id
                              )?.name
                            : 'Select a state'}
                        </span>
                        <ChevronDown className="h-4 w-4 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-[var(--radix-popover-trigger-width)] p-0"
                      align="start"
                    >
                      <Command>
                        <CommandInput placeholder="Search state..." />
                        <CommandList>
                          <CommandEmpty>No state found.</CommandEmpty>
                          <CommandGroup>
                            <CommandItem
                              value="no-state"
                              onSelect={() => {
                                setFormData({ ...formData, state_id: '' });
                                setStatePopoverOpen(false);
                              }}
                            >
                              <Check
                                className={`mr-2 h-4 w-4 ${
                                  formData.state_id === ''
                                    ? 'opacity-100'
                                    : 'opacity-0'
                                }`}
                              />
                              No State
                            </CommandItem>
                            {states.map((state) => (
                              <CommandItem
                                key={state.id}
                                value={state.name}
                                onSelect={() => {
                                  setFormData({
                                    ...formData,
                                    state_id: state.id.toString(),
                                  });
                                  setStatePopoverOpen(false);
                                }}
                              >
                                <Check
                                  className={`mr-2 h-4 w-4 ${
                                    formData.state_id === state.id.toString()
                                      ? 'opacity-100'
                                      : 'opacity-0'
                                  }`}
                                />
                                {state.name}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Branch Name *</Label>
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
                    <Label htmlFor="code">Branch Code *</Label>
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
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    className="w-full text-sm px-3 py-2"
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="contact_no">Contact Number</Label>
                    <PhoneInput
                      international
                      defaultCountry="MY"
                      placeholder="Enter contact number"
                      className="w-full h-9 text-sm"
                      value={formData.contact_no}
                      onChange={(val) =>
                        setFormData({ ...formData, contact_no: val || '' })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="w-full text-sm h-9 px-3"
                    />
                  </div>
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
                    Toggle to set branch as active or inactive
                  </p>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowForm(false);
                      setEditingBranch(null);
                      setFormData({
                        name: '',
                        code: '',
                        description: '',
                        company_id: '',
                        region_id: '',
                        state_id: '',
                        address: '',
                        contact_no: '',
                        email: '',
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
                    {editingBranch ? 'Update' : 'Create'}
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
