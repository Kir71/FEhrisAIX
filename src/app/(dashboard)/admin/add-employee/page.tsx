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
import {
  Check,
  ChevronsUpDown,
  Trash2,
  Plus,
  Save,
  ArrowLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import { useRefStore } from '@/lib/stores/ref';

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

  const {
    countries,
    states,
    cities,
    genders,
    races,
    religions,
    maritalStatuses,
    employmentTypes,
    jobTitles,
    qualifications,
    getFnCountries: fetchCountries,
    getFnCitiesByState: fetchCities,
    getFnGenders: fetchGenders,
    getFnRaces: fetchRaces,
    getFnReligions: fetchReligions,
    getFnMaritalStatuses: fetchMaritalStatuses,
    getFnEmploymentTypes: fetchEmploymentTypes,
    getFnJobTitles: fetchJobTitles,
    getFnQualifications: fetchQualifications,
    getFnCities,
  } = useRefStore();

  const [activeTab, setActiveTab] = useState('basic');

  const [openPopovers, setOpenPopovers] = useState<Record<string, boolean>>({});

  const togglePopover = (key: string) => {
    setOpenPopovers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const closePopover = (key: string) => {
    setOpenPopovers((prev) => ({ ...prev, [key]: false }));
  };

  const ComboBox = ({
    items,
    value,
    onValueChange,
    placeholder,
    displayKey,
    valueKey,
    popoverKey,
    disabled = false,
  }: {
    items: any[];
    value: string;
    onValueChange: (value: string) => void;
    placeholder: string;
    displayKey: string;
    valueKey: string;
    popoverKey: string;
    disabled?: boolean;
  }) => {
    const selectedItem = items.find((item) => item[valueKey] === value);

    return (
      <Popover
        open={openPopovers[popoverKey]}
        onOpenChange={(open) =>
          setOpenPopovers((prev) => ({ ...prev, [popoverKey]: open }))
        }
      >
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={openPopovers[popoverKey]}
            className="w-full justify-between bg-transparent"
            disabled={disabled}
          >
            {selectedItem ? selectedItem[displayKey] : placeholder}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
          <Command>
            <CommandInput
              placeholder={`Search ${placeholder.toLowerCase()}...`}
            />
            <CommandList>
              <CommandEmpty>No items found.</CommandEmpty>
              <CommandGroup>
                {items.map((item) => (
                  <CommandItem
                    key={item[valueKey]}
                    value={item[displayKey]}
                    onSelect={() => {
                      onValueChange(item[valueKey]);
                      closePopover(popoverKey);
                    }}
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        value === item[valueKey] ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                    {item[displayKey]}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    );
  };

  useEffect(() => {
    const prefix = pathName.split('/')[1];
    const path = pathName.replace(`/${prefix}`, '') || '/';
    setUrlPath(path);
    setUrlPrefix(prefix);
  }, [pathName, urlPrefix]);

  useEffect(() => {
    fetchCountries();
    fetchGenders();
    fetchRaces();
    fetchReligions();
    fetchMaritalStatuses();
    fetchEmploymentTypes();
    fetchJobTitles();
    fetchQualifications();
  }, []);

  useEffect(() => {
    if (currentEmployee.nationality) {
      const country = countries.find(
        (c) => c.name === currentEmployee.nationality
      );
      if (country) {
        fetchCities(country.id.toString());
      }
    }
  }, [currentEmployee.nationality, countries]);

  useEffect(() => {
    if (currentEmployee.province) {
      const state = states.find((s) => s.name === currentEmployee.province);
      if (state) {
        fetchCities(state.id.toString());
      }
    }
  }, [currentEmployee.province, states]);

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
                  <ComboBox
                    items={genders}
                    value={currentEmployee.gender || ''}
                    onValueChange={(value) =>
                      updateCurrentEmployee({ gender: value as any })
                    }
                    placeholder="Select gender"
                    displayKey="description"
                    valueKey="code"
                    popoverKey="gender"
                  />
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
                  <Input
                    id="phone"
                    className="w-full"
                    value={formatPhoneForInput(currentEmployee.phone || '')}
                    onChange={(e) =>
                      updateCurrentEmployee({ phone: e.target.value })
                    }
                    placeholder="Enter a phone number"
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
                  <ComboBox
                    items={maritalStatuses}
                    value={currentEmployee.maritalStatus || ''}
                    onValueChange={(value) =>
                      updateCurrentEmployee({ maritalStatus: value as any })
                    }
                    placeholder="Select marital status"
                    displayKey="description"
                    valueKey="code"
                    popoverKey="maritalStatus"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Religion</Label>
                  <ComboBox
                    items={religions}
                    value={currentEmployee.religion || ''}
                    onValueChange={(value) =>
                      updateCurrentEmployee({ religion: value })
                    }
                    placeholder="Select religion"
                    displayKey="description"
                    valueKey="code"
                    popoverKey="religion"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Race</Label>
                  <ComboBox
                    items={races}
                    value={currentEmployee.race || ''}
                    onValueChange={(value) =>
                      updateCurrentEmployee({ race: value })
                    }
                    placeholder="Select race"
                    displayKey="description"
                    valueKey="code"
                    popoverKey="race"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Qualification</Label>
                  <ComboBox
                    items={qualifications}
                    value={currentEmployee.qualification || ''}
                    onValueChange={(value) =>
                      updateCurrentEmployee({ qualification: value })
                    }
                    placeholder="Select qualification"
                    displayKey="description"
                    valueKey="code"
                    popoverKey="qualification"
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
                    <Label>Nationality</Label>
                    <ComboBox
                      items={countries}
                      value={currentEmployee.nationality || ''}
                      onValueChange={(value) => {
                        updateCurrentEmployee({ nationality: value });
                        // Enable district selection by fetching cities when nationality is selected
                        if (value) {
                          getFnCities();
                        }
                      }}
                      placeholder="Select nationality"
                      displayKey="name"
                      valueKey="name"
                      popoverKey="nationality"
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
                    <Label>District</Label>
                    <ComboBox
                      items={cities}
                      value={currentEmployee.district || ''}
                      onValueChange={(value) =>
                        updateCurrentEmployee({ district: value })
                      }
                      placeholder={
                        currentEmployee.nationality
                          ? 'Select district'
                          : 'Select nationality first'
                      }
                      displayKey="name"
                      valueKey="name"
                      popoverKey="district"
                      disabled={!currentEmployee.nationality}
                    />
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
                  <Input
                    id="emergencyContactPhone"
                    className="w-full"
                    value={formatPhoneForInput(
                      currentEmployee.emergencyContactPhone || ''
                    )}
                    onChange={(e) =>
                      updateCurrentEmployee({
                        emergencyContactPhone: e.target.value,
                      })
                    }
                    placeholder="Enter emergency contact phone number"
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
                        <ComboBox
                          items={jobTitles}
                          value={career.position}
                          onValueChange={(value) =>
                            updateCurrentEmployee({
                              careerHistory: currentEmployee.careerHistory?.map(
                                (c) =>
                                  c.id === career.id
                                    ? { ...c, position: value }
                                    : c
                              ),
                            })
                          }
                          placeholder="Select position"
                          displayKey="description"
                          valueKey="description"
                          popoverKey={`position-${career.id}`}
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
                        <ComboBox
                          items={employmentTypes}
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
                          placeholder="Select employment type"
                          displayKey="description"
                          valueKey="code"
                          popoverKey={`employmentType-${career.id}`}
                        />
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
                  onClick={() => {
                    const newMember = {
                      type: 'Father' as const,
                      name: '',
                      relationship: '',
                      phoneNumber: '',
                      occupation: '',
                      address: '',
                    };
                    addFamilyMember(newMember);
                  }}
                  className="flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add Family Member
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {currentEmployee.family?.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-start space-x-4 p-4 border rounded-lg bg-white"
                  >
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                        <Label>Full Name</Label>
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
                          placeholder="Enter full name"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Phone Number</Label>
                        <Input
                          value={(member as any).phoneNumber || ''}
                          onChange={(e) =>
                            updateCurrentEmployee({
                              family: currentEmployee.family?.map((f) =>
                                f.id === member.id
                                  ? { ...f, phoneNumber: e.target.value }
                                  : f
                              ),
                            })
                          }
                          placeholder="Enter phone number"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Occupation</Label>
                        <Input
                          value={(member as any).occupation || ''}
                          onChange={(e) =>
                            updateCurrentEmployee({
                              family: currentEmployee.family?.map((f) =>
                                f.id === member.id
                                  ? { ...f, occupation: e.target.value }
                                  : f
                              ),
                            })
                          }
                          placeholder="Enter occupation"
                        />
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <Label>Address</Label>
                        <Input
                          value={(member as any).address || ''}
                          onChange={(e) =>
                            updateCurrentEmployee({
                              family: currentEmployee.family?.map((f) =>
                                f.id === member.id
                                  ? { ...f, address: e.target.value }
                                  : f
                              ),
                            })
                          }
                          placeholder="Enter address"
                        />
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFamilyMember(member.id)}
                      className="mt-2"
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
