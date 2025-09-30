'use client';

import type React from 'react';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import { toast } from 'sonner';

export default function EditAddressPage() {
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
    address: '',
    postal: '',
    city_id: '',
    state_id: '',
    country_id: '',
    mobile_no: '',
    house_tel_no: '',
    personal_email: '',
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
        address: personal.address || '',
        postal: personal.postal || '',
        city_id: personal.city_id?.toString() || '',
        state_id: personal.state_id?.toString() || '',
        country_id: personal.country_id?.toString() || '',
        mobile_no: personal.mobile_no || '',
        house_tel_no: personal.house_tel_no || '',
        personal_email: personal.personal_email || '',
      });
    }
  }, [completeProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const payload = {
        address: formData.address,
        postal: formData.postal,
        city_id: formData.city_id ? Number(formData.city_id) : null,
        state_id: formData.state_id ? Number(formData.state_id) : null,
        country_id: formData.country_id ? Number(formData.country_id) : null,
        mobile_no: formData.mobile_no,
        house_tel_no: formData.house_tel_no,
        personal_email: formData.personal_email,
      };

      const response = await updateEmployeePersonal(Number(params.id), payload);

      if (response.ok) {
        toast.success('Success', {
          description: 'Address information has been updated successfully.',
        });
        router.push(`/employee/${params.id}`);
      } else {
        toast.error('Update Failed', {
          description:
            response.data?.message || 'Failed to update address information.',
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
              <h1 className="text-2xl font-semibold">Edit Address</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle>Address Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="address">Residential Address</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  placeholder="Enter residential address"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="postal">Postal Code</Label>
                  <Input
                    id="postal"
                    value={formData.postal}
                    onChange={(e) =>
                      setFormData({ ...formData, postal: e.target.value })
                    }
                    placeholder="Enter postal code"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city_id">City</Label>
                  <Input
                    id="city_id"
                    value={formData.city_id}
                    onChange={(e) =>
                      setFormData({ ...formData, city_id: e.target.value })
                    }
                    placeholder="Enter city ID"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="state_id">State</Label>
                  <Input
                    id="state_id"
                    value={formData.state_id}
                    onChange={(e) =>
                      setFormData({ ...formData, state_id: e.target.value })
                    }
                    placeholder="Enter state ID"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="country_id">Country</Label>
                  <Input
                    id="country_id"
                    value={formData.country_id}
                    onChange={(e) =>
                      setFormData({ ...formData, country_id: e.target.value })
                    }
                    placeholder="Enter country ID"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mobile_no">Mobile Number</Label>
                  <Input
                    id="mobile_no"
                    value={formData.mobile_no}
                    onChange={(e) =>
                      setFormData({ ...formData, mobile_no: e.target.value })
                    }
                    placeholder="Enter mobile number"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="house_tel_no">Home Phone</Label>
                  <Input
                    id="house_tel_no"
                    value={formData.house_tel_no}
                    onChange={(e) =>
                      setFormData({ ...formData, house_tel_no: e.target.value })
                    }
                    placeholder="Enter home phone"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="personal_email">Personal Email</Label>
                  <Input
                    id="personal_email"
                    type="email"
                    value={formData.personal_email}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        personal_email: e.target.value,
                      })
                    }
                    placeholder="Enter personal email"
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
