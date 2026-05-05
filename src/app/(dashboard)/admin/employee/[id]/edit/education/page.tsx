'use client';

import type React from 'react';

import { useEffect, useState } from 'react';
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useRefStore } from '@/lib/stores/ref';
import { toast } from 'sonner';
import { useEducationStore } from '@/lib/stores/hr/education';

export default function EditEducationPage() {
  const [urlPrefix, setUrlPrefix] = useState('');
  const pathName = usePathname();
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const educationId = searchParams.get('id');
  const {
    getEducationHistoryById,
    updateEducationHistory,
    selectedEducation,
    loading,
  } = useEducationStore();
  const { countries, qualifications, getFnCountries, getFnQualifications } =
    useRefStore();
  const [submitting, setSubmitting] = useState(false);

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
    const prefix = pathName.split('/')[1];
    setUrlPrefix(`/${prefix}`);
  }, [pathName]);

  useEffect(() => {
    if (educationId) {
      getEducationHistoryById(Number(educationId));
    }
    getFnCountries();
    getFnQualifications();
  }, [
    educationId,
    getEducationHistoryById,
    getFnCountries,
    getFnQualifications,
  ]);

  useEffect(() => {
    if (selectedEducation) {
      setFormData({
        institution_name: selectedEducation.institution_name || '',
        country_id: selectedEducation.country_id?.toString() || '',
        qualification_id: selectedEducation.qualification_id?.toString() || '',
        field_of_study: selectedEducation.field_of_study || '',
        start_date: selectedEducation.start_date
          ? selectedEducation.start_date.split('T')[0]
          : '',
        end_date: selectedEducation.end_date
          ? selectedEducation.end_date.split('T')[0]
          : '',
        status: selectedEducation.status || '',
        grade_type: selectedEducation.grade_type || '',
        grade_value: selectedEducation.grade_value || '',
      });
    }
  }, [selectedEducation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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

      const response = await updateEducationHistory(
        Number(educationId),
        payload
      );

      if (response.ok) {
        toast.success('Success', {
          description: 'Education history has been updated successfully.',
        });
        router.push(`${urlPrefix}/employee/${params.id}?tab=education`);
      } else {
        toast.error('Update Failed', {
          description:
            response.data?.message || 'Failed to update education history.',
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

  if (loading && !selectedEducation) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">
            Loading education information...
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
              <h1 className="text-2xl font-semibold">Edit Education History</h1>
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                  <select
                    id="country_id"
                    value={formData.country_id}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        country_id: e.target.value,
                      })
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    required
                  >
                    <option value="">Select a country </option>
                    {countries.map((country) => (
                      <option key={country.id} value={country.id}>
                        {country.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="qualification_id">Qualification <span className="text-red-500">*</span></Label>
                  <select
                    id="qualification_id"
                    value={formData.qualification_id}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        qualification_id: e.target.value,
                      })
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    required
                  >
                    <option value="">Select a qualification</option>
                    {qualifications.map((qualification) => (
                      <option key={qualification.id} value={qualification.id}>
                        {qualification.description} ({qualification.level})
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
