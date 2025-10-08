'use client';

import { CommandEmpty } from '@/components/ui/command';

import type React from 'react';
import { useEffect, useState } from 'react';
import {
  usePolicyStore,
  type Policy,
  type HybridConfig,
  type RemoteConfig,
  type OnsiteConfig,
} from '@/lib/stores/hr/policies';
import { useCompanyStore } from '@/lib/stores/hr/company';
import { useWorkModelStore } from '@/lib/stores/hr/work-models';
import { useDivisionStore } from '@/lib/stores/hr/division';
import { useDepartmentStore } from '@/lib/stores/hr/department';
import { useBranchStore } from '@/lib/stores/hr/branch';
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
  CommandList,
  CommandGroup,
  CommandInput,
  CommandItem,
} from '@/components/ui/command';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  ArrowLeft,
  Check,
  ChevronsUpDown,
} from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

export default function PoliciesPage() {
  const router = useRouter();
  const {
    policies,
    loading,
    getAllPolicies,
    getPolicyById,
    createPolicy,
    updatePolicy,
    deletePolicy,
  } = usePolicyStore();
  const { companies, getAllCompanies } = useCompanyStore();
  const { workModels, getAllWorkModels } = useWorkModelStore();
  const { divisions, getAllDivisions } = useDivisionStore();
  const { departments, getAllDepartments } = useDepartmentStore();
  const { branches, getAllBranches } = useBranchStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<Policy | null>(null);
  const [companyOpen, setCompanyOpen] = useState(false);
  const [workModelOpen, setWorkModelOpen] = useState(false);
  const [divisionOpen, setDivisionOpen] = useState(false);
  const [departmentOpen, setDepartmentOpen] = useState(false);
  const [branchOpen, setBranchOpen] = useState(false);

  const [formData, setFormData] = useState({
    work_model_id: 0,
    company_id: 0,
    department_id: null as number | null,
    branch_id: null as number | null,
    division_id: null as number | null,
    policy_name: '',
    description: '',
    effective_date: '',
    end_date: '',
    is_active: true,
    is_default: false,
  });

  const [hybridConfig, setHybridConfig] = useState<HybridConfig>({
    onsite_days: 3,
    remote_days: 2,
    onsite_schedule: [],
    flexible_schedule: false,
    core_hours: { start: '09:00', end: '17:00' },
    minimum_onsite_hours: 8,
    booking_required: false,
    desk_assignment: 'flexible',
  });

  const [remoteConfig, setRemoteConfig] = useState<RemoteConfig>({
    allowed_locations: [],
    vpn_required: true,
    equipment_provided: false,
    check_in_required: false,
    daily_standup: false,
    core_hours: { start: '09:00', end: '17:00' },
    timezone: 'UTC',
    internet_speed_requirement: '10 Mbps',
  });

  const [onsiteConfig, setOnsiteConfig] = useState<OnsiteConfig>({
    working_hours: { start: '09:00', end: '17:00' },
    lunch_break: 60,
    flexible_hours: false,
    parking_provided: false,
    transport_allowance: false,
    desk_assignment: 'fixed',
    dress_code: 'business casual',
  });

  useEffect(() => {
    getAllPolicies();
    getAllCompanies();
    getAllWorkModels();
    getAllDivisions();
    getAllDepartments();
    getAllBranches();
  }, [
    getAllPolicies,
    getAllCompanies,
    getAllWorkModels,
    getAllDivisions,
    getAllDepartments,
    getAllBranches,
  ]);

  useEffect(() => {
    if (formData.company_id && !editingPolicy) {
      // Reset dependent fields when company changes
      setFormData((prev) => ({
        ...prev,
        division_id: null,
        department_id: null,
        branch_id: null,
      }));
    }
  }, [formData.company_id, editingPolicy]);

  const handleBack = () => {
    router.push('/admin/hr-configuration');
  };

  const filteredPolicies = policies.filter(
    (policy) =>
      policy.policy_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      policy.work_model_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      policy.company_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedWorkModel = workModels.find(
    (wm) => wm.id === formData.work_model_id
  );
  const workModelCode = selectedWorkModel?.code;

  const currentWorkModelCode = editingPolicy
    ? editingPolicy.work_model_code
    : workModelCode;

  const getFilteredDivisions = () => {
    if (!formData.company_id) return [];
    return divisions.filter((div) => div.company_id === formData.company_id);
  };

  const getFilteredDepartments = () => {
    if (!formData.company_id) return [];
    return departments.filter(
      (dept) => dept.company_id === formData.company_id
    );
  };

  const getFilteredBranches = () => {
    if (!formData.company_id) return [];
    return branches.filter(
      (branch) => branch.company_id === formData.company_id
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingPolicy) {
      if (formData.work_model_id === 0) {
        toast.error('Validation Error', {
          description: 'Please select a work model.',
        });
        return;
      }
      if (formData.company_id === 0) {
        toast.error('Validation Error', {
          description: 'Please select a company.',
        });
        return;
      }
    }

    try {
      let response;
      if (editingPolicy) {
        const updatePayload: any = {
          policy_name: formData.policy_name,
          description: formData.description || undefined,
          effective_date: formData.effective_date,
          end_date: formData.end_date || undefined,
          is_active: formData.is_active,
          is_default: formData.is_default,
        };

        // Add the appropriate config based on work model type
        if (editingPolicy.work_model_code === 'HYBRID') {
          updatePayload.hybrid_config = hybridConfig;
        } else if (editingPolicy.work_model_code === 'REMOTE') {
          updatePayload.remote_config = remoteConfig;
        } else if (editingPolicy.work_model_code === 'ONSITE') {
          updatePayload.onsite_config = onsiteConfig;
        }

        response = await updatePolicy(editingPolicy.id, updatePayload);
        if (response.ok) {
          toast.success('Success', {
            description: 'Policy has been updated successfully.',
          });
        } else {
          toast.error('Error', {
            description: 'Failed to update policy. Please try again.',
          });
          return;
        }
      } else {
        const basePayload = {
          work_model_id: formData.work_model_id,
          company_id: formData.company_id,
          department_id: formData.department_id || undefined,
          branch_id: formData.branch_id || undefined,
          division_id: formData.division_id || undefined,
          policy_name: formData.policy_name,
          description: formData.description || undefined,
          effective_date: formData.effective_date,
          end_date: formData.end_date || undefined,
          is_active: formData.is_active,
          is_default: formData.is_default,
        };

        const createPayload: any = basePayload;

        // Add the appropriate config based on work model type
        if (workModelCode === 'HYBRID') {
          createPayload.hybrid_config = hybridConfig;
        } else if (workModelCode === 'REMOTE') {
          createPayload.remote_config = remoteConfig;
        } else if (workModelCode === 'ONSITE') {
          createPayload.onsite_config = onsiteConfig;
        }

        response = await createPolicy(createPayload);
        if (response.ok) {
          toast.success('Success', {
            description: 'Policy has been created successfully.',
          });
        } else {
          toast.error('Error', {
            description:
              response.data?.message ||
              'Failed to create policy. Please try again.',
          });
          return;
        }
      }
      setShowForm(false);
      setEditingPolicy(null);
      resetForm();
    } catch (error) {
      console.error('Error saving policy:', error);
      toast.error('Error', {
        description: 'Failed to save policy. Please try again.',
      });
    }
  };

  const handleEdit = async (policy: Policy) => {
    try {
      // Fetch complete policy data including configs
      const response = await getPolicyById(policy.id);

      if (response.ok && response.data?.data?.policy) {
        const fullPolicy = response.data.data.policy;

        setEditingPolicy(fullPolicy);
        setFormData({
          work_model_id: fullPolicy.work_model_id,
          company_id: fullPolicy.company_id,
          department_id: fullPolicy.department_id,
          branch_id: fullPolicy.branch_id,
          division_id: fullPolicy.division_id,
          policy_name: fullPolicy.policy_name,
          description: fullPolicy.description || '',
          effective_date: fullPolicy.effective_date,
          end_date: fullPolicy.end_date || '',
          is_active: fullPolicy.is_active,
          is_default: fullPolicy.is_default,
        });

        // Load config states based on policy type
        if (
          fullPolicy.work_model_code === 'HYBRID' &&
          fullPolicy.hybrid_config
        ) {
          setHybridConfig(fullPolicy.hybrid_config);
        } else if (
          fullPolicy.work_model_code === 'REMOTE' &&
          fullPolicy.remote_config
        ) {
          setRemoteConfig(fullPolicy.remote_config);
        } else if (
          fullPolicy.work_model_code === 'ONSITE' &&
          fullPolicy.onsite_config
        ) {
          setOnsiteConfig(fullPolicy.onsite_config);
        }

        setShowForm(true);
      } else {
        toast.error('Error', {
          description: 'Failed to load policy details. Please try again.',
        });
      }
    } catch (error) {
      console.error('Error loading policy:', error);
      toast.error('Error', {
        description: 'Failed to load policy details. Please try again.',
      });
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this policy?')) {
      const response = await deletePolicy(id);
      if (response.ok) {
        toast.success('Success', {
          description: 'Policy has been deleted successfully.',
        });
      } else {
        toast.error('Error', {
          description:
            response.problem || 'Failed to delete policy. Please try again.',
        });
      }
    }
  };

  const resetForm = () => {
    setFormData({
      work_model_id: 0,
      company_id: 0,
      department_id: null,
      branch_id: null,
      division_id: null,
      policy_name: '',
      description: '',
      effective_date: '',
      end_date: '',
      is_active: true,
      is_default: false,
    });
    setHybridConfig({
      onsite_days: 3,
      remote_days: 2,
      onsite_schedule: [],
      flexible_schedule: false,
      core_hours: { start: '09:00', end: '17:00' },
      minimum_onsite_hours: 8,
      booking_required: false,
      desk_assignment: 'flexible',
    });
    setRemoteConfig({
      allowed_locations: [],
      vpn_required: true,
      equipment_provided: false,
      check_in_required: false,
      daily_standup: false,
      core_hours: { start: '09:00', end: '17:00' },
      timezone: 'UTC',
      internet_speed_requirement: '10 Mbps',
    });
    setOnsiteConfig({
      working_hours: { start: '09:00', end: '17:00' },
      lunch_break: 60,
      flexible_hours: false,
      parking_provided: false,
      transport_allowance: false,
      desk_assignment: 'fixed',
      dress_code: 'business casual',
    });
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getWorkModelBadgeColor = (code: string) => {
    switch (code) {
      case 'HYBRID':
        return 'bg-blue-100 text-blue-600';
      case 'REMOTE':
        return 'bg-green-100 text-green-600';
      case 'ONSITE':
        return 'bg-purple-100 text-purple-600';
      default:
        return 'bg-gray-100 text-gray-600';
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
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Policy
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 bg-white">
        <div className="bg-white">
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search policies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 h-8 text-sm"
              />
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Policy Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Work Model
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Company
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Department/Branch
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Effective Date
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
                      colSpan={7}
                      className="px-6 py-4 text-center text-gray-500"
                    >
                      Loading...
                    </td>
                  </tr>
                ) : filteredPolicies.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-4 text-center text-gray-500"
                    >
                      No policies found
                    </td>
                  </tr>
                ) : (
                  filteredPolicies.map((policy) => (
                    <tr key={policy.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {policy.policy_name}
                          </div>
                          {policy.is_default && (
                            <span className="inline-flex px-2 py-0.5 text-xs font-semibold rounded-full bg-gray-100 text-gray-600">
                              Default
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getWorkModelBadgeColor(
                            policy.work_model_code
                          )}`}
                        >
                          {policy.work_model_name}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {policy.company_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {policy.company_code}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {policy.department_name ||
                          policy.branch_name ||
                          policy.division_name ||
                          'All'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(policy.effective_date)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            policy.is_active
                              ? 'bg-blue-100 text-blue-600'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {policy.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEdit(policy)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(policy.id)}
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
          <div className="w-full max-w-4xl bg-white rounded-lg shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b">
              <h3 className="text-lg font-semibold">
                {editingPolicy ? 'Edit Policy' : 'Add Policy'}
              </h3>
            </div>
            <div className="p-4">
              <form onSubmit={handleSubmit} className="space-y-4">
                {!editingPolicy && (
                  <div className="space-y-2">
                    <Label htmlFor="company_id">Company *</Label>
                    <Popover open={companyOpen} onOpenChange={setCompanyOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={companyOpen}
                          className="w-full justify-between h-8 text-sm px-3 bg-transparent"
                        >
                          {formData.company_id
                            ? companies.find(
                                (company) => company.id === formData.company_id
                              )?.name
                            : 'Select company'}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0">
                        <Command>
                          <CommandInput placeholder="Search company..." />
                          <CommandList>
                            <CommandEmpty>No company found.</CommandEmpty>
                            <CommandGroup className="max-h-64 overflow-auto">
                              {companies.map((company) => (
                                <CommandItem
                                  key={company.id}
                                  value={company.name}
                                  onSelect={() => {
                                    setFormData({
                                      ...formData,
                                      company_id: company.id,
                                    });
                                    setCompanyOpen(false);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      'mr-2 h-4 w-4',
                                      formData.company_id === company.id
                                        ? 'opacity-100'
                                        : 'opacity-0'
                                    )}
                                  />
                                  {company.name} ({company.code})
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                )}

                {!editingPolicy && (
                  <div className="space-y-2">
                    <Label htmlFor="work_model_id">Work Model *</Label>
                    <Popover
                      open={workModelOpen}
                      onOpenChange={setWorkModelOpen}
                    >
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={workModelOpen}
                          className="w-full justify-between h-8 text-sm px-3 bg-transparent"
                        >
                          {formData.work_model_id
                            ? workModels.find(
                                (wm) => wm.id === formData.work_model_id
                              )?.name
                            : 'Select work model'}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0">
                        <Command>
                          <CommandInput placeholder="Search work model..." />
                          <CommandList>
                            <CommandEmpty>No work model found.</CommandEmpty>
                            <CommandGroup className="max-h-64 overflow-auto">
                              {workModels.map((workModel) => (
                                <CommandItem
                                  key={workModel.id}
                                  value={workModel.name}
                                  onSelect={() => {
                                    setFormData({
                                      ...formData,
                                      work_model_id: workModel.id,
                                    });
                                    setWorkModelOpen(false);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      'mr-2 h-4 w-4',
                                      formData.work_model_id === workModel.id
                                        ? 'opacity-100'
                                        : 'opacity-0'
                                    )}
                                  />
                                  {workModel.name} ({workModel.code})
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                )}

                {editingPolicy && (
                  <>
                    <div className="space-y-2">
                      <Label>Company</Label>
                      <Input
                        type="text"
                        value={`${editingPolicy.company_name} (${editingPolicy.company_code})`}
                        disabled
                        className="w-full h-8 text-sm px-3 bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Work Model</Label>
                      <Input
                        type="text"
                        value={`${editingPolicy.work_model_name} (${editingPolicy.work_model_code})`}
                        disabled
                        className="w-full h-8 text-sm px-3 bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <Label htmlFor="policy_name">Policy Name *</Label>
                  <Input
                    id="policy_name"
                    type="text"
                    required
                    value={formData.policy_name}
                    onChange={(e) =>
                      setFormData({ ...formData, policy_name: e.target.value })
                    }
                    className="w-full h-8 text-sm px-3"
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
                    className="w-full text-sm"
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="effective_date">Effective Date *</Label>
                    <Input
                      id="effective_date"
                      type="date"
                      required
                      value={formData.effective_date}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          effective_date: e.target.value,
                        })
                      }
                      className="w-full h-8 text-sm px-3"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end_date">End Date</Label>
                    <Input
                      id="end_date"
                      type="date"
                      value={formData.end_date}
                      onChange={(e) =>
                        setFormData({ ...formData, end_date: e.target.value })
                      }
                      className="w-full h-8 text-sm px-3"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="division_id">Division (Optional)</Label>
                  <Popover open={divisionOpen} onOpenChange={setDivisionOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={divisionOpen}
                        className="w-full justify-between h-8 text-sm px-3 bg-transparent"
                        disabled={
                          editingPolicy !== null || !formData.company_id
                        }
                      >
                        {formData.division_id
                          ? divisions.find(
                              (div) => div.id === formData.division_id
                            )?.name
                          : !formData.company_id
                          ? 'Select company first'
                          : 'Select division (optional)'}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0">
                      <Command>
                        <CommandInput placeholder="Search division..." />
                        <CommandList>
                          <CommandEmpty>No division found.</CommandEmpty>
                          <CommandGroup className="max-h-64 overflow-auto">
                            <CommandItem
                              value="none"
                              onSelect={() => {
                                setFormData({ ...formData, division_id: null });
                                setDivisionOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  'mr-2 h-4 w-4',
                                  formData.division_id === null
                                    ? 'opacity-100'
                                    : 'opacity-0'
                                )}
                              />
                              None
                            </CommandItem>
                            {getFilteredDivisions().map((division) => (
                              <CommandItem
                                key={division.id}
                                value={division.name}
                                onSelect={() => {
                                  setFormData({
                                    ...formData,
                                    division_id: division.id,
                                  });
                                  setDivisionOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    'mr-2 h-4 w-4',
                                    formData.division_id === division.id
                                      ? 'opacity-100'
                                      : 'opacity-0'
                                  )}
                                />
                                {division.name} ({division.code})
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="department_id">Department (Optional)</Label>
                  <Popover
                    open={departmentOpen}
                    onOpenChange={setDepartmentOpen}
                  >
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={departmentOpen}
                        className="w-full justify-between h-8 text-sm px-3 bg-transparent"
                        disabled={
                          editingPolicy !== null || !formData.company_id
                        }
                      >
                        {formData.department_id
                          ? departments.find(
                              (dept) => dept.id === formData.department_id
                            )?.name
                          : !formData.company_id
                          ? 'Select company first'
                          : 'Select department (optional)'}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0">
                      <Command>
                        <CommandInput placeholder="Search department..." />
                        <CommandList>
                          <CommandEmpty>No department found.</CommandEmpty>
                          <CommandGroup className="max-h-64 overflow-auto">
                            <CommandItem
                              value="none"
                              onSelect={() => {
                                setFormData({
                                  ...formData,
                                  department_id: null,
                                });
                                setDepartmentOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  'mr-2 h-4 w-4',
                                  formData.department_id === null
                                    ? 'opacity-100'
                                    : 'opacity-0'
                                )}
                              />
                              None
                            </CommandItem>
                            {getFilteredDepartments().map((department) => (
                              <CommandItem
                                key={department.id}
                                value={department.name}
                                onSelect={() => {
                                  setFormData({
                                    ...formData,
                                    department_id: department.id,
                                  });
                                  setDepartmentOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    'mr-2 h-4 w-4',
                                    formData.department_id === department.id
                                      ? 'opacity-100'
                                      : 'opacity-0'
                                  )}
                                />
                                {department.name} ({department.code})
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="branch_id">Branch (Optional)</Label>
                  <Popover open={branchOpen} onOpenChange={setBranchOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={branchOpen}
                        className="w-full justify-between h-8 text-sm px-3 bg-transparent"
                        disabled={
                          editingPolicy !== null || !formData.company_id
                        }
                      >
                        {formData.branch_id
                          ? branches.find((br) => br.id === formData.branch_id)
                              ?.name
                          : !formData.company_id
                          ? 'Select company first'
                          : 'Select branch (optional)'}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0">
                      <Command>
                        <CommandInput placeholder="Search branch..." />
                        <CommandList>
                          <CommandEmpty>No branch found.</CommandEmpty>
                          <CommandGroup className="max-h-64 overflow-auto">
                            <CommandItem
                              value="none"
                              onSelect={() => {
                                setFormData({ ...formData, branch_id: null });
                                setBranchOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  'mr-2 h-4 w-4',
                                  formData.branch_id === null
                                    ? 'opacity-100'
                                    : 'opacity-0'
                                )}
                              />
                              None
                            </CommandItem>
                            {getFilteredBranches().map((branch) => (
                              <CommandItem
                                key={branch.id}
                                value={branch.name}
                                onSelect={() => {
                                  setFormData({
                                    ...formData,
                                    branch_id: branch.id,
                                  });
                                  setBranchOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    'mr-2 h-4 w-4',
                                    formData.branch_id === branch.id
                                      ? 'opacity-100'
                                      : 'opacity-0'
                                  )}
                                />
                                {branch.name} ({branch.code})
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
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
                    Toggle to set policy as active or inactive
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="is_default"
                      checked={formData.is_default}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, is_default: checked })
                      }
                      className="data-[state=checked]:bg-blue-600"
                    />
                    <Label htmlFor="is_default">Default Policy</Label>
                  </div>
                  <p className="text-xs text-gray-500 ml-6">
                    Set as default policy for the company
                  </p>
                </div>

                {currentWorkModelCode === 'HYBRID' && (
                  <div className="space-y-4 border-t pt-4">
                    <h4 className="font-semibold text-sm">
                      Hybrid Work Configuration
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Onsite Days</Label>
                        <Input
                          type="number"
                          value={hybridConfig.onsite_days}
                          onChange={(e) =>
                            setHybridConfig({
                              ...hybridConfig,
                              onsite_days: Number(e.target.value),
                            })
                          }
                          className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Remote Days</Label>
                        <Input
                          type="number"
                          value={hybridConfig.remote_days}
                          onChange={(e) =>
                            setHybridConfig({
                              ...hybridConfig,
                              remote_days: Number(e.target.value),
                            })
                          }
                          className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Core Hours Start</Label>
                        <Input
                          type="time"
                          value={hybridConfig.core_hours.start}
                          onChange={(e) =>
                            setHybridConfig({
                              ...hybridConfig,
                              core_hours: {
                                ...hybridConfig.core_hours,
                                start: e.target.value,
                              },
                            })
                          }
                          className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Core Hours End</Label>
                        <Input
                          type="time"
                          value={hybridConfig.core_hours.end}
                          onChange={(e) =>
                            setHybridConfig({
                              ...hybridConfig,
                              core_hours: {
                                ...hybridConfig.core_hours,
                                end: e.target.value,
                              },
                            })
                          }
                          className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Minimum Onsite Hours</Label>
                        <Input
                          type="number"
                          value={hybridConfig.minimum_onsite_hours}
                          onChange={(e) =>
                            setHybridConfig({
                              ...hybridConfig,
                              minimum_onsite_hours: Number(e.target.value),
                            })
                          }
                          className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Desk Assignment</Label>
                        <Input
                          type="text"
                          value={hybridConfig.desk_assignment}
                          onChange={(e) =>
                            setHybridConfig({
                              ...hybridConfig,
                              desk_assignment: e.target.value,
                            })
                          }
                          className="h-8 text-sm"
                        />
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={hybridConfig.flexible_schedule}
                        onCheckedChange={(checked) =>
                          setHybridConfig({
                            ...hybridConfig,
                            flexible_schedule: checked,
                          })
                        }
                      />
                      <Label>Flexible Schedule</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={hybridConfig.booking_required}
                        onCheckedChange={(checked) =>
                          setHybridConfig({
                            ...hybridConfig,
                            booking_required: checked,
                          })
                        }
                      />
                      <Label>Booking Required</Label>
                    </div>
                  </div>
                )}

                {currentWorkModelCode === 'REMOTE' && (
                  <div className="space-y-4 border-t pt-4">
                    <h4 className="font-semibold text-sm">
                      Remote Work Configuration
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Core Hours Start</Label>
                        <Input
                          type="time"
                          value={remoteConfig.core_hours.start}
                          onChange={(e) =>
                            setRemoteConfig({
                              ...remoteConfig,
                              core_hours: {
                                ...remoteConfig.core_hours,
                                start: e.target.value,
                              },
                            })
                          }
                          className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Core Hours End</Label>
                        <Input
                          type="time"
                          value={remoteConfig.core_hours.end}
                          onChange={(e) =>
                            setRemoteConfig({
                              ...remoteConfig,
                              core_hours: {
                                ...remoteConfig.core_hours,
                                end: e.target.value,
                              },
                            })
                          }
                          className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Timezone</Label>
                        <Input
                          type="text"
                          value={remoteConfig.timezone}
                          onChange={(e) =>
                            setRemoteConfig({
                              ...remoteConfig,
                              timezone: e.target.value,
                            })
                          }
                          className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Internet Speed Requirement</Label>
                        <Input
                          type="text"
                          value={remoteConfig.internet_speed_requirement}
                          onChange={(e) =>
                            setRemoteConfig({
                              ...remoteConfig,
                              internet_speed_requirement: e.target.value,
                            })
                          }
                          className="h-8 text-sm"
                        />
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={remoteConfig.vpn_required}
                        onCheckedChange={(checked) =>
                          setRemoteConfig({
                            ...remoteConfig,
                            vpn_required: checked,
                          })
                        }
                      />
                      <Label>VPN Required</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={remoteConfig.equipment_provided}
                        onCheckedChange={(checked) =>
                          setRemoteConfig({
                            ...remoteConfig,
                            equipment_provided: checked,
                          })
                        }
                      />
                      <Label>Equipment Provided</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={remoteConfig.check_in_required}
                        onCheckedChange={(checked) =>
                          setRemoteConfig({
                            ...remoteConfig,
                            check_in_required: checked,
                          })
                        }
                      />
                      <Label>Check-in Required</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={remoteConfig.daily_standup}
                        onCheckedChange={(checked) =>
                          setRemoteConfig({
                            ...remoteConfig,
                            daily_standup: checked,
                          })
                        }
                      />
                      <Label>Daily Standup</Label>
                    </div>
                  </div>
                )}

                {currentWorkModelCode === 'ONSITE' && (
                  <div className="space-y-4 border-t pt-4">
                    <h4 className="font-semibold text-sm">
                      Onsite Work Configuration
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Working Hours Start</Label>
                        <Input
                          type="time"
                          value={onsiteConfig.working_hours.start}
                          onChange={(e) =>
                            setOnsiteConfig({
                              ...onsiteConfig,
                              working_hours: {
                                ...onsiteConfig.working_hours,
                                start: e.target.value,
                              },
                            })
                          }
                          className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Working Hours End</Label>
                        <Input
                          type="time"
                          value={onsiteConfig.working_hours.end}
                          onChange={(e) =>
                            setOnsiteConfig({
                              ...onsiteConfig,
                              working_hours: {
                                ...onsiteConfig.working_hours,
                                end: e.target.value,
                              },
                            })
                          }
                          className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Lunch Break (minutes)</Label>
                        <Input
                          type="number"
                          value={onsiteConfig.lunch_break}
                          onChange={(e) =>
                            setOnsiteConfig({
                              ...onsiteConfig,
                              lunch_break: Number(e.target.value),
                            })
                          }
                          className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Desk Assignment</Label>
                        <Input
                          type="text"
                          value={onsiteConfig.desk_assignment}
                          onChange={(e) =>
                            setOnsiteConfig({
                              ...onsiteConfig,
                              desk_assignment: e.target.value,
                            })
                          }
                          className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-2 col-span-2">
                        <Label>Dress Code</Label>
                        <Input
                          type="text"
                          value={onsiteConfig.dress_code}
                          onChange={(e) =>
                            setOnsiteConfig({
                              ...onsiteConfig,
                              dress_code: e.target.value,
                            })
                          }
                          className="h-8 text-sm"
                        />
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={onsiteConfig.flexible_hours}
                        onCheckedChange={(checked) =>
                          setOnsiteConfig({
                            ...onsiteConfig,
                            flexible_hours: checked,
                          })
                        }
                      />
                      <Label>Flexible Hours</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={onsiteConfig.parking_provided}
                        onCheckedChange={(checked) =>
                          setOnsiteConfig({
                            ...onsiteConfig,
                            parking_provided: checked,
                          })
                        }
                      />
                      <Label>Parking Provided</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={onsiteConfig.transport_allowance}
                        onCheckedChange={(checked) =>
                          setOnsiteConfig({
                            ...onsiteConfig,
                            transport_allowance: checked,
                          })
                        }
                      />
                      <Label>Transport Allowance</Label>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowForm(false);
                      setEditingPolicy(null);
                      resetForm();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {editingPolicy ? 'Update' : 'Create'}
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
