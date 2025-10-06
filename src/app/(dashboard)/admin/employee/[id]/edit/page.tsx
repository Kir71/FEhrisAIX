'use client';

import type React from 'react';

import { useEffect, useState } from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Save } from 'lucide-react';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import { toast } from 'sonner';

export default function EmployeeEditPage() {
  const params = useParams();
  const router = useRouter();
  const pathName = usePathname();
  const [urlPrefix, setUrlPrefix] = useState('');
  const {
    getEmployeeCompleteProfile,
    updateEmployeePersonal,
    updateEmergencyContact,
    completeProfile,
    loading,
  } = useEmployeeStore();

  const [personalFormData, setPersonalFormData] = useState({
    house_tel_no: '',
    mobile_no: '',
    personal_email: '',
    address: '',
    postal: '',
    city_id: 0,
    state_id: 0,
    country_id: 0,
    dob: '',
    gender_id: 0,
    nric_no: '',
    race_id: 0,
    religion_id: 0,
    marital_status_id: 0,
    no_of_children: 0,
    spouse_name: '',
    spouse_contact_no: '',
    img_url: '',
  });

  const [emergencyContactData, setEmergencyContactData] = useState({
    contact_name: '',
    relationship: '',
    contact_no: '',
    email: '',
    address: '',
    is_primary: false,
    priority_order: 1,
  });

  const [emergencyContactId, setEmergencyContactId] = useState<number | null>(
    null
  );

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
    if (completeProfile?.personalInfo) {
      const personal = completeProfile.personalInfo;
      setPersonalFormData({
        house_tel_no: personal.house_tel_no || '',
        mobile_no: personal.mobile_no || '',
        personal_email: personal.personal_email || '',
        address: personal.address || '',
        postal: personal.postal || '',
        city_id: personal.city_id || 0,
        state_id: personal.state_id || 0,
        country_id: personal.country_id || 0,
        dob: personal.dob || '',
        gender_id: personal.gender_id || 0,
        nric_no: personal.nric_no || '',
        race_id: personal.race_id || 0,
        religion_id: personal.religion_id || 0,
        marital_status_id: personal.marital_status_id || 0,
        no_of_children: personal.no_of_children || 0,
        spouse_name: personal.spouse_name || '',
        spouse_contact_no: personal.spouse_contact_no || '',
        img_url: personal.img_url || '',
      });
    }

    if (
      completeProfile?.emergencyContacts &&
      completeProfile.emergencyContacts.length > 0
    ) {
      const contact = completeProfile.emergencyContacts[0];
      setEmergencyContactId(contact.id);
      setEmergencyContactData({
        contact_name: contact.contact_name || '',
        relationship: contact.relationship || '',
        contact_no: contact.contact_no || '',
        email: contact.email || '',
        address: contact.address || '',
        is_primary: contact.is_primary || false,
        priority_order: contact.priority_order || 1,
      });
    }
  }, [completeProfile]);

  const handlePersonalInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await updateEmployeePersonal(
        Number(params.id),
        personalFormData
      );
      if (response.ok) {
        toast.success('Success', {
          description: 'Personal information updated successfully',
        });
        router.push(`${urlPrefix}/employee/${params.id}`);
      } else {
        toast.error('Error', {
          description: 'Failed to update personal information',
        });
      }
    } catch (error) {
      toast.error('Error', {
        description: 'An unexpected error occurred',
      });
    }
  };

  const handleEmergencyContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emergencyContactId) {
      toast.error('Error', {
        description: 'No emergency contact found to update',
      });
      return;
    }

    try {
      const response = await updateEmergencyContact(
        Number(params.id),
        emergencyContactId,
        emergencyContactData
      );
      if (response.ok) {
        toast.success('Success', {
          description: 'Emergency contact updated successfully',
        });
        router.push(`${urlPrefix}/employee/${params.id}`);
      } else {
        toast.error('Error', {
          description: 'Failed to update emergency contact',
        });
      }
    } catch (error) {
      toast.error('Error', {
        description: 'An unexpected error occurred',
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Loading...</h2>
          <p className="text-muted-foreground">Fetching employee information</p>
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
                Edit Employee Information
              </h1>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 bg-white">
        <Tabs defaultValue="personal" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="personal">Personal Information</TabsTrigger>
            <TabsTrigger value="emergency">Emergency Contact</TabsTrigger>
          </TabsList>

          {/* Personal Information Form */}
          <TabsContent value="personal" className="mt-6">
            <form onSubmit={handlePersonalInfoSubmit}>
              <Card>
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="mobile_no">Mobile Number</Label>
                      <Input
                        id="mobile_no"
                        value={personalFormData.mobile_no}
                        onChange={(e) =>
                          setPersonalFormData({
                            ...personalFormData,
                            mobile_no: e.target.value,
                          })
                        }
                        placeholder="+60123456789"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="house_tel_no">Home Telephone</Label>
                      <Input
                        id="house_tel_no"
                        value={personalFormData.house_tel_no}
                        onChange={(e) =>
                          setPersonalFormData({
                            ...personalFormData,
                            house_tel_no: e.target.value,
                          })
                        }
                        placeholder="+60387654321"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="personal_email">Personal Email</Label>
                      <Input
                        id="personal_email"
                        type="email"
                        value={personalFormData.personal_email}
                        onChange={(e) =>
                          setPersonalFormData({
                            ...personalFormData,
                            personal_email: e.target.value,
                          })
                        }
                        placeholder="email@example.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="nric_no">NRIC Number</Label>
                      <Input
                        id="nric_no"
                        value={personalFormData.nric_no}
                        onChange={(e) =>
                          setPersonalFormData({
                            ...personalFormData,
                            nric_no: e.target.value,
                          })
                        }
                        placeholder="901008101234"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dob">Date of Birth</Label>
                      <Input
                        id="dob"
                        type="date"
                        value={personalFormData.dob}
                        onChange={(e) =>
                          setPersonalFormData({
                            ...personalFormData,
                            dob: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="no_of_children">Number of Children</Label>
                      <Input
                        id="no_of_children"
                        type="number"
                        value={personalFormData.no_of_children}
                        onChange={(e) =>
                          setPersonalFormData({
                            ...personalFormData,
                            no_of_children:
                              Number.parseInt(e.target.value) || 0,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input
                      id="address"
                      value={personalFormData.address}
                      onChange={(e) =>
                        setPersonalFormData({
                          ...personalFormData,
                          address: e.target.value,
                        })
                      }
                      placeholder="No. 456, Jalan Baru, Taman Seri Petaling"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="postal">Postal Code</Label>
                      <Input
                        id="postal"
                        value={personalFormData.postal}
                        onChange={(e) =>
                          setPersonalFormData({
                            ...personalFormData,
                            postal: e.target.value,
                          })
                        }
                        placeholder="43400"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="city_id">City ID</Label>
                      <Input
                        id="city_id"
                        type="number"
                        value={personalFormData.city_id}
                        onChange={(e) =>
                          setPersonalFormData({
                            ...personalFormData,
                            city_id: Number.parseInt(e.target.value) || 0,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state_id">State ID</Label>
                      <Input
                        id="state_id"
                        type="number"
                        value={personalFormData.state_id}
                        onChange={(e) =>
                          setPersonalFormData({
                            ...personalFormData,
                            state_id: Number.parseInt(e.target.value) || 0,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="country_id">Country ID</Label>
                      <Input
                        id="country_id"
                        type="number"
                        value={personalFormData.country_id}
                        onChange={(e) =>
                          setPersonalFormData({
                            ...personalFormData,
                            country_id: Number.parseInt(e.target.value) || 0,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="spouse_name">Spouse Name</Label>
                      <Input
                        id="spouse_name"
                        value={personalFormData.spouse_name}
                        onChange={(e) =>
                          setPersonalFormData({
                            ...personalFormData,
                            spouse_name: e.target.value,
                          })
                        }
                        placeholder="Spouse Name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="spouse_contact_no">
                        Spouse Contact Number
                      </Label>
                      <Input
                        id="spouse_contact_no"
                        value={personalFormData.spouse_contact_no}
                        onChange={(e) =>
                          setPersonalFormData({
                            ...personalFormData,
                            spouse_contact_no: e.target.value,
                          })
                        }
                        placeholder="+60123987654"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="img_url">Profile Image URL</Label>
                    <Input
                      id="img_url"
                      value={personalFormData.img_url}
                      onChange={(e) =>
                        setPersonalFormData({
                          ...personalFormData,
                          img_url: e.target.value,
                        })
                      }
                      placeholder="https://example.com/photo.jpg"
                    />
                  </div>

                  <div className="flex justify-end space-x-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.back()}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </form>
          </TabsContent>

          {/* Emergency Contact Form */}
          <TabsContent value="emergency" className="mt-6">
            <form onSubmit={handleEmergencyContactSubmit}>
              <Card>
                <CardHeader>
                  <CardTitle>Emergency Contact</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="contact_name">Contact Name</Label>
                      <Input
                        id="contact_name"
                        value={emergencyContactData.contact_name}
                        onChange={(e) =>
                          setEmergencyContactData({
                            ...emergencyContactData,
                            contact_name: e.target.value,
                          })
                        }
                        placeholder="Ahmad bin Hassan"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="relationship">Relationship</Label>
                      <Input
                        id="relationship"
                        value={emergencyContactData.relationship}
                        onChange={(e) =>
                          setEmergencyContactData({
                            ...emergencyContactData,
                            relationship: e.target.value,
                          })
                        }
                        placeholder="Father"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="contact_no">Contact Number</Label>
                      <Input
                        id="contact_no"
                        value={emergencyContactData.contact_no}
                        onChange={(e) =>
                          setEmergencyContactData({
                            ...emergencyContactData,
                            contact_no: e.target.value,
                          })
                        }
                        placeholder="+60198765432"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={emergencyContactData.email}
                        onChange={(e) =>
                          setEmergencyContactData({
                            ...emergencyContactData,
                            email: e.target.value,
                          })
                        }
                        placeholder="ahmad.hassan@hotmail.com"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact_address">Address</Label>
                    <Input
                      id="contact_address"
                      value={emergencyContactData.address}
                      onChange={(e) =>
                        setEmergencyContactData({
                          ...emergencyContactData,
                          address: e.target.value,
                        })
                      }
                      placeholder="Lot 789, Kampung Baru, 50300 Kuala Lumpur"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="priority_order">Priority Order</Label>
                      <Input
                        id="priority_order"
                        type="number"
                        value={emergencyContactData.priority_order}
                        onChange={(e) =>
                          setEmergencyContactData({
                            ...emergencyContactData,
                            priority_order:
                              Number.parseInt(e.target.value) || 1,
                          })
                        }
                      />
                    </div>
                    <div className="flex items-center space-x-2 pt-8">
                      <input
                        type="checkbox"
                        id="is_primary"
                        checked={emergencyContactData.is_primary}
                        onChange={(e) =>
                          setEmergencyContactData({
                            ...emergencyContactData,
                            is_primary: e.target.checked,
                          })
                        }
                        className="h-4 w-4"
                      />
                      <Label htmlFor="is_primary" className="cursor-pointer">
                        Primary Contact
                      </Label>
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
                    <Button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </form>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
