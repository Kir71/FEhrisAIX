'use client';

import { CommandItem } from '@/components/ui/command';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Check, ChevronsUpDown, Save, ArrowLeft, Download, Upload, FileUp, Loader2, CheckCircle2, AlertCircle, Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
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
import { getInterviewForm, processInterviewOcr, type InterviewFormOcrResult, type OcrApiResponse } from '@/services/api/employee-creation';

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
    relationships,
    educations,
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
    getFnRelationships,
    getFnEducationLevel,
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

  const [activeTab, setActiveTab] = useState('ocr');
  const [manualSection, setManualSection] = useState('employment');

  const [openPopovers, setOpenPopovers] = useState<Record<string, boolean>>({});

  // ── OCR state ─────────────────────────────────────────────────────────────────
  const [ocrFile, setOcrFile]                     = useState<File | null>(null);
  const [ocrProcessing, setOcrProcessing]         = useState(false);
  const [ocrExtractedData, setOcrExtractedData]   = useState<InterviewFormOcrResult | null>(null);
  const [ocrMeta, setOcrMeta]                     = useState<OcrApiResponse['ocr'] | null>(null);
  const [ocrError, setOcrError]                   = useState<string | null>(null);

  // ── Inline add-form visibility ────────────────────────────────────────────────
  const [showAddCareer, setShowAddCareer]     = useState(false);
  const [showAddEducation, setShowAddEducation] = useState(false);
  const [showAddFamily, setShowAddFamily]     = useState(false);

  // ── Inline career form ────────────────────────────────────────────────────────
  const emptyCareer = { employer: '', position: '', employment_type: '', start_date: '', end_date: '', is_current: false, start_salary: '', end_salary: '', responsibilities: '', achievements: '', reason_for_leaving: '' };
  const [careerForm, setCareerForm] = useState(emptyCareer);

  // ── Inline education form ─────────────────────────────────────────────────────
  const emptyEducation = { institution_name: '', qualification: '', field_of_study: '', start_date: '', end_date: '', status: '', grade_type: '', grade_value: '', country: '' };
  const [educationForm, setEducationForm] = useState(emptyEducation);

  // ── Inline family form ────────────────────────────────────────────────────────
  const emptyFamily = { full_name: '', nric_no: '', date_of_birth: '', relationship: '', contact_number: '', occupation: '', employer: '', address: '', is_dependent: false, is_emergency_contact: false };
  const [familyForm, setFamilyForm] = useState(emptyFamily);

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

  // ── Step 1 fix: binary-safe download ─────────────────────────────────────────
  const handleDownloadInterviewForm = async () => {
    try {
      const response = await getInterviewForm();

      if (!response.ok || !response.data) {
        throw new Error(response.error || 'Failed to download file');
      }

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = '[Jurunilai] Interview Application Form.pdf';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success('Interview form downloaded successfully');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download interview form. Please try again.');
    }
  };

  // ── File selection — PDF only ─────────────────────────────────────────────────
  const handleOcrFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setOcrError('Please upload a PDF file. Fill in the form and save/print it as PDF before uploading.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setOcrError('File size exceeds the 10 MB limit.');
      return;
    }

    setOcrFile(file);
    setOcrError(null);
    setOcrExtractedData(null);
    setOcrMeta(null);
  };

  // ── Step 4: real OCR API call ─────────────────────────────────────────────────
  const handleProcessOcr = async () => {
    if (!ocrFile) {
      setOcrError('Please select a PDF file to process.');
      return;
    }

    setOcrProcessing(true);
    setOcrError(null);

    try {
      const response = await processInterviewOcr(ocrFile);

      if (!response.ok || !response.data) {
        const msg = response.errorType === 'password_required'
          ? 'The PDF is password protected. Please remove the password and try again.'
          : response.error || 'OCR processing failed. Please try again.';
        setOcrError(msg);
        toast.error('OCR processing failed');
        return;
      }

      setOcrExtractedData(response.data.extractedFields);
      setOcrMeta(response.data.ocr);
      toast.success('OCR processing completed. Please review the extracted data.');
    } catch (error) {
      setOcrError('An unexpected error occurred during OCR processing.');
      toast.error('OCR processing failed');
    } finally {
      setOcrProcessing(false);
    }
  };

  // ── Step 5: complete field mapping ───────────────────────────────────────────
  const handleApplyOcrData = () => {
    if (!ocrExtractedData) return;

    const nameParts   = (ocrExtractedData.full_name || '').trim().split(/\s+/);
    const firstName   = nameParts[0] || currentEmployee.first_name || '';
    const lastName    = nameParts.slice(1).join(' ') || currentEmployee.last_name || '';

    const matchedGender = genders.find(
      (g) => g.description.toLowerCase() === (ocrExtractedData.gender || '').toLowerCase()
    );

    const matchedRace = races.find(
      (r) => r.description.toLowerCase().includes((ocrExtractedData.race || '').toLowerCase())
    );

    const qualMap: Record<string, string> = {
      "diploma"          : "DIP",
      "certificate"      : "CERT",
      "stpm"             : "STPM",
      "spm"              : "SPM",
      "bachelor's degree": "BCS",
      "master's degree"  : "MCS",
      "doctorate"        : "PHD",
    };
    const qualKey  = (ocrExtractedData.highest_qualification || '').toLowerCase();
    const qualCode = qualMap[qualKey] || qualifications.find(
      (q) => q.description.toLowerCase() === qualKey
    )?.code || currentEmployee.qualification || '';

    updateCurrentEmployee({
      first_name    : firstName,
      last_name     : lastName,
      email         : ocrExtractedData.email         || currentEmployee.email    || '',
      phone         : ocrExtractedData.contact_number || currentEmployee.phone    || '',
      nric          : (ocrExtractedData.nric_no || '').replace(/\D/g, ''),
      gender        : matchedGender?.code             || currentEmployee.gender   || '',
      birthDate     : ocrExtractedData.date_of_birth  || currentEmployee.birthDate || '',
      race          : matchedRace?.code               || currentEmployee.race     || '',
      qualification : qualCode,
    });

    if (ocrExtractedData.employment_history?.length > 0) {
      ocrExtractedData.employment_history.forEach((job) => {
        addCareer({
          employer         : job.employer         || '',
          position         : job.position         || '',
          employment_type  : job.employment_type  || '',
          start_date       : job.start_date       || '',
          end_date         : job.end_date         || '',
          is_current       : false,
          start_salary     : job.start_salary     || '',
          end_salary       : job.end_salary       || '',
          responsibilities : job.responsibilities || '',
          achievements     : job.achievements     || '',
          reason_for_leaving: '',
        });
      });
    }

    if (ocrExtractedData.highest_qualification) {
      addEducation({
        institution_name : ocrExtractedData.institution           || '',
        qualification    : ocrExtractedData.highest_qualification || '',
        field_of_study   : '',
        start_date       : ocrExtractedData.education_start_date  || '',
        end_date         : ocrExtractedData.education_end_date    || '',
        status           : ocrExtractedData.education_status      || '',
        grade_type       : ocrExtractedData.grade_type            || '',
        grade_value      : ocrExtractedData.grade_value           || '',
        country          : '',
      });
    }

    if (ocrExtractedData.family_members?.length > 0) {
      ocrExtractedData.family_members.forEach((member) => {
        addFamilyMember({
          full_name        : member.name           || '',
          nric_no          : member.nric_no        || '',
          date_of_birth    : member.date_of_birth  || '',
          relationship     : member.relationship   || '',
          contact_number   : member.contact_number || '',
          occupation       : member.occupation     || '',
          employer         : member.employer       || '',
          address          : member.address        || '',
          is_dependent     : false,
          is_emergency_contact: false,
        });
      });
    }

    // Store the OCR file so it gets uploaded as EMPLOYMENT_APPLICATION on save
    if (ocrFile) {
      updateCurrentEmployee({ applicationFormFile: ocrFile } as any);
    }

    // Auto-fill emergency contact from OCR if present
    if (ocrExtractedData.emergency_contact?.name) {
      updateCurrentEmployee({
        emergencyContactName         : ocrExtractedData.emergency_contact.name         || '',
        emergencyContactRelationship : ocrExtractedData.emergency_contact.relationship || '',
        emergencyContactPhone        : ocrExtractedData.emergency_contact.contact_number || '',
      });
    }

    setActiveTab('manual');
    toast.success(
      'OCR data applied. Please review all fields and fill in any missing information before saving.'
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
    getFnRelationships();
    getFnEducationLevel();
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
      updateCurrentEmployee({ branch: '', department: '', division: '' });
    }
  }, [currentEmployee.region]);

  useEffect(() => {
    if (currentEmployee.branch) {
      updateCurrentEmployee({ department: '', division: '' });
    }
  }, [currentEmployee.branch]);

  useEffect(() => {
    if (currentEmployee.country) {
      const selectedCountry = countries.find(
        (c) => c.name === currentEmployee.country
      );
      if (selectedCountry) {
        updateCurrentEmployee({ state: '', city: '' });
      }
    }
  }, [currentEmployee.country, countries]);

  useEffect(() => {
    if (currentEmployee.state) {
      const selectedState = states.find((s) => s.name === currentEmployee.state);
      if (selectedState) {
        updateCurrentEmployee({ city: '' });
      }
    }
  }, [currentEmployee.state, states]);

  const getFilteredRegions = () => {
    if (!currentEmployee.company) return [];
    const selectedCompany = companies.find((c) => c.name === currentEmployee.company);
    if (!selectedCompany) return [];
    return regions.filter((region) => region.company_id === selectedCompany.id);
  };

  const getFilteredDepartments = () => departments;
  const getFilteredDivisions = () => divisions;

  const getFilteredBranches = () => {
    if (!currentEmployee.region) return [];
    const selectedRegion = regions.find((r) => r.name === currentEmployee.region);
    if (!selectedRegion) return [];
    return branches.filter((branch) => branch.region_id === selectedRegion.id);
  };

  const getFilteredStates = () => {
    if (!currentEmployee.country) return [];
    const selectedCountry = countries.find((c) => c.name === currentEmployee.country);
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

    if (!formData.first_name?.trim())    missingFields.push('First Name');
    if (!formData.last_name?.trim())     missingFields.push('Last Name');
    if (!formData.employeeId?.trim())    missingFields.push('Employee ID');
    if (!formData.gender?.trim())        missingFields.push('Gender');
    if (!formData.nric?.trim())          missingFields.push('Identification Number');
    if (!formData.phone?.trim())         missingFields.push('Phone Number');
    if (!formData.birthDate?.trim())     missingFields.push('Birth Date');
    if (!formData.maritalStatus?.trim()) missingFields.push('Marital Status');
    if (!formData.religion?.trim())      missingFields.push('Religion');
    if (!formData.race?.trim())          missingFields.push('Race');
    if (!formData.qualification?.trim()) missingFields.push('Qualification');
    if (!formData.company?.trim())       missingFields.push('Company');
    if (!formData.joined_date?.trim())   missingFields.push('Join Date');

    if (missingFields.length > 0) {
      toast.error('Missing Required Information', {
        description: `Please fill in the following fields: ${missingFields.join(', ')}`,
      });
      return;
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error('Invalid Email', { description: 'Please enter a valid email address.' });
      return;
    }

    if (formData.gender && !genders.find((g) => g.code === formData.gender)) {
      toast.error('Invalid Selection', { description: 'Please select a valid gender from the dropdown.' });
      return;
    }

    if (formData.maritalStatus && !maritalStatuses.find((m) => m.code === formData.maritalStatus)) {
      toast.error('Invalid Selection', { description: 'Please select a valid marital status from the dropdown.' });
      return;
    }

    if (formData.religion && !religions.find((r) => r.code === formData.religion)) {
      toast.error('Invalid Selection', { description: 'Please select a valid religion from the dropdown.' });
      return;
    }

    if (formData.race && !races.find((r) => r.code === formData.race)) {
      toast.error('Invalid Selection', { description: 'Please select a valid race from the dropdown.' });
      return;
    }

    if (formData.qualification && !qualifications.find((q) => q.code === formData.qualification)) {
      toast.error('Invalid Selection', { description: 'Please select a valid qualification from the dropdown.' });
      return;
    }

    if (formData.company && !companies.find((c) => c.name === formData.company)) {
      toast.error('Invalid Selection', { description: 'Please select a valid company from the dropdown.' });
      return;
    }

    const dataToSave = { ...formData };

    try {
      const response = await saveEmployee(dataToSave);
      if (response.ok) {
        toast.success('Success', { description: 'Employee has been added successfully.' });
        router.push(`/${urlPrefix}/employee/${response.data.data.employee.basicInfo.id}`);
      } else {
        toast.error('Error', { description: 'Failed to save employee. Please try again.' });
      }
    } catch (error) {
      console.log('Error in handleSave:', error);
      toast.error('Error', { description: 'Failed to save employee. Please try again.' });
    }
  };

  const handleBack = () => {
    resetCurrentEmployee();
    router.push(`/${urlPrefix}`);
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Add Employee</h1>
        <p className="text-sm text-slate-600 mt-1">
          Create a new employee record in the system
        </p>
      </div>

      {/* Main Content with Sticky Tabs */}
      <div className="border border-slate-200 bg-white rounded-lg overflow-clip">
        {/* Sticky Tabs Navigation */}
        <div className="sticky top-14 z-20 bg-white border-b border-slate-200">
          {/* Top-level OCR / Manual tabs */}
          <div className="flex">
            {['ocr', 'manual'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  'px-6 py-4 text-sm font-medium transition-colors border-b-2',
                  activeTab === tab
                    ? 'text-blue-600 border-blue-600'
                    : 'text-slate-600 border-transparent hover:text-slate-900'
                )}
              >
                {tab === 'ocr' ? 'OCR Upload' : 'Manual Entry'}
              </button>
            ))}
          </div>

          {/* Manual section sub-tabs (only visible on Manual tab) */}
          {activeTab === 'manual' && (
            <div className="flex gap-0 overflow-x-auto border-t border-slate-100 bg-slate-50">
              {[
                { key: 'employment', label: 'Employment' },
                { key: 'personal',   label: 'Personal Info' },
                { key: 'address',    label: 'Address' },
                { key: 'emergency',  label: 'Emergency Contact' },
                { key: 'career',     label: `Career${currentEmployee.careerHistory.length ? ` (${currentEmployee.careerHistory.length})` : ''}` },
                { key: 'education',  label: `Education${currentEmployee.education.length ? ` (${currentEmployee.education.length})` : ''}` },
                { key: 'family',     label: `Family${currentEmployee.family.length ? ` (${currentEmployee.family.length})` : ''}` },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setManualSection(key)}
                  className={cn(
                    'shrink-0 px-5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap border-b-2',
                    manualSection === key
                      ? 'text-blue-600 border-blue-600 bg-white'
                      : 'text-slate-500 border-transparent hover:text-slate-900 hover:bg-slate-100'
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Tab Content */}
        <div>

          {/* ── MANUAL TAB ── */}
          {activeTab === 'manual' && (
            <div>

              {/* ── Employment section ── */}
              {manualSection === 'employment' && (
              <div className="p-6 grid grid-cols-3 gap-6">
                <div className="pr-4">
                  <h2 className="text-lg font-semibold text-slate-900 mb-2">Employment</h2>
                  <p className="text-sm text-slate-600">Company and employment details for this employee.</p>
                </div>
                <div className="col-span-2 space-y-6">
                  <div className="space-y-2">
                    <Label className="font-medium">Company *</Label>
                    <ComboBox
                      items={companies}
                      value={currentEmployee.company || ''}
                      onValueChange={(value) => updateCurrentEmployee({ company: value })}
                      placeholder={companiesLoading ? 'Loading companies...' : 'Select company'}
                      displayKey="name"
                      valueKey="name"
                      popoverKey="company"
                      disabled={companiesLoading}
                    />
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wide border-b pb-2">
                      Employment Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Region</Label>
                        <ComboBox
                          items={getFilteredRegions()}
                          value={currentEmployee.region || ''}
                          onValueChange={(value) => updateCurrentEmployee({ region: value })}
                          placeholder={
                            !currentEmployee.company ? 'Select company first'
                            : regionsLoading ? 'Loading regions...'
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
                          onValueChange={(value) => updateCurrentEmployee({ branch: value })}
                          placeholder={
                            !currentEmployee.region ? 'Select region first'
                            : branchesLoading ? 'Loading branches...'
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
                          onValueChange={(value) => updateCurrentEmployee({ division: value })}
                          placeholder={
                            !currentEmployee.branch ? 'Select branch first'
                            : divisionsLoading ? 'Loading divisions...'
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
                          onValueChange={(value) => updateCurrentEmployee({ department: value })}
                          placeholder={
                            !currentEmployee.branch ? 'Select branch first'
                            : departmentsLoading ? 'Loading departments...'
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
                          onValueChange={(value) => updateCurrentEmployee({ jobTitle: value })}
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
                          onValueChange={(value) => updateCurrentEmployee({ employmentType: value })}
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
                          onChange={(e) => updateCurrentEmployee({ joined_date: e.target.value })}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="reportingTo">Reporting To</Label>
                        <ComboBox
                          items={managers}
                          value={currentEmployee.current_reporting_to || ''}
                          onValueChange={(value) => updateCurrentEmployee({ current_reporting_to: value })}
                          placeholder={
                            !currentEmployee.company ? 'Select company first'
                            : managersLoading ? 'Loading managers...'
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
                </div>
              </div>
              )}

              {/* ── Personal Info section ── */}
              {manualSection === 'personal' && (
              <div className="border-t border-slate-100 p-6 grid grid-cols-3 gap-6">
                <div className="pr-4">
                  <h2 className="text-lg font-semibold text-slate-900 mb-2">Personal Info</h2>
                  <p className="text-sm text-slate-600">Name, ID, contact details and demographic information.</p>
                </div>
                <div className="col-span-2 space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wide border-b pb-2">
                      Personal Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">First Name *</Label>
                        <Input
                          id="firstName"
                          className="w-full h-8 text-sm px-3"
                          value={currentEmployee.first_name || ''}
                          onChange={(e) => updateCurrentEmployee({ first_name: e.target.value })}
                          placeholder="Enter first name"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name *</Label>
                        <Input
                          id="lastName"
                          className="w-full h-8 text-sm px-3"
                          value={currentEmployee.last_name || ''}
                          onChange={(e) => updateCurrentEmployee({ last_name: e.target.value })}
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
                            const value = e.target.value.replace(/[^a-zA-Z0-9]/g, '');
                            updateCurrentEmployee({ employeeId: value });
                          }}
                          placeholder="Enter employee ID (alphanumeric only)"
                          maxLength={20}
                        />
                        <p className="text-xs text-muted-foreground">Only letters and numbers allowed</p>
                      </div>

                      <div className="space-y-2">
                        <Label>Gender *</Label>
                        <ComboBox
                          items={genders}
                          value={currentEmployee.gender || ''}
                          onValueChange={(value) => updateCurrentEmployee({ gender: value })}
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
                            currentEmployee.nric && currentEmployee.nric.length >= 6
                              ? currentEmployee.nric.length >= 8
                                ? `${currentEmployee.nric.slice(0, 6)}-${currentEmployee.nric.slice(6, 8)}${
                                    currentEmployee.nric.length > 8
                                      ? `-${currentEmployee.nric.slice(8)}`
                                      : ''
                                  }`
                                : `${currentEmployee.nric.slice(0, 6)}-${currentEmployee.nric.slice(6)}`
                              : currentEmployee.nric || ''
                          }
                          onChange={(e) => {
                            const value = e.target.value.replace(/\D/g, '').slice(0, 14);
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
                          onChange={(e) => updateCurrentEmployee({ email: e.target.value })}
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
                          onChange={(val) => updateCurrentEmployee({ phone: val || '' })}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="placeOfBirth">Place of Birth</Label>
                        <Input
                          id="placeOfBirth"
                          className="w-full h-8 text-sm px-3"
                          value={currentEmployee.placeOfBirth || ''}
                          onChange={(e) => updateCurrentEmployee({ placeOfBirth: e.target.value })}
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
                          onChange={(e) => updateCurrentEmployee({ birthDate: e.target.value })}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Marital Status *</Label>
                        <ComboBox
                          items={maritalStatuses}
                          value={currentEmployee.maritalStatus || ''}
                          onValueChange={(value) => updateCurrentEmployee({ maritalStatus: value })}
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
                          onValueChange={(value) => updateCurrentEmployee({ religion: value })}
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
                          onValueChange={(value) => updateCurrentEmployee({ race: value })}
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
                          onValueChange={(value) => updateCurrentEmployee({ qualification: value })}
                          placeholder="Select qualification"
                          displayKey="description"
                          valueKey="code"
                          popoverKey="qualification"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              )}

              {/* ── Address ── */}
              {manualSection === 'address' && (
              <div className="border-t border-slate-100 p-6 grid grid-cols-3 gap-6">
                <div className="pr-4">
                  <h2 className="text-lg font-semibold text-slate-900 mb-2">Address</h2>
                  <p className="text-sm text-slate-600">Residential address and location details.</p>
                </div>
                <div className="col-span-2 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Textarea
                      id="address"
                      className="text-sm"
                      value={currentEmployee.address || ''}
                      onChange={(e) => updateCurrentEmployee({ address: e.target.value })}
                      placeholder="Enter full address"
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Country</Label>
                      <ComboBox
                        items={countries}
                        value={currentEmployee.country || ''}
                        onValueChange={(value) => updateCurrentEmployee({ country: value })}
                        placeholder="Select country"
                        displayKey="name"
                        valueKey="name"
                        popoverKey="country"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>State</Label>
                      <ComboBox
                        items={getFilteredStates()}
                        value={currentEmployee.state || ''}
                        onValueChange={(value) => updateCurrentEmployee({ state: value })}
                        placeholder={!currentEmployee.country ? 'Select country first' : 'Select state'}
                        displayKey="name"
                        valueKey="name"
                        popoverKey="state"
                        disabled={!currentEmployee.country}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>City</Label>
                      <ComboBox
                        items={getFilteredCities()}
                        value={currentEmployee.city || ''}
                        onValueChange={(value) => updateCurrentEmployee({ city: value })}
                        placeholder={!currentEmployee.state ? 'Select state first' : 'Select city'}
                        displayKey="name"
                        valueKey="name"
                        popoverKey="city"
                        disabled={!currentEmployee.state}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="postcode">Postcode</Label>
                      <Input
                        id="postcode"
                        className="w-full h-8 text-sm px-3"
                        value={currentEmployee.postcode || ''}
                        onChange={(e) => updateCurrentEmployee({ postcode: e.target.value })}
                        placeholder="Enter postcode"
                      />
                    </div>
                  </div>
                </div>
              </div>
              )}

              {/* ── Emergency Contact ── */}
              {manualSection === 'emergency' && (
              <div className="border-t border-slate-100 p-6 grid grid-cols-3 gap-6">
                <div className="pr-4">
                  <h2 className="text-lg font-semibold text-slate-900 mb-2">Emergency Contact</h2>
                  <p className="text-sm text-slate-600">Person to contact in case of an emergency.</p>
                </div>
                <div className="col-span-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="emergencyContactName">Name</Label>
                      <Input
                        id="emergencyContactName"
                        className="w-full h-8 text-sm px-3"
                        value={currentEmployee.emergencyContactName || ''}
                        onChange={(e) => updateCurrentEmployee({ emergencyContactName: e.target.value })}
                        placeholder="Enter contact name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="emergencyContactRelationship">Relationship</Label>
                      <Input
                        id="emergencyContactRelationship"
                        className="w-full h-8 text-sm px-3"
                        value={currentEmployee.emergencyContactRelationship || ''}
                        onChange={(e) => updateCurrentEmployee({ emergencyContactRelationship: e.target.value })}
                        placeholder="e.g. Spouse, Parent"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="emergencyContactPhone">Phone Number</Label>
                      <PhoneInput
                        international
                        defaultCountry="MY"
                        placeholder="Enter phone number"
                        className="w-full h-8 text-sm"
                        value={currentEmployee.emergencyContactPhone || ''}
                        onChange={(val) => updateCurrentEmployee({ emergencyContactPhone: val || '' })}
                      />
                    </div>
                  </div>
                </div>
              </div>
              )}

              {/* ── Career History ── */}
              {manualSection === 'career' && (
              <div className="border-t border-slate-100 p-6 grid grid-cols-3 gap-6">
                <div className="pr-4">
                  <h2 className="text-lg font-semibold text-slate-900 mb-2">Career History</h2>
                  <p className="text-sm text-slate-600">Previous employment and work experience.</p>
                </div>
                <div className="col-span-2">
                  <div className="flex justify-end mb-4">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => { setShowAddCareer(true); setCareerForm(emptyCareer); }}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Career
                    </Button>
                  </div>
                  {/* Existing entries */}
                  {currentEmployee.careerHistory.length > 0 && (
                    <div className="space-y-2">
                      {currentEmployee.careerHistory.map((career) => (
                        <div key={career.id} className="flex items-start justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg">
                          <div>
                            <p className="text-sm font-medium text-slate-900">{career.position || '—'} @ {career.employer || '—'}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{career.employment_type || ''} · {career.start_date || '—'} → {career.is_current ? 'Present' : (career.end_date || '—')}</p>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeCareer(career.id)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 ml-2 shrink-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Inline add form */}
                  {showAddCareer && (
                    <div className="border border-blue-200 rounded-lg p-4 bg-blue-50 space-y-4">
                      <h4 className="text-sm font-semibold text-blue-900">New Career Entry</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <Label className="text-xs">Company / Employer *</Label>
                          <Input className="h-8 text-sm" value={careerForm.employer} onChange={(e) => setCareerForm({ ...careerForm, employer: e.target.value })} placeholder="Company name" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Position / Job Title *</Label>
                          <Input className="h-8 text-sm" value={careerForm.position} onChange={(e) => setCareerForm({ ...careerForm, position: e.target.value })} placeholder="Job title" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Employment Type</Label>
                          <Select value={careerForm.employment_type} onValueChange={(v) => setCareerForm({ ...careerForm, employment_type: v })}>
                            <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Select type" /></SelectTrigger>
                            <SelectContent>
                              {employmentTypes.map((et) => (
                                <SelectItem key={et.id} value={et.description}>{et.description}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Start Date</Label>
                          <Input type="date" className="h-8 text-sm" value={careerForm.start_date} onChange={(e) => setCareerForm({ ...careerForm, start_date: e.target.value })} />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">End Date</Label>
                          <Input type="date" className="h-8 text-sm" value={careerForm.end_date} onChange={(e) => setCareerForm({ ...careerForm, end_date: e.target.value })} disabled={careerForm.is_current} />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Start Salary</Label>
                          <Input className="h-8 text-sm" value={careerForm.start_salary} onChange={(e) => setCareerForm({ ...careerForm, start_salary: e.target.value })} placeholder="e.g. 3000" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">End Salary</Label>
                          <Input className="h-8 text-sm" value={careerForm.end_salary} onChange={(e) => setCareerForm({ ...careerForm, end_salary: e.target.value })} placeholder="e.g. 5000" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Reason for Leaving</Label>
                          <Input className="h-8 text-sm" value={careerForm.reason_for_leaving} onChange={(e) => setCareerForm({ ...careerForm, reason_for_leaving: e.target.value })} placeholder="Optional" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Responsibilities</Label>
                        <Textarea className="text-sm" rows={2} value={careerForm.responsibilities} onChange={(e) => setCareerForm({ ...careerForm, responsibilities: e.target.value })} placeholder="Describe responsibilities" />
                      </div>
                      <div className="flex items-center gap-2">
                        <Checkbox id="is_current_career" checked={careerForm.is_current} onCheckedChange={(c) => setCareerForm({ ...careerForm, is_current: c as boolean, end_date: c ? '' : careerForm.end_date })} />
                        <Label htmlFor="is_current_career" className="text-xs font-normal cursor-pointer">Current position</Label>
                      </div>
                      <div className="flex gap-2 justify-end">
                        <Button type="button" variant="outline" size="sm" onClick={() => setShowAddCareer(false)}>Cancel</Button>
                        <Button type="button" size="sm" onClick={() => {
                          if (!careerForm.employer.trim() || !careerForm.position.trim()) {
                            toast.error('Please fill in Company and Position.');
                            return;
                          }
                          addCareer(careerForm);
                          setShowAddCareer(false);
                          setCareerForm(emptyCareer);
                        }}>Add Entry</Button>
                      </div>
                    </div>
                  )}

                  {currentEmployee.careerHistory.length === 0 && !showAddCareer && (
                    <p className="text-sm text-slate-400 text-center py-4">No career history added yet.</p>
                  )}
                </div>
              </div>
              )}

              {/* ── Education ── */}
              {manualSection === 'education' && (
              <div className="border-t border-slate-100 p-6 grid grid-cols-3 gap-6">
                <div className="pr-4">
                  <h2 className="text-lg font-semibold text-slate-900 mb-2">Education</h2>
                  <p className="text-sm text-slate-600">Academic qualifications and certifications.</p>
                </div>
                <div className="col-span-2">
                  <div className="flex justify-end mb-4">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => { setShowAddEducation(true); setEducationForm(emptyEducation); }}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Education
                    </Button>
                  </div>
                  {currentEmployee.education.length > 0 && (
                    <div className="space-y-2">
                      {currentEmployee.education.map((edu) => (
                        <div key={edu.id} className="flex items-start justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg">
                          <div>
                            <p className="text-sm font-medium text-slate-900">{edu.qualification || '—'} — {edu.institution_name || '—'}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{edu.field_of_study || ''} · {edu.start_date || '—'} → {edu.end_date || '—'}</p>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeEducation(edu.id)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 ml-2 shrink-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {showAddEducation && (
                    <div className="border border-blue-200 rounded-lg p-4 bg-blue-50 space-y-4">
                      <h4 className="text-sm font-semibold text-blue-900">New Education Entry</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <Label className="text-xs">Institution Name *</Label>
                          <Input className="h-8 text-sm" value={educationForm.institution_name} onChange={(e) => setEducationForm({ ...educationForm, institution_name: e.target.value })} placeholder="Institution name" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Qualification *</Label>
                          <Select value={educationForm.qualification} onValueChange={(v) => setEducationForm({ ...educationForm, qualification: v })}>
                            <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Select qualification" /></SelectTrigger>
                            <SelectContent>
                              {qualifications.map((q) => (
                                <SelectItem key={q.id} value={q.description}>{q.description}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Field of Study</Label>
                          <Input className="h-8 text-sm" value={educationForm.field_of_study} onChange={(e) => setEducationForm({ ...educationForm, field_of_study: e.target.value })} placeholder="e.g. Computer Science" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Country</Label>
                          <ComboBox items={countries} value={educationForm.country} onValueChange={(v) => setEducationForm({ ...educationForm, country: v })} placeholder="Select country" displayKey="name" valueKey="name" popoverKey="eduCountry" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Start Date</Label>
                          <Input type="date" className="h-8 text-sm" value={educationForm.start_date} onChange={(e) => setEducationForm({ ...educationForm, start_date: e.target.value })} />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">End Date</Label>
                          <Input type="date" className="h-8 text-sm" value={educationForm.end_date} onChange={(e) => setEducationForm({ ...educationForm, end_date: e.target.value })} />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Status</Label>
                          <Select value={educationForm.status} onValueChange={(v) => setEducationForm({ ...educationForm, status: v })}>
                            <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Select status" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="COMPLETED">Completed</SelectItem>
                              <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                              <SelectItem value="INCOMPLETE">Incomplete</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Grade Type</Label>
                          <Select value={educationForm.grade_type} onValueChange={(v) => setEducationForm({ ...educationForm, grade_type: v })}>
                            <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Select grade type" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="GPA">GPA</SelectItem>
                              <SelectItem value="CGPA">CGPA</SelectItem>
                              <SelectItem value="Percentage">Percentage</SelectItem>
                              <SelectItem value="Grade">Grade</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Grade Value</Label>
                          <Input className="h-8 text-sm" value={educationForm.grade_value} onChange={(e) => setEducationForm({ ...educationForm, grade_value: e.target.value })} placeholder="e.g. 3.75" />
                        </div>
                      </div>
                      <div className="flex gap-2 justify-end">
                        <Button type="button" variant="outline" size="sm" onClick={() => setShowAddEducation(false)}>Cancel</Button>
                        <Button type="button" size="sm" onClick={() => {
                          if (!educationForm.institution_name.trim() || !educationForm.qualification.trim()) {
                            toast.error('Please fill in Institution and Qualification.');
                            return;
                          }
                          addEducation(educationForm);
                          setShowAddEducation(false);
                          setEducationForm(emptyEducation);
                        }}>Add Entry</Button>
                      </div>
                    </div>
                  )}

                  {currentEmployee.education.length === 0 && !showAddEducation && (
                    <p className="text-sm text-slate-400 text-center py-4">No education history added yet.</p>
                  )}
                </div>
              </div>
              )}

              {/* ── Family Members ── */}
              {manualSection === 'family' && (
              <div className="border-t border-slate-100 p-6 grid grid-cols-3 gap-6">
                <div className="pr-4">
                  <h2 className="text-lg font-semibold text-slate-900 mb-2">Family Members</h2>
                  <p className="text-sm text-slate-600">Dependants, next of kin and emergency contacts.</p>
                </div>
                <div className="col-span-2">
                  <div className="flex justify-end mb-4">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => { setShowAddFamily(true); setFamilyForm(emptyFamily); }}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Family Member
                    </Button>
                  </div>
                  {currentEmployee.family.length > 0 && (
                    <div className="space-y-2">
                      {currentEmployee.family.map((member) => (
                        <div key={member.id} className="flex items-start justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg">
                          <div>
                            <p className="text-sm font-medium text-slate-900">{member.full_name || '—'} — {member.relationship || '—'}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{member.contact_number || ''}{member.occupation ? ` · ${member.occupation}` : ''}</p>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFamilyMember(member.id)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 ml-2 shrink-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {showAddFamily && (
                    <div className="border border-blue-200 rounded-lg p-4 bg-blue-50 space-y-4">
                      <h4 className="text-sm font-semibold text-blue-900">New Family Member</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <Label className="text-xs">Full Name *</Label>
                          <Input className="h-8 text-sm" value={familyForm.full_name} onChange={(e) => setFamilyForm({ ...familyForm, full_name: e.target.value })} placeholder="Full name" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Relationship *</Label>
                          <ComboBox items={relationships} value={familyForm.relationship} onValueChange={(v) => setFamilyForm({ ...familyForm, relationship: v })} placeholder="Select relationship" displayKey="description" valueKey="description" popoverKey="familyRelationship" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">NRIC / Passport</Label>
                          <Input className="h-8 text-sm" value={familyForm.nric_no} onChange={(e) => setFamilyForm({ ...familyForm, nric_no: e.target.value })} placeholder="NRIC or passport" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Date of Birth</Label>
                          <Input type="date" className="h-8 text-sm" value={familyForm.date_of_birth} onChange={(e) => setFamilyForm({ ...familyForm, date_of_birth: e.target.value })} />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Phone Number</Label>
                          <PhoneInput international defaultCountry="MY" placeholder="Phone number" className="h-8 text-sm" value={familyForm.contact_number} onChange={(v) => setFamilyForm({ ...familyForm, contact_number: v || '' })} />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Occupation</Label>
                          <Input className="h-8 text-sm" value={familyForm.occupation} onChange={(e) => setFamilyForm({ ...familyForm, occupation: e.target.value })} placeholder="Occupation" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Employer</Label>
                          <Input className="h-8 text-sm" value={familyForm.employer} onChange={(e) => setFamilyForm({ ...familyForm, employer: e.target.value })} placeholder="Employer" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Address</Label>
                        <Textarea className="text-sm" rows={2} value={familyForm.address} onChange={(e) => setFamilyForm({ ...familyForm, address: e.target.value })} placeholder="Address" />
                      </div>
                      <div className="flex gap-4">
                        <div className="flex items-center gap-2">
                          <Checkbox id="fam_dependent" checked={familyForm.is_dependent} onCheckedChange={(c) => setFamilyForm({ ...familyForm, is_dependent: c as boolean })} />
                          <Label htmlFor="fam_dependent" className="text-xs font-normal cursor-pointer">Is Dependent</Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <Checkbox id="fam_emergency" checked={familyForm.is_emergency_contact} onCheckedChange={(c) => setFamilyForm({ ...familyForm, is_emergency_contact: c as boolean })} />
                          <Label htmlFor="fam_emergency" className="text-xs font-normal cursor-pointer">Is Emergency Contact</Label>
                        </div>
                      </div>
                      <div className="flex gap-2 justify-end">
                        <Button type="button" variant="outline" size="sm" onClick={() => setShowAddFamily(false)}>Cancel</Button>
                        <Button type="button" size="sm" onClick={() => {
                          if (!familyForm.full_name.trim() || !familyForm.relationship.trim()) {
                            toast.error('Please fill in Full Name and Relationship.');
                            return;
                          }
                          addFamilyMember(familyForm);
                          setShowAddFamily(false);
                          setFamilyForm(emptyFamily);
                        }}>Add Entry</Button>
                      </div>
                    </div>
                  )}

                  {currentEmployee.family.length === 0 && !showAddFamily && (
                    <p className="text-sm text-slate-400 text-center py-4">No family members added yet.</p>
                  )}
                </div>
              </div>
              )}

            </div>
          )}

          {/* ── OCR TAB ── */}
          {activeTab === 'ocr' && (
            <div className="space-y-6 p-6">
              {/* Download section */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Download className="h-5 w-5 text-blue-600" />
                    Step 1 — Download Interview Form
                  </CardTitle>
                  <p className="text-sm text-gray-600 mt-1">
                    Download the PDF form, fill it in, then upload the completed copy below.
                  </p>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={handleDownloadInterviewForm}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Interview Form (PDF)
                  </Button>
                </CardContent>
              </Card>

              {/* Upload section */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <FileUp className="h-5 w-5 text-green-600" />
                    Step 2 — Upload Completed Form
                  </CardTitle>
                  <p className="text-sm text-gray-600 mt-1">
                    Upload the filled-in PDF. Only PDF files are accepted (max 10 MB).
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Drop zone */}
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
                    <input
                      id="ocr-file-input"
                      type="file"
                      accept=".pdf"
                      onChange={handleOcrFileUpload}
                      className="hidden"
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
                        <p className="text-sm text-gray-500 mt-1">PDF only (max 10 MB)</p>
                      </div>
                    </label>
                  </div>

                  {/* Error */}
                  {ocrError && (
                    <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-red-900">Error</p>
                        <p className="text-sm text-red-700">{ocrError}</p>
                      </div>
                    </div>
                  )}

                  {/* File selected */}
                  {ocrFile && !ocrError && (
                    <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="text-sm font-medium text-blue-900">{ocrFile.name}</p>
                          <p className="text-xs text-blue-700">
                            {(ocrFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setOcrFile(null);
                          setOcrExtractedData(null);
                          setOcrMeta(null);
                        }}
                      >
                        Remove
                      </Button>
                    </div>
                  )}

                  {/* Process button */}
                  <Button
                    onClick={handleProcessOcr}
                    disabled={!ocrFile || ocrProcessing}
                    className="w-full bg-green-600 hover:bg-green-700 text-white"
                  >
                    {ocrProcessing ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processing — this may take up to 30 seconds...
                      </>
                    ) : (
                      <>
                        <FileUp className="h-4 w-4 mr-2" />
                        Process with OCR
                      </>
                    )}
                  </Button>

                  {/* Confidence badge */}
                  {ocrMeta && (
                    <p className="text-xs text-gray-500 text-center">
                      OCR confidence: {ocrMeta.ocrConfidence ?? 'N/A'}%
                      &nbsp;·&nbsp;
                      {ocrMeta.pageCount ?? '—'} page(s)
                      &nbsp;·&nbsp;
                      {ocrMeta.processingTime
                        ? `${(ocrMeta.processingTime / 1000).toFixed(1)}s`
                        : '—'}
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Step 3: Extracted data review */}
              {ocrExtractedData && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                      Step 3 — Review Extracted Data
                    </CardTitle>
                    <p className="text-sm text-gray-600 mt-1">
                      Review all extracted information carefully before applying to the form.
                      {ocrExtractedData.extractionNotes && (
                        <span className="block mt-1 text-amber-700 font-medium">
                          ⚠ Note: {ocrExtractedData.extractionNotes}
                        </span>
                      )}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Personal Information */}
                    <div className="space-y-3">
                      <h3 className="font-semibold text-gray-900 border-b pb-2">Personal Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {[
                          { label: 'Full Name',       value: ocrExtractedData.full_name },
                          { label: 'NRIC',            value: ocrExtractedData.nric_no },
                          { label: 'Date of Birth',   value: ocrExtractedData.date_of_birth },
                          { label: 'Gender',          value: ocrExtractedData.gender },
                          { label: 'Race',            value: ocrExtractedData.race },
                          { label: 'Contact Number',  value: ocrExtractedData.contact_number },
                          { label: 'Email',           value: ocrExtractedData.email },
                          { label: 'No. of Children', value: ocrExtractedData.no_of_children?.toString() },
                          { label: 'Address',         value: ocrExtractedData.address },
                        ].map(({ label, value }) => (
                          <div key={label} className="p-3 bg-gray-50 rounded-lg">
                            <p className="text-xs text-gray-500 font-medium">{label}</p>
                            <p className="text-sm font-semibold text-gray-900 mt-0.5">
                              {value || (
                                <span className="text-gray-400 font-normal italic">Not found</span>
                              )}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Employment History */}
                    {ocrExtractedData.employment_history?.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="font-semibold text-gray-900 border-b pb-2">
                          Employment History ({ocrExtractedData.employment_history.length} record
                          {ocrExtractedData.employment_history.length > 1 ? 's' : ''})
                        </h3>
                        {ocrExtractedData.employment_history.map((job, i) => (
                          <div
                            key={i}
                            className="p-3 bg-blue-50 border border-blue-100 rounded-lg space-y-2"
                          >
                            <p className="text-sm font-semibold text-blue-900">
                              {job.position || 'Unknown Position'} — {job.employer || 'Unknown Employer'}
                            </p>
                            <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                              <span>Type: {job.employment_type || '—'}</span>
                              <span>
                                Period: {job.start_date || '—'} → {job.end_date || 'Present'}
                              </span>
                              <span>Start Salary: {job.start_salary || '—'}</span>
                              <span>End Salary: {job.end_salary || '—'}</span>
                            </div>
                            {job.responsibilities && (
                              <p className="text-xs text-gray-600">
                                <span className="font-medium">Responsibilities:</span>{' '}
                                {job.responsibilities}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Education */}
                    {ocrExtractedData.highest_qualification && (
                      <div className="space-y-3">
                        <h3 className="font-semibold text-gray-900 border-b pb-2">Education</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {[
                            { label: 'Qualification', value: ocrExtractedData.highest_qualification },
                            { label: 'Institution',   value: ocrExtractedData.institution },
                            {
                              label: 'Period',
                              value: `${ocrExtractedData.education_start_date || '—'} → ${
                                ocrExtractedData.education_end_date || '—'
                              }`,
                            },
                            {
                              label: 'Grade',
                              value: ocrExtractedData.grade_value
                                ? `${ocrExtractedData.grade_type || ''} ${ocrExtractedData.grade_value}`.trim()
                                : null,
                            },
                            { label: 'Status', value: ocrExtractedData.education_status },
                          ].map(({ label, value }) => (
                            <div key={label} className="p-3 bg-gray-50 rounded-lg">
                              <p className="text-xs text-gray-500 font-medium">{label}</p>
                              <p className="text-sm font-semibold text-gray-900 mt-0.5">
                                {value || (
                                  <span className="text-gray-400 font-normal italic">Not found</span>
                                )}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Skills & Availability */}
                    {(ocrExtractedData.skills?.length > 0 || ocrExtractedData.availability) && (
                      <div className="space-y-3">
                        <h3 className="font-semibold text-gray-900 border-b pb-2">
                          Skills & Availability
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {ocrExtractedData.availability && (
                            <div className="p-3 bg-gray-50 rounded-lg">
                              <p className="text-xs text-gray-500 font-medium">Availability</p>
                              <p className="text-sm font-semibold text-gray-900 mt-0.5">
                                {ocrExtractedData.availability}
                              </p>
                            </div>
                          )}
                          {ocrExtractedData.skills?.length > 0 && (
                            <div className="p-3 bg-gray-50 rounded-lg">
                              <p className="text-xs text-gray-500 font-medium">Skills</p>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {ocrExtractedData.skills.map((skill) => (
                                  <span
                                    key={skill}
                                    className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full"
                                  >
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Family Members */}
                    {ocrExtractedData.family_members?.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="font-semibold text-gray-900 border-b pb-2">
                          Family Members ({ocrExtractedData.family_members.length})
                        </h3>
                        {ocrExtractedData.family_members.map((member, i) => (
                          <div
                            key={i}
                            className="p-3 bg-green-50 border border-green-100 rounded-lg"
                          >
                            <p className="text-sm font-semibold text-green-900">
                              {member.name || 'Unknown'} —{' '}
                              {member.relationship || 'Unknown relationship'}
                            </p>
                            <div className="grid grid-cols-2 gap-1 mt-1 text-xs text-gray-600">
                              <span>NRIC: {member.nric_no || '—'}</span>
                              <span>DOB: {member.date_of_birth || '—'}</span>
                              <span>Contact: {member.contact_number || '—'}</span>
                              <span>Occupation: {member.occupation || '—'}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Emergency Contact */}
                    {ocrExtractedData.emergency_contact?.name && (
                      <div className="space-y-3">
                        <h3 className="font-semibold text-gray-900 border-b pb-2">
                          Emergency Contact
                        </h3>
                        <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg">
                          <p className="text-sm font-semibold text-amber-900">
                            {ocrExtractedData.emergency_contact.name} —{' '}
                            {ocrExtractedData.emergency_contact.relationship || '—'}
                          </p>
                          <div className="grid grid-cols-2 gap-1 mt-1 text-xs text-gray-600">
                            <span>
                              Contact: {ocrExtractedData.emergency_contact.contact_number || '—'}
                            </span>
                            <span>
                              Occupation: {ocrExtractedData.emergency_contact.occupation || '—'}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Action buttons */}
                    <div className="flex gap-3 pt-4 border-t">
                      <Button
                        onClick={handleApplyOcrData}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Apply to Form & Review
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setOcrExtractedData(null);
                          setOcrFile(null);
                          setOcrMeta(null);
                        }}
                      >
                        Clear
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>

        {/* Card Footer with Save Button */}
        {activeTab === 'manual' && (
          <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 flex items-center justify-between">
            <div className="flex flex-col">
              <p className="text-sm font-medium text-slate-900">Ready to save?</p>
              <p className="text-xs text-slate-600">
                Please review all details carefully before submitting
              </p>
            </div>
            <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
              <Save className="h-4 w-4 mr-2" />
              Save Employee
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}