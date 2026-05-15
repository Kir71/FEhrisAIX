'use client';

import type React from 'react';

import { useState, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Loader2, Check, ChevronsUpDown } from 'lucide-react';
import { useFamilyMemberStore } from '@/lib/stores/hr/family';
import { useRefStore } from '@/lib/stores/ref';
import { PhoneInput } from '@/components/custom/phone-input';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function EditFamilyMemberPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const familyMemberId = searchParams.get('id');
  const { educations, getFnEducationLevel } = useRefStore();
 

  const {
    selectedFamilyMember,
    getFamilyMemberById,
    updateFamilyMember,
    loading,
  } = useFamilyMemberStore();
  const { relationships, getFnRelationships } = useRefStore();
  const [submitting, setSubmitting] = useState(false);
  const [relationshipOpen, setRelationshipOpen] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    nric: '',
    tin_no: '',
    relationship_id: '',
    full_name: '',
    phone_number: '',
    occupation: '',
    employer: '',
    educationlevel_id: '',
    address: '',
    date_of_birth: '',
    is_dependent: false,
    is_disabled: false,
    is_emergency_contact: false,
  });

  useEffect(() => {
    if (familyMemberId) {
      getFamilyMemberById(Number(familyMemberId));
    }
    getFnRelationships();
    getFnEducationLevel();
  }, [familyMemberId, getFamilyMemberById, getFnRelationships,getFnEducationLevel]);

  // Populate form when data is loaded
  useEffect(() => {
    if (selectedFamilyMember) {
      setFormData({
        nric: selectedFamilyMember.nric || '',
        tin_no: selectedFamilyMember.tin_no || '',
        relationship_id: selectedFamilyMember.relationship_id?.toString() || '',
        full_name: selectedFamilyMember.full_name || '',
        phone_number: selectedFamilyMember.phone_number || '',
        occupation: selectedFamilyMember.occupation || '',
        employer: selectedFamilyMember.employer || '',
        educationlevel_id: selectedFamilyMember.educationlevel_id?.toString() || '',
        address: selectedFamilyMember.address || '',
        date_of_birth: selectedFamilyMember.date_of_birth
          ? selectedFamilyMember.date_of_birth.split('T')[0]
          : '',
        is_dependent: selectedFamilyMember.is_dependent || false,
        is_disabled: selectedFamilyMember.is_disabled || false,
        is_emergency_contact:
          selectedFamilyMember.is_emergency_contact || false,
      });
    }
  }, [selectedFamilyMember]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (!familyMemberId) {
        toast.error('Error', {
          description: 'Family member ID is missing',
        });
        setSubmitting(false);
        return;
      }

      if (!formData.relationship_id || !formData.full_name) {
        toast.error('Validation Error', {
          description: 'Please fill in all required fields',
        });
        setSubmitting(false);
        return;
      }

      const payload = {
        nric: formData.nric || undefined,
        tin_no: formData.tin_no || undefined,
        relationship_id: Number(formData.relationship_id),
        full_name: formData.full_name,
        phone_number: formData.phone_number || undefined,
        occupation: formData.occupation || undefined,
        employer: formData.employer || undefined,
        educationlevel_id: Number(formData.educationlevel_id),
        address: formData.address || undefined,
        date_of_birth: formData.date_of_birth || undefined,
        is_dependent: formData.is_dependent,
        is_disabled: formData.is_disabled,
        is_emergency_contact: formData.is_emergency_contact,
      };

      const response = await updateFamilyMember(
        Number(familyMemberId),
        payload
      );

      if (response.ok) {
        toast.success('Success', {
          description: 'Family member has been updated successfully.',
        });
        router.push(`/admin/employee/${params.id}?tab=personal`);
      } else {
        toast.error('Update Failed', {
          description:
            response.data?.message || 'Failed to update family member.',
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

  if (loading && !selectedFamilyMember) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">
            Loading family member information...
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
              <h1 className="text-2xl font-semibold">Edit Family Member</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle>Family Member Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* NRIC */}
                <div className="space-y-2">
                  <Label htmlFor="nric">NRIC No / Passport </Label>
                  <Input
                    id="nric"
                    value={formData.nric}
                    onChange={(e) =>
                      setFormData({ ...formData, nric: e.target.value })
                    }
                    placeholder="Enter NRIC / Passport"
                    maxLength={12}
                  />
                </div>

                {/* Tin  */}
                <div className="space-y-2">
                  <Label htmlFor="tin_no">TIN</Label>
                  <Input
                    id="tin_no"
                    value={formData.tin_no}
                    onChange={(e) =>
                      setFormData({ ...formData, tin_no: e.target.value })
                    }
                    placeholder="Enter TIN No"
                    maxLength={13}
                  />
                </div>
                {/* Relationship */}
                <div className="space-y-2">
                  <Label htmlFor="relationship_id">Relationship <span className="text-red-500">*</span></Label>
                  <Popover
                    open={relationshipOpen}
                    onOpenChange={setRelationshipOpen}
                  >
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={relationshipOpen}
                        className="w-full justify-between bg-transparent"
                      >
                        {formData.relationship_id
                          ? relationships.find(
                              (rel) =>
                                rel.id.toString() === formData.relationship_id
                            )?.description
                          : 'Select relationship'}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0">
                      <Command>
                        <CommandInput placeholder="Search relationship..." />
                        <CommandList>
                          <CommandEmpty>No relationship found.</CommandEmpty>
                          <CommandGroup>
                            {relationships.map((rel) => (
                              <CommandItem
                                key={rel.id}
                                value={rel.description}
                                onSelect={() => {
                                  setFormData({
                                    ...formData,
                                    relationship_id: rel.id.toString(),
                                  });
                                  setRelationshipOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    'mr-2 h-4 w-4',
                                    formData.relationship_id ===
                                      rel.id.toString()
                                      ? 'opacity-100'
                                      : 'opacity-0'
                                  )}
                                />
                                {rel.description}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Full Name */}
                <div className="space-y-2">
                  <Label htmlFor="full_name">Full Name <span className="text-red-500">*</span></Label>
                  <Input
                    id="full_name"
                    value={formData.full_name}
                    onChange={(e) =>
                      setFormData({ ...formData, full_name: e.target.value })
                    }
                    placeholder="Enter full name"
                  />
                </div>

                {/* Phone Number */}
                <div className="space-y-2">
                  <Label htmlFor="phone_number">Phone Number</Label>
                  <PhoneInput
                    international
                    defaultCountry="MY"
                    placeholder="Enter phone number"
                    value={formData.phone_number}
                    onChange={(val) =>
                      setFormData({ ...formData, phone_number: val || '' })
                    }
                  />
                </div>

                {/* Date of Birth */}
                <div className="space-y-2">
                  <Label htmlFor="date_of_birth">Date of Birth</Label>
                  <Input
                    id="date_of_birth"
                    type="date"
                    value={formData.date_of_birth}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        date_of_birth: e.target.value,
                      })
                    }
                  />
                </div>

                {/* Occupation */}
                <div className="space-y-2">
                  <Label htmlFor="occupation">Occupation</Label>
                  <Input
                    id="occupation"
                    value={formData.occupation}
                    onChange={(e) =>
                      setFormData({ ...formData, occupation: e.target.value })
                    }
                    placeholder="Enter occupation"
                  />
                </div>
                {/* Employer */}
                <div className="space-y-2">
                  <Label htmlFor="employer">Employer</Label>
                  <Input
                    id="employer"
                    value={formData.employer}
                    onChange={(e) =>
                      setFormData({ ...formData, employer: e.target.value })
                    }
                    placeholder="Enter employer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="educationlevel_id">Education Level</Label>
                  <Select
                    value={formData.educationlevel_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, educationlevel_id: value })
                    }
                  >
                    <SelectTrigger id="educationlevel_id">
                      <SelectValue/>
                    </SelectTrigger>
                    <SelectContent>
                      {educations.map((edu) => (
                        <SelectItem key={edu.id} value={edu.id.toString()}>
                          {edu.description}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              

              {/* Address */}
              <div className="space-y-2">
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

              {/* Checkboxes */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_dependent"
                    checked={formData.is_dependent}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        is_dependent: checked as boolean,
                      })
                    }
                  />
                  <Label
                    htmlFor="is_dependent"
                    className="font-normal cursor-pointer"
                  >
                    Is Dependent
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_disabled"
                    checked={formData.is_disabled}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        is_disabled: checked as boolean,
                      })
                    }
                  />
                  <Label
                    htmlFor="is_disabled"
                    className="font-normal cursor-pointer"
                  >
                    Is Disabled / OKU
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_emergency_contact"
                    checked={formData.is_emergency_contact}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        is_emergency_contact: checked as boolean,
                      })
                    }
                  />
                  <Label
                    htmlFor="is_emergency_contact"
                    className="font-normal cursor-pointer"
                  >
                    Is Emergency Contact
                  </Label>
                </div>
              </div>

              {/* Action Buttons */}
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
                    'Update Family Member'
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
