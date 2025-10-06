'use client';

import type React from 'react';

import { useEffect, useState } from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import { toast } from 'sonner';

export default function EditEmploymentInformationPage() {
  const params = useParams();
  const pathName = usePathname();
  const [urlPrefix, setUrlPrefix] = useState('');
  const router = useRouter();
  const {
    getEmployeeCompleteProfile,
    updateEmployee,
    completeProfile,
    loading,
  } = useEmployeeStore();
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    employee_no: '',
    employee_status: '',
    joined_date: '',
    confirmed_date: '',
    probation_end_date: '',
    resigned_date: '',
    retired_date: '',
  });

  useEffect(() => {
    const prefix = pathName.split('/')[1];
    setUrlPrefix(`/${prefix}`);
  }, [pathName]);

  useEffect(() => {
    if (params.id) {
      getEmployeeCompleteProfile(Number(params.id));
    }
  }, [params.id, getEmployeeCompleteProfile]);

  useEffect(() => {
    if (completeProfile?.basicInfo) {
      const basic = completeProfile.basicInfo;
      setFormData({
        employee_no: basic.employee_no || '',
        employee_status: basic.employee_status ? 'true' : 'false',
        joined_date: basic.joined_date ? basic.joined_date.split('T')[0] : '',
        confirmed_date: basic.confirmed_date
          ? basic.confirmed_date.split('T')[0]
          : '',
        probation_end_date: basic.probation_end_date
          ? basic.probation_end_date.split('T')[0]
          : '',
        resigned_date: basic.resigned_date
          ? basic.resigned_date.split('T')[0]
          : '',
        retired_date: basic.retired_date
          ? basic.retired_date.split('T')[0]
          : '',
      });
    }
  }, [completeProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const payload = {
        employee_no: formData.employee_no,
        employee_status: formData.employee_status === 'true',
        joined_date: formData.joined_date,
        confirmed_date: formData.confirmed_date || null,
        probation_end_date: formData.probation_end_date || null,
        resigned_date: formData.resigned_date || null,
        retired_date: formData.retired_date || null,
      };

      const response = await updateEmployee(Number(params.id), payload);

      if (response.ok) {
        toast.success('Success', {
          description: 'Employment information has been updated successfully.',
        });
        router.push(`${urlPrefix}/employee/${params.id}`);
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="employee_no">Employee Number</Label>
                  <Input
                    id="employee_no"
                    value={formData.employee_no}
                    onChange={(e) =>
                      setFormData({ ...formData, employee_no: e.target.value })
                    }
                    placeholder="Enter employee number"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="employee_status">Employment Status</Label>
                  <Select
                    value={formData.employee_status}
                    onValueChange={(value) =>
                      setFormData({ ...formData, employee_status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">Active</SelectItem>
                      <SelectItem value="false">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="joined_date">Joined Date</Label>
                  <Input
                    id="joined_date"
                    type="date"
                    value={formData.joined_date}
                    onChange={(e) =>
                      setFormData({ ...formData, joined_date: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmed_date">Confirmed Date</Label>
                  <Input
                    id="confirmed_date"
                    type="date"
                    value={formData.confirmed_date}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        confirmed_date: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="probation_end_date">Probation End Date</Label>
                  <Input
                    id="probation_end_date"
                    type="date"
                    value={formData.probation_end_date}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        probation_end_date: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="resigned_date">Resigned Date</Label>
                  <Input
                    id="resigned_date"
                    type="date"
                    value={formData.resigned_date}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        resigned_date: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="retired_date">Retired Date</Label>
                  <Input
                    id="retired_date"
                    type="date"
                    value={formData.retired_date}
                    onChange={(e) =>
                      setFormData({ ...formData, retired_date: e.target.value })
                    }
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
