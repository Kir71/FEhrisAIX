'use client';

import type React from 'react';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useRefStore } from '@/lib/stores/ref';
import { toast } from 'sonner';
import { useEducationStore } from '@/lib/stores/hr/education';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function NewEducationPage() {
  const params = useParams();
  const router = useRouter();
  const { createEducationHistory } = useEducationStore();
  const { countries, qualifications, getFnCountries, getFnQualifications } =
    useRefStore();
  const [submitting, setSubmitting] = useState(false);
  const qualificationRef = useRef<HTMLSelectElement>(null);
  const countryRequiredRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    institution_name: '',
    country_id: '',
    qualification_id: '',
    field_of_study: '',
    start_date: '',
    end_date: '',
    status: '',
    grade_type: '',
    grade_value: '',
  });

  useEffect(() => {
    getFnCountries();
    getFnQualifications();
  }, [getFnCountries, getFnQualifications]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;

    if (qualificationRef.current) {
      qualificationRef.current.setCustomValidity(
        formData.qualification_id ? '' : 'Please fill out this field.'
      );
    }
    if (countryRequiredRef.current) {
      countryRequiredRef.current.setCustomValidity(
        formData.country_id ? '' : 'Please fill out this field.'
      );
    }

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        institution_name: formData.institution_name,
        country_id: Number(formData.country_id),
        qualification_id: Number(formData.qualification_id),
        field_of_study: formData.field_of_study,
        start_date: formData.start_date,
        end_date: formData.end_date,
        status: formData.status,
        grade_type: formData.grade_type,
        grade_value: formData.grade_value,
      };

      const response = await createEducationHistory(Number(params.id), payload);

      if (response.ok) {
        toast.success('Success', {
          description: 'Education history has been added successfully.',
        });
        router.push(`/admin/employee/${params.id}?tab=education`);
      } else {
        toast.error('Creation Failed', {
          description:
            response.data?.message || 'Failed to add education history.',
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
              <h1 className="text-2xl font-semibold">Add Education History</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle>Education Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="institution_name">Institution Name <span className="text-red-500">*</span></Label>
                  <Input
                    id="institution_name"
                    value={formData.institution_name}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        institution_name: e.target.value,
                      })
                    }
                    placeholder="Enter institution name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="country_id">Country <span className="text-red-500">*</span></Label>
                  <Select
                    value={formData.country_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, country_id: value })
                    }
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select country" />
                    </SelectTrigger>
                    <SelectContent>
                      {countries.map((country) => (
                        <SelectItem
                          key={country.id}
                          value={country.id.toString()}
                        >
                          {country.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <input
                    ref={countryRequiredRef}
                    tabIndex={-1}
                    autoComplete="off"
                    className="sr-only pointer-events-none absolute"
                    value={formData.country_id}
                    onChange={() => {}}
                    required
                    aria-hidden="true"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="qualification_id">Qualification <span className="text-red-500">*</span></Label>
                  <select
                    id="qualification_id"
                    ref={qualificationRef}
                    value={formData.qualification_id}
                    onChange={(e) =>
                      setFormData({ ...formData, qualification_id: e.target.value })
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    required
                  >
                    <option value="">Select qualification</option>
                    {qualifications.map((qual) => (
                      <option key={qual.id} value={qual.id.toString()}>
                        {qual.description}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="field_of_study">Field of Study <span className="text-red-500">*</span></Label>
                  <Input
                    id="field_of_study"
                    value={formData.field_of_study}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        field_of_study: e.target.value,
                      })
                    }
                    placeholder="Enter field of study"
                    required
                  />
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
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="end_date">End Date <span className="text-red-500">*</span></Label>
                  <Input
                    id="end_date"
                    type="date"
                    value={formData.end_date}
                    onChange={(e) =>
                      setFormData({ ...formData, end_date: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status <span className="text-red-500">*</span></Label>
                  <select
                    id="status"
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    required
                  >
                    <option value="">Select status</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="INCOMPLETE">Incomplete</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="grade_type">Grade Type <span className="text-red-500">*</span></Label>
                  <select
                    id="grade_type"
                    value={formData.grade_type}
                    onChange={(e) =>
                      setFormData({ ...formData, grade_type: e.target.value })
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    required
                  >
                    <option value="">Select grade type</option>
                    <option value="GPA">GPA</option>
                    <option value="CGPA">CGPA</option>
                    <option value="Percentage">Percentage</option>
                    <option value="Grade">Grade</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="grade_value">Grade Value</Label>
                  <Input
                    id="grade_value"
                    value={formData.grade_value}
                    onChange={(e) =>
                      setFormData({ ...formData, grade_value: e.target.value })
                    }
                    placeholder="Enter grade value"
                  />
                </div>
              </div>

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
                      Adding...
                    </>
                  ) : (
                    'Add Education History'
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
