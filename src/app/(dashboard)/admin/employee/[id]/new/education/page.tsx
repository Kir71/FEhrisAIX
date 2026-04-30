'use client';

import type React from 'react';

import { useEffect, useState } from 'react';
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
                </div>

                <div className="space-y-2">
                  <Label htmlFor="qualification_id">Qualification <span className="text-red-500">*</span></Label>
                  <Select
                    value={formData.qualification_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, qualification_id: value })
                    }
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select qualification" />
                    </SelectTrigger>
                    <SelectContent>
                      {qualifications.map((qual) => (
                        <SelectItem key={qual.id} value={qual.id.toString()}>
                          {qual.description}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) =>
                      setFormData({ ...formData, status: value })
                    }
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="COMPLETED">Completed</SelectItem>
                      <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                      <SelectItem value="INCOMPLETE">Incomplete</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="grade_type">Grade Type</Label>
                  <Select
                    value={formData.grade_type}
                    onValueChange={(value) =>
                      setFormData({ ...formData, grade_type: value })
                    }
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select grade type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GPA">GPA</SelectItem>
                      <SelectItem value="CGPA">CGPA</SelectItem>
                      <SelectItem value="Percentage">Percentage</SelectItem>
                      <SelectItem value="Grade">Grade</SelectItem>
                    </SelectContent>
                  </Select>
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
