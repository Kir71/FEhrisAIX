'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trash2, Plus, Save, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import { PhoneInput } from '@/components/custom/phone-input';

export default function AddEmployeePage() {
  const router = useRouter();
  const pathName = usePathname();
  const [urlPath, setUrlPath] = useState('');
  const [urlPrefix, setUrlPrefix] = useState('');
  const {
    currentEmployee,
    updateCurrentEmployee,
    addEducation,
    removeEducation,
    addCareer,
    removeCareer,
    addFamilyMember,
    removeFamilyMember,
    saveEmployee,
    resetCurrentEmployee,
  } = useEmployeeStore();

  const [activeTab, setActiveTab] = useState('basic');

  useEffect(() => {
    const prefix = pathName.split('/')[1];
    const path = pathName.replace(`/${prefix}`, '') || '/';
    setUrlPath(path);
    setUrlPrefix(prefix);
  }, [pathName, urlPrefix]);

  const formatPhoneForInput = (phone: string) => {
    if (!phone) return '';
    // If it already starts with +, return as is
    // If it doesn't, add + prefix
    return phone.startsWith('+') ? phone : `+${phone}`;
  };

  const handleSave = () => {
    if (!currentEmployee.fullName || !currentEmployee.employeeId) {
      toast.error('Missing Information', {
        description: 'Please fill in the employee name and ID.',
      });
      return;
    }

    saveEmployee();
    toast.success('Success', {
      description: 'Employee has been added successfully.',
    });
    router.push('/');
  };

  const handleBack = () => {
    resetCurrentEmployee();
    router.push(`/${urlPrefix}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                onClick={handleSave}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Save className="h-4 w-4 mr-2" />
                Save Employee
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 bg-white">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="basic">Basic Info</TabsTrigger>
            <TabsTrigger value="address">Address</TabsTrigger>
            <TabsTrigger value="emergency">Emergency</TabsTrigger>
            <TabsTrigger value="education">Education</TabsTrigger>
            <TabsTrigger value="career">Career</TabsTrigger>
            <TabsTrigger value="family">Family</TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-6 mt-6">
            <Card className="bg-white">
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input
                    id="fullName"
                    className="w-full"
                    value={currentEmployee.fullName || ''}
                    onChange={(e) =>
                      updateCurrentEmployee({ fullName: e.target.value })
                    }
                    placeholder="Enter full name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="employeeId">Employee ID *</Label>
                  <Input
                    id="employeeId"
                    className="w-full"
                    value={currentEmployee.employeeId || ''}
                    onChange={(e) =>
                      updateCurrentEmployee({ employeeId: e.target.value })
                    }
                    placeholder="Enter employee ID"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Gender</Label>
                  <Select
                    value={currentEmployee.gender || ''}
                    onValueChange={(value) =>
                      updateCurrentEmployee({ gender: value as any })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    className="w-full"
                    value={currentEmployee.email || ''}
                    onChange={(e) =>
                      updateCurrentEmployee({ email: e.target.value })
                    }
                    placeholder="Enter email address"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <PhoneInput
                    international
                    defaultCountry="MY"
                    placeholder="Enter a phone number"
                    className="w-full"
                    value={currentEmployee.phone || ''}
                    onChange={(value) =>
                      updateCurrentEmployee({ phone: value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="placeOfBirth">Place of Birth</Label>
                  <Input
                    id="placeOfBirth"
                    className="w-full"
                    value={currentEmployee.placeOfBirth || ''}
                    onChange={(e) =>
                      updateCurrentEmployee({ placeOfBirth: e.target.value })
                    }
                    placeholder="Enter place of birth"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="birthDate">Birth Date</Label>
                  <Input
                    id="birthDate"
                    type="date"
                    className="w-full"
                    value={currentEmployee.birthDate || ''}
                    onChange={(e) =>
                      updateCurrentEmployee({ birthDate: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label>Marital Status</Label>
                  <Select
                    value={currentEmployee.maritalStatus || ''}
                    onValueChange={(value) =>
                      updateCurrentEmployee({ maritalStatus: value as any })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select marital status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Single">Single</SelectItem>
                      <SelectItem value="Married">Married</SelectItem>
                      <SelectItem value="Divorced">Divorced</SelectItem>
                      <SelectItem value="Widowed">Widowed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="religion">Religion</Label>
                  <Input
                    id="religion"
                    className="w-full"
                    value={currentEmployee.religion || ''}
                    onChange={(e) =>
                      updateCurrentEmployee({ religion: e.target.value })
                    }
                    placeholder="Enter religion"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="address" className="space-y-6 mt-6">
            <Card className="bg-white">
              <CardHeader>
                <CardTitle>Address Information</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="address">Residential Address</Label>
                    <Input
                      id="address"
                      className="w-full"
                      value={currentEmployee.address || ''}
                      onChange={(e) =>
                        updateCurrentEmployee({
                          address: e.target.value,
                        })
                      }
                      placeholder="Enter residential address"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="nationality">Nationality</Label>
                    <Input
                      id="nationality"
                      className="w-full"
                      value={currentEmployee.nationality || ''}
                      onChange={(e) =>
                        updateCurrentEmployee({
                          nationality: e.target.value,
                        })
                      }
                      placeholder="Enter nationality"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="postcode">Postcode</Label>
                    <Select
                      value={currentEmployee.postcode || ''}
                      onValueChange={(value) =>
                        updateCurrentEmployee({ postcode: value })
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select postcode" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="40460">40460</SelectItem>
                        <SelectItem value="40470">40470</SelectItem>
                        <SelectItem value="40000">40000</SelectItem>
                        <SelectItem value="47400">47400</SelectItem>
                        <SelectItem value="47500">47500</SelectItem>
                        <SelectItem value="46200">46200</SelectItem>
                        <SelectItem value="43000">43000</SelectItem>
                        <SelectItem value="47100">47100</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="province">Province</Label>
                    <Select
                      value={currentEmployee.province || ''}
                      onValueChange={(value) =>
                        updateCurrentEmployee({ province: value })
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select province" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Selangor">Selangor</SelectItem>
                        <SelectItem value="Kuala Lumpur">
                          Kuala Lumpur
                        </SelectItem>
                        <SelectItem value="Johor">Johor</SelectItem>
                        <SelectItem value="Penang">Penang</SelectItem>
                        <SelectItem value="Perak">Perak</SelectItem>
                        <SelectItem value="Kedah">Kedah</SelectItem>
                        <SelectItem value="Kelantan">Kelantan</SelectItem>
                        <SelectItem value="Terengganu">Terengganu</SelectItem>
                        <SelectItem value="Pahang">Pahang</SelectItem>
                        <SelectItem value="Negeri Sembilan">
                          Negeri Sembilan
                        </SelectItem>
                        <SelectItem value="Melaka">Melaka</SelectItem>
                        <SelectItem value="Perlis">Perlis</SelectItem>
                        <SelectItem value="Sabah">Sabah</SelectItem>
                        <SelectItem value="Sarawak">Sarawak</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="district">District</Label>
                    <Select
                      value={currentEmployee.district || ''}
                      onValueChange={(value) =>
                        updateCurrentEmployee({ district: value })
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select district" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Shah Alam">Shah Alam</SelectItem>
                        <SelectItem value="Petaling Jaya">
                          Petaling Jaya
                        </SelectItem>
                        <SelectItem value="Subang Jaya">Subang Jaya</SelectItem>
                        <SelectItem value="Klang">Klang</SelectItem>
                        <SelectItem value="Kajang">Kajang</SelectItem>
                        <SelectItem value="Ampang">Ampang</SelectItem>
                        <SelectItem value="Cheras">Cheras</SelectItem>
                        <SelectItem value="Puchong">Puchong</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="emergency" className="space-y-6 mt-6">
            <Card className="bg-white">
              <CardHeader>
                <CardTitle>Emergency Contact</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="emergencyContactName">Contact Name</Label>
                  <Input
                    id="emergencyContactName"
                    className="w-full"
                    value={currentEmployee.emergencyContactName || ''}
                    onChange={(e) =>
                      updateCurrentEmployee({
                        emergencyContactName: e.target.value,
                      })
                    }
                    placeholder="Enter contact name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emergencyContactRelationship">
                    Relationship
                  </Label>
                  <Input
                    id="emergencyContactRelationship"
                    className="w-full"
                    value={currentEmployee.emergencyContactRelationship || ''}
                    onChange={(e) =>
                      updateCurrentEmployee({
                        emergencyContactRelationship: e.target.value,
                      })
                    }
                    placeholder="Enter relationship"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="emergencyContactPhone">Phone Number</Label>
                  <PhoneInput
                    international
                    defaultCountry="MY"
                    placeholder="Enter emergency contact phone number"
                    className="w-full"
                    value={currentEmployee.emergencyContactPhone || ''}
                    onChange={(value) =>
                      updateCurrentEmployee({
                        emergencyContactPhone: value,
                      })
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="education" className="space-y-6 mt-6">
            <Card className="bg-white">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Education History</CardTitle>
                <Button
                  onClick={() =>
                    addEducation({
                      degree: '',
                      institution: '',
                      field: '',
                      gpa: '',
                      startYear: '',
                      endYear: '',
                    })
                  }
                  size="sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Education
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {currentEmployee.education?.map((edu) => (
                  <div
                    key={edu.id}
                    className="border rounded-lg p-4 space-y-4 bg-white"
                  >
                    <div className="flex justify-between items-start">
                      <h4 className="font-medium">Education Entry</h4>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeEducation(edu.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Degree</Label>
                        <Input
                          value={edu.degree}
                          onChange={(e) =>
                            updateCurrentEmployee({
                              education: currentEmployee.education?.map(
                                (entry) =>
                                  entry.id === edu.id
                                    ? { ...entry, degree: e.target.value }
                                    : entry
                              ),
                            })
                          }
                          placeholder="e.g., Bachelor Degree"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Institution</Label>
                        <Input
                          value={edu.institution}
                          onChange={(e) =>
                            updateCurrentEmployee({
                              education: currentEmployee.education?.map(
                                (entry) =>
                                  entry.id === edu.id
                                    ? { ...entry, institution: e.target.value }
                                    : entry
                              ),
                            })
                          }
                          placeholder="e.g., University of Malaysia"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Field of Study</Label>
                        <Input
                          value={edu.field}
                          onChange={(e) =>
                            updateCurrentEmployee({
                              education: currentEmployee.education?.map(
                                (entry) =>
                                  entry.id === edu.id
                                    ? { ...entry, field: e.target.value }
                                    : entry
                              ),
                            })
                          }
                          placeholder="e.g., Computer Science"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>GPA</Label>
                        <Input
                          value={edu.gpa}
                          onChange={(e) =>
                            updateCurrentEmployee({
                              education: currentEmployee.education?.map(
                                (entry) =>
                                  entry.id === edu.id
                                    ? { ...entry, gpa: e.target.value }
                                    : entry
                              ),
                            })
                          }
                          placeholder="e.g., 3.5"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Start Year</Label>
                        <Input
                          value={edu.startYear}
                          onChange={(e) =>
                            updateCurrentEmployee({
                              education: currentEmployee.education?.map(
                                (entry) =>
                                  entry.id === edu.id
                                    ? { ...entry, startYear: e.target.value }
                                    : entry
                              ),
                            })
                          }
                          placeholder="e.g., 2017"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>End Year</Label>
                        <Input
                          value={edu.endYear}
                          onChange={(e) =>
                            updateCurrentEmployee({
                              education: currentEmployee.education?.map(
                                (entry) =>
                                  entry.id === edu.id
                                    ? { ...entry, endYear: e.target.value }
                                    : entry
                              ),
                            })
                          }
                          placeholder="e.g., 2021"
                        />
                      </div>
                    </div>
                  </div>
                ))}

                {(!currentEmployee.education ||
                  currentEmployee.education.length === 0) && (
                  <div className="text-center py-8 text-muted-foreground">
                    No education entries added yet. Click "Add Education" to get
                    started.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="career" className="space-y-6 mt-6">
            <Card className="bg-white">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Career History</CardTitle>
                <Button
                  onClick={() =>
                    addCareer({
                      position: '',
                      company: '',
                      employmentType: 'Full Time',
                      workType: 'Onsite',
                      startDate: '',
                      endDate: '',
                      isCurrent: false,
                    })
                  }
                  size="sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Career
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {currentEmployee.careerHistory?.map((career) => (
                  <div
                    key={career.id}
                    className="border rounded-lg p-4 space-y-4 bg-white"
                  >
                    <div className="flex justify-between items-start">
                      <h4 className="font-medium">Career Entry</h4>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeCareer(career.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Position</Label>
                        <Input
                          value={career.position}
                          onChange={(e) =>
                            updateCurrentEmployee({
                              careerHistory: currentEmployee.careerHistory?.map(
                                (c) =>
                                  c.id === career.id
                                    ? { ...c, position: e.target.value }
                                    : c
                              ),
                            })
                          }
                          placeholder="e.g., Software Engineer"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Company</Label>
                        <Input
                          value={career.company}
                          onChange={(e) =>
                            updateCurrentEmployee({
                              careerHistory: currentEmployee.careerHistory?.map(
                                (c) =>
                                  c.id === career.id
                                    ? { ...c, company: e.target.value }
                                    : c
                              ),
                            })
                          }
                          placeholder="e.g., Tech Corp"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Employment Type</Label>
                        <Select
                          value={career.employmentType}
                          onValueChange={(value) =>
                            updateCurrentEmployee({
                              careerHistory: currentEmployee.careerHistory?.map(
                                (c) =>
                                  c.id === career.id
                                    ? { ...c, employmentType: value as any }
                                    : c
                              ),
                            })
                          }
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Full Time">Full Time</SelectItem>
                            <SelectItem value="Part Time">Part Time</SelectItem>
                            <SelectItem value="Contract">Contract</SelectItem>
                            <SelectItem value="Internship">
                              Internship
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Work Type</Label>
                        <Select
                          value={career.workType}
                          onValueChange={(value) =>
                            updateCurrentEmployee({
                              careerHistory: currentEmployee.careerHistory?.map(
                                (c) =>
                                  c.id === career.id
                                    ? { ...c, workType: value as any }
                                    : c
                              ),
                            })
                          }
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Onsite">Onsite</SelectItem>
                            <SelectItem value="Remote">Remote</SelectItem>
                            <SelectItem value="Hybrid">Hybrid</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Start Date</Label>
                        <Input
                          type="date"
                          value={career.startDate}
                          onChange={(e) =>
                            updateCurrentEmployee({
                              careerHistory: currentEmployee.careerHistory?.map(
                                (c) =>
                                  c.id === career.id
                                    ? { ...c, startDate: e.target.value }
                                    : c
                              ),
                            })
                          }
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>End Date</Label>
                        <Input
                          type="date"
                          value={career.endDate}
                          onChange={(e) =>
                            updateCurrentEmployee({
                              careerHistory: currentEmployee.careerHistory?.map(
                                (c) =>
                                  c.id === career.id
                                    ? { ...c, endDate: e.target.value }
                                    : c
                              ),
                            })
                          }
                          disabled={career.isCurrent}
                        />
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`current-${career.id}`}
                        checked={career.isCurrent}
                        onChange={(e) =>
                          updateCurrentEmployee({
                            careerHistory: currentEmployee.careerHistory?.map(
                              (c) =>
                                c.id === career.id
                                  ? {
                                      ...c,
                                      isCurrent: e.target.checked,
                                      endDate: e.target.checked
                                        ? ''
                                        : c.endDate,
                                    }
                                  : c
                            ),
                          })
                        }
                      />
                      <Label htmlFor={`current-${career.id}`}>
                        Current Position
                      </Label>
                    </div>
                  </div>
                ))}

                {(!currentEmployee.careerHistory ||
                  currentEmployee.careerHistory.length === 0) && (
                  <div className="text-center py-8 text-muted-foreground">
                    No career entries added yet. Click "Add Career" to get
                    started.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="family" className="space-y-6 mt-6">
            <Card className="bg-white">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Family Members</CardTitle>
                <Button
                  onClick={() =>
                    addFamilyMember({
                      type: 'Father',
                      name: '',
                    })
                  }
                  size="sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Family Member
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {currentEmployee.family?.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center space-x-4 p-4 border rounded-lg bg-white"
                  >
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Relationship</Label>
                        <Select
                          value={member.type}
                          onValueChange={(value) =>
                            updateCurrentEmployee({
                              family: currentEmployee.family?.map((f) =>
                                f.id === member.id
                                  ? { ...f, type: value as any }
                                  : f
                              ),
                            })
                          }
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Father">Father</SelectItem>
                            <SelectItem value="Mother">Mother</SelectItem>
                            <SelectItem value="Siblings">Siblings</SelectItem>
                            <SelectItem value="Husband">Husband</SelectItem>
                            <SelectItem value="Wife">Wife</SelectItem>
                            <SelectItem value="Children">Children</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Name</Label>
                        <Input
                          value={member.name}
                          onChange={(e) =>
                            updateCurrentEmployee({
                              family: currentEmployee.family?.map((f) =>
                                f.id === member.id
                                  ? { ...f, name: e.target.value }
                                  : f
                              ),
                            })
                          }
                          placeholder="Enter name"
                        />
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFamilyMember(member.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}

                {(!currentEmployee.family ||
                  currentEmployee.family.length === 0) && (
                  <div className="text-center py-8 text-muted-foreground">
                    No family members added yet. Click "Add Family Member" to
                    get started.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
