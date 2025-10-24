'use client';

import type React from 'react';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import { toast } from 'sonner';

export default function EditSpouseInformationPage() {
  const params = useParams();
  const router = useRouter();
  const {
    getEmployeeCompleteProfile,
    updateEmployeePersonal,
    completeProfile,
    loading,
  } = useEmployeeStore();
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    spouse_name: '',
    spouse_contact_no: '',
  });

  useEffect(() => {
    if (params.id) {
      getEmployeeCompleteProfile(Number(params.id));
    }
  }, [params.id, getEmployeeCompleteProfile]);

  useEffect(() => {
    if (completeProfile?.personalInfo) {
      const personal = completeProfile.personalInfo;
      setFormData({
        spouse_name: personal.spouse_name || '',
        spouse_contact_no: personal.spouse_contact_no || '',
      });
    }
  }, [completeProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const payload = {
        spouse_name: formData.spouse_name,
        spouse_contact_no: formData.spouse_contact_no,
      };

      const response = await updateEmployeePersonal(Number(params.id), payload);

      if (response.ok) {
        toast.success('Success', {
          description: 'Spouse information has been updated successfully.',
        });
        router.push(`/employee/${params.id}?tab=personal`);
      } else {
        toast.error('Update Failed', {
          description:
            response.data?.message || 'Failed to update spouse information.',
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
                Edit Spouse Information
              </h1>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle>Spouse Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="spouse_name">Spouse Name</Label>
                  <Input
                    id="spouse_name"
                    value={formData.spouse_name}
                    onChange={(e) =>
                      setFormData({ ...formData, spouse_name: e.target.value })
                    }
                    placeholder="Enter spouse name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="spouse_contact_no">
                    Spouse Contact Number
                  </Label>
                  <Input
                    id="spouse_contact_no"
                    value={formData.spouse_contact_no}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        spouse_contact_no: e.target.value,
                      })
                    }
                    placeholder="Enter spouse contact number"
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
