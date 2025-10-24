'use client';

import type React from 'react';

import { useEffect, useState } from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import { toast } from 'sonner';

export default function EditEmergencyContactPage() {
  const params = useParams();
  const router = useRouter();
  const pathName = usePathname();
  const [urlPrefix, setUrlPrefix] = useState('');
  const {
    getEmployeeCompleteProfile,
    updateEmergencyContact,
    completeProfile,
    loading,
  } = useEmployeeStore();
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    contact_name: '',
    relationship: '',
    contact_no: '',
    email: '',
    address: '',
    is_primary: false,
  });

  const [contactId, setContactId] = useState<number | null>(null);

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
    if (
      completeProfile?.emergencyContacts &&
      completeProfile.emergencyContacts.length > 0
    ) {
      // Get the primary contact or the first contact
      const primaryContact =
        completeProfile.emergencyContacts.find((c) => c.is_primary) ||
        completeProfile.emergencyContacts[0];
      setContactId(primaryContact.id);
      setFormData({
        contact_name: primaryContact.contact_name || '',
        relationship: primaryContact.relationship || '',
        contact_no: primaryContact.contact_no || '',
        email: primaryContact.email || '',
        address: primaryContact.address || '',
        is_primary: primaryContact.is_primary,
      });
    }
  }, [completeProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!contactId) {
      toast.error('Error', {
        description: 'No emergency contact found to update.',
      });
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        contact_name: formData.contact_name,
        relationship: formData.relationship,
        contact_no: formData.contact_no,
        email: formData.email,
        address: formData.address,
        is_primary: formData.is_primary,
      };

      const response = await updateEmergencyContact(
        Number(params.id),
        contactId,
        payload
      );

      if (response.ok) {
        toast.success('Success', {
          description: 'Emergency contact has been updated successfully.',
        });
        router.push(`${urlPrefix}/employee/${params.id}?tab=personal`);
      } else {
        toast.error('Update Failed', {
          description:
            response.data?.message || 'Failed to update emergency contact.',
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
              <h1 className="text-2xl font-semibold">Edit Emergency Contact</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle>Emergency Contact Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="contact_name">Contact Name</Label>
                  <Input
                    id="contact_name"
                    value={formData.contact_name}
                    onChange={(e) =>
                      setFormData({ ...formData, contact_name: e.target.value })
                    }
                    placeholder="Enter contact name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="relationship">Relationship</Label>
                  <Input
                    id="relationship"
                    value={formData.relationship}
                    onChange={(e) =>
                      setFormData({ ...formData, relationship: e.target.value })
                    }
                    placeholder="Enter relationship"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact_no">Phone Number</Label>
                  <Input
                    id="contact_no"
                    value={formData.contact_no}
                    onChange={(e) =>
                      setFormData({ ...formData, contact_no: e.target.value })
                    }
                    placeholder="Enter phone number"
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
                    placeholder="Enter email"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    placeholder="Enter address"
                    rows={3}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_primary"
                    checked={formData.is_primary}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        is_primary: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="is_primary" className="cursor-pointer">
                    Set as primary contact
                  </Label>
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
