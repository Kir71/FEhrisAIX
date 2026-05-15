'use client';

import type React from 'react';

import { useEffect, useState, useRef } from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  CommandList,
  CommandItem,
} from '@/components/ui/command';
import { ArrowLeft, Loader2, Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import { useRefStore } from '@/lib/stores/ref';
import { useDivisionStore } from '@/lib/stores/hr/division';
import { useDepartmentStore } from '@/lib/stores/hr/department';
import { useBranchStore } from '@/lib/stores/hr/branch';
import { useRegionStore } from '@/lib/stores/hr/region';
import { toast } from 'sonner';

export default function EditEmploymentInformationPage() {
  const params = useParams();
  const pathName = usePathname();
  const [urlPrefix, setUrlPrefix] = useState('');
  const router = useRouter();

  const {
    getEmployeeCompleteProfile,
    updateEmploymentEmployementInfo,
    completeProfile,
    loading,
    managers,
    getManagersList,
  } = useEmployeeStore();

  const {
    employmentTypes,
    jobTitles,
    qualifications,
    getFnEmploymentTypes,
    getFnJobTitles,
    getFnQualifications,
  } = useRefStore();
  const { regions, getAllRegions } = useRegionStore();
  const { branches, getAllBranches } = useBranchStore();
  const { divisions, getAllDivisions } = useDivisionStore();
  const { departments, getAllDepartments } = useDepartmentStore();

  const [submitting, setSubmitting] = useState(false);
  const [openPopovers, setOpenPopovers] = useState<Record<string, boolean>>({});

  const isInitialLoad = useRef(true);

  const [formData, setFormData] = useState<{
    employment_type_id: number;
    job_title_id: number;
    job_title_grade_level: string;
    qualification_id: number;
    division_id: number;
    department_id: number;
    branch_id: number;
    region_id: number;
    current_reporting_to: number;
    joined_date: string;
    probation_end_date: string;
    confirmed_date: string;
    resigned_date: string;
    retired_date: string;
    epf_no: string;
    socso_no: string;
    tax_no: string;
    tabung_haji_no: string;
    asnb_no: string;
    leave_calculation_earned: boolean | null;
    leave_calculation_entitlement: boolean | null;
    work_email: string;
  }>({
    employment_type_id: 0,
    job_title_id: 0,
    job_title_grade_level: '',
    qualification_id: 0,
    division_id: 0,
    department_id: 0,
    branch_id: 0,
    region_id: 0,
    current_reporting_to: 0,
    joined_date: '',
    probation_end_date: '',
    confirmed_date: '',
    resigned_date: '',
    retired_date: '',
    epf_no: '',
    socso_no: '',
    tax_no: '',
    tabung_haji_no: '',
    asnb_no: '',
    leave_calculation_earned: null,
    leave_calculation_entitlement: null,
    work_email: ''
  });

  const togglePopover = (key: string) => {
    setOpenPopovers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const closePopover = (key: string) => {
    setOpenPopovers((prev) => ({ ...prev, [key]: false }));
  };

  const getJobTitleRanking = (
    jobTitle?: {
      corporate_ranking_name?: string | null;
      grade_level?: string | null;
      job_title_grade_level?: string | null;
    } | null
  ) =>
    jobTitle?.corporate_ranking_name ||
    jobTitle?.grade_level ||
    jobTitle?.job_title_grade_level ||
    '';

  const ComboBox = ({
    items,
    value,
    onValueChange,
    placeholder,
    displayKey,
    valueKey,
    popoverKey,
    disabled = false,
  }: {
    items: any[];
    value: number;
    onValueChange: (value: number) => void;
    placeholder: string;
    displayKey: string;
    valueKey: string;
    popoverKey: string;
    disabled?: boolean;
  }) => {
    const selectedItem = items.find((item) => item[valueKey] === value);

    return (
      <Popover
        open={openPopovers[popoverKey]}
        onOpenChange={(open) =>
          setOpenPopovers((prev) => ({ ...prev, [popoverKey]: open }))
        }
      >
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={openPopovers[popoverKey]}
            className="w-full justify-between bg-transparent h-10 text-sm px-3"
            disabled={disabled}
          >
            {selectedItem ? selectedItem[displayKey] : placeholder}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
          <Command>
            <CommandInput
              placeholder={`Search ${placeholder.toLowerCase()}...`}
              className="h-9"
            />
            <CommandList>
              <CommandEmpty>No items found.</CommandEmpty>
              <CommandGroup>
                <CommandItem
                  value="none"
                  onSelect={() => {
                    onValueChange(0);
                    closePopover(popoverKey);
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      value === 0 ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  None
                </CommandItem>
                {items.map((item) => (
                  <CommandItem
                    key={item[valueKey]}
                    value={item[displayKey]}
                    onSelect={() => {
                      onValueChange(item[valueKey]);
                      closePopover(popoverKey);
                    }}
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        value === item[valueKey] ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                    {item[displayKey]}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    );
  };

  useEffect(() => {
    const prefix = pathName.split('/')[1];
    setUrlPrefix(`/${prefix}`);
  }, [pathName]);

  useEffect(() => {
    getFnEmploymentTypes();
    getFnJobTitles();
    getFnQualifications();
    getAllRegions();
    getAllBranches();
    getAllDivisions();
    getAllDepartments();
  }, [
    getFnEmploymentTypes,
    getFnJobTitles,
    getFnQualifications,
    getAllRegions,
    getAllBranches,
    getAllDivisions,
    getAllDepartments,
  ]);

  useEffect(() => {
    if (params.id) {
      getEmployeeCompleteProfile(Number(params.id));
    }
  }, [params.id, getEmployeeCompleteProfile]);

  useEffect(() => {
    if (completeProfile?.employmentInfo) {
      const empInfo = completeProfile.employmentInfo;
      setFormData({
        employment_type_id: empInfo.employment_type_id || 0,
        job_title_id: empInfo.job_title_id || 0,
        job_title_grade_level: empInfo.job_title_grade_level || '',
        qualification_id: empInfo.qualification_id || 0,
        division_id: empInfo.division_id || 0,
        department_id: empInfo.department_id || 0,
        branch_id: empInfo.branch_id || 0,
        region_id: empInfo.region_id || 0,
        current_reporting_to: empInfo.current_reporting_to || 0,
        joined_date: empInfo.joined_date || '',
        probation_end_date: empInfo.probation_end_date || '',
        confirmed_date: empInfo.confirmed_date || '',
        resigned_date: empInfo.resigned_date || '',
        retired_date: empInfo.retired_date || '',
        epf_no: empInfo.epf_no || '',
        socso_no: empInfo.socso_no || '',
        tax_no: empInfo.tax_no || '',
        tabung_haji_no: empInfo.tabung_haji_no || '',
        asnb_no: empInfo.asnb_no || '',
        leave_calculation_earned: empInfo.leave_calculation_earned ?? null,
        leave_calculation_entitlement: empInfo.leave_calculation_entitlement ?? null,
        work_email: empInfo.email || ''
      });
      setTimeout(() => {
        isInitialLoad.current = false;
      }, 100);
    }
  }, [completeProfile]);

  useEffect(() => {
    if (formData.region_id && !isInitialLoad.current) {
      setFormData((prev) => ({
        ...prev,
        branch_id: 0,
        department_id: 0,
        division_id: 0,
      }));
    }
  }, [formData.region_id]);

  useEffect(() => {
    if (formData.branch_id && !isInitialLoad.current) {
      setFormData((prev) => ({
        ...prev,
        department_id: 0,
        division_id: 0,
      }));
    }
  }, [formData.branch_id]);

  useEffect(() => {
    if (completeProfile?.basicInfo?.company_id) {
      getManagersList(completeProfile.basicInfo.company_id);
    }
  }, [completeProfile?.basicInfo?.company_id, getManagersList]);

  useEffect(() => {
    if (!formData.job_title_id) {
      if (formData.job_title_grade_level !== '') {
        setFormData((prev) => ({ ...prev, job_title_grade_level: '' }));
      }
      return;
    }

    const selectedJobTitle = jobTitles.find(
      (title) => title.id === formData.job_title_id
    );
    const nextRanking = getJobTitleRanking(selectedJobTitle);

    if (formData.job_title_grade_level !== nextRanking) {
      setFormData((prev) => ({
        ...prev,
        job_title_grade_level: nextRanking,
      }));
    }
  }, [formData.job_title_id, formData.job_title_grade_level, jobTitles]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    if (formData.work_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.work_email)) {
      toast.error('Invalid Email', {
        description: 'Please enter a valid email address.',
      });
      setSubmitting(false);
      return;
    }
    try {
      const payload = {
        employment_type_id: formData.employment_type_id || null,
        job_title_id: formData.job_title_id || null,
        qualification_id: formData.qualification_id || null,
        division_id: formData.division_id || null,
        department_id: formData.department_id || null,
        branch_id: formData.branch_id || null,
        region_id: formData.region_id || null,
        current_reporting_to: formData.current_reporting_to || null,
        joined_date: formData.joined_date?.trim() ? formData.joined_date : null,
        probation_end_date: formData.probation_end_date?.trim()
          ? formData.probation_end_date
          : null,
        confirmed_date: formData.confirmed_date?.trim()
          ? formData.confirmed_date
          : null,
        resigned_date: formData.resigned_date?.trim()
          ? formData.resigned_date
          : null,
        retired_date: formData.retired_date?.trim()
          ? formData.retired_date
          : null,
        epf_no: formData.epf_no?.trim() ? formData.epf_no : null,
        socso_no: formData.socso_no?.trim() ? formData.socso_no : null,
        tax_no: formData.tax_no?.trim() ? formData.tax_no : null,
        tabung_haji_no: formData.tabung_haji_no?.trim()
          ? formData.tabung_haji_no
          : null,
        asnb_no: formData.asnb_no?.trim() ? formData.asnb_no : null,
        leave_calculation_earned: formData.leave_calculation_earned ?? null,
        leave_calculation_entitlement: formData.leave_calculation_entitlement ?? null,
        email: formData.work_email || null
      };

      const response = await updateEmploymentEmployementInfo(
        Number(params.id),
        payload
      );

      if (response.ok) {
        toast.success('Success', {
          description: 'Employment information has been updated successfully.',
        });
        if (formData.leave_calculation_earned === true) {
          router.push(
            `${urlPrefix}/employee/${params.id}?tab=leave&leaveSubTab=earned`
          );
        } else {
          router.push(`${urlPrefix}/employee/${params.id}?tab=employee`);
        }
      } else {
        toast.error('Update Failed', {
          description:
            response.data?.message ||
            'Failed to update employment information.',
        });
      }
    } catch (error) {
      toast.error('Error', {
        description: 'An unexpected error occurred.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !completeProfile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">
            Loading employee information...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <h1 className="text-2xl font-semibold">
                Edit Employment Information
              </h1>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle>Employment Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Job Information section divider */}
              <div className="flex items-center gap-4">
                <h3 className="text-sm font-medium text-muted-foreground whitespace-nowrap">
                  Job Information
                </h3>
                <div className="h-px flex-1 bg-border" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="employment_type_id">Employment Type</Label>
                  <ComboBox
                    items={employmentTypes}
                    value={formData.employment_type_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, employment_type_id: value })
                    }
                    placeholder="Select employment type"
                    displayKey="description"
                    valueKey="id"
                    popoverKey="employment_type"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="job_title_id">Job Title</Label>
                  <ComboBox
                    items={jobTitles}
                    value={formData.job_title_id}
                    onValueChange={(value) => {
                      const selectedJobTitle = jobTitles.find(
                        (title) => title.id === value
                      );
                      setFormData({
                        ...formData,
                        job_title_id: value,
                        job_title_grade_level:
                          getJobTitleRanking(selectedJobTitle),
                      });
                    }}
                    placeholder="Select job title"
                    displayKey="description"
                    valueKey="id"
                    popoverKey="job_title"
                  />
                </div>

                {/* Corporate Ranking */}
                <div className="space-y-2">
                  <Label htmlFor="job_title_grade_level">Corporate Ranking</Label>
                  <Input
                    id="job_title_grade_level"
                    value={formData.job_title_grade_level}
                    placeholder="Corporate Ranking"
                    disabled
                    readOnly
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="qualification_id">Qualification</Label>
                  <ComboBox
                    items={qualifications}
                    value={formData.qualification_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, qualification_id: value })
                    }
                    placeholder="Select qualification"
                    displayKey="description"
                    valueKey="id"
                    popoverKey="qualification"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="current_reporting_to">Reporting To</Label>
                  <ComboBox
                    items={managers}
                    value={formData.current_reporting_to}
                    onValueChange={(value) =>
                      setFormData({ ...formData, current_reporting_to: value })
                    }
                    placeholder="Select manager"
                    displayKey="full_name"
                    valueKey="id"
                    popoverKey="reporting_to"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="joined_date">Joined Date</Label>
                  <Input
                    id="joined_date"
                    type="date"
                    className="w-full h-10 text-sm px-3"
                    value={formData.joined_date}
                    onChange={(e) =>
                      setFormData({ ...formData, joined_date: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="joined_date">Probation End Date</Label>
                  <Input
                    id="probation_end_date"
                    type="date"
                    className="w-full h-10 text-sm px-3"
                    value={formData.probation_end_date}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        probation_end_date: e.target.value,
                      })
                    }
                  />
                </div>

                {/* <div className="space-y-2">
                  <Label htmlFor="joined_date">Confirmed Date</Label>
                  <Input
                    id="confirmed_date"
                    type="date"
                    className="w-full h-10 text-sm px-3"
                    value={formData.confirmed_date}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        confirmed_date: e.target.value,
                      })
                    }
                  />
                </div> */}
                <div className="space-y-2">
                  <Label htmlFor="joined_date">Confirmed Date</Label>
                  <div className="flex items-center gap-3">
                    <Input
                      id="confirmed_date"
                      type="date"
                      className="w-36 h-10 text-sm px-3 flex-shrink-0"
                      value={formData.confirmed_date}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          confirmed_date: e.target.value,
                        })
                      }
                    />
                    <div className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-md border border-gray-300 bg-background px-3 shadow-sm">
                      <input
                        type="checkbox"
                        checked={formData.leave_calculation_entitlement === true}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            leave_calculation_earned: e.target.checked ? false : formData.leave_calculation_earned,
                            leave_calculation_entitlement: e.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-primary flex-shrink-0"
                      />
                      <span className="truncate text-sm">Calculate Leave Entitlement</span>
                    </div>
                  </div>
                </div>

                {/* <div className="space-y-2">
                  <Label htmlFor="joined_date">Resigned Date</Label>
                  <Input
                    id="resigned_date"
                    type="date"
                    className="w-full h-10 text-sm px-3"
                    value={formData.resigned_date}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        resigned_date: e.target.value,
                      })
                    }
                  />
                </div> */}
                <div className="space-y-2">
                  <Label htmlFor="resigned_date">Resigned Date</Label>
                  <div className="flex items-center gap-3">
                    <Input
                      id="resigned_date"
                      type="date"
                      className="w-36 h-10 text-sm px-3 flex-shrink-0"
                      value={formData.resigned_date}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          resigned_date: e.target.value,
                        })
                      }
                    />
                    <div
                      className="flex h-10 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md border border-gray-300 bg-white px-3 shadow-sm"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          leave_calculation_earned: !formData.leave_calculation_earned,
                          leave_calculation_entitlement: formData.leave_calculation_earned ? formData.leave_calculation_entitlement : false,
                        })
                      }
                    >
                      <input
                        type="checkbox"
                        checked={formData.leave_calculation_earned === true}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            leave_calculation_earned: e.target.checked,
                            leave_calculation_entitlement: e.target.checked ? false : formData.leave_calculation_entitlement,
                          })
                        }
                        className="h-4 w-4 accent-primary flex-shrink-0"
                      />
                      <span className="truncate text-sm text-black">Calculate Earned Leave</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="joined_date">Retired Date</Label>
                  <Input
                    id="retired_date"
                    type="date"
                    className="w-full h-10 text-sm px-3"
                    value={formData.retired_date}
                    onChange={(e) =>
                      setFormData({ ...formData, retired_date: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* Organization Information section divider */}
              <div className="flex items-center gap-4">
                <h3 className="text-sm font-medium text-muted-foreground whitespace-nowrap">
                  Organization Information
                </h3>
                <div className="h-px flex-1 bg-border" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="region_id">Region</Label>
                  <ComboBox
                    items={regions}
                    value={formData.region_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, region_id: value })
                    }
                    placeholder="Select region"
                    displayKey="name"
                    valueKey="id"
                    popoverKey="region"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="branch_id">Branch</Label>
                  <ComboBox
                    items={branches.filter(
                      (b) => b.region_id === formData.region_id
                    )}
                    value={formData.branch_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, branch_id: value })
                    }
                    placeholder={
                      !formData.region_id
                        ? 'Select region first'
                        : 'Select branch'
                    }
                    displayKey="name"
                    valueKey="id"
                    popoverKey="branch"
                    disabled={!formData.region_id}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="department_id">Department</Label>
                  <ComboBox
                    items={departments}
                    value={formData.department_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, department_id: value })
                    }
                    placeholder={
                      !formData.branch_id
                        ? 'Select branch first'
                        : 'Select department'
                    }
                    displayKey="name"
                    valueKey="id"
                    popoverKey="department"
                    disabled={!formData.branch_id}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="division_id">Division</Label>
                  <ComboBox
                    items={divisions}
                    value={formData.division_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, division_id: value })
                    }
                    placeholder={
                      !formData.branch_id
                        ? 'Select branch first'
                        : 'Select division'
                    }
                    displayKey="name"
                    valueKey="id"
                    popoverKey="division"
                    disabled={!formData.branch_id}
                  />
                </div>

                <div className="col-start-2 col-span-2 space-y-3">
                  <Label htmlFor="work_email">Work Email</Label>

                  <Input
                    id="work_email"
                    value={formData.work_email}
                    onChange={(e) =>
                      setFormData({ ...formData, work_email: e.target.value })
                    }
                    placeholder="Enter work email"
                  />
                </div>
              </div>

              {/* Statutory Information section divider */}
              <div className="flex items-center gap-4">
                <h3 className="text-sm font-medium text-muted-foreground whitespace-nowrap">
                  Statutory Information
                </h3>
                <div className="h-px flex-1 bg-border" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* EPF Number */}
                <div className="space-y-2">
                  <Label htmlFor="epf_no">EPF Number</Label>
                  <Input
                    id="epf_no"
                    value={formData.epf_no}
                    onChange={(e) =>
                      setFormData({ ...formData, epf_no: e.target.value })
                    }
                    placeholder="Enter EPF number"
                  />
                </div>

                {/* SOCSO Number */}
                <div className="space-y-2">
                  <Label htmlFor="socso_no">SOCSO Number</Label>
                  <Input
                    id="socso_no"
                    value={formData.socso_no}
                    onChange={(e) =>
                      setFormData({ ...formData, socso_no: e.target.value })
                    }
                    placeholder="Enter SOCSO number"
                  />
                </div>

                {/* Tax Number */}
                <div className="space-y-2">
                  <Label htmlFor="tax_no">Tax Number</Label>
                  <Input
                    id="tax_no"
                    value={formData.tax_no}
                    onChange={(e) =>
                      setFormData({ ...formData, tax_no: e.target.value })
                    }
                    placeholder="Enter tax number"
                  />
                </div>

                {/* Tabung Haji Number */}
                <div className="space-y-2">
                  <Label htmlFor="tabung_haji_no">Tabung Haji Number</Label>
                  <Input
                    id="tabung_haji_no"
                    value={formData.tabung_haji_no}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        tabung_haji_no: e.target.value,
                      })
                    }
                    placeholder="Enter Tabung Haji number"
                  />
                </div>

                {/* ASNB Number */}
                <div className="space-y-2">
                  <Label htmlFor="asnb_no">ASNB Number</Label>
                  <Input
                    id="asnb_no"
                    value={formData.asnb_no}
                    onChange={(e) =>
                      setFormData({ ...formData, asnb_no: e.target.value })
                    }
                    placeholder="Enter ASNB number"
                  />
                </div>

                {/* Leave Calculation Option */}
                {/* <div className="space-y-2">
                  <Label>Leave Calculation</Label>
                  <div className="flex flex-col gap-1">
                    <label className="flex items-center gap-2 cursor-pointer h-10">
                      <input
                        type="radio"
                        name="leave_calculation"
                        checked={formData.leave_calculation_earned === true}
                        onChange={() =>
                          setFormData({
                            ...formData,
                            leave_calculation_earned: true,
                            leave_calculation_entitlement: false,
                          })
                        }
                        className="h-4 w-4 accent-primary"
                      />
                      <span className="text-sm">Calculate/Re-calculate Earned Leave (Resignation)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="leave_calculation"
                        checked={formData.leave_calculation_entitlement === true}
                        onChange={() =>
                          setFormData({
                            ...formData,
                            leave_calculation_earned: false,
                            leave_calculation_entitlement: true,
                          })
                        }
                        className="h-4 w-4 accent-primary"
                      />
                      <span className="text-sm">Calculate/Re-calculate Leave Entitlement</span>
                    </label>
                  </div>
                </div>*/}
              </div> 



              {/* Leave Calculation Option */}
              {/* <div className="space-y-2 flex justify-center">
                  <div className="flex flex-col gap-2">
                    <Label>Leave Calculation</Label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="leave_calculation"
                        checked={formData.leave_calculation_earned === true}
                        onChange={() =>
                          setFormData({
                            ...formData,
                            leave_calculation_earned: true,
                            leave_calculation_entitlement: false,
                          })
                        }
                        className="h-4 w-4 accent-primary"
                      />
                      <span className="text-sm">Calculate/Re-calculate Earned Leave (Resignation)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="leave_calculation"
                        checked={formData.leave_calculation_entitlement === true}
                        onChange={() =>
                          setFormData({
                            ...formData,
                            leave_calculation_earned: false,
                            leave_calculation_entitlement: true,
                          })
                        }
                        className="h-4 w-4 accent-primary"
                      />
                      <span className="text-sm">Calculate/Re-calculate Leave Entitlement</span>
                    </label>
                  </div>
                </div> */}

              <div className="flex justify-end space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
