'use client';

import type React from 'react';

import { useEffect, useMemo, useState } from 'react';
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
import { useRefStore } from '@/lib/stores/ref';
import { PhoneInput } from '@/components/custom/phone-input';
import { toast } from 'sonner';

export default function EditBasicInformationPage() {
  const params = useParams();
  const router = useRouter();
  const pathName = usePathname();
  const [urlPrefix, setUrlPrefix] = useState('');
  const {
    getEmployeeCompleteProfile,
    updateEmployeePersonal,
    completeProfile,
    loading,
  } = useEmployeeStore();

  const {
    genders,
    races,
    religions,
    maritalStatuses,
    getFnGenders,
    getFnRaces,
    getFnReligions,
    getFnMaritalStatuses,
  } = useRefStore();

  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    nric_no: '',
    dob: '',
    gender_id: '',
    race_id: '',
    religion_id: '',
    marital_status_id: '',
    no_of_children: '',
    mobile_no: '',
    house_tel_no: '',
    personal_email: '',
  });

  useEffect(() => {
    getFnGenders();
    getFnRaces();
    getFnReligions();
    getFnMaritalStatuses();
  }, []);

  useEffect(() => {
    if (params.id) {
      getEmployeeCompleteProfile(Number(params.id));
    }
  }, [params.id, getEmployeeCompleteProfile]);

  useEffect(() => {
    if (completeProfile?.personalInfo) {
      const personal = completeProfile.personalInfo;
      setFormData({
        nric_no: personal.nric_no || '',
        dob: personal.dob ? personal.dob.split('T')[0] : '',
        gender_id: personal.gender_id?.toString() || '',
        race_id: personal.race_id?.toString() || '',
        religion_id: personal.religion_id?.toString() || '',
        marital_status_id: personal.marital_status_id?.toString() || '',
        no_of_children: personal.no_of_children?.toString() || '',
        mobile_no: personal.mobile_no || '',
        house_tel_no: personal.house_tel_no || '',
        personal_email: personal.personal_email || '',
      });
    }
  }, [completeProfile]);

  const numberOfChildren = useMemo(() => {
    const familyMembers = completeProfile?.familyMembers;
    if (!Array.isArray(familyMembers)) {
      return formData.no_of_children;
    }

    const childrenCount = familyMembers.filter(
      (member) => member.relationship_id === 4 || member.relationship_id === 5
    ).length;

    return childrenCount.toString();
  }, [completeProfile?.familyMembers, formData.no_of_children]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const missingFields: string[] = [];

    if (!formData.nric_no?.trim()) missingFields.push('NRIC Number');
    if (!formData.dob?.trim()) missingFields.push('Date of Birth');
    if (!formData.gender_id?.trim()) missingFields.push('Gender');
    if (!formData.race_id?.trim()) missingFields.push('Race');
    if (!formData.religion_id?.trim()) missingFields.push('Religion');
    if (!formData.marital_status_id?.trim())
      missingFields.push('Marital Status');
    if (!formData.mobile_no?.trim()) missingFields.push('Mobile Number');
    // if (!formData.personal_email?.trim()) missingFields.push('Personal Email');

    if (missingFields.length > 0) {
      toast.error('Missing Required Information', {
        description: `Please fill in the following fields: ${missingFields.join(
          ', '
        )}`,
      });
      return;
    }

    // Validate email format
    if (
      formData.personal_email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.personal_email)
    ) {
      toast.error('Invalid Email', {
        description: 'Please enter a valid email address.',
      });
      return;
    }

    // Validate NRIC format (max 14 digits)
    const nricDigits = formData.nric_no.replace(/\D/g, '');
    if (nricDigits.length > 14) {
      toast.error('Invalid NRIC', {
        description: 'NRIC number cannot exceed 14 digits.',
      });
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        nric_no: formData.nric_no.replace(/\D/g, ''), // Store without dashes
        dob: formData.dob,
        gender_id: formData.gender_id ? Number(formData.gender_id) : null,
        race_id: formData.race_id ? Number(formData.race_id) : null,
        religion_id: formData.religion_id ? Number(formData.religion_id) : null,
        marital_status_id: formData.marital_status_id
          ? Number(formData.marital_status_id)
          : null,
        no_of_children: numberOfChildren ? Number(numberOfChildren) : null,
        mobile_no: formData.mobile_no,
        house_tel_no: formData.house_tel_no.trim()
          ? formData.house_tel_no
          : null,
        personal_email: formData.personal_email,
      };

      const response = await updateEmployeePersonal(Number(params.id), payload);

      if (response.ok) {
        toast.success('Success', {
          description: 'Basic information has been updated successfully.',
        });
        router.push(`${urlPrefix}/employee/${params.id}?tab=personal`);
      } else {
        toast.error('Update Failed', {
          description:
            response.data?.message || 'Failed to update basic information.',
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

  useEffect(() => {
    const prefix = pathName.split('/')[1];
    setUrlPrefix(`/${prefix}`);
  }, [pathName]);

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
              <h1 className="text-2xl font-semibold">Edit Basic Information</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="nric_no">NRIC Number *</Label>
                  <Input
                    id="nric_no"
                    value={
                      formData.nric_no && formData.nric_no.length >= 6
                        ? formData.nric_no.length >= 8
                          ? `${formData.nric_no.slice(
                              0,
                              6
                            )}-${formData.nric_no.slice(6, 8)}${
                              formData.nric_no.length > 8
                                ? `-${formData.nric_no.slice(8)}`
                                : ''
                            }`
                          : `${formData.nric_no.slice(
                              0,
                              6
                            )}-${formData.nric_no.slice(6)}`
                        : formData.nric_no || ''
                    }
                    onChange={(e) => {
                      const value = e.target.value
                        .replace(/\D/g, '')
                        .slice(0, 14);
                      setFormData({ ...formData, nric_no: value });
                    }}
                    placeholder="Enter IC number (e.g., 990101-01-1234)"
                    maxLength={16}
                  />
                  <p className="text-xs text-muted-foreground">
                    Malaysia IC format: YYMMDD-PB-XXXX (max 14 digits)
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dob">Date of Birth *</Label>
                  <Input
                    id="dob"
                    type="date"
                    value={formData.dob}
                    onChange={(e) =>
                      setFormData({ ...formData, dob: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gender_id">Gender *</Label>
                  <Select
                    value={formData.gender_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, gender_id: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      {genders.map((gender) => (
                        <SelectItem
                          key={gender.id}
                          value={gender.id.toString()}
                        >
                          {gender.description}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="race_id">Race *</Label>
                  <Select
                    value={formData.race_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, race_id: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select race" />
                    </SelectTrigger>
                    <SelectContent>
                      {races.map((race) => (
                        <SelectItem key={race.id} value={race.id.toString()}>
                          {race.description}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="religion_id">Religion *</Label>
                  <Select
                    value={formData.religion_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, religion_id: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select religion" />
                    </SelectTrigger>
                    <SelectContent>
                      {religions.map((religion) => (
                        <SelectItem
                          key={religion.id}
                          value={religion.id.toString()}
                        >
                          {religion.description}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="marital_status_id">Marital Status *</Label>
                  <Select
                    value={formData.marital_status_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, marital_status_id: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select marital status" />
                    </SelectTrigger>
                    <SelectContent>
                      {maritalStatuses.map((status) => (
                        <SelectItem
                          key={status.id}
                          value={status.id.toString()}
                        >
                          {status.description}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="no_of_children">Number of Children</Label>
                  <Input
                    id="no_of_children"
                    type="number"
                    min="0"
                    value={numberOfChildren}
                    readOnly
                    placeholder="Auto calculated from family members"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mobile_no">Mobile Number *</Label>
                  <PhoneInput
                    international
                    defaultCountry="MY"
                    placeholder="Enter mobile number"
                    value={formData.mobile_no}
                    onChange={(val) =>
                      setFormData({ ...formData, mobile_no: val || '' })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="house_tel_no">Home Telephone</Label>
                  <PhoneInput
                    international
                    defaultCountry="MY"
                    placeholder="Enter home telephone"
                    value={formData.house_tel_no}
                    onChange={(val) =>
                      setFormData({ ...formData, house_tel_no: val || '' })
                    }
                  />
                </div>

                <div className="space-y-2">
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
