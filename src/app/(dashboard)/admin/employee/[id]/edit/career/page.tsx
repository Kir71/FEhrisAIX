'use client';

import type React from 'react';

import { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useRefStore } from '@/lib/stores/ref';
import { toast } from 'sonner';
import { useCareerStore } from '@/lib/stores/hr/career';
import { useCompanyStore } from '@/lib/stores/hr/company';
import { useWorkModelStore } from '@/lib/stores/hr/work-models';
import { useDepartmentStore } from '@/lib/stores/hr/department';
import { useDivisionStore } from '@/lib/stores/hr/division';
import { useBranchStore } from '@/lib/stores/hr/branch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

export default function EditCareerHistoryPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const careerId = searchParams.get('id');
  const { getCareerHistoryById, updateCareerHistory, selectedCareer, loading } =
    useCareerStore();
  const { jobTitles, employmentTypes, getFnJobTitles, getFnEmploymentTypes } =
    useRefStore();
  const { companies, getAllCompanies } = useCompanyStore();
  const { workModels, getAllWorkModels } = useWorkModelStore();
  const { departments, getAllDepartments } = useDepartmentStore();
  const { divisions, getAllDivisions } = useDivisionStore();
  const { branches, getAllBranches } = useBranchStore();
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    is_internal: true,
    company_id: '',
    external_company_name: '',
    job_title_id: '',
    custom_job_title: '',
    employment_type_id: '',
    work_model_id: '',
    department_id: '',
    department_external: '',
    division_id: '',
    division_external: '',
    branch_id: '',
    branch_external: '',
    start_salary: '',
    end_salary: '',
    start_date: '',
    end_date: '',
    is_current: false,
    responsibilities: '',
    achievements: '',
    reason_for_leaving: '',
  });

  useEffect(() => {
    if (careerId) {
      getCareerHistoryById(Number(careerId));
    }
    getFnJobTitles();
    getFnEmploymentTypes();
    getAllCompanies();
    getAllWorkModels();
    getAllDepartments();
    getAllDivisions();
    getAllBranches();
  }, [
    careerId,
    getCareerHistoryById,
    getFnJobTitles,
    getFnEmploymentTypes,
    getAllCompanies,
    getAllWorkModels,
    getAllDepartments,
    getAllDivisions,
    getAllBranches,
  ]);

  useEffect(() => {
    if (selectedCareer) {
      setFormData({
        is_internal: selectedCareer.is_internal,
        company_id: selectedCareer.company_id?.toString() || '',
        external_company_name: selectedCareer.external_company_name || '',
        job_title_id: selectedCareer.job_title_id?.toString() || '',
        custom_job_title: selectedCareer.custom_job_title || '',
        employment_type_id: selectedCareer.employment_type_id?.toString() || '',
        work_model_id: selectedCareer.work_model_id?.toString() || '',
        department_id: selectedCareer.department_id?.toString() || '',
        department_external: selectedCareer.department_external || '',
        division_id: selectedCareer.division_id?.toString() || '',
        division_external:
          selectedCareer.division_external ||
          selectedCareer.dvision_external ||
          '',
        branch_id: selectedCareer.branch_id?.toString() || '',
        branch_external: selectedCareer.branch_external || '',
        start_salary: selectedCareer.start_salary
          ? (Number(selectedCareer.start_salary) / 100).toLocaleString('en-MY', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })
          : '',
        end_salary: selectedCareer.end_salary
          ? (Number(selectedCareer.end_salary) / 100).toLocaleString('en-MY', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })
          : '',
        start_date: selectedCareer.start_date
          ? selectedCareer.start_date.split('T')[0]
          : '',
        end_date: selectedCareer.end_date
          ? selectedCareer.end_date.split('T')[0]
          : '',
        is_current: selectedCareer.is_current,
        responsibilities: selectedCareer.responsibilities || '',
        achievements: selectedCareer.achievements || '',
        reason_for_leaving: selectedCareer.reason_for_leaving || '',
      });
    }
  }, [selectedCareer]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const payload: any = {
        is_internal: formData.is_internal,
        employment_type_id: formData.employment_type_id
          ? Number(formData.employment_type_id)
          : null,
        work_model_id: formData.work_model_id
          ? Number(formData.work_model_id)
          : null,
        start_salary: formData.start_salary
          ? Math.round(Number(formData.start_salary.replace(/[^0-9.]/g, '')) * 100)
          : null,
        end_salary: formData.end_salary
          ? Math.round(Number(formData.end_salary.replace(/[^0-9.]/g, '')) * 100)
          : null,
        start_date: formData.start_date,
        end_date: formData.end_date || null,
        is_current: formData.is_current,
        responsibilities: formData.responsibilities,
        achievements: formData.achievements,
        reason_for_leaving: formData.reason_for_leaving || null,
      };

      if (formData.is_internal) {
        payload.company_id = formData.company_id
          ? Number(formData.company_id)
          : null;
        payload.job_title_id = formData.job_title_id
          ? Number(formData.job_title_id)
          : null;
        payload.department_id = formData.department_id
          ? Number(formData.department_id)
          : null;
        payload.division_id = formData.division_id
          ? Number(formData.division_id)
          : null;
        payload.branch_id = formData.branch_id
          ? Number(formData.branch_id)
          : null;
        payload.department_external = null;
        payload.division_external = null;
        payload.branch_external = null;
      } else {
        payload.external_company_name = formData.external_company_name;
        payload.custom_job_title = formData.custom_job_title;
        payload.department_external = formData.department_external || null;
        payload.division_external = formData.division_external || null;
        payload.branch_external = formData.branch_external || null;
        payload.department_id = null;
        payload.division_id = null;
        payload.branch_id = null;
      }

      const response = await updateCareerHistory(Number(careerId), payload);

      if (response.ok) {
        toast.success('Success', {
          description: 'Career history has been updated successfully.',
        });
        router.push(`/admin/employee/${params.id}?tab=career`);
      } else {
        toast.error('Update Failed', {
          description:
            response.data?.message || 'Failed to update career history.',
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

  if (loading && !selectedCareer) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading career information...</p>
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
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle>Career History Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Position Type */}
              <div className="space-y-2">
                <Label>Position Type</Label>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="internal"
                      checked={formData.is_internal}
                      onCheckedChange={(checked) =>
                        setFormData({
                          ...formData,
                          is_internal: checked as boolean,
                        })
                      }
                    />
                    <Label
                      htmlFor="internal"
                      className="font-normal cursor-pointer"
                    >
                      Internal Position
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="external"
                      checked={!formData.is_internal}
                      onCheckedChange={(checked) =>
                        setFormData({
                          ...formData,
                          is_internal: !(checked as boolean),
                        })
                      }
                    />
                    <Label
                      htmlFor="external"
                      className="font-normal cursor-pointer"
                    >
                      External Position
                    </Label>
                  </div>
                </div>
              </div>

              {/* Internal Position Fields */}
              {formData.is_internal ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="company_id">Company <span className="text-red-500">*</span></Label>
                      <Select
                        value={formData.company_id}
                        onValueChange={(value) =>
                          setFormData({ ...formData, company_id: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select company" />
                        </SelectTrigger>
                        <SelectContent>
                          {companies.map((company) => (
                            <SelectItem
                              key={company.id}
                              value={company.id.toString()}
                            >
                              {company.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="job_title_id">Job Title <span className="text-red-500">*</span></Label>
                      <Select
                        value={formData.job_title_id}
                        onValueChange={(value) =>
                          setFormData({ ...formData, job_title_id: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select job title" />
                        </SelectTrigger>
                        <SelectContent>
                          {jobTitles.map((title) => (
                            <SelectItem
                              key={title.id}
                              value={title.id.toString()}
                            >
                              {title.description}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="department_id">Department</Label>
                      <Select
                        value={formData.department_id}
                        onValueChange={(value) =>
                          setFormData({ ...formData, department_id: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select department" />
                        </SelectTrigger>
                        <SelectContent>
                          {departments.map((dept) => (
                            <SelectItem
                              key={dept.id}
                              value={dept.id.toString()}
                            >
                              {dept.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="division_id">Division</Label>
                      <Select
                        value={formData.division_id}
                        onValueChange={(value) =>
                          setFormData({ ...formData, division_id: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select division" />
                        </SelectTrigger>
                        <SelectContent>
                          {divisions.map((div) => (
                            <SelectItem key={div.id} value={div.id.toString()}>
                              {div.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="branch_id">Branch</Label>
                      <Select
                        value={formData.branch_id}
                        onValueChange={(value) =>
                          setFormData({ ...formData, branch_id: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select branch" />
                        </SelectTrigger>
                        <SelectContent>
                          {branches.map((branch) => (
                            <SelectItem
                              key={branch.id}
                              value={branch.id.toString()}
                            >
                              {branch.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {/* Start Salary */}
                    <div className="space-y-2">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <Label htmlFor="start_salary" className="text-xs ">
                            Start Salary (When Joined)
                          </Label>
                          <Input
                            id="start_salary"
                            value={formData.start_salary}
                            onChange={(e) => {
                              const raw = e.target.value.replace(/[^0-9.]/g, '');
                              setFormData({ ...formData, start_salary: raw });
                            }}
                            onBlur={(e) => {
                              const raw = e.target.value.replace(/[^0-9.]/g, '');
                              const formatted = raw ? Number(raw).toLocaleString('en-MY', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              }) : '';
                              setFormData({ ...formData, start_salary: formatted });
                            }}
                            placeholder="Enter your start salary"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="end_salary" className="text-xs ">
                            End Salary (When Resigned)
                          </Label>
                          <Input
                            id="end_salary"
                            value={formData.end_salary}
                            onChange={(e) => {
                              const raw = e.target.value.replace(/[^0-9.]/g, '');
                              setFormData({ ...formData, end_salary: raw });
                            }}
                            onBlur={(e) => {
                              const raw = e.target.value.replace(/[^0-9.]/g, '');
                              const formatted = raw ? Number(raw).toLocaleString('en-MY', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              }) : '';
                              setFormData({ ...formData, end_salary: formatted });
                            }}
                            placeholder="Enter your end salary"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* External Position Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="external_company_name">
                        Company Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="external_company_name"
                        value={formData.external_company_name}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            external_company_name: e.target.value,
                          })
                        }
                        placeholder="Enter company name"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="custom_job_title">Job Title <span className="text-red-500">*</span></Label>
                      <Input
                        id="custom_job_title"
                        value={formData.custom_job_title}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            custom_job_title: e.target.value,
                          })
                        }
                        placeholder="Enter job title"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="department_external">Department</Label>
                      <Input
                        id="department_external"
                        value={formData.department_external}
                        onChange={(e) =>
                          setFormData({ ...formData, department_external: e.target.value, department_id: "" }) // clear the other
                        }
                        placeholder="Enter department"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="division_external">Division</Label>
                      <Input
                        id="division_external"
                        value={formData.division_external}
                        onChange={(e) =>
                          setFormData({ ...formData, division_external: e.target.value, division_id: "" }) // clear the other
                        }
                        placeholder="Enter division"
                      />
                    </div>

                     <div className="space-y-2">
                      <Label htmlFor="branch_external">Branch</Label>
                      <Input
                        id="branch_external"
                        value={formData.branch_external}
                        onChange={(e) =>
                          setFormData({ ...formData, branch_external: e.target.value, branch_id: "" }) // clear the other
                        }
                        placeholder="Enter branch"
                      />
                    </div>

                    {/* Start Salary */}
                    <div className="space-y-2">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <Label htmlFor="start_salary" className="text-xs ">
                            Start Salary (When Joined)
                          </Label>
                          <Input
                            id="start_salary"
                            value={formData.start_salary}
                            onChange={(e) => {
                              const raw = e.target.value.replace(/[^0-9.]/g, '');
                              setFormData({ ...formData, start_salary: raw });
                            }}
                            onBlur={(e) => {
                              const raw = e.target.value.replace(/[^0-9.]/g, '');
                              const formatted = raw ? Number(raw).toLocaleString('en-MY', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              }) : '';
                              setFormData({ ...formData, start_salary: formatted });
                            }}
                            placeholder="Enter your start salary"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="end_salary" className="text-xs ">
                            End Salary (When Resigned)
                          </Label>
                          <Input
                            id="end_salary"
                            value={formData.end_salary}
                            onChange={(e) => {
                              const raw = e.target.value.replace(/[^0-9.]/g, '');
                              setFormData({ ...formData, end_salary: raw });
                            }}
                            onBlur={(e) => {
                              const raw = e.target.value.replace(/[^0-9.]/g, '');
                              const formatted = raw ? Number(raw).toLocaleString('en-MY', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              }) : '';
                              setFormData({ ...formData, end_salary: formatted });
                            }}
                            placeholder="Enter your end salary"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Start Salary */}
                    {/* <div className="space-y-2">
                      <Label htmlFor="start_salary">Start Salary</Label>
                      <Input
                        id="start_salary"
                        value={formData.start_salary}
                        onChange={(e) =>
                          setFormData({ ...formData, start_salary: e.target.value })
                        }
                        placeholder="Enter your start salary"
                      />
                    </div> */}

                    {/* End Salary */}
                    {/* <div className="space-y-2">
                      <Label htmlFor="end_salary">End Salary</Label>
                      <Input
                        id="end_salary"
                        value={formData.end_salary}
                        onChange={(e) =>
                          setFormData({ ...formData, end_salary: e.target.value })
                        }
                        placeholder="Enter your end salary"
                      />
                    </div> */}
                  </div>
                </>
              )}

              {/* Common Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="employment_type_id">Employment Type</Label>
                  <Select
                    value={formData.employment_type_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, employment_type_id: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select employment type" />
                    </SelectTrigger>
                    <SelectContent>
                      {employmentTypes.map((type) => (
                        <SelectItem key={type.id} value={type.id.toString()}>
                          {type.description}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="work_model_id">Work Model</Label>
                  <Select
                    value={formData.work_model_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, work_model_id: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select work model" />
                    </SelectTrigger>
                    <SelectContent>
                      {workModels.map((model) => (
                        <SelectItem key={model.id} value={model.id.toString()}>
                          {model.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="start_date">Start Date <span className="text-red-500">*</span></Label>
                  <Input
                    id="start_date"
                    type="date"
                    value={formData.start_date}
                    onChange={(e) =>
                      setFormData({ ...formData, start_date: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="end_date">End Date </Label>
                  <Input
                    id="end_date"
                    type="date"
                    value={formData.end_date}
                    onChange={(e) =>
                      setFormData({ ...formData, end_date: e.target.value })
                    }
                    disabled={formData.is_current}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="is_current"
                  checked={formData.is_current}
                  onCheckedChange={(checked) => {
                    setFormData({
                      ...formData,
                      is_current: checked as boolean,
                      end_date: checked ? '' : formData.end_date,
                    });
                  }}
                />
                <Label
                  htmlFor="is_current"
                  className="font-normal cursor-pointer"
                >
                  This is my current position
                </Label>
              </div>

              <div className="space-y-2">
                <Label htmlFor="responsibilities">Responsibilities</Label>
                <Textarea
                  id="responsibilities"
                  value={formData.responsibilities}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      responsibilities: e.target.value,
                    })
                  }
                  placeholder="Describe your responsibilities..."
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="achievements">Achievements</Label>
                <Textarea
                  id="achievements"
                  value={formData.achievements}
                  onChange={(e) =>
                    setFormData({ ...formData, achievements: e.target.value })
                  }
                  placeholder="Describe your achievements..."
                  rows={4}
                />
              </div>

              {!formData.is_current && (
                <div className="space-y-2">
                  <Label htmlFor="reason_for_leaving">Reason for Leaving</Label>
                  <Textarea
                    id="reason_for_leaving"
                    value={formData.reason_for_leaving}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        reason_for_leaving: e.target.value,
                      })
                    }
                    placeholder="Reason for leaving..."
                    rows={3}
                  />
                </div>
              )}

              <div className="flex justify-end space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    'Update Career History'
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
