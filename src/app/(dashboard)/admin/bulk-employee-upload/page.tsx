'use client';

import { type ChangeEvent, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Download, Upload, X } from 'lucide-react';
import * as XLSX from 'xlsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import {
  submitBulkUpload,
  type BulkUploadCategory,
} from '@/services/api/bulk-employee-upload';

const MAX_FILE_SIZE_MB = 20;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const MAX_RECORD_COUNT = 50000;

type UploadCategory = BulkUploadCategory;

type ParsedRecord = {
  rowNo: number;
  rawData: Record<string, string>;
  normalizedData: Record<string, string>;
};

type DuplicateItem = {
  key: string;
  rowNos: string;
};

type ErrorItem = {
  employeeInitial: string;
  name: string;
  rowNo: number;
  errorMessage: string;
};

type UploadSummary = {
  total: number;
  successful: number;
  failed: number;
  errors: ErrorItem[];
};

const EMPLOYEE_REQUIRED_HEADER_GROUPS = [
  ['company id'],
  ['employee id / initial', 'employee id/initial', 'employee id', 'employee initial'],
  ['first name'],
  ['last name'],
  ['joined date', 'join date'],
  ['job title id'],
  ['nric'],
  ['date of birth', 'dob'],
  ['gender'],
  ['race'],
  ['religion'],
  ['marital status'],
  ['mobile no', 'mobile'],
];

const EMPLOYEE_ID_ALIASES = ['employee id / initial', 'employee id/initial', 'employee id', 'employee initial'];
const FAMILY_MEMBER_NAME_ALIASES = ['family member name', 'family name', 'full name'];

const normalizeHeader = (value: string) =>
  value
    .toLowerCase()
    .replace(/\*/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const stringifyCell = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).trim();
};

const findValueByAliases = (
  normalizedData: Record<string, string>,
  aliases: string[]
) => {
  for (const alias of aliases) {
    const value = normalizedData[normalizeHeader(alias)];
    if (value && value.trim()) return value.trim();
  }
  return '';
};

const toNullableNumber = (value: string): number | null => {
  if (!value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const toBooleanOrDefault = (value: string, defaultValue: boolean) => {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return defaultValue;
  if (['1', 'true', 'yes', 'y', 'active'].includes(normalized)) return true;
  if (['0', 'false', 'no', 'n', 'inactive'].includes(normalized)) return false;
  return defaultValue;
};

const toIsoDateOrNull = (value: string): string | null => {
  if (!value.trim()) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
};

const normalizePhone = (value: string): string => {
  if (!value.trim()) return '';
  const cleaned = value.replace(/[^\d+]/g, '');
  if (cleaned.startsWith('+')) {
    return `+${cleaned.slice(1).replace(/[^\d]/g, '')}`;
  }
  return cleaned.replace(/[^\d]/g, '');
};

const isValidPhone = (value: string): boolean => {
  if (!value.trim()) return true;
  return /^(\+?\d{9,15})$/.test(value);
};

const buildCompleteProfilePayload = (record: ParsedRecord) => {
  const employeeNo = findValueByAliases(record.normalizedData, EMPLOYEE_ID_ALIASES).toUpperCase();
  const firstName = findValueByAliases(record.normalizedData, ['first name']);
  const lastName = findValueByAliases(record.normalizedData, ['last name']);
  const email = findValueByAliases(record.normalizedData, ['email']);
  const personalEmail = findValueByAliases(record.normalizedData, ['personal email']);
  const joinedDate = toIsoDateOrNull(
    findValueByAliases(record.normalizedData, ['joined date', 'join date'])
  );
  const leaveYear = toNullableNumber(
    findValueByAliases(record.normalizedData, ['leave entitlement year', 'leave year'])
  );
  const annualLeave = toNullableNumber(
    findValueByAliases(record.normalizedData, ['annual leave days', 'annual leave'])
  );
  const medicalLeave = toNullableNumber(
    findValueByAliases(record.normalizedData, ['medical leave days', 'medical leave'])
  );
  const unpaidLeave = toNullableNumber(
    findValueByAliases(record.normalizedData, ['unpaid leave days', 'unpaid leave'])
  );
  const maternityLeave = toNullableNumber(
    findValueByAliases(record.normalizedData, ['maternity leave days', 'maternity leave'])
  );
  const paternityLeave = toNullableNumber(
    findValueByAliases(record.normalizedData, ['paternity leave days', 'paternity leave'])
  );
  const mobileNo = normalizePhone(
    findValueByAliases(record.normalizedData, ['mobile no', 'mobile'])
  );
  const houseTelNo = normalizePhone(
    findValueByAliases(record.normalizedData, ['home telephone'])
  );

  const payload: Record<string, unknown> = {
    company_id: toNullableNumber(findValueByAliases(record.normalizedData, ['company id'])),
    employee_no: employeeNo || null,
    first_name: firstName || null,
    last_name: lastName || null,
    email: email || null,
    personal_email: personalEmail || null,
    joined_date: joinedDate,
    confirmed_date: toIsoDateOrNull(
      findValueByAliases(record.normalizedData, ['confirmed date'])
    ),
    probation_end_date: toIsoDateOrNull(
      findValueByAliases(record.normalizedData, ['probation end date'])
    ),
    current_reporting_to: toNullableNumber(
      findValueByAliases(record.normalizedData, [
        'current reporting to',
        'current reporting to id',
        'reporting manager id',
      ])
    ),
    employee_status: toBooleanOrDefault(
      findValueByAliases(record.normalizedData, ['employee status']),
      true
    ),
    personalInfo: {
      mobile_no: mobileNo || null,
      nric_no: findValueByAliases(record.normalizedData, ['nric']) || null,
      dob: toIsoDateOrNull(findValueByAliases(record.normalizedData, ['date of birth', 'dob'])),
      gender_id: toNullableNumber(findValueByAliases(record.normalizedData, ['gender id'])),
      race_id: toNullableNumber(findValueByAliases(record.normalizedData, ['race id'])),
      religion_id: toNullableNumber(findValueByAliases(record.normalizedData, ['religion id'])),
      marital_status_id: toNullableNumber(
        findValueByAliases(record.normalizedData, ['marital status id'])
      ),
      no_of_children: toNullableNumber(
        findValueByAliases(record.normalizedData, ['no of children'])
      ),
      house_tel_no: houseTelNo || null,
      personal_email: personalEmail || null,
      address: findValueByAliases(record.normalizedData, ['residential address']) || null,
      country_id: toNullableNumber(findValueByAliases(record.normalizedData, ['country id'])),
      state_id: toNullableNumber(findValueByAliases(record.normalizedData, ['state id'])),
      city_id: toNullableNumber(findValueByAliases(record.normalizedData, ['city id'])),
      postal: findValueByAliases(record.normalizedData, ['postal code', 'postal']) || null,
    },
    employmentInfo: {
      employment_type_id: toNullableNumber(
        findValueByAliases(record.normalizedData, ['employment type id'])
      ),
      job_title_id: toNullableNumber(findValueByAliases(record.normalizedData, ['job title id'])),
      qualification_id: toNullableNumber(
        findValueByAliases(record.normalizedData, ['qualification id'])
      ),
      division_id: toNullableNumber(findValueByAliases(record.normalizedData, ['division id'])),
      department_id: toNullableNumber(
        findValueByAliases(record.normalizedData, ['department id'])
      ),
      branch_id: toNullableNumber(findValueByAliases(record.normalizedData, ['branch id'])),
      region_id: toNullableNumber(findValueByAliases(record.normalizedData, ['region id'])),
      epf_no: findValueByAliases(record.normalizedData, ['epf no']) || null,
      socso_no: findValueByAliases(record.normalizedData, ['socso no']) || null,
      tax_no: findValueByAliases(record.normalizedData, ['tax no']) || null,
      tabung_haji_no: findValueByAliases(record.normalizedData, ['tabung haji no']) || null,
      asnb_no: findValueByAliases(record.normalizedData, ['asnb no']) || null,
    },
    careerInfo: {
      custom_job_title:
        findValueByAliases(record.normalizedData, ['custom job title']) || null,
      work_model_id: toNullableNumber(
        findValueByAliases(record.normalizedData, ['work model id'])
      ),
      responsibilities:
        findValueByAliases(record.normalizedData, ['responsibilities']) || null,
    },
    familyMembers: [],
    documents: [],
    emergencyContacts: [],
    systemAccess: null,
    leaveEntitlement: {
      year: leaveYear || new Date().getFullYear(),
      entitlements: {
        ...(annualLeave !== null ? { AL: annualLeave } : {}),
        ...(medicalLeave !== null ? { ML: medicalLeave } : {}),
        ...(unpaidLeave !== null ? { UL: unpaidLeave } : {}),
        ...(maternityLeave !== null ? { MTL: maternityLeave } : {}),
        ...(paternityLeave !== null ? { PTL: paternityLeave } : {}),
      },
    },
  };

  return payload;
};

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' ? (value as Record<string, unknown>) : {};

const parseBackendErrors = (items: unknown[]): ErrorItem[] =>
  (items || []).map((item) => {
    const data = asRecord(item);
    return {
      employeeInitial: String(
        data.employee_id_initial || data.employee_initial || data.employee_id || '-'
      ),
      name: String(data.family_member_name || data.name || '-'),
      rowNo: Number(data.row_no || data.rowNo || 0),
      errorMessage: String(data.error || data.message || 'Upload failed'),
    };
  });

export default function BulkEmployeeUploadPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedCategory, setSelectedCategory] =
    useState<UploadCategory>('Employee');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [headers, setHeaders] = useState<string[]>([]);
  const [records, setRecords] = useState<ParsedRecord[]>([]);
  const [duplicates, setDuplicates] = useState<DuplicateItem[]>([]);
  const [localErrors, setLocalErrors] = useState<ErrorItem[]>([]);
  const [uploadSummary, setUploadSummary] = useState<UploadSummary | null>(null);

  const hasPreview = records.length > 0 || localErrors.length > 0;

  const previewHeaders = useMemo(
    () => ['Row No', ...headers.slice(0, 8)],
    [headers]
  );

  const previewRows = useMemo(() => records.slice(0, 20), [records]);

  const handleBrowse = () => {
    fileInputRef.current?.click();
  };

  const resetParsedState = () => {
    setHeaders([]);
    setRecords([]);
    setDuplicates([]);
    setLocalErrors([]);
    setUploadSummary(null);
  };

  const handleClearSelectedFile = () => {
    setSelectedFile(null);
    resetParsedState();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const parseExcelFile = async (file: File) => {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
    const firstSheetName = workbook.SheetNames[0];

    if (!firstSheetName) {
      throw new Error('No worksheet found in the uploaded file.');
    }

    const sheet = workbook.Sheets[firstSheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, {
      header: 1,
      raw: false,
      defval: '',
      blankrows: false,
    }) as Array<Array<unknown>>;

    if (rows.length < 2) {
      throw new Error('The Excel file is empty or missing data rows.');
    }

    const headerRow = (rows[0] || []).map((cell) => stringifyCell(cell));
    const dataRows = rows
      .slice(1)
      .map((row) => row.map((cell) => stringifyCell(cell)))
      .filter((row) => row.some((cell) => cell.trim() !== ''));

    if (dataRows.length > MAX_RECORD_COUNT) {
      throw new Error(`Number of records exceeds limit (${MAX_RECORD_COUNT}).`);
    }

    const parsed: ParsedRecord[] = dataRows.map((row, idx) => {
      const rawData: Record<string, string> = {};
      const normalizedData: Record<string, string> = {};

      headerRow.forEach((header, colIdx) => {
        const key = header || `Column ${colIdx + 1}`;
        const normalizedKey = normalizeHeader(key);
        const value = row[colIdx] || '';
        rawData[key] = value;
        normalizedData[normalizedKey] = value;
      });

      return {
        rowNo: idx + 2,
        rawData,
        normalizedData,
      };
    });

    return { headerRow, parsed };
  };

  const validateRecords = (parsed: ParsedRecord[], category: UploadCategory) => {
    const errors: ErrorItem[] = [];

    if (category === 'Employee') {
      parsed.forEach((record) => {
        const employeeInitial = findValueByAliases(record.normalizedData, EMPLOYEE_ID_ALIASES);
        const mobileNo = normalizePhone(
          findValueByAliases(record.normalizedData, ['mobile no', 'mobile'])
        );
        const houseTelNo = normalizePhone(
          findValueByAliases(record.normalizedData, ['home telephone'])
        );

        EMPLOYEE_REQUIRED_HEADER_GROUPS.forEach((group) => {
          const hasAnyValue = group.some((alias) => {
            const value = record.normalizedData[normalizeHeader(alias)] || '';
            return value.trim() !== '';
          });

          if (!hasAnyValue) {
            errors.push({
              employeeInitial: employeeInitial || '-',
              name: '-',
              rowNo: record.rowNo,
              errorMessage: `${group[0]} is mandatory`,
            });
          }
        });

        if (!isValidPhone(mobileNo)) {
          errors.push({
            employeeInitial: employeeInitial || '-',
            name: '-',
            rowNo: record.rowNo,
            errorMessage: 'mobile no format is invalid',
          });
        }

        if (houseTelNo && !isValidPhone(houseTelNo)) {
          errors.push({
            employeeInitial: employeeInitial || '-',
            name: '-',
            rowNo: record.rowNo,
            errorMessage: 'home telephone format is invalid',
          });
        }
      });
    }

    return errors;
  };

  const findDuplicates = (parsed: ParsedRecord[], category: UploadCategory) => {
    const map = new Map<string, number[]>();

    parsed.forEach((record) => {
      const employeeInitial = findValueByAliases(record.normalizedData, EMPLOYEE_ID_ALIASES);
      const familyMemberName = findValueByAliases(
        record.normalizedData,
        FAMILY_MEMBER_NAME_ALIASES
      );

      const key =
        category === 'Employee'
          ? employeeInitial.toUpperCase()
          : `${employeeInitial.toUpperCase()}||${familyMemberName.toUpperCase()}`;

      if (!key.trim()) return;

      const existing = map.get(key) || [];
      existing.push(record.rowNo);
      map.set(key, existing);
    });

    const duplicateItems: DuplicateItem[] = [];

    map.forEach((rowNos, key) => {
      if (rowNos.length > 1) {
        const [employeeInitial, familyName] = key.split('||');
        duplicateItems.push({
          key:
            selectedCategory === 'Employee'
              ? employeeInitial
              : `${employeeInitial} / ${familyName || '-'}`,
          rowNos: rowNos.join(', '),
        });
      }
    });

    return duplicateItems;
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setSelectedFile(null);
      event.target.value = '';
      resetParsedState();
      toast.error('File size exceeds limit', {
        description: `Please upload a file not larger than ${MAX_FILE_SIZE_MB}MB.`,
      });
      return;
    }

    setIsProcessing(true);
    setSelectedFile(file);
    resetParsedState();

    try {
      const { headerRow, parsed } = await parseExcelFile(file);
      const validationErrors = validateRecords(parsed, selectedCategory);
      const duplicateItems = findDuplicates(parsed, selectedCategory);

      setHeaders(headerRow);
      setRecords(parsed);
      setLocalErrors(validationErrors);
      setDuplicates(duplicateItems);

      toast.success('File parsed successfully', {
        description: `${parsed.length} record(s) loaded from ${file.name}.`,
      });
    } catch (error) {
      console.error('Failed to parse Excel file:', error);
      toast.error('Failed to parse Excel file', {
        description:
          error instanceof Error ? error.message : 'Please check your Excel format and try again.',
      });
      resetParsedState();
    } finally {
      setIsProcessing(false);
    }
  };

  const handleProceedUpload = async () => {
    if (!selectedFile || records.length === 0) {
      toast.error('No data to upload', {
        description: 'Please select a valid Excel file first.',
      });
      return;
    }

    if (duplicates.length > 0) {
      toast.error('Duplicates detected', {
        description: 'Please resolve duplicates in the Excel file before upload.',
      });
      return;
    }

    if (localErrors.length > 0) {
      const hasCoreRequiredError = localErrors.some((error) =>
        ['company id', 'employee id / initial', 'first name', 'last name'].some(
          (requiredField) => error.errorMessage.toLowerCase().includes(requiredField)
        )
      );

      toast.error('Mandatory fields missing', {
        description: hasCoreRequiredError
          ? 'Company ID, employee number, first name, and last name are required.'
          : 'Please resolve all validation errors before upload.',
      });
      return;
    }

    setIsUploading(true);
    setUploadSummary(null);

    try {
      const payloadRecords = records.map((record) => ({
        row_no: record.rowNo,
        raw_excel_data: record.rawData,
        complete_profile_payload:
          selectedCategory === 'Employee'
            ? buildCompleteProfilePayload(record)
            : undefined,
      }));

      const response = await submitBulkUpload({
        category: selectedCategory,
        records: payloadRecords,
        file_name: selectedFile.name,
      });

      if (!response.ok) {
        const errorData = asRecord(response.data);
        throw new Error(
          String(
            errorData.message ||
              response.problem ||
              'Failed to upload records to backend.'
          )
        );
      }

      const responseData = asRecord(response.data);
      const data = asRecord(responseData.data);
      const effectiveData =
        Object.keys(data).length > 0 ? data : responseData;
      const successful = Number(
        effectiveData.successful ?? effectiveData.total_successful ?? 0
      );
      const failed = Number(effectiveData.failed ?? effectiveData.total_failed ?? 0);
      const total = Number(effectiveData.total_records ?? records.length);

      const backendFailedItems =
        asRecord(effectiveData.results).failed ||
        effectiveData.failed_records ||
        effectiveData.errors ||
        [];

      const backendErrors = parseBackendErrors(
        Array.isArray(backendFailedItems) ? backendFailedItems : []
      );

      setUploadSummary({
        total,
        successful,
        failed,
        errors: backendErrors,
      });

      toast.success('Upload completed', {
        description: 'Successfully uploaded data. Please verify data in the system.',
      });
    } catch (error) {
      console.error('Bulk upload failed:', error);
      toast.error('Upload failed', {
        description: error instanceof Error ? error.message : 'Failed to upload records.',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const employeeTemplateHref = '/templates/employee-template.xlsx';
  const familyTemplateHref = '/templates/family-member-template.xlsx';

  const resultErrors = uploadSummary ? uploadSummary.errors : localErrors;

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={() => router.back()}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        <Card className="border-border/50">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg font-semibold">Bulk Employee Upload</CardTitle>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="bulk-upload-file" className="text-sm font-medium">
                *Select Excel File to upload
              </Label>

              <div className="flex w-full max-w-3xl items-center gap-3">
                <div className="relative w-full">
                  <Input
                    id="bulk-upload-file"
                    value={selectedFile ? selectedFile.name : ''}
                    readOnly
                    placeholder=""
                    className="h-9 pr-10"
                  />
                  {selectedFile && (
                    <button
                      type="button"
                      onClick={handleClearSelectedFile}
                      aria-label="Clear selected file"
                      className="absolute right-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xls,.xlsx"
                  className="hidden"
                  onChange={handleFileChange}
                />

                <Button type="button" onClick={handleBrowse} className="h-9 min-w-[88px]">
                  <Upload className="mr-2 h-4 w-4" />
                  Browse
                </Button>
              </div>

              <p className="text-sm text-muted-foreground">
                <span className="italic font-medium">Note:</span> File size cannot be more than 20MB,
                and the number of records cannot be more than 50,000
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-[160px_1fr] md:gap-4">
              <Label className="pt-1 text-sm font-medium">*Category</Label>

              <RadioGroup
                value={selectedCategory}
                onValueChange={(value) => {
                  setSelectedCategory(value as UploadCategory);
                  resetParsedState();
                  setSelectedFile(null);
                }}
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Employee" id="category-employee" />
                    <Label htmlFor="category-employee">Employee</Label>
                  </div>
                  <a
                    href={employeeTemplateHref}
                    className="ml-6 inline-flex w-fit items-center text-sm font-medium text-primary underline underline-offset-4"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download Employee Excel Template
                  </a>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Family Member" id="category-family" />
                    <Label htmlFor="category-family">Family Member</Label>
                  </div>
                  <a
                    href={familyTemplateHref}
                    className="ml-6 inline-flex w-fit items-center text-sm font-medium text-primary underline underline-offset-4"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download Family Member Excel Template
                  </a>
                </div>
              </RadioGroup>
            </div>

            {isProcessing && (
              <div className="space-y-2 rounded-md border p-4">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-10/12" />
              </div>
            )}

            {hasPreview && (
              <div className="space-y-3 rounded-md border border-sky-700/60 p-3">
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_260px]">
                  <div>
                    <p className="mb-2 text-sm font-medium">
                      List of {selectedCategory} Record(s) from Excel
                    </p>
                    <div className="overflow-x-auto border">
                      <table className="w-full border-collapse text-xs">
                        <thead>
                          <tr className="bg-muted/60">
                            {previewHeaders.map((header) => (
                              <th key={header} className="border px-2 py-1 text-left">
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {previewRows.map((record) => (
                            <tr key={record.rowNo}>
                              <td className="border px-2 py-1">{record.rowNo}</td>
                              {headers.slice(0, 8).map((header) => (
                                <td key={`${record.rowNo}-${header}`} className="border px-2 py-1">
                                  {record.rawData[header] || '-'}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {records.length > 20 && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        Showing first 20 rows out of {records.length}.
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="mb-2 text-sm font-medium">Duplicates</p>
                    <div className="overflow-x-auto border">
                      <table className="w-full border-collapse text-xs">
                        <thead>
                          <tr className="bg-muted/60">
                            <th className="border px-2 py-1 text-left">
                              {selectedCategory === 'Employee'
                                ? 'Employee Id / Initial'
                                : 'Employee Id / Initial + Family Member Name'}
                            </th>
                            <th className="border px-2 py-1 text-left">Exist in Row No</th>
                          </tr>
                        </thead>
                        <tbody>
                          {duplicates.length === 0 ? (
                            <tr>
                              <td className="border px-2 py-1" colSpan={2}>
                                No duplicates found.
                              </td>
                            </tr>
                          ) : (
                            duplicates.map((item) => (
                              <tr key={item.key}>
                                <td className="border px-2 py-1">{item.key}</td>
                                <td className="border px-2 py-1">{item.rowNos}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Button
                    type="button"
                    onClick={handleProceedUpload}
                    disabled={isUploading || isProcessing || records.length === 0}
                    className="h-9 min-w-[160px]"
                  >
                    {isUploading ? 'Uploading...' : 'Proceed with Upload'}
                  </Button>
                  <p className="text-sm italic text-muted-foreground">
                    Note: Please resolve duplicates before proceeding with upload
                  </p>
                </div>
              </div>
            )}

            {hasPreview && (
              <div className="space-y-3 rounded-md border border-sky-700/60 p-3">
                <p className="text-sm font-medium">Result as below:</p>
                <p className="text-sm">
                  Total Record: {uploadSummary?.total ?? records.length} Total Successful:{' '}
                  {uploadSummary?.successful ?? 0} Total Failed:{' '}
                  {uploadSummary?.failed ?? resultErrors.length}
                </p>
                <p className="text-sm">List of Record(s) from Excel with error (failed to upload)</p>

                <div className="overflow-x-auto border">
                  <table className="w-full border-collapse text-xs">
                    <thead>
                      <tr className="bg-muted/60">
                        <th className="border px-2 py-1 text-left">Employee Id / Initial</th>
                        <th className="border px-2 py-1 text-left">Family Member Name</th>
                        <th className="border px-2 py-1 text-left">Row No</th>
                        <th className="border px-2 py-1 text-left">Error Message</th>
                      </tr>
                    </thead>
                    <tbody>
                      {resultErrors.length === 0 ? (
                        <tr>
                          <td className="border px-2 py-1" colSpan={4}>
                            No errors.
                          </td>
                        </tr>
                      ) : (
                        resultErrors.map((item, index) => (
                          <tr key={`${item.employeeInitial}-${item.rowNo}-${index}`}>
                            <td className="border px-2 py-1">{item.employeeInitial || '-'}</td>
                            <td className="border px-2 py-1">{item.name || '-'}</td>
                            <td className="border px-2 py-1">{item.rowNo || '-'}</td>
                            <td className="border px-2 py-1">{item.errorMessage}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
