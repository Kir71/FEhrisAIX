'use client';

import { CommandItem } from '@/components/ui/command';

import { useEffect, useRef, useState } from 'react';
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
import {
  Check,
  ChevronsUpDown,
  Save,
  Download,
  Upload,
  FileUp,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  RotateCcw,
} from 'lucide-react';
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
import {
  getInterviewForm,
  processInterviewOcr,
  type InterviewFormOcrResult,
  type OcrApiResponse,
} from '@/services/api/employee-creation';

// ── Section keys in DOM order ─────────────────────────────────────────────────
const MANUAL_SECTIONS = [
  { key: 'employment', label: 'Employment' },
  { key: 'personal', label: 'Personal Info' },
  { key: 'address', label: 'Address' },
  { key: 'career', label: 'Career' },
  { key: 'education', label: 'Education' },
  { key: 'family', label: 'Family' },
] as const;

type SectionKey = (typeof MANUAL_SECTIONS)[number]['key'];

export default function AddEmployeePage() {
  const router = useRouter();
  const pathName = usePathname();
  const [urlPrefix, setUrlPrefix] = useState('');

  // ── Store hooks ───────────────────────────────────────────────────────────────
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
    isSubmitting,
  } = useEmployeeFormStore();

  const {
    countries, states, cities, genders, races, religions, maritalStatuses,
    employmentTypes, jobTitles, qualifications, relationships,
    getFnCountries: fetchCountries,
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

  const { companies, getAllCompanies, loading: companiesLoading } = useCompanyStore();
  const { regions, getAllRegions, loading: regionsLoading } = useRegionStore();
  const { departments, getAllDepartments, loading: departmentsLoading } = useDepartmentStore();
  const { divisions, getAllDivisions, loading: divisionsLoading } = useDivisionStore();
  const { branches, getAllBranches, loading: branchesLoading } = useBranchStore();
  const { managers, getManagersList, loading: managersLoading } = useEmployeeStore();
  const { leaveTypes, getAllLeaveTypes, loading: leaveTypesLoading } = useLeaveTypeStore();

  // ── Tab / section state ───────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<'ocr' | 'manual'>('ocr');
  const [activeSection, setActiveSection] = useState<SectionKey>('employment');
  const [openPopovers, setOpenPopovers] = useState<Record<string, boolean>>({});

  // ── OCR state ─────────────────────────────────────────────────────────────────
  const [ocrFile, setOcrFile] = useState<File | null>(null);
  const [ocrProcessing, setOcrProcessing] = useState(false);
  const [ocrExtractedData, setOcrExtractedData] = useState<InterviewFormOcrResult | null>(null);
  const [ocrMeta, setOcrMeta] = useState<OcrApiResponse['ocr'] | null>(null);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [ocrSectionIssues, setOcrSectionIssues] = useState<Set<SectionKey>>(new Set());

  // ── Inline form visibility ────────────────────────────────────────────────────
  const [showAddCareer, setShowAddCareer] = useState(false);
  const [showAddEducation, setShowAddEducation] = useState(false);
  const [showAddFamily, setShowAddFamily] = useState(false);

  // ── Inline form blank states ──────────────────────────────────────────────────
  const emptyCareer = { employer: '', position: '', employment_type: '', start_date: '', end_date: '', is_current: false, start_salary: '', end_salary: '', responsibilities: '', achievements: '', reason_for_leaving: '' };
  const emptyEducation = { institution_name: '', qualification: '', field_of_study: '', start_date: '', end_date: '', status: '', grade_type: '', grade_value: '', country: '' };
  const emptyFamily = { full_name: '', nric_no: '', date_of_birth: '', relationship: '', contact_number: '', occupation: '', employer: '', address: '', is_dependent: false, is_emergency_contact: false };

  const [careerForm, setCareerForm] = useState(emptyCareer);
  const [educationForm, setEducationForm] = useState(emptyEducation);
  const [familyForm, setFamilyForm] = useState(emptyFamily);

  // ── Per-entry edit maps ───────────────────────────────────────────────────────
  const [careerEditMap, setCareerEditMap] = useState<Record<string, typeof emptyCareer>>({});
  const [educationEditMap, setEducationEditMap] = useState<Record<string, typeof emptyEducation>>({});
  const [familyEditMap, setFamilyEditMap] = useState<Record<string, typeof emptyFamily>>({});

  // ── Refs for section elements ─────────────────────────────────────────────────
  const sectionRefs = useRef<Partial<Record<SectionKey, HTMLDivElement>>>({});
  const stickyNavRef = useRef<HTMLDivElement | null>(null);
  const step3Ref = useRef<HTMLDivElement | null>(null);
  const isProgrammaticScroll = useRef(false);
  const programmaticScrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Auto-highlight active tab on scroll ──────────────────────────────────────
  useEffect(() => {
    if (activeTab !== 'manual') return;

    const handleScroll = () => {
      if (isProgrammaticScroll.current) return;
      const navBottom = stickyNavRef.current?.getBoundingClientRect().bottom ?? 120;
      const threshold = navBottom + 8;
      const keys = MANUAL_SECTIONS.map((s) => s.key);

      for (let i = keys.length - 1; i >= 0; i--) {
        const el = document.getElementById(keys[i]);
        if (el && el.getBoundingClientRect().top <= threshold) {
          setActiveSection(keys[i]);
          return;
        }
      }
      setActiveSection('employment');
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeTab]);

  // ── Scroll-to-section on tab click ───────────────────────────────────────────
  const scrollToSection = (key: SectionKey) => {
    const el = document.getElementById(key);
    if (!el) return;
    setActiveSection(key);
    isProgrammaticScroll.current = true;
    if (programmaticScrollTimer.current) clearTimeout(programmaticScrollTimer.current);
    programmaticScrollTimer.current = setTimeout(() => {
      isProgrammaticScroll.current = false;
    }, 800);
    const navBottom = stickyNavRef.current?.getBoundingClientRect().bottom ?? 120;
    const elementTop = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: elementTop - navBottom - 8, behavior: 'smooth' });
  };

  // ── Popover helpers ───────────────────────────────────────────────────────────
  const closePopover = (key: string) =>
    setOpenPopovers((prev) => ({ ...prev, [key]: false }));

  // ── ComboBox component ────────────────────────────────────────────────────────
  const ComboBox = ({
    items, value, onValueChange, placeholder,
    displayKey, valueKey, popoverKey, disabled = false,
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
            <CommandInput placeholder={`Search ${placeholder.toLowerCase()}...`} className="h-8 text-sm" />
            <CommandList>
              <CommandEmpty className="text-sm p-2">No items found.</CommandEmpty>
              <CommandGroup>
                {items.map((item) => (
                  <CommandItem
                    key={item[valueKey]}
                    value={item[displayKey]}
                    className="text-sm"
                    onSelect={() => { onValueChange(item[valueKey]); closePopover(popoverKey); }}
                  >
                    <Check className={cn('mr-2 h-3 w-3', value === item[valueKey] ? 'opacity-100' : 'opacity-0')} />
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

  // ── Download interview form ───────────────────────────────────────────────────
  const handleDownloadInterviewForm = async () => {
    try {
      const response = await getInterviewForm();
      if (!response.ok || !response.data) throw new Error(response.error || 'Failed to download file');
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = '[Jurunilai] Interview Application Form.pdf'; a.style.display = 'none';
      document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
      toast.success('Interview form downloaded successfully');
    } catch {
      toast.error('Failed to download interview form. Please try again.');
    }
  };

  // ── OCR file selection ────────────────────────────────────────────────────────
  const handleOcrFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') { setOcrError('Please upload a PDF file.'); return; }
    if (file.size > 10 * 1024 * 1024) { setOcrError('File size exceeds the 10 MB limit.'); return; }
    setOcrFile(file); setOcrError(null); setOcrExtractedData(null); setOcrMeta(null); setOcrSectionIssues(new Set());
    resetCurrentEmployee();
    handleProcessOcr(file);
  };

  // ── Phone normaliser ──────────────────────────────────────────────────────────
  const normalizeMyPhone = (phone: string | null | undefined): string => {
    if (!phone) return '';
    const raw = phone.trim();
    if (!raw) return '';
    if (raw.startsWith('+')) return raw;
    const digits = raw.replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('60')) return `+${digits}`;
    if (digits.startsWith('0')) return `+6${digits}`;
    return `+60${digits}`;
  };

  // ── Date normaliser ───────────────────────────────────────────────────────────
  // Pads YYYY-MM (returned by BE for employment/education) to YYYY-MM-01
  // so HTML <input type="date"> can accept it. Also handles DD/MM/YYYY as a
  // safety net in case the BE returns raw form format.
  const normalizeToFullDate = (date: string | null | undefined): string => {
    if (!date) return '';
    const trimmed = date.trim();
    if (!trimmed) return '';

    // Already full YYYY-MM-DD — pass through
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;

    // BE format YYYY-MM — pad day to 01
    if (/^\d{4}-\d{2}$/.test(trimmed)) return `${trimmed}-01`;

    // Raw form format MM/YYYY — convert to YYYY-MM-01
    const mmYyyy = trimmed.match(/^(\d{2})\/(\d{4})$/);
    if (mmYyyy) return `${mmYyyy[2]}-${mmYyyy[1]}-01`;

    // Raw form format DD/MM/YYYY — convert to YYYY-MM-DD
    const ddMmYyyy = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (ddMmYyyy) return `${ddMmYyyy[3]}-${ddMmYyyy[2]}-${ddMmYyyy[1]}`;

    // Unrecognised — return as-is and let the user fix it
    return trimmed;
  };

  // ── DOB derivation from NRIC ──────────────────────────────────────────────────
  // Malaysian NRIC format: YYMMDD-PB-XXXX
  // If DOB field was blank on the form, we can derive it from the NRIC.
  const deriveDobFromNric = (nric: string | null | undefined): string => {
    if (!nric) return '';
    const digits = nric.replace(/\D/g, '');
    if (digits.length < 6) return '';
    const yy = digits.slice(0, 2);
    const mm = digits.slice(2, 4);
    const dd = digits.slice(4, 6);
    const year = parseInt(yy, 10) > 30 ? `19${yy}` : `20${yy}`;
    const month = parseInt(mm, 10);
    const day = parseInt(dd, 10);
    if (month < 1 || month > 12 || day < 1 || day > 31) return '';
    return `${year}-${mm}-${dd}`;
  };

  // ── Career end-date sanitizer ─────────────────────────────────────────────────
  const sanitizeEndDate = (endDate: string | null | undefined, isCurrent: boolean): string => {
    if (isCurrent) return '';
    if (!endDate) return '';
    const lower = endDate.toLowerCase().trim();
    if (lower === 'present' || lower === 'current' || lower === 'now') return '';
    return endDate;
  };

  // ── Reference data matcher ────────────────────────────────────────────────────
  // Tries multiple strategies so minor wording differences don't cause misses.
  // Returns the item's `code` field, or '' if nothing matched.
  const matchRefCode = (
    items: Array<{ code: string; description: string }>,
    value: string | null | undefined
  ): string => {
    if (!value?.trim()) return '';               // guard — never match on empty string
    const needle = value.trim().toLowerCase();

    // 1. Exact match
    let hit = items.find((i) => i.description.toLowerCase() === needle);
    if (hit) return hit.code;

    // 2. DB description contains the OCR value  e.g. "Bumiputera Malay" contains "malay"
    hit = items.find((i) => i.description.toLowerCase().includes(needle));
    if (hit) return hit.code;

    // 3. OCR value contains the DB description  e.g. "bachelor degree" contains "bachelor"
    hit = items.find((i) => needle.includes(i.description.toLowerCase()));
    if (hit) return hit.code;

    // 4. Starts-with match (handles truncated OCR text)
    hit = items.find((i) => i.description.toLowerCase().startsWith(needle) || needle.startsWith(i.description.toLowerCase()));
    if (hit) return hit.code;

    return '';
  };

  // ── Religion synonym normaliser ───────────────────────────────────────────────
  // OCR extracts the religion name from the form (e.g. "Islam", "Buddhism")
  // but the DB may store the denomination form (e.g. "Muslim", "Buddhist").
  // Normalise before matching so both resolve correctly.
  const normalizeReligion = (value: string | null | undefined): string => {
    if (!value) return '';
    const map: Record<string, string> = {
      islam: 'islam',
      muslim: 'islam',
      buddhism: 'buddhism',
      buddhist: 'buddhism',
      christianity: 'christianity',
      christian: 'christianity',
      hinduism: 'hinduism',
      hindu: 'hinduism',
      taoism: 'taoism',
      taoist: 'taoism',
    };
    return map[value.trim().toLowerCase()] || value.trim().toLowerCase();
  };

  // ── Qualification synonym normaliser ─────────────────────────────────────────
  // OCR form values vs common DB description variations.
  const normalizeQualification = (value: string | null | undefined): string => {
    if (!value) return '';
    const map: Record<string, string> = {
      "bachelor degree": "bachelor",
      "bachelor's degree": "bachelor",
      "bachelor": "bachelor",
      "master": "master",
      "master's degree": "master",
      "master degree": "master",
      "doctorate": "doctorate",
      "phd": "doctorate",
      "doctor": "doctorate",
      "diploma": "diploma",
      "higher diploma": "higher diploma",
      "certificate": "certificate",
      "stpm": "stpm",
      "spm": "spm",
    };
    const lower = value.trim().toLowerCase();
    // Check map first, fall back to original value
    return map[lower] || lower;
  };

  // ── OCR processing ────────────────────────────────────────────────────────────
  const handleProcessOcr = async (fileArg?: File) => {
    const file = fileArg ?? ocrFile;
    if (!file) { setOcrError('Please select a PDF file to process.'); return; }
    setOcrProcessing(true); setOcrError(null);

    try {
      const response = await processInterviewOcr(file);

      if (!response.ok || !response.data) {
        console.log('[OCR] Raw response:', response.data);
        const msg = response.errorType === 'password_required'
          ? 'The PDF is password protected. Please remove the password and try again.'
          : response.error || 'OCR processing failed. Please try again.';
        setOcrError(msg); toast.error('OCR processing failed'); return;
      }

      console.log('[OCR] Extracted fields:', response.data.extractedFields);
      console.log('[OCR] OCR meta:', response.data.ocr);

      setOcrExtractedData(response.data.extractedFields);
      setOcrMeta(response.data.ocr);

      const issues = detectOcrIssues(response.data.extractedFields);
      setOcrSectionIssues(issues);

      resetCurrentEmployee();
      populateFormFromOcr(response.data.extractedFields);

      // Store the file NOW — the user goes straight to manual tab and never
      // sees Step 3 / handleApplyOcrData, so we must persist it here.
      updateCurrentEmployee({
        applicationFormFile: file,
        applicationFormExpiry: defaultDocExpiryStr,
      } as any);

      setActiveTab('manual');

      const firstIssueSection = Array.from(issues)[0] || 'employment';
      setActiveSection(firstIssueSection);
      setTimeout(() => {
        sectionRefs.current[firstIssueSection]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);

      toast.success('OCR completed. Please review the extracted data in the Manual Entry tab.');
    } catch {
      setOcrError('An unexpected error occurred during OCR processing.');
      toast.error('OCR processing failed');
    } finally {
      setOcrProcessing(false);
    }
  };

  // ── Detect OCR issues per section ─────────────────────────────────────────────
  const detectOcrIssues = (data: InterviewFormOcrResult): Set<SectionKey> => {
    const issues = new Set<SectionKey>();

    if (!data.employment_history || data.employment_history.length === 0) {
      issues.add('career');
    } else {
      if (data.employment_history.some((job) => !job.employer || !job.position || !job.start_date))
        issues.add('career');
    }

    if (!data.full_name || !data.nric_no || !data.gender) issues.add('personal');
    if (!data.address) issues.add('address');

    if (!data.career_objectives && !data.availability && (!data.skills || data.skills.length === 0))
      issues.add('employment');

    if (!data.highest_qualification || !data.institution) issues.add('education');

    if (!data.family_members || data.family_members.length === 0) {
      issues.add('family');
    } else {
      if (data.family_members.some((m) => !m.name || !m.relationship))
        issues.add('family');
    }

    return issues;
  };

  // ── Populate form from OCR extracted data ─────────────────────────────────────
  const populateFormFromOcr = (data: InterviewFormOcrResult) => {
    console.log('[OCR] populateFormFromOcr input:', data);

    // const matchedGender = genders.find((g) => g.description.toLowerCase() === (data.gender || '').toLowerCase());
    // const matchedRace = races.find((r) => r.description.toLowerCase().includes((data.race || '').toLowerCase()));
    // const matchedReligion = religions.find((r) => r.description.toLowerCase() === (data.religion || '').toLowerCase());
    // const matchedMaritalStatus = maritalStatuses.find((m) => m.description.toLowerCase() === (data.marital_status || '').toLowerCase());
    // const matchedQualification = qualifications.find((q) => q.description.toLowerCase().includes((data.highest_qualification || '').toLowerCase()));

    const genderCode = matchRefCode(genders, data.gender);
    const raceCode = matchRefCode(races, data.race);
    const religionCode = matchRefCode(religions, normalizeReligion(data.religion));
    const maritalStatusCode = matchRefCode(maritalStatuses, data.marital_status);
    const qualificationCode = matchRefCode(qualifications, normalizeQualification(data.highest_qualification));

    // Derive DOB from NRIC if the DOB field was left blank on the form
    const birthDate = normalizeToFullDate(data.date_of_birth) || deriveDobFromNric(data.nric_no) || '';

    updateCurrentEmployee({
      first_name: data.first_name || data.full_name || '',
      last_name: data.last_name || '',
      nric: (data.nric_no || '').replace(/\D/g, ''),
      birthDate,
      gender: genderCode || '',
      race: raceCode || '',
      religion: religionCode || '',
      maritalStatus: maritalStatusCode || '',
      qualification: qualificationCode || '',
      email: data.email || '',
      phone: normalizeMyPhone(data.contact_number),
      // Address — full line + separate components
      address: data.address || '',
      country: data.country || '',
      state: data.state || '',
      city: data.city || '',
      postcode: data.postcode || '',
      // Financial IDs
      epfNumber: data.epf_number || '',
      socsoNumber: data.socso_number || '',
      taxNumber: data.tax_number || '',
      tabungHajiNumber: data.tabung_haji_no || '',
      asnbNumber: data.asnb_number || '',
    });

    // Employment history — dates come as YYYY-MM from BE, pad to YYYY-MM-01
    if (data.employment_history?.length > 0) {
      data.employment_history.forEach((job) => {
        const normalizedEnd = normalizeToFullDate(job.end_date);
        const isCurrent = !job.end_date
          || job.end_date.toLowerCase().trim() === 'present'
          || job.end_date.toLowerCase().trim() === 'current';

        addCareer({
          employer: job.employer || '',
          position: job.position || '',
          employment_type: job.employment_type || '',
          start_date: normalizeToFullDate(job.start_date),
          end_date: sanitizeEndDate(normalizedEnd, isCurrent),
          is_current: false,
          start_salary: job.start_salary || '',
          end_salary: job.end_salary || '',
          responsibilities: job.responsibilities || '',
          achievements: job.achievements || '',
          reason_for_leaving: job.reason_for_leaving || '',
        });
      });
    }

    // Education — dates come as YYYY-MM from BE, pad to YYYY-MM-01
    if (data.highest_qualification || data.institution) {
      addEducation({
        institution_name: data.institution || '',
        qualification: data.highest_qualification || '',
        field_of_study: data.field_of_study || '',
        start_date: normalizeToFullDate(data.education_start_date),
        end_date: normalizeToFullDate(data.education_end_date),
        status: data.education_status || '',
        grade_type: data.grade_type || '',
        grade_value: data.grade_value || '',
        country: '',
      });
    }

    // Emergency contact
    if (data.emergency_contact?.name) {
      updateCurrentEmployee({
        emergencyContactName: data.emergency_contact.name || '',
        emergencyContactRelationship: data.emergency_contact.relationship || '',
        emergencyContactPhone: normalizeMyPhone(data.emergency_contact.contact_number),
      });
    }

    // Family members — type field drives is_dependent / is_emergency_contact flags
    if (data.family_members?.length > 0) {
      data.family_members.forEach((member) => {
        addFamilyMember({
          full_name: member.name || '',
          nric_no: member.nric_no || '',
          date_of_birth: normalizeToFullDate(member.date_of_birth),
          relationship: member.relationship || '',
          contact_number: normalizeMyPhone(member.contact_number),
          occupation: member.occupation || '',
          employer: member.employer || '',
          address: member.address || '',
          is_dependent: member.type === 'Dependent' || false,
          is_emergency_contact: member.type === 'Emergency Contact' || false,
        });
      });
    }
  };

  // ── Default document expiry — 1 year from today ───────────────────────────────
  const defaultDocExpiry = new Date();
  defaultDocExpiry.setFullYear(defaultDocExpiry.getFullYear() + 1);
  const defaultDocExpiryStr = defaultDocExpiry.toISOString().split('T')[0];

  // ── Apply OCR data to form ────────────────────────────────────────────────────
  const handleApplyOcrData = () => {
    if (!ocrExtractedData) return;
    console.log('[OCR] handleApplyOcrData - ocrExtractedData:', ocrExtractedData);

    // const matchedGender = genders.find((g) => g.description.toLowerCase() === (ocrExtractedData.gender || '').toLowerCase());
    // const matchedRace = races.find((r) => r.description.toLowerCase().includes((ocrExtractedData.race || '').toLowerCase()));
    // const matchedReligion = religions.find((r) => r.description.toLowerCase() === (ocrExtractedData.religion || '').toLowerCase());
    // const matchedMaritalStatus = maritalStatuses.find((m) => m.description.toLowerCase() === (ocrExtractedData.marital_status || '').toLowerCase());
    // const matchedQualification = qualifications.find((q) => q.description.toLowerCase().includes((ocrExtractedData.highest_qualification || '').toLowerCase()));

    const genderCode = matchRefCode(genders, ocrExtractedData.gender);
    const raceCode = matchRefCode(races, ocrExtractedData.race);
    const religionCode = matchRefCode(religions, normalizeReligion(ocrExtractedData.religion));
    const maritalStatusCode = matchRefCode(maritalStatuses, ocrExtractedData.marital_status);
    const qualificationCode = matchRefCode(qualifications, normalizeQualification(ocrExtractedData.highest_qualification));

    // Derive DOB from NRIC if the DOB field was left blank on the form
    const birthDate =
      normalizeToFullDate(ocrExtractedData.date_of_birth) ||
      deriveDobFromNric(ocrExtractedData.nric_no) ||
      currentEmployee.birthDate ||
      '';

    updateCurrentEmployee({
      first_name: ocrExtractedData.first_name || ocrExtractedData.full_name || currentEmployee.first_name || '',
      last_name: ocrExtractedData.last_name || currentEmployee.last_name || '',
      email: ocrExtractedData.email || currentEmployee.email || '',
      phone: normalizeMyPhone(ocrExtractedData.contact_number) || currentEmployee.phone || '',
      nric: (ocrExtractedData.nric_no || '').replace(/\D/g, '') || currentEmployee.nric || '',
      birthDate,
      //gender: matchedGender?.code || currentEmployee.gender || '',
      // race: matchedRace?.code || currentEmployee.race || '',
      // religion: matchedReligion?.code || currentEmployee.religion || '',
      // maritalStatus: matchedMaritalStatus?.code || currentEmployee.maritalStatus || '',
      // qualification: matchedQualification?.code || currentEmployee.qualification || '',
      gender: genderCode || currentEmployee.gender || '',
      race: raceCode || currentEmployee.race || '',
      religion: religionCode || currentEmployee.religion || '',
      maritalStatus: maritalStatusCode || currentEmployee.maritalStatus || '',
      qualification: qualificationCode || currentEmployee.qualification || '',

      // Address — full line + separate components
      address: ocrExtractedData.address || currentEmployee.address || '',
      country: ocrExtractedData.country || currentEmployee.country || '',
      state: ocrExtractedData.state || currentEmployee.state || '',
      city: ocrExtractedData.city || currentEmployee.city || '',
      postcode: ocrExtractedData.postcode || currentEmployee.postcode || '',
      // Financial IDs
      epfNumber: ocrExtractedData.epf_number || currentEmployee.epfNumber || '',
      socsoNumber: ocrExtractedData.socso_number || currentEmployee.socsoNumber || '',
      taxNumber: ocrExtractedData.tax_number || currentEmployee.taxNumber || '',
      tabungHajiNumber: ocrExtractedData.tabung_haji_no || currentEmployee.tabungHajiNumber || '',
      asnbNumber: ocrExtractedData.asnb_number || currentEmployee.asnbNumber || '',
    });

    // Employment history — dates come as YYYY-MM from BE, pad to YYYY-MM-01
    ocrExtractedData.employment_history?.forEach((job) => {
      const normalizedEnd = normalizeToFullDate(job.end_date);
      const isCurrent = !job.end_date
        || job.end_date.toLowerCase().trim() === 'present'
        || job.end_date.toLowerCase().trim() === 'current';

      addCareer({
        employer: job.employer || '',
        position: job.position || '',
        employment_type: job.employment_type || '',
        start_date: normalizeToFullDate(job.start_date),
        end_date: sanitizeEndDate(normalizedEnd, isCurrent),
        is_current: false,
        start_salary: job.start_salary || '',
        end_salary: job.end_salary || '',
        responsibilities: job.responsibilities || '',
        achievements: job.achievements || '',
        reason_for_leaving: job.reason_for_leaving || '',
      });
    });

    // Education — dates come as YYYY-MM from BE, pad to YYYY-MM-01
    if (ocrExtractedData.highest_qualification) {
      addEducation({
        institution_name: ocrExtractedData.institution || '',
        qualification: ocrExtractedData.highest_qualification || '',
        field_of_study: ocrExtractedData.field_of_study || '',
        start_date: normalizeToFullDate(ocrExtractedData.education_start_date),
        end_date: normalizeToFullDate(ocrExtractedData.education_end_date),
        status: ocrExtractedData.education_status || '',
        grade_type: ocrExtractedData.grade_type || '',
        grade_value: ocrExtractedData.grade_value || '',
        country: '',
      });
    }

    // Family members
    ocrExtractedData.family_members?.forEach((member) =>
      addFamilyMember({
        full_name: member.name || '',
        nric_no: member.nric_no || '',
        date_of_birth: normalizeToFullDate(member.date_of_birth),
        relationship: member.relationship || '',
        contact_number: normalizeMyPhone(member.contact_number),
        occupation: member.occupation || '',
        employer: member.employer || '',
        address: member.address || '',
        is_dependent: member.type === 'Dependent' || false,
        is_emergency_contact: member.type === 'Emergency Contact' || false,
      })
    );

    if (ocrFile) updateCurrentEmployee({ applicationFormFile: ocrFile, applicationFormExpiry: defaultDocExpiryStr } as any);

    // Emergency contact
    if (ocrExtractedData.emergency_contact?.name) {
      updateCurrentEmployee({
        emergencyContactName: ocrExtractedData.emergency_contact.name || '',
        emergencyContactRelationship: ocrExtractedData.emergency_contact.relationship || '',
        emergencyContactPhone: normalizeMyPhone(ocrExtractedData.emergency_contact.contact_number),
      });
    }

    setActiveTab('manual');
    toast.success('OCR data applied. Please review all fields and fill in any missing information before saving.');
  };

  // ── Lifecycle: URL prefix ─────────────────────────────────────────────────────
  useEffect(() => {
    const prefix = pathName.split('/')[1];
    setUrlPrefix(prefix);
  }, [pathName]);

  // ── Lifecycle: fetch reference data ──────────────────────────────────────────
  useEffect(() => {
    fetchCountries(); getFnStates(); getFnCities(); fetchGenders(); fetchRaces();
    fetchReligions(); fetchMaritalStatuses(); fetchEmploymentTypes(); fetchJobTitles();
    fetchQualifications(); getAllCompanies(); getAllRegions(); getAllDepartments();
    getAllDivisions(); getAllBranches(); getAllLeaveTypes(); getFnRelationships(); getFnEducationLevel();
  }, []);

  // ── Lifecycle: set first company as default ──────────────────────────────────
  useEffect(() => {
    if (companies.length > 0 && !currentEmployee.company) {
      updateCurrentEmployee({ company: companies[0].name });
    }
  }, [companies, currentEmployee.company]);


  // ── Lifecycle: cascade resets ─────────────────────────────────────────────────
  useEffect(() => {
    if (currentEmployee.company) {
      const selectedCompany = companies.find((c) => c.name === currentEmployee.company);
      if (selectedCompany) {
        updateCurrentEmployee({ region: '', department: '', division: '', branch: '', current_reporting_to: '' });
        getManagersList(selectedCompany.id);
      }
    }
  }, [currentEmployee.company, companies]);

  useEffect(() => { if (currentEmployee.region) updateCurrentEmployee({ branch: '', department: '', division: '' }); }, [currentEmployee.region]);
  useEffect(() => { if (currentEmployee.branch) updateCurrentEmployee({ department: '', division: '' }); }, [currentEmployee.branch]);
  useEffect(() => { if (currentEmployee.country) updateCurrentEmployee({ state: '', city: '' }); }, [currentEmployee.country, countries]);
  useEffect(() => { if (currentEmployee.state) updateCurrentEmployee({ city: '' }); }, [currentEmployee.state, states]);
  useEffect(() => {
    if (!currentEmployee.jobTitle) {
      if (currentEmployee.corporateRanking !== '') {
        updateCurrentEmployee({ corporateRanking: '' });
      }
      return;
    }

    const selectedJobTitle = jobTitles.find(
      (job) => job.description === currentEmployee.jobTitle
    );
    const nextRanking = getJobTitleRanking(selectedJobTitle);

    if (currentEmployee.corporateRanking !== nextRanking) {
      updateCurrentEmployee({ corporateRanking: nextRanking });
    }
  }, [currentEmployee.jobTitle, currentEmployee.corporateRanking, jobTitles]);

  // ── Filtered lists ────────────────────────────────────────────────────────────
  const getFilteredRegions = () => { const co = companies.find((c) => c.name === currentEmployee.company); return co ? regions.filter((r) => r.company_id === co.id) : []; };
  const getFilteredBranches = () => { const rg = regions.find((r) => r.name === currentEmployee.region); return rg ? branches.filter((b) => b.region_id === rg.id) : []; };
  const getFilteredStates = () => { const co = countries.find((c) => c.name === currentEmployee.country); return co ? states.filter((s) => s.country_id === co.id) : []; };
  const getFilteredCities = () => { const st = states.find((s) => s.name === currentEmployee.state); return st ? cities.filter((c) => c.state_id === st.id) : []; };
  const getJobTitleRanking = (
    jobTitle?: {
      corporate_ranking_name?: string | null;
      grade_level?: string | null;
      job_title_grade_level?: string | null;
    } | null
  ) =>
    jobTitle?.corporate_ranking_name ||
    jobTitle?.grade_level ||
    jobTitle?.job_title_grade_level ||
    '';

  // ── Save ──────────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    const f = currentEmployee;
    const missing: string[] = [];
    if (!f.first_name?.trim()) missing.push('First Name');
    if (!f.last_name?.trim()) missing.push('Last Name');
    if (!f.employeeId?.trim()) missing.push('Employee ID');
    if (!f.gender?.trim()) missing.push('Gender');
    if (!f.nric?.trim()) missing.push('Identification Number');
    if (!f.phone?.trim()) missing.push('Phone Number');
    if (!f.birthDate?.trim()) missing.push('Birth Date');
    if (!f.maritalStatus?.trim()) missing.push('Marital Status');
    if (!f.religion?.trim()) missing.push('Religion');
    if (!f.race?.trim()) missing.push('Race');
    if (!f.qualification?.trim()) missing.push('Qualification');
    if (!f.company?.trim()) missing.push('Company');
    if (!f.joined_date?.trim()) missing.push('Join Date');

    if (missing.length > 0) { toast.error('Missing Required Information', { description: `Please fill in: ${missing.join(', ')}` }); return; }
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) { toast.error('Invalid Email'); return; }

    // Sanitize all dates: convert empty strings to null for backend validation
    const sanitizeDate = (dateStr: string | undefined | null): string | null => {
      if (!dateStr || !dateStr.trim()) return null;
      return dateStr.trim();
    };

    const sanitizedCareers = (f.careerHistory || []).map((c) => ({
      ...c,
      start_date: sanitizeDate(c.start_date) || '',
      end_date: sanitizeEndDate(c.end_date, c.is_current) ? (sanitizeDate(c.end_date) || '') : '',
    }));

    const sanitizedEducation = (f.education || []).map((e) => ({
      ...e,
      start_date: sanitizeDate(e.start_date) || '',
      end_date: sanitizeDate(e.end_date) || '',
    }));

    const sanitizedFamily = (f.family || []).map((m) => ({
      ...m,
      date_of_birth: sanitizeDate(m.date_of_birth) || '',
    }));

    const sanitizedEmployee = {
      ...f,
      birthDate: sanitizeDate(f.birthDate) || '',
      joined_date: sanitizeDate(f.joined_date) || '',
      careerHistory: sanitizedCareers,
      education: sanitizedEducation,
      family: sanitizedFamily,
    };

    try {
      const response = await saveEmployee(sanitizedEmployee);

      if (response.ok) {
        const newEmployeeId: number = response.data.data.employee.basicInfo.id;

        // Document is uploaded separately after employee creation via uploadEmployeeDocumentAp
        toast.success('Success', { description: 'Employee and associated documents have been added successfully.' });
        router.push(`/${urlPrefix}/employee/${newEmployeeId}`);
      } else {
        const errMsg = (response.data as any)?.message || 'Failed to save employee. Please try again.';
        toast.error('Error', { description: errMsg });
      }
    } catch {
      toast.error('Error', { description: 'Failed to save employee. Please try again.' });
    }
  };

  const handleBack = () => { resetCurrentEmployee(); router.push(`/${urlPrefix}`); };

  // ── Dynamic sub-tab labels (with counts) ──────────────────────────────────────
  const sectionLabels: Record<SectionKey, string> = {
    employment: 'Employment',
    personal: 'Personal Info',
    address: 'Address',
    career: `Career${currentEmployee.careerHistory?.length ? ` (${currentEmployee.careerHistory.length})` : ''}`,
    education: `Education${currentEmployee.education?.length ? ` (${currentEmployee.education.length})` : ''}`,
    family: `Family${currentEmployee.family?.length ? ` (${currentEmployee.family.length})` : ''}`,
  };

  // ── Ref callback helper ───────────────────────────────────────────────────────
  const setSectionRef = (key: SectionKey) => (el: HTMLDivElement | null) => {
    if (el) sectionRefs.current[key] = el;
  };

  // ── OCR issue banner ──────────────────────────────────────────────────────────
  const OcrIssueBanner = ({ section }: { section: SectionKey }) =>
    ocrSectionIssues.has(section) ? (
      <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg mb-4">
        <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-amber-900">OCR Issue Detected</p>
          <p className="text-sm text-amber-700 mt-1">Some information may be incomplete or unclear. Please review and correct as needed.</p>
        </div>
      </div>
    ) : null;

  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Add Employee</h1>
        <p className="text-sm text-slate-600 mt-1">Create a new employee record in the system</p>
      </div>

      {/* Main Card */}
      <div className="border border-slate-200 bg-white rounded-lg overflow-clip">

        {/* ── Sticky Tabs Navigation ── */}
        <div ref={stickyNavRef} className="sticky top-14 z-20 bg-white border-b border-slate-200">
          <div className="flex">
            {(['ocr', 'manual'] as const).map((tab) => (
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

          {activeTab === 'manual' && (
            <div className="flex gap-0 overflow-x-auto border-t border-slate-200 bg-slate-50">
              {MANUAL_SECTIONS.filter(({ key }) =>
                ['employment', 'personal'].includes(key) || ocrExtractedData !== null
              ).map(({ key }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => scrollToSection(key)}
                  className={cn(
                    'shrink-0 px-5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap border-b-2',
                    activeSection === key
                      ? 'text-blue-600 border-blue-600 bg-white'
                      : 'text-slate-500 border-transparent hover:text-slate-900 hover:bg-slate-100'
                  )}
                >
                  {sectionLabels[key]}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Tab Content ── */}
        <div>

          {/* ════════════════════  MANUAL TAB  ════════════════════ */}
          {activeTab === 'manual' && (
            <div className="divide-y divide-slate-100">

              {/* ── Employment ── */}
              <div id="employment" ref={setSectionRef('employment')} className="p-6 grid grid-cols-3 gap-6 scroll-mt-[90px]">
                <div className="pr-4">
                  <h2 className="text-lg font-semibold text-slate-900 mb-2">Employment</h2>
                  <p className="text-sm text-slate-600">Company and employment details for this employee.</p>
                </div>
                <div className="col-span-2 space-y-6">
                  <OcrIssueBanner section="employment" />
                  <div className="space-y-2">
                    <Label className="font-medium">Company <span className="text-red-500">*</span></Label>
                    <ComboBox items={companies} value={currentEmployee.company || ''} onValueChange={(v) => updateCurrentEmployee({ company: v })} placeholder={companiesLoading ? 'Loading companies...' : 'Select company'} displayKey="name" valueKey="name" popoverKey="company" disabled={companiesLoading} />
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wide border-b pb-2">Employment Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2"><Label>Region</Label><ComboBox items={getFilteredRegions()} value={currentEmployee.region || ''} onValueChange={(v) => updateCurrentEmployee({ region: v })} placeholder={!currentEmployee.company ? 'Select company first' : regionsLoading ? 'Loading...' : 'Select region'} displayKey="name" valueKey="name" popoverKey="region" disabled={!currentEmployee.company || regionsLoading} /></div>
                      <div className="space-y-2"><Label>Branch</Label><ComboBox items={getFilteredBranches()} value={currentEmployee.branch || ''} onValueChange={(v) => updateCurrentEmployee({ branch: v })} placeholder={!currentEmployee.region ? 'Select region first' : branchesLoading ? 'Loading...' : 'Select branch'} displayKey="name" valueKey="name" popoverKey="branch" disabled={!currentEmployee.region || branchesLoading} /></div>
                      <div className="space-y-2"><Label>Division</Label><ComboBox items={divisions} value={currentEmployee.division || ''} onValueChange={(v) => updateCurrentEmployee({ division: v })} placeholder={!currentEmployee.branch ? 'Select branch first' : divisionsLoading ? 'Loading...' : 'Select division'} displayKey="name" valueKey="name" popoverKey="division" disabled={!currentEmployee.branch || divisionsLoading} /></div>
                      <div className="space-y-2"><Label>Department</Label><ComboBox items={departments} value={currentEmployee.department || ''} onValueChange={(v) => updateCurrentEmployee({ department: v })} placeholder={!currentEmployee.branch ? 'Select branch first' : departmentsLoading ? 'Loading...' : 'Select department'} displayKey="name" valueKey="name" popoverKey="department" disabled={!currentEmployee.branch || departmentsLoading} /></div>
                      <div className="space-y-2"><Label>Job Title</Label><ComboBox items={jobTitles} value={currentEmployee.jobTitle || ''} onValueChange={(v) => {
                        const selectedJobTitle = jobTitles.find((job) => job.description === v);
                        updateCurrentEmployee({
                          jobTitle: v,
                          corporateRanking: getJobTitleRanking(selectedJobTitle),
                        });
                      }} placeholder="Select job title" displayKey="description" valueKey="description" popoverKey="jobTitle" /></div>
                      <div className="space-y-2"><Label htmlFor="corporateRanking">Corporate Ranking</Label><Input id="corporateRanking" className="w-full h-8 text-sm px-3" value={currentEmployee.corporateRanking || ''} placeholder="Corporate Ranking" disabled readOnly /></div>
                      <div className="space-y-2"><Label>Employment Type</Label><ComboBox items={employmentTypes} value={currentEmployee.employmentType || ''} onValueChange={(v) => updateCurrentEmployee({ employmentType: v })} placeholder="Select employment type" displayKey="description" valueKey="code" popoverKey="employmentType" /></div>
                      <div className="space-y-2"><Label htmlFor="joinedDate">Join Date <span className="text-red-500">*</span></Label><Input id="joinedDate" type="date" className="w-full h-8 text-sm px-3" value={currentEmployee.joined_date || ''} onChange={(e) => updateCurrentEmployee({ joined_date: e.target.value })} /></div>
                      <div className="space-y-2"><Label>Reporting To</Label><ComboBox items={managers} value={currentEmployee.current_reporting_to || ''} onValueChange={(v) => updateCurrentEmployee({ current_reporting_to: v })} placeholder={!currentEmployee.company ? 'Select company first' : managersLoading ? 'Loading...' : 'Select manager'} displayKey="full_name" valueKey="id" popoverKey="reportingTo" disabled={!currentEmployee.company || managersLoading} /></div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wide border-b pb-2">Statutory & Financial IDs</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2"><Label htmlFor="epfNumber">EPF Number</Label><Input id="epfNumber" className="w-full h-8 text-sm px-3" value={currentEmployee.epfNumber || ''} onChange={(e) => updateCurrentEmployee({ epfNumber: e.target.value })} placeholder="e.g. 123456789" /></div>
                      <div className="space-y-2"><Label htmlFor="socsoNumber">SOCSO Number</Label><Input id="socsoNumber" className="w-full h-8 text-sm px-3" value={currentEmployee.socsoNumber || ''} onChange={(e) => updateCurrentEmployee({ socsoNumber: e.target.value })} placeholder="e.g. 123456789" /></div>
                      <div className="space-y-2"><Label htmlFor="taxNumber">Income Tax Number</Label><Input id="taxNumber" className="w-full h-8 text-sm px-3" value={currentEmployee.taxNumber || ''} onChange={(e) => updateCurrentEmployee({ taxNumber: e.target.value })} placeholder="e.g. KA1234567Z" /></div>
                      <div className="space-y-2"><Label htmlFor="tabungHajiNumber">Tabung Haji Number</Label><Input id="tabungHajiNumber" className="w-full h-8 text-sm px-3" value={currentEmployee.tabungHajiNumber || ''} onChange={(e) => updateCurrentEmployee({ tabungHajiNumber: e.target.value })} placeholder="e.g. THJ123456789" /></div>
                      <div className="space-y-2"><Label htmlFor="asnbNumber">ASNB Number</Label><Input id="asnbNumber" className="w-full h-8 text-sm px-3" value={currentEmployee.asnbNumber || ''} onChange={(e) => updateCurrentEmployee({ asnbNumber: e.target.value })} placeholder="e.g. 123456789" /></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Personal Info ── */}
              <div id="personal" ref={setSectionRef('personal')} className="p-6 grid grid-cols-3 gap-6 scroll-mt-[90px]">
                <div className="pr-4">
                  <h2 className="text-lg font-semibold text-slate-900 mb-2">Personal Info</h2>
                  <p className="text-sm text-slate-600">Name, ID, contact details and demographic information.</p>
                </div>
                <div className="col-span-2 space-y-6">
                  <OcrIssueBanner section="personal" />
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wide border-b pb-2">Personal Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2"><Label htmlFor="firstName">First Name <span className="text-red-500">*</span></Label><Input id="firstName" className="w-full h-8 text-sm px-3" value={currentEmployee.first_name || ''} onChange={(e) => updateCurrentEmployee({ first_name: e.target.value })} placeholder="Enter first name" /></div>
                      <div className="space-y-2"><Label htmlFor="lastName">Last Name <span className="text-red-500">*</span></Label><Input id="lastName" className="w-full h-8 text-sm px-3" value={currentEmployee.last_name || ''} onChange={(e) => updateCurrentEmployee({ last_name: e.target.value })} placeholder="Enter last name" /></div>
                      <div className="space-y-2">
                        <Label htmlFor="employeeId">Employee ID <span className="text-red-500">*</span></Label>
                        <Input id="employeeId" className="w-full h-8 text-sm px-3" value={currentEmployee.employeeId || ''} onChange={(e) => updateCurrentEmployee({ employeeId: e.target.value.replace(/[^a-zA-Z0-9]/g, '') })} placeholder="Alphanumeric only" maxLength={20} />
                        <p className="text-xs text-muted-foreground">Only letters and numbers allowed</p>
                      </div>
                      <div className="space-y-2"><Label>Gender <span className="text-red-500">*</span></Label><ComboBox items={genders} value={currentEmployee.gender || ''} onValueChange={(v) => updateCurrentEmployee({ gender: v })} placeholder="Select gender" displayKey="description" valueKey="code" popoverKey="gender" /></div>
                      <div className="space-y-2">
                        <Label htmlFor="nric">Identification Number <span className="text-red-500">*</span></Label>
                        <Input
                          id="nric"
                          className="w-full h-8 text-sm px-3"
                          value={
                            currentEmployee.nric && currentEmployee.nric.length >= 6
                              ? currentEmployee.nric.length >= 8
                                ? `${currentEmployee.nric.slice(0, 6)}-${currentEmployee.nric.slice(6, 8)}${currentEmployee.nric.length > 8 ? `-${currentEmployee.nric.slice(8)}` : ''}`
                                : `${currentEmployee.nric.slice(0, 6)}-${currentEmployee.nric.slice(6)}`
                              : currentEmployee.nric || ''
                          }
                          onChange={(e) => updateCurrentEmployee({ nric: e.target.value.replace(/\D/g, '').slice(0, 14) })}
                          placeholder="e.g. 990101-01-1234"
                          maxLength={16}
                        />
                        <p className="text-xs text-muted-foreground">Malaysia IC format: YYMMDD-PB-XXXX (max 14 digits)</p>
                      </div>
                      <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" className="w-full h-8 text-sm px-3" value={currentEmployee.email || ''} onChange={(e) => updateCurrentEmployee({ email: e.target.value })} placeholder="Enter email address" /></div>
                      <div className="space-y-2"><Label htmlFor="phone">Phone Number <span className="text-red-500">*</span></Label><PhoneInput international defaultCountry="MY" placeholder="Enter a phone number" className="w-full h-8 text-sm" value={currentEmployee.phone || ''} onChange={(val) => updateCurrentEmployee({ phone: val || '' })} /></div>
                      <div className="space-y-2"><Label htmlFor="placeOfBirth">Place of Birth</Label><Input id="placeOfBirth" className="w-full h-8 text-sm px-3" value={currentEmployee.placeOfBirth || ''} onChange={(e) => updateCurrentEmployee({ placeOfBirth: e.target.value })} placeholder="Enter place of birth" /></div>
                      <div className="space-y-2"><Label htmlFor="birthDate">Birth Date <span className="text-red-500">*</span></Label><Input id="birthDate" type="date" className="w-full h-8 text-sm px-3" value={currentEmployee.birthDate || ''} onChange={(e) => updateCurrentEmployee({ birthDate: e.target.value })} /></div>
                      <div className="space-y-2"><Label>Marital Status <span className="text-red-500">*</span></Label><ComboBox items={maritalStatuses} value={currentEmployee.maritalStatus || ''} onValueChange={(v) => updateCurrentEmployee({ maritalStatus: v })} placeholder="Select marital status" displayKey="description" valueKey="code" popoverKey="maritalStatus" /></div>
                      <div className="space-y-2"><Label>Religion <span className="text-red-500">*</span></Label><ComboBox items={religions} value={currentEmployee.religion || ''} onValueChange={(v) => updateCurrentEmployee({ religion: v })} placeholder="Select religion" displayKey="description" valueKey="code" popoverKey="religion" /></div>
                      <div className="space-y-2"><Label>Race <span className="text-red-500">*</span></Label><ComboBox items={races} value={currentEmployee.race || ''} onValueChange={(v) => updateCurrentEmployee({ race: v })} placeholder="Select race" displayKey="description" valueKey="code" popoverKey="race" /></div>
                      <div className="space-y-2"><Label>Qualification <span className="text-red-500">*</span></Label><ComboBox items={qualifications} value={currentEmployee.qualification || ''} onValueChange={(v) => updateCurrentEmployee({ qualification: v })} placeholder="Select qualification" displayKey="description" valueKey="code" popoverKey="qualification" /></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Address ── */}
              {ocrExtractedData && (<div id="address" ref={setSectionRef('address')} className="p-6 grid grid-cols-3 gap-6 scroll-mt-[90px]">
                <div className="pr-4">
                  <h2 className="text-lg font-semibold text-slate-900 mb-2">Address</h2>
                  <p className="text-sm text-slate-600">Residential address and location details.</p>
                </div>
                <div className="col-span-2 space-y-4">
                  <OcrIssueBanner section="address" />
                  <div className="space-y-2"><Label htmlFor="address">Address</Label><Textarea id="address" className="text-sm" value={currentEmployee.address || ''} onChange={(e) => updateCurrentEmployee({ address: e.target.value })} placeholder="Enter full address" rows={3} /></div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2"><Label>Country</Label><ComboBox items={countries} value={currentEmployee.country || ''} onValueChange={(v) => updateCurrentEmployee({ country: v })} placeholder="Select country" displayKey="name" valueKey="name" popoverKey="country" /></div>
                    <div className="space-y-2"><Label>State</Label><ComboBox items={getFilteredStates()} value={currentEmployee.state || ''} onValueChange={(v) => updateCurrentEmployee({ state: v })} placeholder={!currentEmployee.country ? 'Select country first' : 'Select state'} displayKey="name" valueKey="name" popoverKey="state" disabled={!currentEmployee.country} /></div>
                    <div className="space-y-2"><Label>City</Label><ComboBox items={getFilteredCities()} value={currentEmployee.city || ''} onValueChange={(v) => updateCurrentEmployee({ city: v })} placeholder={!currentEmployee.state ? 'Select state first' : 'Select city'} displayKey="name" valueKey="name" popoverKey="city" disabled={!currentEmployee.state} /></div>
                    <div className="space-y-2"><Label htmlFor="postcode">Postcode</Label><Input id="postcode" className="w-full h-8 text-sm px-3" value={currentEmployee.postcode || ''} onChange={(e) => updateCurrentEmployee({ postcode: e.target.value })} placeholder="Enter postcode" /></div>
                  </div>
                </div>
              </div>)}

              {/* ── Career History ── */}
              {ocrExtractedData && (<div id="career" ref={setSectionRef('career')} className="p-6 grid grid-cols-3 gap-6 scroll-mt-[90px]">
                <div className="pr-4">
                  <h2 className="text-lg font-semibold text-slate-900 mb-2">Career History</h2>
                  <p className="text-sm text-slate-600">Previous employment and work experience.</p>
                </div>
                <div className="col-span-2">
                  <OcrIssueBanner section="career" />
                  <div className="flex justify-end mb-4">
                    <Button type="button" variant="outline" size="sm" onClick={() => { setShowAddCareer(true); setCareerForm(emptyCareer); }}>
                      <Plus className="h-4 w-4 mr-1" /> Add Career
                    </Button>
                  </div>

                  {currentEmployee.careerHistory?.length > 0 && (
                    <div className="space-y-4 mb-4">
                      {currentEmployee.careerHistory.map((career) => {
                        const editData = careerEditMap[career.id] ?? {
                          employer: career.employer || '', position: career.position || '',
                          employment_type: career.employment_type || '', start_date: career.start_date || '',
                          end_date: career.end_date || '', is_current: career.is_current || false,
                          start_salary: career.start_salary || '', end_salary: career.end_salary || '',
                          responsibilities: career.responsibilities || '', achievements: career.achievements || '',
                          reason_for_leaving: career.reason_for_leaving || '',
                        };
                        const isDirty = !!careerEditMap[career.id];
                        const set = (field: keyof typeof emptyCareer, val: any) =>
                          setCareerEditMap(prev => ({ ...prev, [career.id]: { ...editData, [field]: val } }));

                        return (
                          <div key={career.id} className="border border-blue-200 rounded-lg overflow-hidden">
                            <div className="flex items-center justify-between px-4 py-3 bg-blue-50 border-b border-blue-100">
                              <div>
                                <p className="text-sm font-semibold text-blue-900">{editData.position || '—'}{editData.employer ? ` @ ${editData.employer}` : ''}</p>
                                <p className="text-xs text-blue-600">{editData.start_date || '—'} → {editData.is_current ? 'Present' : (editData.end_date || '—')}</p>
                              </div>
                              <div className="flex gap-2 shrink-0 ml-4">
                                {isDirty && (
                                  <Button type="button" size="sm" onClick={() => {
                                    if (!editData.employer.trim() || !editData.position.trim()) { toast.error('Please fill in Company and Position.'); return; }
                                    const sanitized = { ...editData, end_date: sanitizeEndDate(editData.end_date, editData.is_current) };
                                    removeCareer(career.id); addCareer(sanitized);
                                    setCareerEditMap(prev => { const n = { ...prev }; delete n[career.id]; return n; });
                                    toast.success('Career entry updated.');
                                  }}>Save Changes</Button>
                                )}
                                <Button type="button" variant="ghost" size="sm"
                                  onClick={() => { removeCareer(career.id); setCareerEditMap(prev => { const n = { ...prev }; delete n[career.id]; return n; }); }}
                                  className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                ><Trash2 className="h-4 w-4" /></Button>
                              </div>
                            </div>
                            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1"><Label className="text-xs">Company / Employer</Label><Input className="h-8 text-sm" value={editData.employer} onChange={(e) => set('employer', e.target.value)} placeholder="Company name" /></div>
                              <div className="space-y-1"><Label className="text-xs">Position / Job Title</Label><Input className="h-8 text-sm" value={editData.position} onChange={(e) => set('position', e.target.value)} placeholder="Job title" /></div>
                              <div className="space-y-1">
                                <Label className="text-xs">Employment Type</Label>
                                <Select value={editData.employment_type} onValueChange={(v) => set('employment_type', v)}>
                                  <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Select type" /></SelectTrigger>
                                  <SelectContent>{employmentTypes.map((et) => <SelectItem key={et.id} value={et.description}>{et.description}</SelectItem>)}</SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-1"><Label className="text-xs">Start Date</Label><Input type="date" className="h-8 text-sm" value={editData.start_date} onChange={(e) => set('start_date', e.target.value)} /></div>
                              <div className="space-y-1"><Label className="text-xs">End Date</Label><Input type="date" className="h-8 text-sm" value={editData.end_date} onChange={(e) => set('end_date', e.target.value)} disabled={editData.is_current} /></div>
                              <div className="space-y-1"><Label className="text-xs">Start Salary</Label><Input className="h-8 text-sm" value={editData.start_salary} onChange={(e) => set('start_salary', e.target.value)} placeholder="e.g. 3000" /></div>
                              <div className="space-y-1"><Label className="text-xs">End Salary</Label><Input className="h-8 text-sm" value={editData.end_salary} onChange={(e) => set('end_salary', e.target.value)} placeholder="e.g. 5000" /></div>
                              <div className="space-y-1"><Label className="text-xs">Reason for Leaving</Label><Input className="h-8 text-sm" value={editData.reason_for_leaving} onChange={(e) => set('reason_for_leaving', e.target.value)} placeholder="Optional" /></div>
                            </div>
                            <div className="px-4 pb-4 space-y-3">
                              <div className="space-y-1"><Label className="text-xs">Responsibilities</Label><Textarea className="text-sm" rows={2} value={editData.responsibilities} onChange={(e) => set('responsibilities', e.target.value)} placeholder="Describe responsibilities" /></div>
                              <div className="flex items-center gap-2">
                                <Checkbox id={`cur_${career.id}`} checked={editData.is_current} onCheckedChange={(c) => set('is_current', c as boolean)} />
                                <Label htmlFor={`cur_${career.id}`} className="text-xs font-normal cursor-pointer">Current position</Label>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {showAddCareer && (
                    <div className="border border-blue-200 rounded-lg p-4 bg-blue-50 space-y-4">
                      <h4 className="text-sm font-semibold text-blue-900">New Career Entry</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1"><Label className="text-xs">Company / Employer</Label><Input className="h-8 text-sm" value={careerForm.employer} onChange={(e) => setCareerForm({ ...careerForm, employer: e.target.value })} placeholder="Company name" /></div>
                        <div className="space-y-1"><Label className="text-xs">Position / Job Title</Label><Input className="h-8 text-sm" value={careerForm.position} onChange={(e) => setCareerForm({ ...careerForm, position: e.target.value })} placeholder="Job title" /></div>
                        <div className="space-y-1">
                          <Label className="text-xs">Employment Type</Label>
                          <Select value={careerForm.employment_type} onValueChange={(v) => setCareerForm({ ...careerForm, employment_type: v })}>
                            <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Select type" /></SelectTrigger>
                            <SelectContent>{employmentTypes.map((et) => <SelectItem key={et.id} value={et.description}>{et.description}</SelectItem>)}</SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1"><Label className="text-xs">Start Date</Label><Input type="date" className="h-8 text-sm" value={careerForm.start_date} onChange={(e) => setCareerForm({ ...careerForm, start_date: e.target.value })} /></div>
                        <div className="space-y-1"><Label className="text-xs">End Date</Label><Input type="date" className="h-8 text-sm" value={careerForm.end_date} onChange={(e) => setCareerForm({ ...careerForm, end_date: e.target.value })} /></div>
                        <div className="space-y-1"><Label className="text-xs">Start Salary</Label><Input className="h-8 text-sm" value={careerForm.start_salary} onChange={(e) => setCareerForm({ ...careerForm, start_salary: e.target.value })} placeholder="e.g. 3000" /></div>
                        <div className="space-y-1"><Label className="text-xs">End Salary</Label><Input className="h-8 text-sm" value={careerForm.end_salary} onChange={(e) => setCareerForm({ ...careerForm, end_salary: e.target.value })} placeholder="e.g. 5000" /></div>
                        <div className="space-y-1"><Label className="text-xs">Reason for Leaving</Label><Input className="h-8 text-sm" value={careerForm.reason_for_leaving} onChange={(e) => setCareerForm({ ...careerForm, reason_for_leaving: e.target.value })} placeholder="Optional" /></div>
                      </div>
                      <div className="space-y-1"><Label className="text-xs">Responsibilities</Label><Textarea className="text-sm" rows={2} value={careerForm.responsibilities} onChange={(e) => setCareerForm({ ...careerForm, responsibilities: e.target.value })} placeholder="Describe responsibilities" /></div>
                      <div className="flex gap-2 justify-end">
                        <Button type="button" variant="outline" size="sm" onClick={() => setShowAddCareer(false)}>Cancel</Button>
                        <Button type="button" size="sm" onClick={() => {
                          if (!careerForm.employer.trim() || !careerForm.position.trim()) { toast.error('Please fill in Company and Position.'); return; }
                          addCareer({ ...careerForm, is_current: false, end_date: sanitizeEndDate(careerForm.end_date, false) });
                          setShowAddCareer(false); setCareerForm(emptyCareer);
                        }}>Add Entry</Button>
                      </div>
                    </div>
                  )}

                  {(!currentEmployee.careerHistory?.length && !showAddCareer) && (
                    <p className="text-sm text-slate-400 text-center py-4">No career history added yet.</p>
                  )}
                </div>
              </div>)}

              {/* ── Education ── */}
              {ocrExtractedData && (<div id="education" ref={setSectionRef('education')} className="p-6 grid grid-cols-3 gap-6 scroll-mt-[90px]">
                <div className="pr-4">
                  <h2 className="text-lg font-semibold text-slate-900 mb-2">Education</h2>
                  <p className="text-sm text-slate-600">Academic qualifications and certifications.</p>
                </div>
                <div className="col-span-2">
                  <OcrIssueBanner section="education" />
                  <div className="flex justify-end mb-4">
                    <Button type="button" variant="outline" size="sm" onClick={() => { setShowAddEducation(true); setEducationForm(emptyEducation); }}>
                      <Plus className="h-4 w-4 mr-1" /> Add Education
                    </Button>
                  </div>

                  {currentEmployee.education?.length > 0 && (
                    <div className="space-y-4 mb-4">
                      {currentEmployee.education.map((edu) => {
                        const editData = educationEditMap[edu.id] ?? {
                          institution_name: edu.institution_name || '', qualification: edu.qualification || '',
                          field_of_study: edu.field_of_study || '', start_date: edu.start_date || '',
                          end_date: edu.end_date || '', status: edu.status || '',
                          grade_type: edu.grade_type || '', grade_value: edu.grade_value || '',
                          country: edu.country || '',
                        };
                        const isDirty = !!educationEditMap[edu.id];
                        const set = (field: keyof typeof emptyEducation, val: any) =>
                          setEducationEditMap(prev => ({ ...prev, [edu.id]: { ...editData, [field]: val } }));

                        return (
                          <div key={edu.id} className="border border-blue-200 rounded-lg overflow-hidden">
                            <div className="flex items-center justify-between px-4 py-3 bg-blue-50 border-b border-blue-100">
                              <div>
                                <p className="text-sm font-semibold text-blue-900">{editData.qualification || '—'} — {editData.institution_name || '—'}</p>
                                <p className="text-xs text-blue-600">{editData.field_of_study || ''}{editData.field_of_study ? ' · ' : ''}{editData.start_date || '—'} → {editData.end_date || '—'}</p>
                              </div>
                              <div className="flex gap-2 shrink-0 ml-4">
                                {isDirty && (
                                  <Button type="button" size="sm" onClick={() => {
                                    const errs: string[] = [];
                                    if (!editData.institution_name.trim()) errs.push('Institution Name');
                                    if (!editData.qualification.trim()) errs.push('Qualification');
                                    if (!editData.field_of_study.trim()) errs.push('Field of Study');
                                    if (!editData.start_date.trim()) errs.push('Start Date');
                                    if (errs.length > 0) { toast.error(`Please fill in: ${errs.join(', ')}`); return; }
                                    removeEducation(edu.id); addEducation(editData);
                                    setEducationEditMap(prev => { const n = { ...prev }; delete n[edu.id]; return n; });
                                    toast.success('Education entry updated.');
                                  }}>Save Changes</Button>
                                )}
                                <Button type="button" variant="ghost" size="sm"
                                  onClick={() => { removeEducation(edu.id); setEducationEditMap(prev => { const n = { ...prev }; delete n[edu.id]; return n; }); }}
                                  className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                ><Trash2 className="h-4 w-4" /></Button>
                              </div>
                            </div>
                            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1"><Label className="text-xs">Institution Name</Label><Input className="h-8 text-sm" value={editData.institution_name} onChange={(e) => set('institution_name', e.target.value)} placeholder="Institution name" /></div>
                              <div className="space-y-1"><Label className="text-xs">Qualification</Label><Select value={editData.qualification} onValueChange={(v) => set('qualification', v)}><SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Select qualification" /></SelectTrigger><SelectContent>{qualifications.map((q) => <SelectItem key={q.id} value={q.description}>{q.description}</SelectItem>)}</SelectContent></Select></div>
                              <div className="space-y-1"><Label className="text-xs">Field of Study</Label><Input className="h-8 text-sm" value={editData.field_of_study} onChange={(e) => set('field_of_study', e.target.value)} placeholder="e.g. Computer Science" /></div>
                              <div className="space-y-1"><Label className="text-xs">Country</Label><ComboBox items={countries} value={editData.country} onValueChange={(v) => set('country', v)} placeholder="Select country" displayKey="name" valueKey="name" popoverKey={`eduCountry_${edu.id}`} /></div>
                              <div className="space-y-1"><Label className="text-xs">Start Date</Label><Input type="date" className="h-8 text-sm" value={editData.start_date} onChange={(e) => set('start_date', e.target.value)} /></div>
                              <div className="space-y-1"><Label className="text-xs">End Date</Label><Input type="date" className="h-8 text-sm" value={editData.end_date} onChange={(e) => set('end_date', e.target.value)} /></div>
                              <div className="space-y-1"><Label className="text-xs">Status</Label><Select value={editData.status} onValueChange={(v) => set('status', v)}><SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Select status" /></SelectTrigger><SelectContent><SelectItem value="COMPLETED">Completed</SelectItem><SelectItem value="IN_PROGRESS">In Progress</SelectItem><SelectItem value="INCOMPLETE">Incomplete</SelectItem></SelectContent></Select></div>
                              <div className="space-y-1"><Label className="text-xs">Grade Type</Label><Select value={editData.grade_type} onValueChange={(v) => set('grade_type', v)}><SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Select grade type" /></SelectTrigger><SelectContent><SelectItem value="GPA">GPA</SelectItem><SelectItem value="CGPA">CGPA</SelectItem><SelectItem value="Percentage">Percentage</SelectItem><SelectItem value="Grade">Grade</SelectItem></SelectContent></Select></div>
                              <div className="space-y-1"><Label className="text-xs">Grade Value</Label><Input className="h-8 text-sm" value={editData.grade_value} onChange={(e) => set('grade_value', e.target.value)} placeholder="e.g. 3.75" /></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {showAddEducation && (
                    <div className="border border-blue-200 rounded-lg p-4 bg-blue-50 space-y-4">
                      <h4 className="text-sm font-semibold text-blue-900">New Education Entry</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1"><Label className="text-xs">Institution Name</Label><Input className="h-8 text-sm" value={educationForm.institution_name} onChange={(e) => setEducationForm({ ...educationForm, institution_name: e.target.value })} placeholder="Institution name" /></div>
                        <div className="space-y-1"><Label className="text-xs">Qualification</Label><Select value={educationForm.qualification} onValueChange={(v) => setEducationForm({ ...educationForm, qualification: v })}><SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Select qualification" /></SelectTrigger><SelectContent>{qualifications.map((q) => <SelectItem key={q.id} value={q.description}>{q.description}</SelectItem>)}</SelectContent></Select></div>
                        <div className="space-y-1"><Label className="text-xs">Field of Study</Label><Input className="h-8 text-sm" value={educationForm.field_of_study} onChange={(e) => setEducationForm({ ...educationForm, field_of_study: e.target.value })} placeholder="e.g. Computer Science" /></div>
                        <div className="space-y-1"><Label className="text-xs">Country</Label><ComboBox items={countries} value={educationForm.country} onValueChange={(v) => setEducationForm({ ...educationForm, country: v })} placeholder="Select country" displayKey="name" valueKey="name" popoverKey="eduCountry" /></div>
                        <div className="space-y-1"><Label className="text-xs">Start Date</Label><Input type="date" className="h-8 text-sm" value={educationForm.start_date} onChange={(e) => setEducationForm({ ...educationForm, start_date: e.target.value })} /></div>
                        <div className="space-y-1"><Label className="text-xs">End Date</Label><Input type="date" className="h-8 text-sm" value={educationForm.end_date} onChange={(e) => setEducationForm({ ...educationForm, end_date: e.target.value })} /></div>
                        <div className="space-y-1"><Label className="text-xs">Status</Label><Select value={educationForm.status} onValueChange={(v) => setEducationForm({ ...educationForm, status: v })}><SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Select status" /></SelectTrigger><SelectContent><SelectItem value="COMPLETED">Completed</SelectItem><SelectItem value="IN_PROGRESS">In Progress</SelectItem><SelectItem value="INCOMPLETE">Incomplete</SelectItem></SelectContent></Select></div>
                        <div className="space-y-1"><Label className="text-xs">Grade Type</Label><Select value={educationForm.grade_type} onValueChange={(v) => setEducationForm({ ...educationForm, grade_type: v })}><SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Select grade type" /></SelectTrigger><SelectContent><SelectItem value="GPA">GPA</SelectItem><SelectItem value="CGPA">CGPA</SelectItem><SelectItem value="Percentage">Percentage</SelectItem><SelectItem value="Grade">Grade</SelectItem></SelectContent></Select></div>
                        <div className="space-y-1"><Label className="text-xs">Grade Value</Label><Input className="h-8 text-sm" value={educationForm.grade_value} onChange={(e) => setEducationForm({ ...educationForm, grade_value: e.target.value })} placeholder="e.g. 3.75" /></div>
                      </div>
                      <div className="flex gap-2 justify-end">
                        <Button type="button" variant="outline" size="sm" onClick={() => setShowAddEducation(false)}>Cancel</Button>
                        <Button type="button" size="sm" onClick={() => {
                          const errs: string[] = [];
                          if (!educationForm.institution_name.trim()) errs.push('Institution Name');
                          if (!educationForm.qualification.trim()) errs.push('Qualification');
                          if (!educationForm.field_of_study.trim()) errs.push('Field of Study');
                          if (!educationForm.start_date.trim()) errs.push('Start Date');
                          if (errs.length > 0) { toast.error(`Please fill in: ${errs.join(', ')}`); return; }
                          addEducation(educationForm); setShowAddEducation(false); setEducationForm(emptyEducation);
                        }}>Add Entry</Button>
                      </div>
                    </div>
                  )}

                  {(!currentEmployee.education?.length && !showAddEducation) && (
                    <p className="text-sm text-slate-400 text-center py-4">No education history added yet.</p>
                  )}
                </div>
              </div>)}

              {/* ── Family Members ── */}
              {ocrExtractedData && (<div id="family" ref={setSectionRef('family')} className="p-6 grid grid-cols-3 gap-6 scroll-mt-[90px]">
                <div className="pr-4">
                  <h2 className="text-lg font-semibold text-slate-900 mb-2">Family Members</h2>
                  <p className="text-sm text-slate-600">Dependants, next of kin and emergency contacts.</p>
                </div>
                <div className="col-span-2">
                  <OcrIssueBanner section="family" />
                  <div className="flex justify-end mb-4">
                    <Button type="button" variant="outline" size="sm" onClick={() => { setShowAddFamily(true); setFamilyForm(emptyFamily); }}>
                      <Plus className="h-4 w-4 mr-1" /> Add Family Member
                    </Button>
                  </div>

                  {currentEmployee.family?.length > 0 && (
                    <div className="space-y-4 mb-4">
                      {currentEmployee.family.map((member) => {
                        const editData = familyEditMap[member.id] ?? {
                          full_name: member.full_name || '', nric_no: member.nric_no || '',
                          date_of_birth: member.date_of_birth || '', relationship: member.relationship || '',
                          contact_number: member.contact_number || '', occupation: member.occupation || '',
                          employer: member.employer || '', address: member.address || '',
                          is_dependent: member.is_dependent || false,
                          is_emergency_contact: member.is_emergency_contact || false,
                        };
                        const isDirty = !!familyEditMap[member.id];
                        const set = (field: keyof typeof emptyFamily, val: any) =>
                          setFamilyEditMap(prev => ({ ...prev, [member.id]: { ...editData, [field]: val } }));

                        return (
                          <div key={member.id} className="border border-blue-200 rounded-lg overflow-hidden">
                            <div className="flex items-center justify-between px-4 py-3 bg-blue-50 border-b border-blue-100">
                              <div>
                                <p className="text-sm font-semibold text-blue-900">{editData.full_name || '—'} — {editData.relationship || '—'}</p>
                                <p className="text-xs text-blue-600">{editData.contact_number || ''}{editData.occupation ? ` · ${editData.occupation}` : ''}</p>
                              </div>
                              <div className="flex gap-2 shrink-0 ml-4">
                                {isDirty && (
                                  <Button type="button" size="sm" onClick={() => {
                                    if (!editData.full_name.trim() || !editData.relationship.trim()) { toast.error('Please fill in Full Name and Relationship.'); return; }
                                    removeFamilyMember(member.id); addFamilyMember(editData);
                                    setFamilyEditMap(prev => { const n = { ...prev }; delete n[member.id]; return n; });
                                    toast.success('Family member updated.');
                                  }}>Save Changes</Button>
                                )}
                                <Button type="button" variant="ghost" size="sm"
                                  onClick={() => { removeFamilyMember(member.id); setFamilyEditMap(prev => { const n = { ...prev }; delete n[member.id]; return n; }); }}
                                  className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                ><Trash2 className="h-4 w-4" /></Button>
                              </div>
                            </div>
                            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1"><Label className="text-xs">Full Name</Label><Input className="h-8 text-sm" value={editData.full_name} onChange={(e) => set('full_name', e.target.value)} placeholder="Full name" /></div>
                              <div className="space-y-1"><Label className="text-xs">Relationship</Label><ComboBox items={relationships} value={editData.relationship} onValueChange={(v) => set('relationship', v)} placeholder="Select relationship" displayKey="description" valueKey="description" popoverKey={`famRel_${member.id}`} /></div>
                              <div className="space-y-1"><Label className="text-xs">NRIC / Passport</Label><Input className="h-8 text-sm" value={editData.nric_no} onChange={(e) => set('nric_no', e.target.value)} placeholder="NRIC or passport" maxLength={12} /></div>
                              <div className="space-y-1"><Label className="text-xs">Date of Birth</Label><Input type="date" className="h-8 text-sm" value={editData.date_of_birth} onChange={(e) => set('date_of_birth', e.target.value)} /></div>
                              <div className="space-y-1"><Label className="text-xs">Phone Number</Label><PhoneInput international defaultCountry="MY" placeholder="Phone number" className="h-8 text-sm" value={editData.contact_number} onChange={(v) => set('contact_number', v || '')} /></div>
                              <div className="space-y-1"><Label className="text-xs">Occupation</Label><Input className="h-8 text-sm" value={editData.occupation} onChange={(e) => set('occupation', e.target.value)} placeholder="Occupation" /></div>
                              <div className="space-y-1"><Label className="text-xs">Employer</Label><Input className="h-8 text-sm" value={editData.employer} onChange={(e) => set('employer', e.target.value)} placeholder="Employer" /></div>
                            </div>
                            <div className="px-4 pb-4 space-y-3">
                              <div className="space-y-1"><Label className="text-xs">Address</Label><Textarea className="text-sm" rows={2} value={editData.address} onChange={(e) => set('address', e.target.value)} placeholder="Address" /></div>
                              <div className="flex gap-4">
                                <div className="flex items-center gap-2"><Checkbox id={`dep_${member.id}`} checked={editData.is_dependent} onCheckedChange={(c) => set('is_dependent', c as boolean)} /><Label htmlFor={`dep_${member.id}`} className="text-xs font-normal cursor-pointer">Is Dependent</Label></div>
                                <div className="flex items-center gap-2"><Checkbox id={`emg_${member.id}`} checked={editData.is_emergency_contact} onCheckedChange={(c) => set('is_emergency_contact', c as boolean)} /><Label htmlFor={`emg_${member.id}`} className="text-xs font-normal cursor-pointer">Is Emergency Contact</Label></div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {showAddFamily && (
                    <div className="border border-blue-200 rounded-lg p-4 bg-blue-50 space-y-4">
                      <h4 className="text-sm font-semibold text-blue-900">New Family Member</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1"><Label className="text-xs">Full Name</Label><Input className="h-8 text-sm" value={familyForm.full_name} onChange={(e) => setFamilyForm({ ...familyForm, full_name: e.target.value })} placeholder="Full name" /></div>
                        <div className="space-y-1"><Label className="text-xs">Relationship</Label><ComboBox items={relationships} value={familyForm.relationship} onValueChange={(v) => setFamilyForm({ ...familyForm, relationship: v })} placeholder="Select relationship" displayKey="description" valueKey="description" popoverKey="familyRelationship" /></div>
                        <div className="space-y-1"><Label className="text-xs">NRIC / Passport</Label><Input className="h-8 text-sm" value={familyForm.nric_no} onChange={(e) => setFamilyForm({ ...familyForm, nric_no: e.target.value })} placeholder="NRIC or passport" maxLength={12} /></div>
                        <div className="space-y-1"><Label className="text-xs">Date of Birth</Label><Input type="date" className="h-8 text-sm" value={familyForm.date_of_birth} onChange={(e) => setFamilyForm({ ...familyForm, date_of_birth: e.target.value })} /></div>
                        <div className="space-y-1"><Label className="text-xs">Phone Number</Label><PhoneInput international defaultCountry="MY" placeholder="Phone number" className="h-8 text-sm" value={familyForm.contact_number} onChange={(v) => setFamilyForm({ ...familyForm, contact_number: v || '' })} /></div>
                        <div className="space-y-1"><Label className="text-xs">Occupation</Label><Input className="h-8 text-sm" value={familyForm.occupation} onChange={(e) => setFamilyForm({ ...familyForm, occupation: e.target.value })} placeholder="Occupation" /></div>
                        <div className="space-y-1"><Label className="text-xs">Employer</Label><Input className="h-8 text-sm" value={familyForm.employer} onChange={(e) => setFamilyForm({ ...familyForm, employer: e.target.value })} placeholder="Employer" /></div>
                      </div>
                      <div className="space-y-1"><Label className="text-xs">Address</Label><Textarea className="text-sm" rows={2} value={familyForm.address} onChange={(e) => setFamilyForm({ ...familyForm, address: e.target.value })} placeholder="Address" /></div>
                      <div className="flex gap-4">
                        <div className="flex items-center gap-2"><Checkbox id="fam_dependent" checked={familyForm.is_dependent} onCheckedChange={(c) => setFamilyForm({ ...familyForm, is_dependent: c as boolean })} /><Label htmlFor="fam_dependent" className="text-xs font-normal cursor-pointer">Is Dependent</Label></div>
                        <div className="flex items-center gap-2"><Checkbox id="fam_emergency" checked={familyForm.is_emergency_contact} onCheckedChange={(c) => setFamilyForm({ ...familyForm, is_emergency_contact: c as boolean })} /><Label htmlFor="fam_emergency" className="text-xs font-normal cursor-pointer">Is Emergency Contact</Label></div>
                      </div>
                      <div className="flex gap-2 justify-end">
                        <Button type="button" variant="outline" size="sm" onClick={() => setShowAddFamily(false)}>Cancel</Button>
                        <Button type="button" size="sm" onClick={() => {
                          if (!familyForm.full_name.trim() || !familyForm.relationship.trim()) { toast.error('Please fill in Full Name and Relationship.'); return; }
                          addFamilyMember(familyForm); setShowAddFamily(false); setFamilyForm(emptyFamily);
                        }}>Add Entry</Button>
                      </div>
                    </div>
                  )}

                  {(!currentEmployee.family?.length && !showAddFamily) && (
                    <p className="text-sm text-slate-400 text-center py-4">No family members added yet.</p>
                  )}
                </div>
              </div>)}

            </div>
          )}

          {/* ════════════════════  OCR TAB  ════════════════════ */}
          {activeTab === 'ocr' && (
            <div className="space-y-6 p-6">

              {/* Step 1 — Download */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Download className="h-5 w-5 text-blue-600" />
                    Step 1 — Download Interview Form
                  </CardTitle>
                  <p className="text-sm text-gray-600 mt-1">Download the PDF form, fill it in, then upload the completed copy below.</p>
                </CardHeader>
                <CardContent>
                  <Button onClick={handleDownloadInterviewForm} className="bg-blue-600 hover:bg-blue-700 text-white">
                    <Download className="h-4 w-4 mr-2" /> Download Interview Form (PDF)
                  </Button>
                </CardContent>
              </Card>

              {/* Step 2 — Upload */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <FileUp className="h-5 w-5 text-green-600" />
                    Step 2 — Upload & Process Form
                  </CardTitle>
                  <p className="text-sm text-gray-600 mt-1">Upload the filled-in PDF and OCR processing will start automatically. Only PDF files are accepted (max 10 MB).</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors cursor-pointer"
                    onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('border-blue-400', 'bg-blue-50'); }}
                    onDragLeave={(e) => { e.currentTarget.classList.remove('border-blue-400', 'bg-blue-50'); }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.currentTarget.classList.remove('border-blue-400', 'bg-blue-50');
                      const files = e.dataTransfer.files;
                      if (files.length > 0) {
                        handleOcrFileUpload({ target: { files } } as any);
                      }
                    }}
                  >
                    <input id="ocr-file-input" type="file" accept=".pdf" onChange={handleOcrFileUpload} className="hidden" />
                    <label htmlFor="ocr-file-input" className="cursor-pointer flex flex-col items-center gap-2">
                      <Upload className="h-8 w-8 text-gray-400" />
                      <div>
                        <p className="font-medium text-gray-900">{ocrFile ? ocrFile.name : 'Click to upload or drag and drop'}</p>
                        <p className="text-sm text-gray-500 mt-1">PDF only (max 10 MB)</p>
                      </div>
                    </label>
                  </div>

                  {ocrFile && (
                    <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="text-sm font-medium text-blue-900">{ocrFile.name}</p>
                          <p className="text-xs text-blue-700">{(ocrFile.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => { setOcrFile(null); setOcrExtractedData(null); setOcrMeta(null); setOcrSectionIssues(new Set()); resetCurrentEmployee(); }}>Remove</Button>
                    </div>
                  )}

                  {ocrError && (
                    <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-red-900">OCR Failed</p>
                        <p className="text-sm text-red-700">{ocrError}</p>
                      </div>
                      {ocrFile && (
                        <Button size="sm" variant="outline" className="border-red-300 text-red-700 hover:bg-red-100 flex-shrink-0" onClick={() => handleProcessOcr()}>
                          Retry
                        </Button>
                      )}
                    </div>
                  )}

                  {ocrProcessing && (
                    <div className="flex items-center justify-center gap-2 py-2 text-sm text-green-700">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing — this may take up to 30 seconds...
                    </div>
                  )}

                  {ocrMeta && (
                    <p className="text-xs text-gray-500 text-center">
                      OCR confidence: {ocrMeta.ocrConfidence ?? 'N/A'}% &nbsp;·&nbsp; {ocrMeta.pageCount ?? '—'} page(s) &nbsp;·&nbsp; {ocrMeta.processingTime ? `${(ocrMeta.processingTime / 1000).toFixed(1)}s` : '—'}
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Step 3 — Review extracted data */}
              {ocrExtractedData && (
                <Card ref={step3Ref} className="ring-2 ring-blue-400 ring-offset-2 scroll-mt-6">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                      Step 3 — Review Extracted Data
                    </CardTitle>
                    <p className="text-sm text-gray-600 mt-1">
                      Review all extracted information carefully before applying to the form.
                      {ocrExtractedData.extractionNotes && (
                        <span className="block mt-1 text-amber-700 font-medium">⚠ Note: {ocrExtractedData.extractionNotes}</span>
                      )}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-6">

                    {/* Personal */}
                    <div className="space-y-3">
                      <h3 className="font-semibold text-gray-900 border-b pb-2">Personal Information</h3>

                      {/* Parsed name row */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {[
                          { label: 'Full Name', value: ocrExtractedData.full_name },
                          { label: 'First Name', value: ocrExtractedData.first_name },
                          { label: 'Last Name', value: ocrExtractedData.last_name },
                        ].map(({ label, value }) => (
                          <div key={label} className="p-3 bg-gray-50 rounded-lg">
                            <p className="text-xs text-gray-500 font-medium">{label}</p>
                            <p className="text-sm font-semibold text-gray-900 mt-0.5">{value || <span className="text-gray-400 font-normal italic">Not found</span>}</p>
                          </div>
                        ))}
                      </div>

                      {/* Core personal fields */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {[
                          { label: 'NRIC', value: ocrExtractedData.nric_no },
                          { label: 'Date of Birth', value: ocrExtractedData.date_of_birth },
                          { label: 'Gender', value: ocrExtractedData.gender },
                          { label: 'Race', value: ocrExtractedData.race },
                          { label: 'Religion', value: ocrExtractedData.religion },
                          { label: 'Marital Status', value: ocrExtractedData.marital_status },
                          { label: 'Contact Number', value: ocrExtractedData.contact_number },
                          { label: 'Home Telephone', value: ocrExtractedData.home_telephone },
                          { label: 'Email', value: ocrExtractedData.email },
                          { label: 'No. of Children', value: ocrExtractedData.no_of_children?.toString() },
                          { label: 'Expected Salary', value: ocrExtractedData.expected_salary },
                        ].map(({ label, value }) => (
                          <div key={label} className="p-3 bg-gray-50 rounded-lg">
                            <p className="text-xs text-gray-500 font-medium">{label}</p>
                            <p className="text-sm font-semibold text-gray-900 mt-0.5">{value || <span className="text-gray-400 font-normal italic">Not found</span>}</p>
                          </div>
                        ))}
                      </div>

                      {/* Address components */}
                      {(ocrExtractedData.address || ocrExtractedData.country || ocrExtractedData.state || ocrExtractedData.city || ocrExtractedData.postcode) && (
                        <div>
                          <p className="text-xs text-gray-500 font-medium mb-2">Address</p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {[
                              { label: 'Full Address', value: ocrExtractedData.address },
                              { label: 'Country', value: ocrExtractedData.country },
                              { label: 'State', value: ocrExtractedData.state },
                              { label: 'City', value: ocrExtractedData.city },
                              { label: 'Postcode', value: ocrExtractedData.postcode },
                            ].map(({ label, value }) => (
                              <div key={label} className="p-3 bg-gray-50 rounded-lg">
                                <p className="text-xs text-gray-500 font-medium">{label}</p>
                                <p className="text-sm font-semibold text-gray-900 mt-0.5">{value || <span className="text-gray-400 font-normal italic">Not found</span>}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Financial IDs */}
                      {(ocrExtractedData.epf_number || ocrExtractedData.socso_number || ocrExtractedData.tax_number || ocrExtractedData.tabung_haji_no || ocrExtractedData.asnb_number) && (
                        <div>
                          <p className="text-xs text-gray-500 font-medium mb-2">Financial IDs</p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {[
                              { label: 'EPF No.', value: ocrExtractedData.epf_number },
                              { label: 'SOCSO No.', value: ocrExtractedData.socso_number },
                              { label: 'Income Tax No.', value: ocrExtractedData.tax_number },
                              { label: 'Tabung Haji', value: ocrExtractedData.tabung_haji_no },
                              { label: 'ASNB No.', value: ocrExtractedData.asnb_number },
                            ].map(({ label, value }) => (
                              <div key={label} className="p-3 bg-gray-50 rounded-lg">
                                <p className="text-xs text-gray-500 font-medium">{label}</p>
                                <p className="text-sm font-semibold text-gray-900 mt-0.5">{value || <span className="text-gray-400 font-normal italic">Not found</span>}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Employment History */}
                    {ocrExtractedData.employment_history?.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="font-semibold text-gray-900 border-b pb-2">
                          Employment History ({ocrExtractedData.employment_history.length} record{ocrExtractedData.employment_history.length > 1 ? 's' : ''})
                        </h3>
                        {ocrExtractedData.employment_history.map((job, i) => (
                          <div key={i} className="p-3 bg-blue-50 border border-blue-100 rounded-lg space-y-2">
                            <p className="text-sm font-semibold text-blue-900">{job.position || 'Unknown Position'} — {job.employer || 'Unknown Employer'}</p>
                            <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                              <span>Type: {job.employment_type || '—'}</span>
                              <span>Period: {job.start_date || '—'} → {job.end_date || 'Present'}</span>
                              <span>Start Salary: {job.start_salary || '—'}</span>
                              <span>End Salary: {job.end_salary || '—'}</span>
                              {job.reason_for_leaving && <span className="col-span-2">Reason for leaving: {job.reason_for_leaving}</span>}
                            </div>
                            {job.responsibilities && <p className="text-xs text-gray-600"><span className="font-medium">Responsibilities:</span> {job.responsibilities}</p>}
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
                            { label: 'Institution', value: ocrExtractedData.institution },
                            { label: 'Field of Study', value: ocrExtractedData.field_of_study },
                            { label: 'Period', value: `${ocrExtractedData.education_start_date || '—'} → ${ocrExtractedData.education_end_date || '—'}` },
                            { label: 'Grade', value: ocrExtractedData.grade_value ? `${ocrExtractedData.grade_type || ''} ${ocrExtractedData.grade_value}`.trim() : null },
                            { label: 'Status', value: ocrExtractedData.education_status },
                          ].map(({ label, value }) => (
                            <div key={label} className="p-3 bg-gray-50 rounded-lg">
                              <p className="text-xs text-gray-500 font-medium">{label}</p>
                              <p className="text-sm font-semibold text-gray-900 mt-0.5">{value || <span className="text-gray-400 font-normal italic">Not found</span>}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Skills & Availability */}
                    {(ocrExtractedData.skills?.length > 0 || ocrExtractedData.availability || ocrExtractedData.expected_salary) && (
                      <div className="space-y-3">
                        <h3 className="font-semibold text-gray-900 border-b pb-2">Skills & Availability</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {ocrExtractedData.availability && <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-500 font-medium">Availability</p><p className="text-sm font-semibold text-gray-900 mt-0.5">{ocrExtractedData.availability}</p></div>}
                          {ocrExtractedData.expected_salary && <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-500 font-medium">Expected Salary</p><p className="text-sm font-semibold text-gray-900 mt-0.5">{ocrExtractedData.expected_salary}</p></div>}
                          {ocrExtractedData.skills?.length > 0 && (
                            <div className="p-3 bg-gray-50 rounded-lg md:col-span-2">
                              <p className="text-xs text-gray-500 font-medium">Skills</p>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {ocrExtractedData.skills.map((skill) => <span key={skill} className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">{skill}</span>)}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Family Members */}
                    {ocrExtractedData.family_members?.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="font-semibold text-gray-900 border-b pb-2">Family Members ({ocrExtractedData.family_members.length})</h3>
                        {ocrExtractedData.family_members.map((member, i) => (
                          <div key={i} className="p-3 bg-green-50 border border-green-100 rounded-lg">
                            <p className="text-sm font-semibold text-green-900">{member.name || 'Unknown'} — {member.relationship || 'Unknown relationship'}</p>
                            <div className="grid grid-cols-2 gap-1 mt-1 text-xs text-gray-600">
                              <span>NRIC: {member.nric_no || '—'}</span>
                              <span>DOB: {member.date_of_birth || '—'}</span>
                              <span>Contact: {member.contact_number || '—'}</span>
                              <span>Occupation: {member.occupation || '—'}</span>
                              {member.type && <span className="col-span-2">Type: {member.type}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Emergency Contact */}
                    {ocrExtractedData.emergency_contact?.name && (
                      <div className="space-y-3">
                        <h3 className="font-semibold text-gray-900 border-b pb-2">Emergency Contact</h3>
                        <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg">
                          <p className="text-sm font-semibold text-amber-900">{ocrExtractedData.emergency_contact.name} — {ocrExtractedData.emergency_contact.relationship || '—'}</p>
                          <div className="grid grid-cols-2 gap-1 mt-1 text-xs text-gray-600">
                            <span>Contact: {ocrExtractedData.emergency_contact.contact_number || '—'}</span>
                            <span>Occupation: {ocrExtractedData.emergency_contact.occupation || '—'}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Action buttons */}
                    <div className="flex gap-3 pt-4 border-t">
                      <Button onClick={handleApplyOcrData} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
                        <CheckCircle2 className="h-4 w-4 mr-2" /> Apply to Form & Review
                      </Button>
                      <Button variant="outline" onClick={() => { setOcrExtractedData(null); setOcrFile(null); setOcrMeta(null); }}>Clear</Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>

        {/* ── Footer (Sticky) ── */}
        {activeTab === 'manual' && (
          <div className="sticky bottom-0 z-30 border-t border-slate-200 bg-slate-50 px-6 py-4 flex items-center justify-between shadow-lg">
            <div className="flex flex-col">
              <p className="text-sm font-medium text-slate-900">Ready to save?</p>
              <p className="text-xs text-slate-600">Please review all details carefully before submitting</p>
            </div>
            <div className="flex gap-3">
              <Button onClick={() => {
                resetCurrentEmployee();
                setEducationEditMap({});
                setCareerEditMap({});
                setFamilyEditMap({});
                toast.success('Form cleared successfully');
              }} variant="outline" className="text-slate-700 border-slate-300 hover:bg-slate-100">
                <RotateCcw className="h-4 w-4 mr-2" /> Clear
              </Button>
              <Button onClick={handleSave} disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700">
                {isSubmitting
                  ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Saving...</>
                  : <><Save className="h-4 w-4 mr-2" />Save Employee</>}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
