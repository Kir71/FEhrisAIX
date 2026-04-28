'use client';

import { CommandItem } from '@/components/ui/command';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  CommandList,
} from '@/components/ui/command';
import { Check, ChevronsUpDown, Save, ArrowLeft, Download, Upload, FileUp, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useRefStore } from '@/lib/stores/ref';
import { useEmployeeFormStore } from '@/lib/stores/hr/employee-form';
import { useCompanyStore } from '@/lib/stores/hr/company';
import { useRegionStore } from '@/lib/stores/hr/region';
import { useDepartmentStore } from '@/lib/stores/hr/department';
import { useDivisionStore } from '@/lib/stores/hr/division';
import { useBranchStore } from '@/lib/stores/hr/branch';
import { PhoneInput } from '@/components/custom/phone-input';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import { useLeaveTypeStore } from '@/lib/stores/hr/leave-types';
import { getInterviewForm } from '@/services/api/employee-creation';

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
  } = useEmployeeFormStore();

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
    getFnStates,
  } = useRefStore();

  const {
    companies,
    getAllCompanies,
    loading: companiesLoading,
  } = useCompanyStore();
  const { regions, getAllRegions, loading: regionsLoading } = useRegionStore();
  const {
    departments,
    getAllDepartments,
    loading: departmentsLoading,
  } = useDepartmentStore();
  const {
    divisions,
    getAllDivisions,
    loading: divisionsLoading,
  } = useDivisionStore();
  const {
    branches,
    getAllBranches,
    loading: branchesLoading,
  } = useBranchStore();

  const {
    managers,
    getManagersList,
    loading: managersLoading,
  } = useEmployeeStore();

  const {
    leaveTypes,
    getAllLeaveTypes,
    loading: leaveTypesLoading,
  } = useLeaveTypeStore();

  const [leaveEntitlements, setLeaveEntitlements] = useState<
    Record<number, string>
  >({});

  const [activeTab, setActiveTab] = useState('manual');

  const [openPopovers, setOpenPopovers] = useState<Record<string, boolean>>({});

  // OCR State Management
  const [ocrFile, setOcrFile] = useState<File | null>(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrProcessing, setOcrProcessing] = useState(false);
  const [ocrExtractedData, setOcrExtractedData] = useState<Record<string, any>>({});
  const [ocrError, setOcrError] = useState<string | null>(null);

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
            className="w-full justify-between bg-transparent h-8 text-sm px-3"
            disabled={disabled}
          >
            {selectedItem ? selectedItem[displayKey] : placeholder}
            <ChevronsUpDown className="ml-2 h-3 w-3 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
          <Command>
            <CommandInput
              placeholder={`Search ${placeholder.toLowerCase()}...`}
              className="h-8 text-sm"
            />
            <CommandList>
              <CommandEmpty className="text-sm p-2">
                No items found.
              </CommandEmpty>
              <CommandGroup>
                {items.map((item) => (
                  <CommandItem
                    key={item[valueKey]}
                    value={item[displayKey]}
                    className="text-sm"
                    onSelect={() => {
                      onValueChange(item[valueKey]);
                      closePopover(popoverKey);
                    }}
                  >
                    <Check
                      className={cn(
                        'mr-2 h-3 w-3',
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

  // OCR Handler Functions
  const handleDownloadInterviewForm = async () => {
    try {
      const response = await getInterviewForm();

      if (!response.ok) {
        throw new Error('Failed to download file');
      }

      const blob = new Blob([response.data as BlobPart], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
      const element = document.createElement('a');
      element.href = URL.createObjectURL(blob);
      element.download = '[Jurunilai] Interview Application Form.docx';
      element.style.display = 'none';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      URL.revokeObjectURL(element.href);

      toast.success('Interview form downloaded successfully');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download interview form. Please try again.');
    }
  };

  const handleOcrFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (!allowedTypes.includes(file.type)) {
      setOcrError(
        'Invalid file type. Please upload PDF, Image (JPG/PNG), or Word document'
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setOcrError('File size exceeds 10MB limit');
      return;
    }

    setOcrFile(file);
    setOcrError(null);
  };

  const handleProcessOcr = async () => {
    if (!ocrFile) {
      setOcrError('Please select a file to process');
      return;
    }

    setOcrProcessing(true);
    setOcrError(null);

    try {
      // Simulate OCR processing - in production, call your OCR API
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Mock OCR extracted data - replace with actual API response
      const mockExtractedData = {
        first_name: 'John',
        last_name: 'Doe',
        email: 'john.doe@company.com',
        phone: '+1234567890',
        nric: '123456-01-0001',
        gender: 'M',
        birthDate: '1990-01-15',
        maritalStatus: 'S',
        religion: 'I',
        race: 'M',
        placeOfBirth: 'Kuala Lumpur',
        qualification: 'BCS',
        company: 'Tech Solutions',
        joinDate: '2024-05-01',
      };

      setOcrExtractedData(mockExtractedData);
      toast.success('OCR processing completed successfully');
    } catch (error) {
      setOcrError('Failed to process document. Please try again.');
      toast.error('OCR processing failed');
    } finally {
      setOcrProcessing(false);
    }
  };

  const handleApplyOcrData = () => {
    // Apply extracted OCR data to the form
    updateCurrentEmployee({
      first_name: ocrExtractedData.first_name || currentEmployee.first_name,
      last_name: ocrExtractedData.last_name || currentEmployee.last_name,
      email: ocrExtractedData.email || currentEmployee.email,
      phone: ocrExtractedData.phone || currentEmployee.phone,
      nric: ocrExtractedData.nric || currentEmployee.nric,
      gender: ocrExtractedData.gender || currentEmployee.gender,
      birthDate: ocrExtractedData.birthDate || currentEmployee.birthDate,
      maritalStatus: ocrExtractedData.maritalStatus || currentEmployee.maritalStatus,
      religion: ocrExtractedData.religion || currentEmployee.religion,
      race: ocrExtractedData.race || currentEmployee.race,
      placeOfBirth: ocrExtractedData.placeOfBirth || currentEmployee.placeOfBirth,
      qualification: ocrExtractedData.qualification || currentEmployee.qualification,
      company: ocrExtractedData.company || currentEmployee.company,
      joined_date: ocrExtractedData.joinDate || currentEmployee.joined_date,
    });

    // Switch to manual tab
    setActiveTab('manual');
    toast.success('OCR data applied to form. Please review and make any corrections.');
  };

  useEffect(() => {
    const prefix = pathName.split('/')[1];
    const path = pathName.replace(`/${prefix}`, '') || '/';
    setUrlPath(path);
    setUrlPrefix(prefix);
  }, [pathName, urlPrefix]);

  useEffect(() => {
    fetchCountries();
    getFnStates();
    getFnCities();
    fetchGenders();
    fetchRaces();
    fetchReligions();
    fetchMaritalStatuses();
    fetchEmploymentTypes();
    fetchJobTitles();
    fetchQualifications();
    getAllCompanies();
    getAllRegions();
    getAllDepartments();
    getAllDivisions();
    getAllBranches();
    getAllLeaveTypes();
  }, []);

  useEffect(() => {
    if (currentEmployee.company) {
      const selectedCompany = companies.find(
        (c) => c.name === currentEmployee.company
      );
      if (selectedCompany) {
        updateCurrentEmployee({
          region: '',
          department: '',
          division: '',
          branch: '',
          current_reporting_to: '',
        });
        getManagersList(selectedCompany.id);
      }
    }
  }, [currentEmployee.company, companies]);

  useEffect(() => {
    if (currentEmployee.region) {
      updateCurrentEmployee({
        branch: '',
        department: '',
        division: '',
      });
    }
  }, [currentEmployee.region]);

  useEffect(() => {
    if (currentEmployee.branch) {
      updateCurrentEmployee({
        department: '',
        division: '',
      });
    }
  }, [currentEmployee.branch]);

  useEffect(() => {
    if (currentEmployee.country) {
      const selectedCountry = countries.find(
        (c) => c.name === currentEmployee.country
      );
      if (selectedCountry) {
        updateCurrentEmployee({
          state: '',
          city: '',
        });
      }
    }
  }, [currentEmployee.country, countries]);

  useEffect(() => {
    if (currentEmployee.state) {
      const selectedState = states.find(
        (s) => s.name === currentEmployee.state
      );
      if (selectedState) {
        updateCurrentEmployee({
          city: '',
        });
      }
    }
  }, [currentEmployee.state, states]);

  const getFilteredRegions = () => {
    if (!currentEmployee.company) return [];
    const selectedCompany = companies.find(
      (c) => c.name === currentEmployee.company
    );
    if (!selectedCompany) return [];
    return regions.filter((region) => region.company_id === selectedCompany.id);
  };

  const getFilteredDepartments = () => {
    return departments;
  };

  const getFilteredDivisions = () => {
    return divisions;
  };

  const getFilteredBranches = () => {
    if (!currentEmployee.region) return [];
    const selectedRegion = regions.find(
      (r) => r.name === currentEmployee.region
    );
    if (!selectedRegion) return [];
    return branches.filter((branch) => branch.region_id === selectedRegion.id);
  };

  const getFilteredStates = () => {
    if (!currentEmployee.country) return [];
    const selectedCountry = countries.find(
      (c) => c.name === currentEmployee.country
    );
    if (!selectedCountry) return [];
    return states.filter((state) => state.country_id === selectedCountry.id);
  };

  const getFilteredCities = () => {
    if (!currentEmployee.state) return [];
    const selectedState = states.find((s) => s.name === currentEmployee.state);
    if (!selectedState) return [];
    return cities.filter((city) => city.state_id === selectedState.id);
  };

  const handleSave = async () => {
    const formData = currentEmployee;

    const missingFields: string[] = [];

    if (!formData.first_name?.trim()) missingFields.push('First Name');
    if (!formData.last_name?.trim()) missingFields.push('Last Name');
    if (!formData.employeeId?.trim()) missingFields.push('Employee ID');
    if (!formData.gender?.trim()) missingFields.push('Gender');
    if (!formData.nric?.trim()) missingFields.push('Identification Number');
    // if (!formData.email?.trim()) missingFields.push('Email');
    if (!formData.phone?.trim()) missingFields.push('Phone Number');
    if (!formData.birthDate?.trim()) missingFields.push('Birth Date');
    if (!formData.maritalStatus?.trim()) missingFields.push('Marital Status');
    if (!formData.religion?.trim()) missingFields.push('Religion');
    if (!formData.race?.trim()) missingFields.push('Race');
    if (!formData.qualification?.trim()) missingFields.push('Qualification');

    if (!formData.company?.trim()) missingFields.push('Company');
    if (!formData.joined_date?.trim()) missingFields.push('Join Date');

    if (missingFields.length > 0) {
      toast.error('Missing Required Information', {
        description: `Please fill in the following fields: ${missingFields.join(
          ', '
        )}`,
      });
      return;
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error('Invalid Email', {
        description: 'Please enter a valid email address.',
      });
      return;
    }

    if (formData.gender && !genders.find((g) => g.code === formData.gender)) {
      toast.error('Invalid Selection', {
        description: 'Please select a valid gender from the dropdown.',
      });
      return;
    }

    if (
      formData.maritalStatus &&
      !maritalStatuses.find((m) => m.code === formData.maritalStatus)
    ) {
      toast.error('Invalid Selection', {
        description: 'Please select a valid marital status from the dropdown.',
      });
      return;
    }

    if (
      formData.religion &&
      !religions.find((r) => r.code === formData.religion)
    ) {
      toast.error('Invalid Selection', {
        description: 'Please select a valid religion from the dropdown.',
      });
      return;
    }

    if (formData.race && !races.find((r) => r.code === formData.race)) {
      toast.error('Invalid Selection', {
        description: 'Please select a valid race from the dropdown.',
      });
      return;
    }

    if (
      formData.qualification &&
      !qualifications.find((q) => q.code === formData.qualification)
    ) {
      toast.error('Invalid Selection', {
        description: 'Please select a valid qualification from the dropdown.',
      });
      return;
    }

    if (
      formData.company &&
      !companies.find((c) => c.name === formData.company)
    ) {
      toast.error('Invalid Selection', {
        description: 'Please select a valid company from the dropdown.',
      });
      return;
    }

    // const currentYear = new Date().getFullYear();
    // const entitlementsObject: Record<string, number> = {};

    // Object.entries(leaveEntitlements).forEach(([leaveTypeId, days]) => {
    //   const leaveType = leaveTypes.find(
    //     (lt) => lt.id === Number.parseInt(leaveTypeId)
    //   );
    //   if (leaveType && days && Number.parseFloat(days) > 0) {
    //     entitlementsObject[leaveType.code] = Number.parseFloat(days);
    //   }
    // });

    // const leaveEntitlementData = {
    //   year: currentYear,
    //   entitlements: entitlementsObject,
    // };

    const dataToSave = {
      ...formData //,
      //leaveEntitlement: leaveEntitlementData,
    };

    //console.log('Form data being sent to saveEmployee:', dataToSave);

    try {
      const response = await saveEmployee(dataToSave);
      if (response.ok) {
        toast.success('Success', {
          description: 'Employee has been added successfully.',
        });

        router.push(`/${urlPrefix}/employee/${response.data.data.employee.basicInfo.id}`);
      } else {
        toast.error('Error', {
          description: 'Failed to save employee. Please try again.',
        });
      }
    } catch (error) {
      console.log('Error in handleSave:', error);
      toast.error('Error', {
        description: 'Failed to save employee. Please try again.',
      });
    }
  };

  const handleBack = () => {
    resetCurrentEmployee();
    router.push(`/${urlPrefix}`);
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="p-6 bg-white">
        <Card>
          <CardHeader>
            <CardTitle>Add Employee</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="inline-flex">
                <TabsTrigger value="manual">Manual</TabsTrigger>
                <TabsTrigger value="ocr">OCR</TabsTrigger>
              </TabsList>

          <TabsContent value="manual" className="space-y-6 mt-6">
            <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
              <CardHeader>
                <CardTitle className="text-blue-900 flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  Employment Company
                </CardTitle>
                <p className="text-sm text-blue-700">
                  Select the company and employment details for this employee
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-blue-900 font-medium">Company *</Label>
                  <ComboBox
                    items={companies}
                    value={currentEmployee.company || ''}
                    onValueChange={(value) =>
                      updateCurrentEmployee({ company: value })
                    }
                    placeholder={
                      companiesLoading
                        ? 'Loading companies...'
                        : 'Select company'
                    }
                    displayKey="name"
                    valueKey="name"
                    popoverKey="company"
                    disabled={companiesLoading}
                  />
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-blue-900 border-b border-blue-200 pb-2">
                    Employment Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Region</Label>
                      <ComboBox
                        items={getFilteredRegions()}
                        value={currentEmployee.region || ''}
                        onValueChange={(value) =>
                          updateCurrentEmployee({ region: value })
                        }
                        placeholder={
                          !currentEmployee.company
                            ? 'Select company first'
                            : regionsLoading
                              ? 'Loading regions...'
                              : 'Select region'
                        }
                        displayKey="name"
                        valueKey="name"
                        popoverKey="region"
                        disabled={!currentEmployee.company || regionsLoading}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Branch</Label>
                      <ComboBox
                        items={getFilteredBranches()}
                        value={currentEmployee.branch || ''}
                        onValueChange={(value) =>
                          updateCurrentEmployee({ branch: value })
                        }
                        placeholder={
                          !currentEmployee.region
                            ? 'Select region first'
                            : branchesLoading
                              ? 'Loading branches...'
                              : 'Select branch'
                        }
                        displayKey="name"
                        valueKey="name"
                        popoverKey="branch"
                        disabled={!currentEmployee.region || branchesLoading}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Division</Label>
                      <ComboBox
                        items={getFilteredDivisions()}
                        value={currentEmployee.division || ''}
                        onValueChange={(value) =>
                          updateCurrentEmployee({ division: value })
                        }
                        placeholder={
                          !currentEmployee.branch
                            ? 'Select branch first'
                            : divisionsLoading
                              ? 'Loading divisions...'
                              : 'Select division'
                        }
                        displayKey="name"
                        valueKey="name"
                        popoverKey="division"
                        disabled={!currentEmployee.branch || divisionsLoading}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Department</Label>
                      <ComboBox
                        items={getFilteredDepartments()}
                        value={currentEmployee.department || ''}
                        onValueChange={(value) =>
                          updateCurrentEmployee({ department: value })
                        }
                        placeholder={
                          !currentEmployee.branch
                            ? 'Select branch first'
                            : departmentsLoading
                              ? 'Loading departments...'
                              : 'Select department'
                        }
                        displayKey="name"
                        valueKey="name"
                        popoverKey="department"
                        disabled={!currentEmployee.branch || departmentsLoading}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="jobTitle">Job Title</Label>
                      <ComboBox
                        items={jobTitles}
                        value={currentEmployee.jobTitle || ''}
                        onValueChange={(value) =>
                          updateCurrentEmployee({ jobTitle: value })
                        }
                        placeholder="Select job title"
                        displayKey="description"
                        valueKey="description"
                        popoverKey="jobTitle"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="employmentType">Employment Type</Label>
                      <ComboBox
                        items={employmentTypes}
                        value={currentEmployee.employmentType || ''}
                        onValueChange={(value) =>
                          updateCurrentEmployee({ employmentType: value })
                        }
                        placeholder="Select employment type"
                        displayKey="description"
                        valueKey="code"
                        popoverKey="employmentType"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="joinedDate">Join Date *</Label>
                      <Input
                        id="joinedDate"
                        type="date"
                        className="w-full h-8 text-sm px-3"
                        value={currentEmployee.joined_date || ''}
                        onChange={(e) =>
                          updateCurrentEmployee({ joined_date: e.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="reportingTo">Reporting To</Label>
                      <ComboBox
                        items={managers}
                        value={currentEmployee.current_reporting_to || ''}
                        onValueChange={(value) =>
                          updateCurrentEmployee({ current_reporting_to: value })
                        }
                        placeholder={
                          !currentEmployee.company
                            ? 'Select company first'
                            : managersLoading
                              ? 'Loading managers...'
                              : 'Select manager'
                        }
                        displayKey="full_name"
                        valueKey="id"
                        popoverKey="reportingTo"
                        disabled={!currentEmployee.company || managersLoading}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white">
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900 border-b pb-2">
                    Personal Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name *</Label>
                      <Input
                        id="firstName"
                        className="w-full h-8 text-sm px-3"
                        value={currentEmployee.first_name || ''}
                        onChange={(e) =>
                          updateCurrentEmployee({ first_name: e.target.value })
                        }
                        placeholder="Enter first name"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name *</Label>
                      <Input
                        id="lastName"
                        className="w-full h-8 text-sm px-3"
                        value={currentEmployee.last_name || ''}
                        onChange={(e) =>
                          updateCurrentEmployee({ last_name: e.target.value })
                        }
                        placeholder="Enter last name"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="employeeId">Employee ID *</Label>
                      <Input
                        id="employeeId"
                        className="w-full h-8 text-sm px-3"
                        value={currentEmployee.employeeId || ''}
                        onChange={(e) => {
                          const value = e.target.value.replace(
                            /[^a-zA-Z0-9]/g,
                            ''
                          );
                          updateCurrentEmployee({ employeeId: value });
                        }}
                        placeholder="Enter employee ID (alphanumeric only)"
                        maxLength={20}
                      />
                      <p className="text-xs text-muted-foreground">
                        Only letters and numbers allowed
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label>Gender *</Label>
                      <ComboBox
                        items={genders}
                        value={currentEmployee.gender || ''}
                        onValueChange={(value) =>
                          updateCurrentEmployee({ gender: value })
                        }
                        placeholder="Select gender"
                        displayKey="description"
                        valueKey="code"
                        popoverKey="gender"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="nric">Identification Number *</Label>
                      <Input
                        id="nric"
                        className="w-full h-8 text-sm px-3"
                        value={
                          currentEmployee.nric &&
                            currentEmployee.nric.length >= 6
                            ? currentEmployee.nric.length >= 8
                              ? `${currentEmployee.nric.slice(
                                0,
                                6
                              )}-${currentEmployee.nric.slice(6, 8)}${currentEmployee.nric.length > 8
                                ? `-${currentEmployee.nric.slice(8)}`
                                : ''
                              }`
                              : `${currentEmployee.nric.slice(
                                0,
                                6
                              )}-${currentEmployee.nric.slice(6)}`
                            : currentEmployee.nric || ''
                        }
                        onChange={(e) => {
                          const value = e.target.value
                            .replace(/\D/g, '')
                            .slice(0, 14);
                          updateCurrentEmployee({ nric: value });
                        }}
                        placeholder="Enter IC number (e.g., 990101-01-1234)"
                        maxLength={16}
                      />
                      <p className="text-xs text-muted-foreground">
                        Malaysia IC format: YYMMDD-PB-XXXX (max 14 digits)
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        className="w-full h-8 text-sm px-3"
                        value={currentEmployee.email || ''}
                        onChange={(e) =>
                          updateCurrentEmployee({ email: e.target.value })
                        }
                        placeholder="Enter email address"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number *</Label>
                      <PhoneInput
                        international
                        defaultCountry="MY"
                        placeholder="Enter a phone number"
                        className="w-full h-8 text-sm"
                        value={currentEmployee.phone || ''}
                        onChange={(val) =>
                          updateCurrentEmployee({ phone: val || '' })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="placeOfBirth">Place of Birth</Label>
                      <Input
                        id="placeOfBirth"
                        className="w-full h-8 text-sm px-3"
                        value={currentEmployee.placeOfBirth || ''}
                        onChange={(e) =>
                          updateCurrentEmployee({
                            placeOfBirth: e.target.value,
                          })
                        }
                        placeholder="Enter place of birth"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="birthDate">Birth Date *</Label>
                      <Input
                        id="birthDate"
                        type="date"
                        className="w-full h-8 text-sm px-3"
                        value={currentEmployee.birthDate || ''}
                        onChange={(e) =>
                          updateCurrentEmployee({ birthDate: e.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Marital Status *</Label>
                      <ComboBox
                        items={maritalStatuses}
                        value={currentEmployee.maritalStatus || ''}
                        onValueChange={(value) =>
                          updateCurrentEmployee({ maritalStatus: value })
                        }
                        placeholder="Select marital status"
                        displayKey="description"
                        valueKey="code"
                        popoverKey="maritalStatus"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Religion *</Label>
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
                      <Label>Race *</Label>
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
                      <Label>Qualification *</Label>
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
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* <Card className="bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200">
              <CardHeader>
                <CardTitle className="text-amber-900 flex items-center gap-2">
                  <div className="w-2 h-2 bg-amber-600 rounded-full"></div>
                  Leave Entitlement
                </CardTitle>
                <p className="text-sm text-amber-700">
                  Configure leave entitlements for this employee. Enter the
                  number of days for each leave type.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                {leaveTypesLoading ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Loading leave types...
                  </div>
                ) : leaveTypes.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No leave types available. Please configure leave types
                    first.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {leaveTypes
                      .filter((lt) => lt.is_active)
                      .map((leaveType) => (
                        <div
                          key={leaveType.id}
                          className="flex items-center gap-4 p-3 bg-white rounded-lg border border-amber-200"
                        >
                          <div className="flex-1">
                            <Label className="text-sm font-medium text-gray-900">
                              {leaveType.description}
                            </Label>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {leaveType.is_paid ? 'Paid' : 'Unpaid'} • Code:{' '}
                              {leaveType.code}
                            </p>
                          </div>
                          <div className="w-24">
                            <Input
                              type="number"
                              min="0"
                              placeholder="Days"
                              className="h-8 text-sm px-3"
                              value={
                                leaveEntitlements[leaveType.id] ||
                                leaveType.max_consecutive_days.toString()
                              }
                              onChange={(e) =>
                                setLeaveEntitlements((prev) => ({
                                  ...prev,
                                  [leaveType.id]: e.target.value,
                                }))
                              }
                            />
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card> */}
          </TabsContent>

          <TabsContent value="ocr" className="space-y-6 mt-6">
            {/* Download Interview Form Section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Download className="h-5 w-5 text-blue-600" />
                  Interview Application Form
                </CardTitle>
                <p className="text-sm text-gray-600 mt-2">
                  Download the interview form template and complete it manually
                </p>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={handleDownloadInterviewForm}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Interview Form
                </Button>
              </CardContent>
            </Card>

            {/* Upload Section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileUp className="h-5 w-5 text-green-600" />
                  Upload Completed Interview Form
                </CardTitle>
                <p className="text-sm text-gray-600 mt-2">
                  Upload the completed interview form for automatic data extraction
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* File Upload Area */}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
                  <input
                    id="ocr-file-input"
                    type="file"
                    onChange={handleOcrFileUpload}
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  />
                  <label
                    htmlFor="ocr-file-input"
                    className="cursor-pointer flex flex-col items-center gap-2"
                  >
                    <Upload className="h-8 w-8 text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900">
                        {ocrFile ? ocrFile.name : 'Click to upload or drag and drop'}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        PDF, JPG, PNG, or Word document (Max 10MB)
                      </p>
                    </div>
                  </label>
                </div>

                {/* Error Message */}
                {ocrError && (
                  <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-red-900">
                        Upload Error
                      </p>
                      <p className="text-sm text-red-700">{ocrError}</p>
                    </div>
                  </div>
                )}

                {/* File Selected Status */}
                {ocrFile && !ocrError && (
                  <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="text-sm font-medium text-blue-900">
                          File selected
                        </p>
                        <p className="text-xs text-blue-700">
                          {(ocrFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setOcrFile(null)}
                    >
                      Remove
                    </Button>
                  </div>
                )}

                {/* Process Button */}
                <Button
                  onClick={handleProcessOcr}
                  disabled={!ocrFile || ocrProcessing}
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                >
                  {ocrProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <FileUp className="h-4 w-4 mr-2" />
                      Process with OCR
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Extracted Data Section */}
            {Object.keys(ocrExtractedData).length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    Extracted Data
                  </CardTitle>
                  <p className="text-sm text-gray-600 mt-2">
                    Review the extracted information from the interview form. You can modify any field before saving.
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Personal Information */}
                  <div className="space-y-4">
                    <h3 className="font-medium text-gray-900 border-b pb-2">
                      Personal Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-600 font-medium">
                          First Name
                        </p>
                        <p className="text-sm font-semibold text-gray-900 mt-1">
                          {ocrExtractedData.first_name || '-'}
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-600 font-medium">
                          Last Name
                        </p>
                        <p className="text-sm font-semibold text-gray-900 mt-1">
                          {ocrExtractedData.last_name || '-'}
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-600 font-medium">
                          Email
                        </p>
                        <p className="text-sm font-semibold text-gray-900 mt-1">
                          {ocrExtractedData.email || '-'}
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-600 font-medium">
                          Phone
                        </p>
                        <p className="text-sm font-semibold text-gray-900 mt-1">
                          {ocrExtractedData.phone || '-'}
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-600 font-medium">
                          NRIC / ID Number
                        </p>
                        <p className="text-sm font-semibold text-gray-900 mt-1">
                          {ocrExtractedData.nric || '-'}
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-600 font-medium">
                          Birth Date
                        </p>
                        <p className="text-sm font-semibold text-gray-900 mt-1">
                          {ocrExtractedData.birthDate || '-'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Employment Information */}
                  <div className="space-y-4">
                    <h3 className="font-medium text-gray-900 border-b pb-2">
                      Employment Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-600 font-medium">
                          Company
                        </p>
                        <p className="text-sm font-semibold text-gray-900 mt-1">
                          {ocrExtractedData.company || '-'}
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-600 font-medium">
                          Join Date
                        </p>
                        <p className="text-sm font-semibold text-gray-900 mt-1">
                          {ocrExtractedData.joinDate || '-'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4 border-t">
                    <Button
                      onClick={handleApplyOcrData}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Apply Data to Form
                    </Button>
                    <Button
                      onClick={() => {
                        setOcrExtractedData({});
                        setOcrFile(null);
                      }}
                      variant="outline"
                    >
                      Clear
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Info Card */}
            {Object.keys(ocrExtractedData).length === 0 && ocrFile && !ocrProcessing && (
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="pt-6">
                  <div className="flex gap-3">
                    <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-blue-900">
                        Ready to process
                      </p>
                      <p className="text-sm text-blue-700 mt-1">
                        Click the "Process with OCR" button above to extract data from your interview form.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
          </CardContent>
        </Card>
      </div>

      <div className="fixed bottom-0 left-0 right-0 border-t bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90 z-50">
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex flex-col">
            <p className="text-sm font-medium text-gray-900">Ready to save?</p>
            <p className="text-xs text-gray-500">
              Please review all details carefully before submitting
            </p>
          </div>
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
  );
}
