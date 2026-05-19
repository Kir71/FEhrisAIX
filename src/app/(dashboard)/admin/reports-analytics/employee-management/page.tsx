'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarIcon,
  Columns3,
  Download,
  FileSpreadsheet,
  Loader2,
  Search,
  Users,
  UserCheck,
  UserMinus,
  Clock3,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useBranchStore } from '@/lib/stores/hr/branch';
import { useDepartmentStore } from '@/lib/stores/hr/department';
import { useDivisionStore } from '@/lib/stores/hr/division';
import { cn } from '@/lib/utils';
import {
  getEmployeeManagementReport,
  type EmployeeManagementEmployeeItem,
  type EmployeeManagementLeaveCategoryItem,
  type EmployeeManagementLeaveTypeItem,
  type EmployeeManagementReportData,
} from '@/services/api/employee-management-report';

type MainTab = 'summary' | 'listing';
type SubTab = 'details' | 'leave' | 'tax' | 'discipline';
type EmployeeStatusFilter = 'all' | 'active' | 'inactive';
type ListingDateField =
  | 'joined_date'
  | 'confirmed_date'
  | 'probation_end_date'
  | 'resigned_date';
type DisciplineMonthlyData = Record<string, number[]>;
type DisciplineYearSummary = {
  year: number;
  total: number;
  monthly_data?: DisciplineMonthlyData;
};
type SpotlightPanel = 'joiners' | 'probation' | null;
type ListingColumn = {
  key: string;
  label: string;
  leaveTypeCode?: string;
  group?: 'Normal' | 'Disabled';
  isAnnualPart?: 'AL' | 'EL' | 'Total';
};
type EmployeeCell = {
  key: string;
  content: string | number;
  className?: string;
};
type DisciplineListingRow = {
  employeeId: number;
  employeeNo: string;
  employeeName: string;
  showEmployeeColumns: boolean;
  employeeRowSpan: number;
  year: number | string;
  total: number;
  monthlyData: DisciplineMonthlyData;
  rowKey: string;
};
type VisibleColumnsByTab = Record<SubTab, Record<string, boolean>>;

const DEFAULT_PAGE_SIZE = 20;
const SPOTLIGHT_PAGE_SIZE = 5;
const SUMMARY_YEAR_START = 1980;
const SHORT_MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;
const MONTH_KEYS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
] as const;

const formatDate = (value?: string | null) => {
  if (!value) {
    return '-';
  }

  return new Date(`${value}T12:00:00`).toLocaleDateString('en-MY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const formatPickerDate = (value: Date) =>
  value.toLocaleDateString('en-MY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

const formatPercent = (value?: number | null) => `${Number(value || 0).toFixed(2)}%`;

const formatNumber = (value?: number | null) =>
  new Intl.NumberFormat('en-MY').format(Number(value || 0));

const formatTenure = (value?: number | null) =>
  value === null || value === undefined ? '-' : `${value.toFixed(2)} yrs`;

const getYearFromDate = (value?: string | null) => {
  if (!value) {
    return null;
  }

  const parsed = new Date(`${value}T12:00:00`);
  const year = parsed.getFullYear();
  return Number.isFinite(year) ? year : null;
};

const parseEmployeeDate = (value?: string | null) => {
  if (!value) {
    return null;
  }

  const parsed = new Date(`${value}T12:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const getMonthEndDate = (year: number, monthIndex: number) =>
  new Date(year, monthIndex + 1, 0, 23, 59, 59, 999);

const getEmployeeDateForField = (
  employee: EmployeeManagementEmployeeItem,
  field: ListingDateField
) => {
  switch (field) {
    case 'confirmed_date':
      return employee.confirmed_date;
    case 'probation_end_date':
      return employee.probation_end_date;
    case 'resigned_date':
      return employee.resigned_date;
    case 'joined_date':
    default:
      return employee.joined_date;
  }
};

const isDateInMonth = (value: string | null | undefined, baseDate: Date) => {
  if (!value) {
    return false;
  }

  const parsed = new Date(`${value}T12:00:00`);
  return (
    parsed.getFullYear() === baseDate.getFullYear() &&
    parsed.getMonth() === baseDate.getMonth()
  );
};

const getSubTabClass = (activeSubTab: SubTab, tab: SubTab) =>
  cn(
    'flex-1 rounded-md border-2 px-4 py-2 text-sm font-semibold transition-all',
    activeSubTab === tab
      ? 'border-[#FF7F50] bg-[#FF7F50] text-white shadow-sm'
      : 'border-[#FF7F50] bg-white text-[#FF7F50] hover:bg-orange-50'
  );

const REPORT_TABS_SHELL_CLASS = 'rounded-lg border border-slate-200 bg-white';
const REPORT_TABS_LIST_CLASS =
  'h-auto w-full justify-start rounded-none border-b border-slate-200 bg-white p-0';
const REPORT_TABS_TRIGGER_CLASS =
  'rounded-none border-b-2 border-transparent px-6 py-4 text-sm font-medium text-slate-600 shadow-none data-[state=active]:border-blue-600 data-[state=active]:bg-white data-[state=active]:text-blue-600';
const REPORT_INNER_CARD_CLASS = 'rounded-none border-0 bg-transparent shadow-none';
const REPORT_LISTING_SHELL_CLASS = 'rounded-lg border border-slate-200 bg-white';
const LISTING_DATE_FIELD_OPTIONS: Array<{
  value: ListingDateField;
  label: string;
}> = [
  { value: 'joined_date', label: 'Joined Date' },
  { value: 'confirmed_date', label: 'Confirmed Date' },
  { value: 'probation_end_date', label: 'Probation Date' },
  { value: 'resigned_date', label: 'Resigned Date' },
];
//
const DETAIL_COLUMNS = [
  { key: 'employee_no', label: 'Emp Id/Initial' },
  { key: 'first_name', label: 'First Name' },
  { key: 'last_name', label: 'Last Name' },
  { key: 'nric_no', label: 'NRIC' },
  { key: 'religion', label: 'Religion' },
  { key: 'dob', label: 'DOB' },
  { key: 'job_title', label: 'Job Title' },
  { key: 'branch_name', label: 'Branch' },
  { key: 'department_name', label: 'Department' },
  { key: 'division_name', label: 'Division' },
  { key: 'joined_date', label: 'Joined Date' },
  { key: 'probation_end_date', label: 'Probation End Date' },
  { key: 'confirmed_date', label: 'Confirmed Date' },
  { key: 'reporting_to', label: 'Reporting To' },
  { key: 'resigned_date', label: 'Resigned Date' },
  { key: 'marital_status', label: 'Marital Status' },
  { key: 'spouse_name', label: 'Spouse Name' },
  { key: 'spouse_nric', label: 'Spouse NRIC / Passport No' },
  { key: 'spouse_working_status', label: 'Spouse Working Status' },
  { key: 'spouse_company', label: 'Spouse Company' },
  { key: 'spouse_income_tax', label: 'Spouse Income Tax' },
  { key: 'family_dependen_count', label: 'Total dependent family' },
  { key: 'no_of_children', label: 'Total No of Children' },
  { key: 'no_of_children_normal', label: 'No of Children (Normal)', group: 'Normal' },
  { key: 'normal_below18', label: 'No of Children below 18', group: 'Normal' },
  { key: 'normal_spm', label: 'No of Children above 18+ SPM', group: 'Normal' },
  { key: 'normal_cert', label: 'No of Children above 18+ Cert', group: 'Normal' },
  { key: 'normal_diploma_degree', label: 'No of Children above 18+ Diploma / Degree', group: 'Normal' },
  { key: 'normal_graduated', label: 'No of Children Graduated', group: 'Normal' },
  { key: 'no_of_children_disabled', label: 'No of Children (Disable)', group: 'Disabled' },
  { key: 'disabled_below18', label: 'No of Children below 18 ', group: 'Disabled' },
  { key: 'disabled_spm', label: 'No of Children above 18+ SPM', group: 'Disabled' },
  { key: 'disabled_cert', label: 'No of Children above 18+ Cert', group: 'Disabled' },
  { key: 'disabled_diploma_degree', label: 'No of Children above 18+ Diploma / Degree', group: 'Disabled' },
  { key: 'disabled_graduated', label: 'No of Children Graduated', group: 'Disabled' },
] as const;

const LEAVE_STATIC_COLUMNS = [
  { key: 'employee_no', label: 'Emp Id/Initial' },
  { key: 'first_name', label: 'First Name' },
  { key: 'last_name', label: 'Last Name' },
  { key: 'nric_no', label: 'NRIC' },
  { key: 'religion', label: 'Religion' },
  { key: 'dob', label: 'DOB' },
  { key: 'job_title', label: 'Job Title' },
  { key: 'branch_name', label: 'Branch' },
  { key: 'department_name', label: 'Department' },
  { key: 'division_name', label: 'Division' },
  { key: 'joined_date', label: 'Joined Date' },
  { key: 'confirmed_date', label: 'Confirmed Date' },
  { key: 'resigned_date', label: 'Resigned Date' },
  { key: 'marital_status', label: 'Marital Status' },
  { key: 'tenure_years', label: 'Year of Service' },
  { key: 'job_title_grade_level', label: 'Ranking' },
] as const;

const TAX_COLUMNS = [
  { key: 'row_no', label: 'No' },
  { key: 'employee_name', label: 'Nama Pekerja' },
  { key: 'marital_status', label: 'Status Perkahwinan' },
  { key: 'no_of_children', label: 'Bilangan Anak' },
  { key: 'below18', label: 'Bil. Anak Bawah 18' },
  { key: 'spm', label: 'Bil. Anak 18+ SPM' },
  { key: 'cert', label: 'Bil. Anak 18+ Cert' },
  { key: 'diploma_degree', label: 'Bil. Anak 18+ Diploma / Degree' },
  { key: 'graduated', label: 'Bil. Anak Graduated' },
] as const;

const DISCIPLINE_COLUMNS = [
  { key: 'employee_no', label: 'Emp ID' },
  { key: 'employee_name', label: 'Name' },
  { key: 'year', label: 'Year' },
  { key: 'total', label: 'Total' },
  ...MONTH_KEYS.flatMap((month) => [
    { key: `${month}_w1`, label: `${month.slice(0, 3).toUpperCase()} W1` },
    { key: `${month}_w2`, label: `${month.slice(0, 3).toUpperCase()} W2` },
    { key: `${month}_w3`, label: `${month.slice(0, 3).toUpperCase()} W3` },
    { key: `${month}_w4`, label: `${month.slice(0, 3).toUpperCase()} W4` },
  ]),
  { key: 'total', label: 'Total' },
  { key: 'summary', label: 'Summary' },
] as const;

const buildWorksheetColumnWidths = (rows: Record<string, unknown>[]) => {
  const headers = rows.flatMap((row) => Object.keys(row));

  return Array.from(new Set(headers)).map((header) => {
    const width = rows.reduce((maxWidth, row) => {
      const cellLength = String(row[header] ?? '').length;
      return Math.max(maxWidth, cellLength, header.length);
    }, 10);

    return { wch: Math.min(Math.max(width + 2, 12), 26) };
  });
};

const buildAoaColumnWidths = (rows: unknown[][]) => {
  const totalColumns = rows.reduce(
    (maxColumns, row) => Math.max(maxColumns, row.length),
    0
  );

  return Array.from({ length: totalColumns }, (_, columnIndex) => {
    const width = rows.reduce((maxWidth, row) => {
      const cellLength = String(row[columnIndex] ?? '').length;
      return Math.max(maxWidth, cellLength);
    }, 10);

    return { wch: Math.min(Math.max(width + 2, 12), 24) };
  });
};

const buildVisibleMap = <
  T extends readonly {
    key: string;
  }[]
>(
  columns: T
) =>
  Object.fromEntries(columns.map((column) => [column.key, true])) as Record<
    T[number]['key'],
    boolean
  >;

const buildListingMessage = (subTab: SubTab) => {
  if (subTab === 'details') {
    return 'No employee records found for the selected filters.';
  }

  return 'No employee records found for the selected filters.';
};

const buildListingInitialMessage = (subTab: SubTab) => {
  if (subTab === 'details') {
    return 'Use Search to load employee records.';
  }

  return 'Use Search to load employee records.';
};

const EMPTY_CHILD_COUNTS = {
  below18: 0,
  spm: 0,
  cert: 0,
  diploma_degree: 0,
  graduated: 0,
  dependent: 0,
  dependent_spm: 0,
  dependent_cert: 0,
  dependent_diploma_degree: 0,
  dependent_graduated: 0,
};

const normalizeLeaveTypeCode = (value?: string | null) =>
  String(value || '').trim().toUpperCase();

const buildLeaveColumnKey = (code?: string | null) =>
  `leave_${normalizeLeaveTypeCode(code).toLowerCase()}`;

const buildLeaveColumnBaseLabel = (value?: string | null) => {
  const normalized = String(value || '')
    .replace(/\bleave\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return normalized || 'Leave Type';
};

const getLeaveColumnLabel = (leaveType: EmployeeManagementLeaveTypeItem) => {
  const baseLabel = buildLeaveColumnBaseLabel(
    leaveType.description || leaveType.code
  );

  return `${baseLabel}`;
};

const getEmployeeDisplayName = (employee: EmployeeManagementEmployeeItem) =>
  employee.employee_name ||
  [employee.first_name, employee.last_name].filter(Boolean).join(' ') ||
  '-';

const getLeaveSummaryItems = (employee: EmployeeManagementEmployeeItem) => {
  const items = employee.leave_summary?.items;

  if (Array.isArray(items)) {
    return items;
  }

  if (items && typeof items === 'object') {
    return Object.values(items).filter(
      (item) => !!item && typeof item === 'object'
    ) as EmployeeManagementLeaveCategoryItem[];
  }

  return [];
};

const isDisciplineYearSummary = (value: unknown): value is DisciplineYearSummary =>
  !!value &&
  typeof value === 'object' &&
  'year' in value &&
  'total' in value;

const getDisciplineSummaryAllYears = (
  employee: EmployeeManagementEmployeeItem
): DisciplineYearSummary[] => {
  const allYears = employee.discipline_summary?.all_years;

  if (Array.isArray(allYears)) {
    return allYears;
  }

  if (allYears && typeof allYears === 'object') {
    return Object.values(allYears).filter(isDisciplineYearSummary);
  }

  return [];
};

const getDisciplineSummary = (monthlyData?: DisciplineMonthlyData | null) =>
  MONTH_KEYS.map((month) => {
    const total = (monthlyData?.[month] || []).reduce(
      (sum, value) => sum + Number(value || 0),
      0
    );
    return `${month.slice(0, 3).toUpperCase()}:${total}`;
  }).join(' | ');

const getDisciplineYearRows = (employee: EmployeeManagementEmployeeItem) => {
  type DisciplineYearRow = {
    year: number | string;
    total: number;
    monthly_data: DisciplineMonthlyData;
  };

  const summary = employee.discipline_summary;
  if (!summary) {
    return [
      {
        year: '-',
        total: 0,
        monthly_data: {},
      },
    ] as DisciplineYearRow[];
  }

  const fromAllYears: DisciplineYearRow[] =
    getDisciplineSummaryAllYears(employee).map((item) => ({
      year: item.year,
      total: item.total,
      monthly_data: (item.monthly_data || {}) as DisciplineMonthlyData,
    }));

  const fallbackCurrent: DisciplineYearRow = {
    year: summary.year,
    total: summary.total,
    monthly_data: (summary.monthly_data || {}) as DisciplineMonthlyData,
  };

  const rows = fromAllYears.length > 0 ? fromAllYears : [fallbackCurrent];

  return rows
    .sort((a, b) => Number(b.year || 0) - Number(a.year || 0));
};

export default function EmployeeManagementReportPage() {
  const [activeTab, setActiveTab] = useState<MainTab>('summary');
  const [subTab, setSubTab] = useState<SubTab>('details');
  const [report, setReport] = useState<EmployeeManagementReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [isTableDragging, setIsTableDragging] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [isListingFilterCollapsed, setIsListingFilterCollapsed] = useState(false);
  const [selectedSummaryYear, setSelectedSummaryYear] = useState(() =>
    new Date().getFullYear().toString()
  );
  const [summaryEmployees, setSummaryEmployees] = useState<
    EmployeeManagementEmployeeItem[]
  >([]);
  const [summaryEmployeesLoading, setSummaryEmployeesLoading] = useState(false);
  const [listingEmployeesData, setListingEmployeesData] = useState<
    EmployeeManagementEmployeeItem[]
  >([]);
  const [listingDataLoading, setListingDataLoading] = useState(false);
  const [openSpotlightPanel, setOpenSpotlightPanel] =
    useState<SpotlightPanel>(null);
  const [spotlightPages, setSpotlightPages] = useState({
    joiners: 1,
    probation: 1,
  });
  const [showColumnPanel, setShowColumnPanel] = useState(false);
  const [draftSearch, setDraftSearch] = useState('');
  const [search, setSearch] = useState('');
  const [branchId, setBranchId] = useState<string>('all');
  const [departmentId, setDepartmentId] = useState<string>('all');
  const [divisionId, setDivisionId] = useState<string>('all');
  const [employeeStatus, setEmployeeStatus] =
    useState<EmployeeStatusFilter>('all');
  const [listingDateField, setListingDateField] =
    useState<ListingDateField>('joined_date');
  const [listingStartDate, setListingStartDate] = useState<Date | undefined>();
  const [listingEndDate, setListingEndDate] = useState<Date | undefined>();
  const [appliedBranchId, setAppliedBranchId] = useState<string>('all');
  const [appliedDepartmentId, setAppliedDepartmentId] = useState<string>('all');
  const [appliedDivisionId, setAppliedDivisionId] = useState<string>('all');
  const [appliedEmployeeStatus, setAppliedEmployeeStatus] =
    useState<EmployeeStatusFilter>('all');
  const [appliedListingDateField, setAppliedListingDateField] =
    useState<ListingDateField>('joined_date');
  const [appliedListingStartDate, setAppliedListingStartDate] = useState<Date | undefined>();
  const [appliedListingEndDate, setAppliedListingEndDate] = useState<Date | undefined>();
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(DEFAULT_PAGE_SIZE);
  const columnRef = useRef<HTMLDivElement>(null);
  const tableScrollRef = useRef<HTMLDivElement>(null);
  const tableDragStateRef = useRef({
    isDragging: false,
    startX: 0,
    scrollLeft: 0,
  });
  const [visibleColumns, setVisibleColumns] = useState<VisibleColumnsByTab>({
    details: buildVisibleMap(DETAIL_COLUMNS),
    leave: buildVisibleMap(LEAVE_STATIC_COLUMNS),
    tax: buildVisibleMap(TAX_COLUMNS),
    discipline: buildVisibleMap(DISCIPLINE_COLUMNS),
  });

  const { branches, getAllBranches } = useBranchStore();
  const { departments, getAllDepartments } = useDepartmentStore();
  const { divisions, getAllDivisions } = useDivisionStore();
  const branchSummary = useMemo(
    () => report?.distributions.by_branch || [],
    [report?.distributions.by_branch]
  );
  const probationEndingSoon = useMemo(
    () => report?.spotlight.probation_ending_soon || [],
    [report?.spotlight.probation_ending_soon]
  );
  const summary = report?.summary;
  const currentMonthDate = useMemo(() => new Date(), []);
  const currentMonthJoiners = useMemo(
    () =>
      (report?.spotlight.recent_joiners || []).filter((employee) =>
        isDateInMonth(employee.joined_date, currentMonthDate)
      ),
    [currentMonthDate, report?.spotlight.recent_joiners]
  );
  const currentMonthLabel = useMemo(
    () =>
      currentMonthDate.toLocaleDateString('en-MY', {
        month: 'long',
        year: 'numeric',
      }),
    [currentMonthDate]
  );
  const currentMonthJoinerPages = Math.max(
    1,
    Math.ceil(currentMonthJoiners.length / SPOTLIGHT_PAGE_SIZE)
  );
  const probationPages = Math.max(
    1,
    Math.ceil(probationEndingSoon.length / SPOTLIGHT_PAGE_SIZE)
  );
  const paginatedCurrentMonthJoiners = useMemo(() => {
    const start = (spotlightPages.joiners - 1) * SPOTLIGHT_PAGE_SIZE;
    return currentMonthJoiners.slice(start, start + SPOTLIGHT_PAGE_SIZE);
  }, [currentMonthJoiners, spotlightPages.joiners]);
  const paginatedProbationEndingSoon = useMemo(() => {
    const start = (spotlightPages.probation - 1) * SPOTLIGHT_PAGE_SIZE;
    return probationEndingSoon.slice(start, start + SPOTLIGHT_PAGE_SIZE);
  }, [probationEndingSoon, spotlightPages.probation]);
  const leaveColumns = useMemo<ListingColumn[]>(
    () => {
      const dynamicLeaveColumns: ListingColumn[] = (report?.leave_types || []).map((leaveType) => {
        const normalizedCode = normalizeLeaveTypeCode(leaveType.code);
        const key = buildLeaveColumnKey(leaveType.code);

        if (normalizedCode === 'ALL' || normalizedCode === 'AL') {
          return { key, label: 'AL', leaveTypeCode: normalizedCode, isAnnualPart: 'AL' as const };
        }

        if (normalizedCode === 'ELL' || normalizedCode === 'EL') {
          return { key, label: 'EL', leaveTypeCode: normalizedCode, isAnnualPart: 'EL' as const };
        }

        return {
          key,
          label: getLeaveColumnLabel(leaveType),
          leaveTypeCode: normalizedCode,
        };
      });

      const hasAL = dynamicLeaveColumns.some((column) => column.isAnnualPart === 'AL');
      const hasEL = dynamicLeaveColumns.some((column) => column.isAnnualPart === 'EL');

      if (hasAL && hasEL) {
        const elIndex = dynamicLeaveColumns.findIndex((column) => column.isAnnualPart === 'EL');
        dynamicLeaveColumns.splice(elIndex + 1, 0, {
          key: 'annual_total',
          label: 'Total',
          isAnnualPart: 'Total',
        });
      }

      return [...LEAVE_STATIC_COLUMNS, ...dynamicLeaveColumns];
    },
    [report?.leave_types]
  );
  const orderedLeaveColumns = useMemo<ListingColumn[]>(() => {
    const staticKeys = new Set<string>(LEAVE_STATIC_COLUMNS.map((column) => column.key));
    const staticColumns = leaveColumns.filter((column) => staticKeys.has(column.key));
    const dynamicColumns = leaveColumns.filter((column) => !staticKeys.has(column.key));
    const annualColumns = dynamicColumns.filter((column) => column.isAnnualPart);
    const otherLeaveColumns = dynamicColumns.filter((column) => !column.isAnnualPart);

    return [...staticColumns, ...annualColumns, ...otherLeaveColumns];
  }, [leaveColumns]);
  const taxChildColumnCount = useMemo(
    () =>
      Math.max(
        0,
        ...listingEmployeesData.map((employee) => employee.children?.length || 0)
      ),
    [listingEmployeesData]
  );
  const taxColumns = useMemo<ListingColumn[]>(
    () => [
      ...TAX_COLUMNS,
      ...Array.from({ length: taxChildColumnCount }, (_, index) => {
        const childNumber = index + 1;
        return [
          { key: `child_${childNumber}_name`, label: `Anak ${childNumber} Nama` },
          { key: `child_${childNumber}_nric`, label: `Anak ${childNumber} No. KP` },
        ];
      }).flat(),
    ],
    [taxChildColumnCount]
  );
  const listingColumnLabels = useMemo(
    () => ({
      details: DETAIL_COLUMNS,
      leave: orderedLeaveColumns,
      tax: taxColumns,
      discipline: DISCIPLINE_COLUMNS,
    }),
    [orderedLeaveColumns, taxColumns]
  );
  const filteredListingEmployees = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const fromDate = appliedListingStartDate
      ? new Date(
          appliedListingStartDate.getFullYear(),
          appliedListingStartDate.getMonth(),
          appliedListingStartDate.getDate()
        )
      : null;
    const toSourceDate = appliedListingEndDate || (appliedListingStartDate ? new Date() : null);
    const toDate = toSourceDate
      ? new Date(
          toSourceDate.getFullYear(),
          toSourceDate.getMonth(),
          toSourceDate.getDate()
        )
      : null;

    return listingEmployeesData.filter((employee) => {
      if (normalizedSearch) {
        const searchableValues = [
          employee.employee_no,
          // employee.employee_name,
          // employee.first_name,
          // employee.last_name,
          // employee.email,
          // employee.branch_name,
          // employee.department_name,
          // employee.division_name,
          // employee.job_title,
          // employee.manager_name,
        ]
          .filter(Boolean)
          .map((value) => String(value).toLowerCase());

        const matchesSearch = searchableValues.some((value) =>
          value.includes(normalizedSearch)
        );

        if (!matchesSearch) {
          return false;
        }
      }

      if (!fromDate) {
        return true;
      }

      const employeeDate = parseEmployeeDate(
        getEmployeeDateForField(employee, appliedListingDateField)
      );

      if (!employeeDate) {
        return false;
      }

      const normalizedEmployeeDate = new Date(
        employeeDate.getFullYear(),
        employeeDate.getMonth(),
        employeeDate.getDate()
      );

      if (normalizedEmployeeDate < fromDate) {
        return false;
      }

      if (toDate && normalizedEmployeeDate > toDate) {
        return false;
      }

      return true;
    });
  }, [appliedListingDateField, appliedListingStartDate, appliedListingEndDate, listingEmployeesData, search]);
  const disciplineListingRows = useMemo<DisciplineListingRow[]>(
    () =>
      filteredListingEmployees.flatMap((employee) => {
        const disciplineRows = getDisciplineYearRows(employee);

        return disciplineRows.map((disciplineRow, rowIndex) => ({
          employeeId: employee.id,
          employeeNo: employee.employee_no,
          employeeName: getEmployeeDisplayName(employee),
          showEmployeeColumns: rowIndex === 0,
          employeeRowSpan: disciplineRows.length,
          year: disciplineRow.year ?? '-',
          total: disciplineRow.total ?? 0,
          monthlyData: disciplineRow.monthly_data || {},
          rowKey: `${employee.id}-${disciplineRow.year}-${rowIndex}`,
        }));
      }),
    [filteredListingEmployees]
  );
  const listingDisplayCount =
    subTab === 'discipline'
      ? disciplineListingRows.length
      : filteredListingEmployees.length;
  const listingTotalPages = Math.max(
    1,
    Math.ceil(listingDisplayCount / itemsPerPage)
  );
  const paginatedListingEmployees = useMemo(() => {
    const start = (page - 1) * itemsPerPage;
    return filteredListingEmployees.slice(start, start + itemsPerPage);
  }, [filteredListingEmployees, itemsPerPage, page]);
  const paginatedDisciplineListingRows = useMemo(() => {
    const start = (page - 1) * itemsPerPage;
    return disciplineListingRows.slice(start, start + itemsPerPage);
  }, [disciplineListingRows, itemsPerPage, page]);
  const summaryYearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();

    return Array.from(
      { length: currentYear - SUMMARY_YEAR_START + 1 },
      (_, index) => currentYear - index
    );
  }, []);
  const branchBreakdownRows = useMemo(() => {
    if (!selectedSummaryYear) {
      return [];
    }

    const selectedYear = Number(selectedSummaryYear);
    const branchMap = new Map<
      string,
      {
        name: string;
        totalActive: number;
        totalNewlyJoin: number;
        totalResigned: number;
        disciplineEmployees: number;
      }
    >();

    summaryEmployees.forEach((employee) => {
      const branchName = employee.branch_name || 'Unassigned';
      const current =
        branchMap.get(branchName) || {
          name: branchName,
          totalActive: 0,
          totalNewlyJoin: 0,
          totalResigned: 0,
          disciplineEmployees: 0,
        };

      if (employee.employee_status) {
        current.totalActive += 1;
      }

      if (getYearFromDate(employee.joined_date) === selectedYear) {
        current.totalNewlyJoin += 1;
      }

      if (getYearFromDate(employee.resigned_date) === selectedYear) {
        current.totalResigned += 1;
      }

      if ((employee.discipline_summary?.total || 0) > 0) {
        current.disciplineEmployees += 1;
      }

      branchMap.set(branchName, current);
    });

    const preferredOrder = branchSummary.map((item) => item.name);
    const remainingBranches = Array.from(branchMap.keys()).filter(
      (branchName) => !preferredOrder.includes(branchName)
    );

    return [...preferredOrder, ...remainingBranches]
      .filter((branchName, index, array) => array.indexOf(branchName) === index)
      .map((branchName) => {
        const row = branchMap.get(branchName) || {
          name: branchName,
          totalActive: 0,
          totalNewlyJoin: 0,
          totalResigned: 0,
          disciplineEmployees: 0,
        };

        return {
          ...row,
          turnoverRate:
            row.totalActive > 0 ? (row.totalResigned / row.totalActive) * 100 : 0,
          disciplineRate:
            row.totalActive > 0
              ? (row.disciplineEmployees / row.totalActive) * 100
              : 0,
        };
      });
  }, [branchSummary, selectedSummaryYear, summaryEmployees]);
  const intakeTrendData = useMemo(() => {
    if (!selectedSummaryYear) {
      return [];
    }

    const selectedYear = Number(selectedSummaryYear);
    const previousYear = selectedYear - 1;

    const getHeadcountForMonth = (year: number, monthIndex: number) => {
      const monthEnd = getMonthEndDate(year, monthIndex);

      return summaryEmployees.filter((employee) => {
        const joinedDate = parseEmployeeDate(employee.joined_date);
        const resignedDate = parseEmployeeDate(employee.resigned_date);

        if (!joinedDate || joinedDate > monthEnd) {
          return false;
        }

        if (resignedDate && resignedDate < monthEnd) {
          return false;
        }

        return true;
      }).length;
    };

    return SHORT_MONTH_LABELS.map((monthLabel, index) => ({
      month_label: monthLabel,
      current_year_total: getHeadcountForMonth(selectedYear, index),
      previous_year_total: getHeadcountForMonth(previousYear, index),
    }));
  }, [selectedSummaryYear, summaryEmployees]);

  const renderSpotlightPagination = (
    panel: 'joiners' | 'probation',
    totalItems: number,
    totalPages: number
  ) => {
    const currentPage = spotlightPages[panel];
    const start = Math.min(
      (currentPage - 1) * SPOTLIGHT_PAGE_SIZE + 1,
      totalItems
    );
    const end = Math.min(currentPage * SPOTLIGHT_PAGE_SIZE, totalItems);
    const visibleCount = Math.min(totalPages, 5);
    const pageNumbers = Array.from({ length: visibleCount }, (_, index) => {
      if (totalPages <= 5) {
        return index + 1;
      }

      if (currentPage <= 3) {
        return index + 1;
      }

      if (currentPage >= totalPages - 2) {
        return totalPages - 4 + index;
      }

      return currentPage - 2 + index;
    });

    return (
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <span className="text-xs font-medium text-slate-600">
          {totalItems === 0 ? '0 items' : `${start}–${end} of ${totalItems}`}
        </span>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            className="h-8 px-2 text-xs"
            onClick={() =>
              setSpotlightPages((current) => ({
                ...current,
                [panel]: Math.max(1, current[panel] - 1),
              }))
            }
          >
            Previous
          </Button>
          <div className="flex items-center gap-1">
            {pageNumbers.map((pageNumber) => (
              <button
                key={`${panel}-${pageNumber}`}
                type="button"
                onClick={() =>
                  setSpotlightPages((current) => ({
                    ...current,
                    [panel]: pageNumber,
                  }))
                }
                className={cn(
                  'h-8 rounded border px-2 py-1 text-xs font-medium transition-colors',
                  currentPage === pageNumber
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                )}
              >
                {pageNumber}
              </button>
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages}
            className="h-8 px-2 text-xs"
            onClick={() =>
              setSpotlightPages((current) => ({
                ...current,
                [panel]: Math.min(totalPages, current[panel] + 1),
              }))
            }
          >
            Next
          </Button>
        </div>
      </div>
    );
  };

  useEffect(() => {
    getAllBranches();
    getAllDepartments();
    getAllDivisions();
  }, [getAllBranches, getAllDepartments, getAllDivisions]);

  useEffect(() => {
    if (!selectedSummaryYear) {
      return;
    }

    let isMounted = true;

    const loadReport = async () => {
      setLoading(true);

      const response = await getEmployeeManagementReport({
        page: 1,
        limit: DEFAULT_PAGE_SIZE,
      });

      if (!isMounted) {
        return;
      }

      if (response.ok && response.data?.success && response.data.data) {
        setReport(response.data.data);
      } else {
        setReport(null);
        toast.error(
          response.data?.message || 'Failed to load employee management report.'
        );
      }

      setLoading(false);
    };

    loadReport();

    return () => {
      isMounted = false;
    };
  }, [
    selectedSummaryYear,
  ]);

  useEffect(() => {
    if (!selectedSummaryYear) {
      setSummaryEmployees([]);
      setSummaryEmployeesLoading(false);
      return;
    }

    let isMounted = true;

    const loadSummaryEmployees = async () => {
      setSummaryEmployeesLoading(true);

      try {
        let nextPage = 1;
        let totalPages = 1;
        const mergedEmployees: EmployeeManagementEmployeeItem[] = [];

        do {
          const response = await getEmployeeManagementReport({
            page: nextPage,
            limit: 5000,
            discipline_year: Number(selectedSummaryYear),
          });

          if (!response.ok || !response.data?.success || !response.data.data) {
            throw new Error(
              response.data?.message || 'Failed to load employee summary data.'
            );
          }

          mergedEmployees.push(...(response.data.data.employees || []));
          totalPages = response.data.data.pagination.total_pages || 1;
          nextPage += 1;
        } while (nextPage <= totalPages);

        if (isMounted) {
          setSummaryEmployees(mergedEmployees);
        }
      } catch (error) {
        if (isMounted) {
          setSummaryEmployees([]);
          toast.error(
            error instanceof Error
              ? error.message
              : 'Failed to load branch summary metrics.'
          );
        }
      } finally {
        if (isMounted) {
          setSummaryEmployeesLoading(false);
        }
      }
    };

    loadSummaryEmployees();

    return () => {
      isMounted = false;
    };
  }, [
    selectedSummaryYear,
  ]);

  useEffect(() => {
    if (!hasSearched) {
      return;
    }

    let isMounted = true;

    const loadListingEmployees = async () => {
      setListingDataLoading(true);

      try {
        let nextPage = 1;
        let totalPages = 1;
        const mergedEmployees: EmployeeManagementEmployeeItem[] = [];

        do {
          const response = await getEmployeeManagementReport({
            branch_id: appliedBranchId === 'all' ? undefined : Number(appliedBranchId),
            department_id:
              appliedDepartmentId === 'all' ? undefined : Number(appliedDepartmentId),
            division_id:
              appliedDivisionId === 'all' ? undefined : Number(appliedDivisionId),
            employee_status: appliedEmployeeStatus,
            search: search || undefined,
            discipline_year:
              subTab === 'discipline'
                ? undefined
                : selectedSummaryYear
                  ? Number(selectedSummaryYear)
                  : undefined,
            page: nextPage,
            limit: 5000,
          });

          if (!response.ok || !response.data?.success || !response.data.data) {
            throw new Error(
              response.data?.message || 'Failed to load employee listing data.'
            );
          }

          mergedEmployees.push(...(response.data.data.employees || []));
          totalPages = response.data.data.pagination.total_pages || 1;
          nextPage += 1;
        } while (nextPage <= totalPages);

        if (isMounted) {
          setListingEmployeesData(mergedEmployees);
        }
      } catch (error) {
        if (isMounted) {
          setListingEmployeesData([]);
          toast.error(
            error instanceof Error
              ? error.message
              : 'Failed to load employee listing data.'
          );
        }
      } finally {
        if (isMounted) {
          setListingDataLoading(false);
        }
      }
    };

    loadListingEmployees();

    return () => {
      isMounted = false;
    };
  }, [
    appliedBranchId,
    appliedDepartmentId,
    appliedDivisionId,
    appliedEmployeeStatus,
    hasSearched,
    search,
    selectedSummaryYear,
    subTab,
  ]);

  useEffect(() => {
    if (page > listingTotalPages) {
      setPage(listingTotalPages);
    }
  }, [listingTotalPages, page]);

  useEffect(() => {
    setShowColumnPanel(false);
  }, [subTab]);

  useEffect(() => {
    setVisibleColumns((prev) => {
      const nextLeaveVisibility = Object.fromEntries(
        orderedLeaveColumns.map((column) => [column.key, prev.leave[column.key] ?? true])
      );
      const currentKeys = Object.keys(prev.leave);
      const nextKeys = Object.keys(nextLeaveVisibility);
      const unchanged =
        currentKeys.length === nextKeys.length &&
        nextKeys.every((key) => prev.leave[key] === nextLeaveVisibility[key]);

      if (unchanged) {
        return prev;
      }

      return {
        ...prev,
        leave: nextLeaveVisibility,
      };
    });
  }, [orderedLeaveColumns]);

  useEffect(() => {
    setVisibleColumns((prev) => {
      const nextTaxVisibility = Object.fromEntries(
        taxColumns.map((column) => [column.key, prev.tax[column.key] ?? true])
      );
      const currentKeys = Object.keys(prev.tax);
      const nextKeys = Object.keys(nextTaxVisibility);
      const unchanged =
        currentKeys.length === nextKeys.length &&
        nextKeys.every((key) => prev.tax[key] === nextTaxVisibility[key]);

      if (unchanged) {
        return prev;
      }

      return {
        ...prev,
        tax: nextTaxVisibility,
      };
    });
  }, [taxColumns]);

  useEffect(() => {
    setVisibleColumns((prev) => {
      const nextDisciplineVisibility = Object.fromEntries(
        DISCIPLINE_COLUMNS.map((column) => [
          column.key,
          prev.discipline[column.key] ?? true,
        ])
      );
      const currentKeys = Object.keys(prev.discipline);
      const nextKeys = Object.keys(nextDisciplineVisibility);
      const unchanged =
        currentKeys.length === nextKeys.length &&
        nextKeys.every(
          (key) => prev.discipline[key] === nextDisciplineVisibility[key]
        );

      if (unchanged) {
        return prev;
      }

      return {
        ...prev,
        discipline: nextDisciplineVisibility,
      };
    });
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        columnRef.current &&
        event.target instanceof Node &&
        !columnRef.current.contains(event.target)
      ) {
        setShowColumnPanel(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    setSpotlightPages({
      joiners: 1,
      probation: 1,
    });
  }, [currentMonthJoiners.length, probationEndingSoon.length]);

  useEffect(() => {
    if (
      selectedSummaryYear &&
      !summaryYearOptions.includes(Number(selectedSummaryYear))
    ) {
      setSelectedSummaryYear('');
    }
  }, [selectedSummaryYear, summaryYearOptions]);

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      const container = tableScrollRef.current;

      if (!container || !tableDragStateRef.current.isDragging) {
        return;
      }

      const deltaX = event.clientX - tableDragStateRef.current.startX;
      container.scrollLeft = tableDragStateRef.current.scrollLeft - deltaX;
    };

    const handleTouchMove = (event: TouchEvent) => {
      const container = tableScrollRef.current;

      if (
        !container ||
        !tableDragStateRef.current.isDragging ||
        event.touches.length !== 1
      ) {
        return;
      }

      const deltaX = event.touches[0].clientX - tableDragStateRef.current.startX;
      container.scrollLeft = tableDragStateRef.current.scrollLeft - deltaX;
      event.preventDefault();
    };

    const stopDrag = () => {
      tableDragStateRef.current.isDragging = false;
      setIsTableDragging(false);
      document.body.style.removeProperty('cursor');
      document.body.style.removeProperty('user-select');
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', stopDrag);
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', stopDrag);
    window.addEventListener('touchcancel', stopDrag);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', stopDrag);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', stopDrag);
      window.removeEventListener('touchcancel', stopDrag);
    };
  }, []);

  const isInteractiveDragTarget = (target: EventTarget | null) =>
    target instanceof HTMLElement &&
    !!target.closest('button, input, select, textarea, a, label');

  const startTableDrag = (clientX: number) => {
    const container = tableScrollRef.current;

    if (!container) {
      return;
    }

    tableDragStateRef.current = {
      isDragging: true,
      startX: clientX,
      scrollLeft: container.scrollLeft,
    };

    setIsTableDragging(true);
    document.body.style.cursor = 'grabbing';
    document.body.style.userSelect = 'none';
  };

  const handleTableMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.button !== 0) {
      return;
    }

    if (isInteractiveDragTarget(event.target)) {
      return;
    }

    event.preventDefault();
    startTableDrag(event.clientX);
  };

  const endTableDrag = () => {
    tableDragStateRef.current.isDragging = false;
    setIsTableDragging(false);
    document.body.style.removeProperty('cursor');
    document.body.style.removeProperty('user-select');
  };

  const handleTableTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (
      isInteractiveDragTarget(event.target) ||
      event.touches.length !== 1
    ) {
      return;
    }

    startTableDrag(event.touches[0].clientX);
  };

  const handleSearch = () => {
    setHasSearched(true);
    setPage(1);
    setSearch(draftSearch.trim());
    setAppliedBranchId(branchId);
    setAppliedDepartmentId(departmentId);
    setAppliedDivisionId(divisionId);
    setAppliedEmployeeStatus(employeeStatus);
    setAppliedListingDateField(listingDateField);
    setAppliedListingStartDate(listingStartDate);
    setAppliedListingEndDate(listingEndDate);
    if (listingStartDate) {
      setIsListingFilterCollapsed(true);
    }
  };

  const handleFilterChange = (
    setter: (value: string) => void,
    value: string
  ) => {
    setter(value);
    setPage(1);
  };

  const currentVisibleColumns = visibleColumns[subTab];

  const getListingColumnCount = () =>
    listingColumnLabels[subTab].filter((column) => currentVisibleColumns[column.key])
      .length;

  const getListingTableMinWidth = () => {
    const visibleColumnCount = getListingColumnCount();
    const widthPerColumn = (() => {
      switch (subTab) {
        case 'discipline':
          return 110;
        case 'tax':
          return 140;
        case 'leave':
          return 130;
        case 'details':
        default:
          return 125;
      }
    })();

    return Math.max(720, visibleColumnCount * widthPerColumn);
  };

  const getEmployeeLeaveDisplay = (
    employee: EmployeeManagementEmployeeItem,
    leaveTypeCode?: string
  ) => {
    const normalizedLeaveTypeCode = normalizeLeaveTypeCode(leaveTypeCode);
    const leaveSummaryItems = getLeaveSummaryItems(employee);

    if (!normalizedLeaveTypeCode) {
      return '-';
    }

    if (normalizedLeaveTypeCode === 'ALL' || normalizedLeaveTypeCode === 'AL') {
      const annualFromItems = leaveSummaryItems?.find((item) => {
        const code = normalizeLeaveTypeCode(item.leave_type_code);
        return code === 'ALL' || code === 'AL';
      }) as
        | ({
            used_days?: number | string | null;
            entitled_days?: number | string | null;
            ell_used_days?: number | string | null;
            display?: string | null;
          } & Record<string, unknown>)
        | undefined;
      const annualFromByCode = (
        employee.leave_summary?.by_code?.ALL || employee.leave_summary?.by_code?.AL
      ) as
        | ({
            used_days?: number | string | null;
            entitled_days?: number | string | null;
            ell_used_days?: number | string | null;
            display?: string | null;
          } & Record<string, unknown>)
        | undefined;
      const annual = annualFromItems || annualFromByCode;

      if (annual) {
        const used = Number(annual.used_days ?? 0);
        const ellUsed = Number(annual.ell_used_days ?? 0);
        const adjustedUsed = Math.max(used - ellUsed, 0);
        return `${adjustedUsed}`;
      }
    }

    if (normalizedLeaveTypeCode === 'ELL' || normalizedLeaveTypeCode === 'EL') {
      const annualFromItems = leaveSummaryItems?.find((item) => {
        const code = normalizeLeaveTypeCode(item.leave_type_code);
        return code === 'ALL' || code === 'AL';
      }) as
        | ({
            ell_used_days?: number | string | null;
            entitled_days?: number | string | null;
          } & Record<string, unknown>)
        | undefined;
      const annualFromByCode = (
        employee.leave_summary?.by_code?.ALL || employee.leave_summary?.by_code?.AL
      ) as
        | ({
            ell_used_days?: number | string | null;
            entitled_days?: number | string | null;
          } & Record<string, unknown>)
        | undefined;
      const ellUsedDays = annualFromItems?.ell_used_days ?? annualFromByCode?.ell_used_days;
      if (ellUsedDays !== null && ellUsedDays !== undefined && ellUsedDays !== '') {
        return `${ellUsedDays}`;
      }
    }

    const equivalentCodes =
      normalizedLeaveTypeCode === 'ALL' || normalizedLeaveTypeCode === 'AL'
        ? ['ALL', 'AL']
        : normalizedLeaveTypeCode === 'ELL' || normalizedLeaveTypeCode === 'EL'
          ? ['ELL', 'EL']
          : [normalizedLeaveTypeCode];
    const itemFromArray = leaveSummaryItems?.find((item) =>
      equivalentCodes.includes(normalizeLeaveTypeCode(item.leave_type_code))
    );
    const itemFromByCode = equivalentCodes
      .map((code) => employee.leave_summary?.by_code?.[code])
      ?.find(Boolean);
    return itemFromArray?.display || itemFromByCode?.display || '-';
  };

  const getAnnualTotalDisplay = (employee: EmployeeManagementEmployeeItem) => {
    const annualFromItems = getLeaveSummaryItems(employee)?.find((item) => {
      const code = normalizeLeaveTypeCode(item.leave_type_code);
      return code === 'ALL' || code === 'AL';
    });
    const annualFromByCode =
      employee.leave_summary?.by_code?.ALL || employee.leave_summary?.by_code?.AL;
    const annual = annualFromItems || annualFromByCode;
    if (annual?.display) {
      return annual.display;
    }
    const annualUsed = Number(annual?.used_days ?? 0);
    const annualEntitled = Number(annual?.entitled_days ?? 0);
    return `${annualUsed}/${annualEntitled}`;
  };

  const getEmployeeCells = (
    tab: SubTab,
    employee: EmployeeManagementEmployeeItem,
    index: number
  ): EmployeeCell[] => {
    const childBreakdown = employee.child_counts || EMPTY_CHILD_COUNTS;
    const children = [...(employee.children || [])].sort((a, b) => {
      const aTime = a.date_of_birth ? new Date(a.date_of_birth).getTime() : Number.POSITIVE_INFINITY;
      const bTime = b.date_of_birth ? new Date(b.date_of_birth).getTime() : Number.POSITIVE_INFINITY;
      return aTime - bTime;
    });
    const disciplineSummary = employee.discipline_summary;
    const selectedDisciplineYear = selectedSummaryYear
      ? Number(selectedSummaryYear)
      : null;
    const disciplineAllYears = getDisciplineSummaryAllYears(employee);
    const selectedYearSummary = selectedDisciplineYear
      ? disciplineAllYears.find((entry) => entry.year === selectedDisciplineYear)
      : undefined;
    const discipline =
      selectedYearSummary?.monthly_data ||
      disciplineSummary?.monthly_data ||
      {};

    if (tab === 'details') {
      const getChildAge = (dateOfBirth?: string | null) => {
        if (!dateOfBirth) {
          return null;
        }
        const dob = new Date(`${dateOfBirth}T12:00:00`);
        if (Number.isNaN(dob.getTime())) {
          return null;
        }
        const now = new Date();
        let age = now.getFullYear() - dob.getFullYear();
        const monthDiff = now.getMonth() - dob.getMonth();
        if (
          monthDiff < 0 ||
          (monthDiff === 0 && now.getDate() < dob.getDate())
        ) {
          age -= 1;
        }
        return age;
      };
      const normalizeEducationCode = (code?: string | null) =>
        (code || '').trim().toUpperCase();
      const disabledChildren = children.filter(
        (child) => child.is_disabled === true
      );
      const normalChildren = children.filter(
        (child) => child.is_disabled !== true
      );
      const disabledCount = disabledChildren.length;
      const disabledBreakdown = disabledChildren
        .reduce(
          (acc, child) => {
            const age = getChildAge(child.date_of_birth);
            const educationCode = normalizeEducationCode(child.education_code);

            if (age !== null && age < 18) {
              acc.below18 += 1;
              return acc;
            }

            if (educationCode.includes('SPM')) {
              acc.spm += 1;
              return acc;
            }

            if (educationCode.includes('CERT')) {
              acc.cert += 1;
              return acc;
            }

            if (
              educationCode.includes('DIP') ||
              educationCode.includes('DEG') ||
              educationCode.includes('DIPLOMA') ||
              educationCode.includes('DEGREE')
            ) {
              acc.diploma_degree += 1;
              return acc;
            }

            if (educationCode === 'GRAD') {
              acc.graduated += 1;
            }
            return acc;
          },
          {
            below18: 0,
            spm: 0,
            cert: 0,
            diploma_degree: 0,
            graduated: 0,
          }
        );
      const normalCount = normalChildren.length;
      const normalBreakdown = normalChildren.reduce(
        (acc, child) => {
          const age = getChildAge(child.date_of_birth);
          const educationCode = normalizeEducationCode(child.education_code);

          if (age !== null && age < 18) {
            acc.below18 += 1;
            return acc;
          }

          if (educationCode.includes('SPM')) {
            acc.spm += 1;
            return acc;
          }

          if (educationCode.includes('CERT')) {
            acc.cert += 1;
            return acc;
          }

          if (
            educationCode.includes('DIP') ||
            educationCode.includes('DEG') ||
            educationCode.includes('DIPLOMA') ||
            educationCode.includes('DEGREE')
          ) {
            acc.diploma_degree += 1;
            return acc;
          }

          if (educationCode === 'GRAD') {
            acc.graduated += 1;
          }
          return acc;
        },
        {
          below18: 0,
          spm: 0,
          cert: 0,
          diploma_degree: 0,
          graduated: 0,
        }
      );
      const totalChildrenCount = children.length;

      return [
        { key: 'employee_no', content: employee.employee_no, className: 'font-medium' },
        { key: 'first_name', content: employee.first_name || '-' },
        { key: 'last_name', content: employee.last_name || '-' },
        { key: 'nric_no', content: employee.nric_no || '-' },
        { key: 'religion', content: employee.religion || '-' },
        { key: 'dob', content: formatDate(employee.dob) },
        { key: 'job_title', content: employee.job_title || '-' },
        { key: 'branch_name', content: employee.branch_name || '-' },
        { key: 'department_name', content: employee.department_name || '-' },
        { key: 'division_name', content: employee.division_name || '-' },
        { key: 'joined_date', content: formatDate(employee.joined_date) },
        { key: 'probation_end_date', content: formatDate(employee.probation_end_date) },
        { key: 'confirmed_date', content: formatDate(employee.confirmed_date) },
        { key: 'reporting_to', content: employee.manager_name || '-' },
        { key: 'resigned_date', content: formatDate(employee.resigned_date) },
        { key: 'marital_status', content: employee.marital_status || '-' },
        { key: 'spouse_name', content: employee.spouse_name || '-' },
        { key: 'spouse_nric', content: employee.spouse_nric || '-' },
        { key: 'spouse_working_status', content: employee.spouse_working_status || '-' },
        { key: 'spouse_company', content: employee.spouse_company || '-' },
        { key: 'spouse_income_tax', content: employee.spouse_income_tax || employee.tax_no || '-' },
        { key: 'family_dependen_count', content: Number(employee.family_dependent_count ?? 0) },
        { key: 'no_of_children', content: totalChildrenCount },
        { key: 'no_of_children_normal', content: normalCount },
        { key: 'normal_below18', content: normalBreakdown.below18 },
        { key: 'normal_spm', content: normalBreakdown.spm },
        { key: 'normal_cert', content: normalBreakdown.cert },
        { key: 'normal_diploma_degree', content: normalBreakdown.diploma_degree },
        { key: 'normal_graduated', content: normalBreakdown.graduated },
        { key: 'no_of_children_disabled', content: disabledCount },
        { key: 'disabled_below18', content: disabledBreakdown.below18 },
        { key: 'disabled_spm', content: disabledBreakdown.spm },
        { key: 'disabled_cert', content: disabledBreakdown.cert },
        { key: 'disabled_diploma_degree', content: disabledBreakdown.diploma_degree },
        { key: 'disabled_graduated', content: disabledBreakdown.graduated },
      ];
    }

    if (tab === 'leave') {
      return [
        { key: 'employee_no', content: employee.employee_no, className: 'font-medium' },
        { key: 'first_name', content: employee.first_name || '-' },
        { key: 'last_name', content: employee.last_name || '-' },
        { key: 'nric_no', content: employee.nric_no || '-' },
        { key: 'religion', content: employee.religion || '-' },
        { key: 'dob', content: formatDate(employee.dob) },
        { key: 'job_title', content: employee.job_title || '-' },
        { key: 'branch_name', content: employee.branch_name || '-' },
        { key: 'department_name', content: employee.department_name || '-' },
        { key: 'division_name', content: employee.division_name || '-' },
        { key: 'joined_date', content: formatDate(employee.joined_date) },
        { key: 'confirmed_date', content: formatDate(employee.confirmed_date) },
        { key: 'resigned_date', content: formatDate(employee.resigned_date) },
        { key: 'marital_status', content: employee.marital_status || '-' },
        { key: 'tenure_years', content: formatTenure(employee.tenure_years), className: 'text-center' },
        { key: 'job_title_grade_level', content: employee.job_title_grade_level || '-' },
        ...orderedLeaveColumns
          .filter((column) => column.leaveTypeCode || column.key === 'annual_total')
          .map((column) => ({
            key: column.key,
            content:
              column.key === 'annual_total'
                ? getAnnualTotalDisplay(employee)
                : getEmployeeLeaveDisplay(employee, column.leaveTypeCode),
            className: 'text-center',
          })),
      ];
    }

    if (tab === 'tax') {
      const totalChildren = Array.isArray(children)
        ? children.length
        : Number(employee.no_of_children ?? 0);
      return [
        { key: 'row_no', content: index + 1, className: 'font-medium' },
        { key: 'employee_name', content: getEmployeeDisplayName(employee) },
        { key: 'marital_status', content: employee.marital_status || '-' },
        { key: 'no_of_children', content: totalChildren },
        { key: 'below18', content: childBreakdown.below18 },
        { key: 'spm', content: childBreakdown.spm },
        { key: 'cert', content: childBreakdown.cert },
        { key: 'diploma_degree', content: childBreakdown.diploma_degree },
        { key: 'graduated', content: childBreakdown.graduated },
        ...Array.from({ length: taxChildColumnCount }, (_, childIndex) => [
          {
            key: `child_${childIndex + 1}_name`,
            content: children[childIndex]?.full_name || '-',
          },
          {
            key: `child_${childIndex + 1}_nric`,
            content: children[childIndex]?.nric || '-',
          },
        ]).flat(),
      ];
    }

    return [
      { key: 'employee_no', content: employee.employee_no, className: 'font-medium' },
      { key: 'employee_name', content: getEmployeeDisplayName(employee) },
      {
        key: 'year',
        content:
          selectedYearSummary?.year ??
          disciplineSummary?.year ??
          report?.filtersApplied?.discipline_year ??
          '-',
      },
      {
        key: 'total',
        content: selectedYearSummary?.total ?? disciplineSummary?.total ?? 0,
        className: 'text-center font-medium',
      },
      ...MONTH_KEYS.flatMap((month) => [
        { key: `${month}_w1`, content: discipline[month]?.[0] ?? 0, className: 'text-center' },
        { key: `${month}_w2`, content: discipline[month]?.[1] ?? 0, className: 'text-center' },
        { key: `${month}_w3`, content: discipline[month]?.[2] ?? 0, className: 'text-center' },
        { key: `${month}_w4`, content: discipline[month]?.[3] ?? 0, className: 'text-center' },
      ]),
      {
        key: 'summary',
        content: getDisciplineSummary(discipline),
        className: 'text-xs',
      },
    ];
  };

  const getVisibleDisciplineMonthGroups = () =>
    MONTH_KEYS.map((month) => ({
      month,
      weekColumns: [1, 2, 3, 4]
        .map((week) => `${month}_w${week}`)
        .filter((key) => currentVisibleColumns[key]),
    })).filter((group) => group.weekColumns.length > 0);

  const handleExport = async () => {
    if (!hasSearched || filteredListingEmployees.length === 0) {
      toast.error('No employee records available to export.');
      return;
    }

    setExporting(true);

    try {
      const workbook = XLSX.utils.book_new();

      if (subTab === 'discipline') {
        const monthGroups = getVisibleDisciplineMonthGroups();
        const aoa: unknown[][] = [[], []];
        const merges: XLSX.Range[] = [];
        const orderedKeys: string[] = [];
        let columnIndex = 0;

        if (currentVisibleColumns.employee_no) {
          aoa[0][columnIndex] = 'Emp ID';
          aoa[1][columnIndex] = '';
          merges.push({ s: { r: 0, c: columnIndex }, e: { r: 1, c: columnIndex } });
          orderedKeys.push('employee_no');
          columnIndex += 1;
        }

        if (currentVisibleColumns.employee_name) {
          aoa[0][columnIndex] = 'Name';
          aoa[1][columnIndex] = '';
          merges.push({ s: { r: 0, c: columnIndex }, e: { r: 1, c: columnIndex } });
          orderedKeys.push('employee_name');
          columnIndex += 1;
        }

        if (currentVisibleColumns.year) {
          aoa[0][columnIndex] = 'Year';
          aoa[1][columnIndex] = '';
          merges.push({ s: { r: 0, c: columnIndex }, e: { r: 1, c: columnIndex } });
          orderedKeys.push('year');
          columnIndex += 1;
        }

        if (currentVisibleColumns.total) {
          aoa[0][columnIndex] = 'Total';
          aoa[1][columnIndex] = '';
          merges.push({ s: { r: 0, c: columnIndex }, e: { r: 1, c: columnIndex } });
          orderedKeys.push('total');
          columnIndex += 1;
        }

        monthGroups.forEach((group) => {
          const startColumn = columnIndex;
          aoa[0][startColumn] = group.month.slice(0, 3).toUpperCase();

          group.weekColumns.forEach((weekKey, weekIndex) => {
            aoa[0][startColumn + weekIndex] = weekIndex === 0 ? aoa[0][startColumn] : '';
            aoa[1][startColumn + weekIndex] = `W${weekKey.slice(-1)}`;
            orderedKeys.push(weekKey);
          });

          if (group.weekColumns.length > 1) {
            merges.push({
              s: { r: 0, c: startColumn },
              e: { r: 0, c: startColumn + group.weekColumns.length - 1 },
            });
          }

          columnIndex += group.weekColumns.length;
        });

        if (currentVisibleColumns.summary) {
          aoa[0][columnIndex] = 'Summary';
          aoa[1][columnIndex] = '';
          merges.push({ s: { r: 0, c: columnIndex }, e: { r: 1, c: columnIndex } });
          orderedKeys.push('summary');
        }

        filteredListingEmployees.forEach((employee) => {
          const disciplineRows = getDisciplineYearRows(employee);
          if (!disciplineRows.length) {
            return;
          }

          disciplineRows.forEach((disciplineRow, rowIndex) => {
            const discipline = disciplineRow.monthly_data || {};
            const rowCellMap: Record<string, string | number> = {
              employee_no: rowIndex === 0 ? employee.employee_no : '',
              employee_name: rowIndex === 0 ? getEmployeeDisplayName(employee) : '',
              year: disciplineRow.year ?? '-',
              total: disciplineRow.total ?? 0,
              summary: getDisciplineSummary(discipline),
            };

            MONTH_KEYS.forEach((month) => {
              rowCellMap[`${month}_w1`] = discipline[month]?.[0] ?? 0;
              rowCellMap[`${month}_w2`] = discipline[month]?.[1] ?? 0;
              rowCellMap[`${month}_w3`] = discipline[month]?.[2] ?? 0;
              rowCellMap[`${month}_w4`] = discipline[month]?.[3] ?? 0;
            });

            aoa.push(orderedKeys.map((key) => rowCellMap[key] ?? '-'));
          });
        });

        const worksheet = XLSX.utils.aoa_to_sheet(aoa);
        worksheet['!merges'] = merges;
        worksheet['!cols'] = buildAoaColumnWidths(aoa);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Discipline');
      } else {
        const visibleColumnsForTab = listingColumnLabels[subTab].filter(
          (column) => currentVisibleColumns[column.key]
        );
        const rows = filteredListingEmployees.map((employee, index) => {
          const rowCellMap = Object.fromEntries(
            getEmployeeCells(subTab, employee, index).map((cell) => [
              cell.key,
              cell.content,
            ])
          );
          const row: Record<string, unknown> = {};

          visibleColumnsForTab.forEach((column) => {
            row[column.label] = rowCellMap[column.key] ?? '-';
          });

          return row;
        });

        const worksheet = XLSX.utils.json_to_sheet(rows);
        worksheet['!cols'] = buildWorksheetColumnWidths(rows);
        XLSX.utils.book_append_sheet(
          workbook,
          worksheet,
          subTab === 'details'
            ? 'Employee Details'
            : subTab === 'leave'
              ? 'Leave Entitlement'
              : 'Income Tax'
        );
      }

      XLSX.writeFile(workbook, `employee-management-${subTab}.xlsx`, {
        compression: true,
      });
      toast.success('Employee management report exported.');
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to export employee management report.'
      );
    } finally {
      setExporting(false);
    }
  };

  const renderListingHeader = () => {
    if (subTab === 'leave') {
      const visibleLeaveColumns = orderedLeaveColumns.filter(
        (column) => currentVisibleColumns[column.key]
      );
      const staticKeys = new Set<string>(LEAVE_STATIC_COLUMNS.map((column) => column.key));
      const staticColumns = visibleLeaveColumns.filter((column) => staticKeys.has(column.key));
      const annualColumns = visibleLeaveColumns.filter((column) => column.isAnnualPart);
      const otherLeaveColumns = visibleLeaveColumns.filter(
        (column) => !staticKeys.has(column.key) && !column.isAnnualPart
      );

      return (
        <>
          <TableRow className="bg-slate-50 hover:bg-slate-50">
            {staticColumns.map((column) => (
              <TableHead
                key={column.key}
                rowSpan={2}
                className="border-b border-r border-slate-200 bg-slate-50 text-center align-middle"
              >
                {column.label}
              </TableHead>
            ))}
            {annualColumns.length > 0 ? (
              <TableHead
                colSpan={annualColumns.length}
                className="border-b border-r border-slate-200 bg-slate-50 text-center"
              >
                Annual (Used/Entl.)
              </TableHead>
            ) : null}
            {otherLeaveColumns.map((column) => (
              <TableHead
                key={column.key}
                rowSpan={2}
                className="border-b border-r border-slate-200 bg-slate-50 text-center align-middle"
              >
                <div>{column.label}</div>
                <div className="text-xs text-slate-500">(Used/Entl.)</div>
              </TableHead>
            ))}
          </TableRow>
          <TableRow className="bg-slate-50 hover:bg-slate-50">
            {annualColumns.map((column) => (
              <TableHead
                key={column.key}
                className="border-b border-r border-slate-200 bg-slate-50 text-center"
              >
                {column.label}
              </TableHead>
            ))}
          </TableRow>
        </>
      );
    }

    if (subTab === 'tax' || subTab === 'details') {
      const activeColumns = listingColumnLabels[subTab].filter(
        (column) => currentVisibleColumns[column.key]
      ) as ListingColumn[];
      const leadingKeySet =
        subTab === 'tax'
          ? ['row_no', 'employee_name', 'marital_status', 'no_of_children']
          : [
              'employee_no',
              'first_name',
              'last_name',
              'nric_no',
              'religion',
              'dob',
              'job_title',
              'branch_name',
              'department_name',
              'division_name',
              'joined_date',
              'probation_end_date',
              'confirmed_date',
              'reporting_to',
              'resigned_date',
              'marital_status',
              'spouse_name',
              'spouse_nric',
              'spouse_working_status',
              'spouse_company',
              'spouse_income_tax',
              'family_dependen_count',
              'no_of_children',
            ];

      const leadingUngroupedColumns = activeColumns.filter(
        (column) =>
          !column.group &&
          leadingKeySet.includes(column.key)
      );
      const normalColumns = activeColumns.filter(
        (column) => column.group === 'Normal'
      );
      const disabledColumns = activeColumns.filter(
        (column) => column.group === 'Disabled'
      );
      const trailingUngroupedColumns = activeColumns.filter(
        (column) =>
          !column.group &&
          !leadingKeySet.includes(column.key)
      );

      return (
        <>
          <TableRow className="bg-slate-50 hover:bg-slate-50">
            {leadingUngroupedColumns.map((column) => (
              <TableHead
                key={column.key}
                rowSpan={2}
                className="border-b border-r border-slate-200 bg-slate-50 text-center align-middle"
              >
                {column.label}
              </TableHead>
            ))}
            {normalColumns.length > 0 ? (
              <TableHead
                colSpan={normalColumns.length}
                className="border-b border-r border-slate-200 bg-slate-50 text-center"
              >
                Normal
              </TableHead>
            ) : null}
            {disabledColumns.length > 0 ? (
              <TableHead
                colSpan={disabledColumns.length}
                className="border-b border-r border-slate-200 bg-slate-50 text-center"
              >
                Disabled
              </TableHead>
            ) : null}
            {trailingUngroupedColumns.map((column) => (
              <TableHead
                key={column.key}
                rowSpan={2}
                className="border-b border-r border-slate-200 bg-slate-50 text-center align-middle"
              >
                {column.label}
              </TableHead>
            ))}
          </TableRow>
          <TableRow className="bg-slate-50 hover:bg-slate-50">
            {[...normalColumns, ...disabledColumns].map((column) => (
              <TableHead
                key={column.key}
                className="border-b border-r border-slate-200 bg-slate-50 text-center text-xs"
              >
                {column.label}
              </TableHead>
            ))}
          </TableRow>
        </>
      );
    }

    const monthGroups = getVisibleDisciplineMonthGroups();

    return (
      <>
        <TableRow className="bg-slate-50 hover:bg-slate-50">
          {currentVisibleColumns.employee_no ? (
            <TableHead rowSpan={monthGroups.length ? 2 : 1} className="border-b border-r border-slate-200 bg-slate-50">Emp ID</TableHead>
          ) : null}
          {currentVisibleColumns.employee_name ? (
            <TableHead rowSpan={monthGroups.length ? 2 : 1} className="border-b border-r border-slate-200 bg-slate-50">Name</TableHead>
          ) : null}
          {currentVisibleColumns.year ? (
            <TableHead rowSpan={monthGroups.length ? 2 : 1} className="border-b border-r border-slate-200 bg-slate-50 text-center">Year</TableHead>
          ) : null}
          {currentVisibleColumns.total ? (
            <TableHead
              rowSpan={monthGroups.length ? 2 : 1}
              className="border-b border-r border-slate-200 bg-slate-50 text-center"
            >
              Total
            </TableHead>
          ) : null}
          
          {monthGroups.map((group) => (
            <TableHead
              key={group.month}
              colSpan={group.weekColumns.length}
              className="border-b border-r border-slate-200 bg-slate-50 text-center"
            >
              {group.month.slice(0, 3).toUpperCase()}
            </TableHead>
          ))}
          {currentVisibleColumns.summary ? (
            <TableHead rowSpan={monthGroups.length ? 2 : 1} className="border-b border-r border-slate-200 bg-slate-50">Summary</TableHead>
          ) : null}
        </TableRow>
        {monthGroups.length ? (
          <TableRow className="bg-slate-50 hover:bg-slate-50">
            {monthGroups.flatMap((group) =>
              group.weekColumns.map((weekKey) => (
                <TableHead key={weekKey} className="border-b border-r border-slate-200 bg-slate-50 text-center">
                  W{weekKey.slice(-1)}
                </TableHead>
              ))
            )}
          </TableRow>
        ) : null}
      </>
    );
  };

  const renderEmployeeRow = (
    employee: EmployeeManagementEmployeeItem,
    index: number
  ) => {
    const cells = getEmployeeCells(subTab, employee, index);

    return (
      <TableRow key={employee.id}>
        {cells.map((cell) =>
          currentVisibleColumns[cell.key] ? (
            <TableCell
              key={cell.key}
              className={cn(
                'border-b border-r border-slate-200',
                typeof cell.content === 'number' && 'text-center',
                cell.className
              )}
            >
              {cell.content}
            </TableCell>
          ) : null
        )}
      </TableRow>
    );
  };

  const renderDisciplineListingRow = (row: DisciplineListingRow) => {
    const discipline = row.monthlyData || {};
    const rowCellMap: Record<string, string | number> = {
      employee_no: row.employeeNo,
      employee_name: row.employeeName,
      year: row.year,
      total: row.total,
      summary: getDisciplineSummary(discipline),
    };

    MONTH_KEYS.forEach((month) => {
      rowCellMap[`${month}_w1`] = discipline[month]?.[0] ?? 0;
      rowCellMap[`${month}_w2`] = discipline[month]?.[1] ?? 0;
      rowCellMap[`${month}_w3`] = discipline[month]?.[2] ?? 0;
      rowCellMap[`${month}_w4`] = discipline[month]?.[3] ?? 0;
    });

    return (
      <TableRow key={row.rowKey}>
        {DISCIPLINE_COLUMNS.map((column, columnIndex) =>
          currentVisibleColumns[column.key] ? (
            !row.showEmployeeColumns &&
            (column.key === 'employee_no' || column.key === 'employee_name') ? null : (
              <TableCell
                key={`${row.rowKey}-${column.key}-${columnIndex}`}
                rowSpan={
                  row.showEmployeeColumns &&
                  (column.key === 'employee_no' || column.key === 'employee_name')
                    ? row.employeeRowSpan
                    : undefined
                }
                className={cn(
                  'border-b border-r border-slate-200',
                  ['year', 'total'].includes(column.key) ||
                    column.key.includes('_w')
                    ? 'text-center'
                    : '',
                  column.key === 'total' ? 'font-medium' : '',
                  column.key === 'summary' ? 'text-xs' : ''
                )}
              >
                {rowCellMap[column.key] ?? '-'}
              </TableCell>
            )
          ) : null
        )}
      </TableRow>
    );
  };

  return (
    <div className="space-y-6 p-6">
      
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Employee Management Report</h1>
        <p className="mt-1 text-sm text-slate-600">
          Workforce summary, movement trends, and employee listing.
        </p>
      </div>
      

      <div className="space-y-6">
        <div className={REPORT_TABS_SHELL_CLASS}>
          <Tabs
            value={activeTab}
            onValueChange={(value) => setActiveTab(value as MainTab)}
            className="w-full"
          >
            <div className="sticky top-14 z-30 bg-white shadow-sm">
              <TabsList className={REPORT_TABS_LIST_CLASS}>
                <TabsTrigger
                  value="summary"
                  className={REPORT_TABS_TRIGGER_CLASS}
                >
                  Summary
                </TabsTrigger>
                <TabsTrigger
                  value="listing"
                  className={REPORT_TABS_TRIGGER_CLASS}
                >
                  Listing
                </TabsTrigger>
              </TabsList>
            </div>

          <TabsContent value="summary" className="m-0 space-y-6 p-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Card className="border-slate-200 shadow-sm">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="rounded-xl bg-sky-100 p-3 text-sky-700">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Total Employees</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {loading ? '-' : formatNumber(summary?.total_employees)}
                    </p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-slate-200 shadow-sm">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Active Employees</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {loading ? '-' : formatNumber(summary?.active_employees)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {loading ? '-' : formatPercent(summary?.active_percentage)}
                    </p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-slate-200 shadow-sm">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="rounded-xl bg-rose-100 p-3 text-rose-700">
                    <UserMinus className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Inactive Employees</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {loading ? '-' : formatNumber(summary?.inactive_employees)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {loading ? '-' : formatPercent(summary?.inactive_percentage)}
                    </p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-slate-200 shadow-sm">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="rounded-xl bg-amber-100 p-3 text-amber-700">
                    <Clock3 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Avg Year of Service</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {loading ? '-' : formatTenure(summary?.average_tenure_years)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <CardTitle className="text-lg text-slate-800">
                      Branch Breakdown
                    </CardTitle>
                    <div className="w-full lg:w-40">
                      <Select
                        value={selectedSummaryYear}
                        onValueChange={setSelectedSummaryYear}
                      >
                        <SelectTrigger className="h-10">
                          <SelectValue placeholder="Select year" />
                        </SelectTrigger>
                        <SelectContent className="max-h-64 overflow-y-auto">
                          {summaryYearOptions.map((year) => (
                            <SelectItem key={year} value={year.toString()}>
                              {year}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="mb-4 text-sm text-slate-500">
                    {selectedSummaryYear
                      ? `Branch metrics for ${selectedSummaryYear}`
                      : 'Select year to view branch metrics.'}
                  </p>
                  <div className="overflow-hidden rounded-md border border-slate-200">
                    <Table className="text-xs">
                      <TableHeader className="bg-slate-100">
                        <TableRow className="bg-slate-100 hover:bg-slate-100">
                          <TableHead className="border-b border-r border-slate-200 font-semibold text-slate-700">Branch</TableHead>
                          <TableHead className="border-b border-r border-slate-200 text-center font-semibold text-slate-700">
                            Total Active
                          </TableHead>
                          <TableHead className="border-b border-r border-slate-200 text-center font-semibold text-slate-700">
                            Total Newly Join
                          </TableHead>
                          <TableHead className="border-b border-r border-slate-200 text-center font-semibold text-slate-700">
                            Total Resigned
                          </TableHead>
                          <TableHead className="border-b border-r border-slate-200 text-center font-semibold text-slate-700">
                            Turnover Rate
                          </TableHead>
                          <TableHead className="border-b border-r border-slate-200 text-center font-semibold text-slate-700">
                            Discipline Rate
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {!selectedSummaryYear ? (
                          <TableRow>
                            <TableCell
                              colSpan={6}
                              className="py-10 text-center text-slate-400"
                            >
                              Select year to load branch data.
                            </TableCell>
                          </TableRow>
                        ) : summaryEmployeesLoading ? (
                          <TableRow>
                            <TableCell
                              colSpan={6}
                              className="py-10 text-center text-slate-400"
                            >
                              <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                            </TableCell>
                          </TableRow>
                        ) : branchBreakdownRows.length ? (
                          branchBreakdownRows.map((row) => (
                            <TableRow key={row.name}>
                              <TableCell className="border-b border-r border-slate-200 text-slate-700">
                                {row.name}
                              </TableCell>
                              <TableCell className="border-b border-r border-slate-200 text-center text-slate-700">
                                {formatNumber(row.totalActive)}
                              </TableCell>
                              <TableCell className="border-b border-r border-slate-200 text-center text-slate-700">
                                {formatNumber(row.totalNewlyJoin)}
                              </TableCell>
                              <TableCell className="border-b border-r border-slate-200 text-center text-slate-700">
                                {formatNumber(row.totalResigned)}
                              </TableCell>
                              <TableCell className="border-b border-r border-slate-200 text-center text-slate-700">
                                {formatPercent(row.turnoverRate)}
                              </TableCell>
                              <TableCell className="border-b border-r border-slate-200 text-center text-slate-700">
                                {formatPercent(row.disciplineRate)}
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell
                              colSpan={6}
                              className="py-10 text-center text-slate-400"
                            >
                              No branch data available.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg text-slate-800">
                    Monthly Employee Intake
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    {selectedSummaryYear ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={intakeTrendData}>
                          <CartesianGrid
                            stroke="#e2e8f0"
                            strokeDasharray="3 3"
                            vertical={false}
                          />
                          <XAxis
                            dataKey="month_label"
                            tickLine={false}
                            axisLine={false}
                          />
                          <YAxis tickLine={false} axisLine={false} />
                          <Tooltip />
                          <Legend />
                          <Bar
                            dataKey="current_year_total"
                            fill="#3b82f6"
                            name={`${selectedSummaryYear} Total Employees`}
                            radius={[4, 4, 0, 0]}
                            barSize={18}
                          />
                          <Bar
                            dataKey="previous_year_total"
                            fill="#94a3b8"
                            name={`${Number(selectedSummaryYear) - 1} Total Employees`}
                            radius={[4, 4, 0, 0]}
                            barSize={18}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex h-full items-center justify-center rounded-md border border-dashed border-slate-200 text-sm text-slate-400">
                        Select year to load intake data.
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg text-slate-800">
                    New Joiner
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {loading ? (
                    <div className="py-10 text-center text-slate-400">
                      <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                    </div>
                  ) : (
                    <>
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                        <p className="text-sm text-slate-500">
                          Current Month
                        </p>
                        <p className="mt-2 text-3xl font-bold text-slate-900">
                          {currentMonthJoiners.length}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {currentMonthLabel}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        disabled={currentMonthJoiners.length === 0}
                        onClick={() =>
                          setOpenSpotlightPanel((current) =>
                            current === 'joiners' ? null : 'joiners'
                          )
                        }
                      >
                        {openSpotlightPanel === 'joiners'
                          ? 'Hide Details'
                          : 'View Details'}
                      </Button>
                      {openSpotlightPanel === 'joiners' ? (
                        currentMonthJoiners.length ? (
                          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                            {renderSpotlightPagination(
                              'joiners',
                              currentMonthJoiners.length,
                              currentMonthJoinerPages
                            )}
                            <div className="space-y-3 p-4">
                              {paginatedCurrentMonthJoiners.map((employee) => (
                                <div
                                  key={employee.id}
                                  className="flex items-start justify-between rounded-xl border border-slate-200 bg-white p-4"
                                >
                                  <div>
                                    <p className="font-semibold text-slate-800">
                                      {employee.employee_name}
                                    </p>
                                    <p className="text-sm text-slate-500">
                                      {employee.employee_no} •{' '}
                                      {employee.job_title || 'No Job Title'}
                                    </p>
                                    <p className="text-sm text-slate-500">
                                      {employee.branch_name || '-'} /{' '}
                                      {employee.department_name || '-'}
                                    </p>
                                  </div>
                                  <div className="text-right text-sm text-slate-500">
                                    <p>{formatDate(employee.joined_date)}</p>
                                    <p>{formatTenure(employee.tenure_years)}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <p className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-slate-400">
                            No new joiners found for {currentMonthLabel}.
                          </p>
                        )
                      ) : null}
                    </>
                  )}
                </CardContent>
              </Card>

              <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg text-slate-800">
                    Probation Ending Within 30 Days
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {loading ? (
                    <div className="py-10 text-center text-slate-400">
                      <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                    </div>
                  ) : (
                    <>
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                        <p className="text-sm text-slate-500">Employees</p>
                        <p className="mt-2 text-3xl font-bold text-slate-900">
                          {probationEndingSoon.length}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          Probation ending within 30 days
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        disabled={probationEndingSoon.length === 0}
                        onClick={() =>
                          setOpenSpotlightPanel((current) =>
                            current === 'probation' ? null : 'probation'
                          )
                        }
                      >
                        {openSpotlightPanel === 'probation'
                          ? 'Hide Details'
                          : 'View Details'}
                      </Button>
                      {openSpotlightPanel === 'probation' ? (
                        probationEndingSoon.length ? (
                          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                            {renderSpotlightPagination(
                              'probation',
                              probationEndingSoon.length,
                              probationPages
                            )}
                            <div className="space-y-3 p-4">
                              {paginatedProbationEndingSoon.map((employee) => (
                                <div
                                  key={employee.id}
                                  className="flex items-start justify-between rounded-xl border border-slate-200 bg-white p-4"
                                >
                                  <div>
                                    <p className="font-semibold text-slate-800">
                                      {employee.employee_name}
                                    </p>
                                    <p className="text-sm text-slate-500">
                                      {employee.employee_no} • Manager:{' '}
                                      {employee.manager_name || '-'}
                                    </p>
                                    <p className="text-sm text-slate-500">
                                      {employee.branch_name || '-'} /{' '}
                                      {employee.department_name || '-'}
                                    </p>
                                  </div>
                                  <div className="text-right text-sm text-slate-500">
                                    <p>{formatDate(employee.probation_end_date)}</p>
                                    <p>
                                      {employee.days_to_probation_end ?? '-'} day
                                      {employee.days_to_probation_end === 1
                                        ? ''
                                        : 's'}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <p className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-slate-400">
                            No probation endings found within 30 days.
                          </p>
                        )
                      ) : null}
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="listing" className="m-0 min-w-0">
            <Card className={cn('min-w-0', REPORT_INNER_CARD_CLASS)}>
              <CardHeader className="flex flex-row items-center justify-between border-b border-slate-200">
                <CardTitle className="text-lg font-bold text-slate-700">
                  Employee Listing
                </CardTitle>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setIsListingFilterCollapsed((collapsed) => !collapsed)
                  }
                  className="h-5 px-2 text-xs font-medium text-slate-600 hover:text-slate-800"
                >
                  {isListingFilterCollapsed ? 'Show filters' : 'Hide filters'}
                </Button>
              </CardHeader>

              <div className="sticky top-14 z-40 bg-white shadow-sm">
                {!isListingFilterCollapsed ? (
                <div className="border-b border-slate-200 p-6">
                  <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
                    <div>
                      <Label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Employee No
                      </Label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <Input
                          value={draftSearch}
                          onChange={(event) => setDraftSearch(event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                              handleSearch();
                            }
                          }}
                          placeholder="Employee No"
                          className="h-9 pl-9"
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Status
                      </Label>
                      <Select
                        value={employeeStatus}
                        onValueChange={(value) => {
                          setEmployeeStatus(value as EmployeeStatusFilter);
                          setPage(1);
                        }}
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue placeholder="All Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Status</SelectItem>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="inactive">Inactive</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Date Filter
                      </Label>
                      <Select
                        value={listingDateField}
                        onValueChange={(value) => {
                          setListingDateField(value as ListingDateField);
                          setPage(1);
                        }}
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {LISTING_DATE_FIELD_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:col-span-2">
                      <div>
                        <Label className="mb-1.5 block text-sm font-medium text-slate-700">
                          Start Date
                        </Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              type="button"
                              variant="outline"
                              className={cn(
                                'h-9 w-full justify-start text-left font-normal',
                                !listingStartDate && 'text-muted-foreground'
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {listingStartDate
                                ? formatPickerDate(listingStartDate)
                                : 'Select start date'}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-[340px] p-0" align="start">
                            <CalendarComponent
                              mode="single"
                              selected={listingStartDate}
                              onSelect={setListingStartDate}
                              captionLayout="dropdown"
                              startMonth={new Date(1980, 0)}
                              endMonth={new Date(2100, 11)}
                              initialFocus
                              className="w-full p-3"
                            />
                          </PopoverContent>
                        </Popover>
                      </div>

                      <div>
                        <Label className="mb-1.5 block text-sm font-medium text-slate-700">
                          End Date (Optional)
                        </Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              type="button"
                              variant="outline"
                              className={cn(
                                'h-9 w-full justify-start text-left font-normal',
                                !listingEndDate && 'text-muted-foreground'
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {listingEndDate
                                ? formatPickerDate(listingEndDate)
                                : 'Until current date'}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-[340px] p-0" align="start">
                            <div className="border-b px-4 py-2">
                              <button
                                type="button"
                                onClick={() => setListingEndDate(undefined)}
                                className="text-xs font-medium text-blue-600 hover:text-blue-700"
                              >
                                Clear end date (use current date)
                              </button>
                            </div>
                            <CalendarComponent
                              mode="single"
                              selected={listingEndDate}
                              onSelect={setListingEndDate}
                              captionLayout="dropdown"
                              startMonth={new Date(1980, 0)}
                              endMonth={new Date(2100, 11)}
                              initialFocus
                              className="w-full p-3"
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>

                    <div>
                      <Label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Branch
                      </Label>
                      <Select
                        value={branchId}
                        onValueChange={(value) =>
                          handleFilterChange(setBranchId, value)
                        }
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue placeholder="All Branch" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Branch</SelectItem>
                          {branches.map((branch) => (
                            <SelectItem key={branch.id} value={String(branch.id)}>
                              {branch.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Division
                      </Label>
                      <Select
                        value={divisionId}
                        onValueChange={(value) =>
                          handleFilterChange(setDivisionId, value)
                        }
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue placeholder="All Division" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Division</SelectItem>
                          {divisions.map((division) => (
                            <SelectItem
                              key={division.id}
                              value={String(division.id)}
                            >
                              {division.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Department
                      </Label>
                      <Select
                        value={departmentId}
                        onValueChange={(value) =>
                          handleFilterChange(setDepartmentId, value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="All Department" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Department</SelectItem>
                          {departments.map((department) => (
                            <SelectItem
                              key={department.id}
                              value={String(department.id)}
                            >
                              {department.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex flex-nowrap items-end gap-3 xl:col-span-2 xl:col-start-4 xl:justify-end">
                      <Button
                        onClick={handleSearch}
                        className="bg-black text-white hover:bg-slate-800"
                      >
                        Search
                      </Button>
                      <Button
                        variant="outline"
                        onClick={handleExport}
                        disabled={exporting}
                        className="h-10 min-w-[150px]"
                        title="Export to Excel"
                        aria-label="Export to Excel"
                      >
                        {exporting ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Download className="mr-2 h-4 w-4" />
                        )}
                        Export to Excel
                      </Button>
                    </div>
                  </div>
                </div>
                ) : null}

                <div className="border-b border-slate-200 px-6 py-4">
                  <h2 className="mb-2 text-lg font-bold text-slate-700">Report type:</h2>
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => setSubTab('details')}
                      className={getSubTabClass(subTab, 'details')}
                    >
                      Employee Details
                    </button>
                    <button
                      onClick={() => setSubTab('leave')}
                      className={getSubTabClass(subTab, 'leave')}
                    >
                      Leave Entitlement
                    </button>
                    <button
                      onClick={() => setSubTab('tax')}
                      className={getSubTabClass(subTab, 'tax')}
                    >
                      Income Tax
                    </button>
                    <button
                      onClick={() => setSubTab('discipline')}
                      className={getSubTabClass(subTab, 'discipline')}
                    >
                      Discipline
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-slate-600">
                      {!hasSearched
                        ? '0 items'
                        : listingDisplayCount === 0
                          ? '0 items'
                          : `${(page - 1) * itemsPerPage + 1}–${Math.min(
                              page * itemsPerPage,
                              listingDisplayCount
                            )} of ${listingDisplayCount}`}
                    </span>
                    <select
                      value={itemsPerPage}
                      onChange={(e) => {
                        setItemsPerPage(Number(e.target.value));
                        setPage(1);
                      }}
                      className="h-8 rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
                    >
                      <option value={10}>10 per page</option>
                      <option value={20}>20 per page</option>
                      <option value={50}>50 per page</option>
                      <option value={100}>100 per page</option>
                    </select>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={handleExport}
                      disabled={exporting}
                      className="h-8 w-8 border-slate-200 text-slate-600 hover:bg-slate-50"
                      title="Export to Excel"
                      aria-label="Export to Excel"
                    >
                      {exporting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <FileSpreadsheet className="h-4 w-4" />
                      )}
                    </Button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPage((current) => Math.max(1, current - 1))}
                      disabled={listingDataLoading || page <= 1}
                      className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <div className="flex items-center gap-1">
                      {Array.from(
                        { length: Math.min(listingTotalPages, 5) },
                        (_, i) => {
                          const totalPages = listingTotalPages;
                          let pageNum;

                          if (totalPages <= 5) {
                            pageNum = i + 1;
                          } else if (page <= 3) {
                            pageNum = i + 1;
                          } else if (page >= totalPages - 2) {
                            pageNum = totalPages - 4 + i;
                          } else {
                            pageNum = page - 2 + i;
                          }

                          return (
                            <button
                              key={pageNum}
                              onClick={() => setPage(pageNum)}
                              className={cn(
                                'h-8 rounded border px-2 py-1 text-xs font-medium transition-colors',
                                page === pageNum
                                  ? 'border-blue-600 bg-blue-600 text-white'
                                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                              )}
                            >
                              {pageNum}
                            </button>
                          );
                        }
                      )}
                    </div>
                    <button
                      onClick={() =>
                        setPage((current) =>
                          Math.min(listingTotalPages, current + 1)
                        )
                      }
                      disabled={
                        listingDataLoading ||
                        page >= listingTotalPages
                      }
                      className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Next
                    </button>
                    <div className="relative z-[60]" ref={columnRef}>
                      <button
                        onClick={() => setShowColumnPanel((open) => !open)}
                        className="h-8 w-8 rounded p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                        title="Column settings"
                      >
                        <Columns3 className="h-4 w-4" />
                      </button>

                      {showColumnPanel && (
                        <div className="absolute right-0 top-full z-[70] mt-2 w-64 rounded-lg border border-slate-200 bg-white shadow-lg">
                          <div className="border-b border-slate-200 px-4 py-3">
                            <p className="text-xs font-semibold text-slate-700">Visible Columns</p>
                          </div>
                          <div className="max-h-80 space-y-2 overflow-y-auto px-4 py-3">
                            {listingColumnLabels[subTab].map((column) => (
                              <label
                                key={column.key}
                                className="flex cursor-pointer items-center gap-2"
                              >
                                <input
                                  type="checkbox"
                                  checked={currentVisibleColumns[column.key]}
                                  onChange={() => {
                                    setVisibleColumns((prev) => ({
                                      ...prev,
                                      [subTab]: {
                                        ...prev[subTab],
                                        [column.key]: !prev[subTab][column.key],
                                      },
                                    }));
                                  }}
                                  className="h-4 w-4 rounded border-slate-300"
                                />
                                <span className="text-xs text-slate-700">{column.label}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <CardContent className="min-w-0 p-0">
                <div className={REPORT_LISTING_SHELL_CLASS}>
                  <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                    <h3 className="font-bold text-slate-800">
                      List of Employees
                    </h3>
                    <p className="text-sm text-slate-500">
                      {!hasSearched
                        ? 'Use Search to load records.'
                        : subTab === 'discipline'
                          ? `Showing ${paginatedDisciplineListingRows.length} of ${disciplineListingRows.length} discipline rows`
                          : `Showing ${paginatedListingEmployees.length} of ${filteredListingEmployees.length} employees`}
                    </p>
                  </div>

                  <div
                    ref={tableScrollRef}
                    className={cn(
                      'relative max-h-[65vh] w-full max-w-full overflow-auto touch-pan-y',
                      isTableDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
                    )}
                    onDragStart={(event) => event.preventDefault()}
                    onMouseDown={handleTableMouseDown}
                    onTouchStart={handleTableTouchStart}
                    onTouchEnd={endTableDrag}
                    onTouchCancel={endTableDrag}
                  >
                    <table
                      className="caption-bottom w-max border-separate border-spacing-0 text-xs whitespace-nowrap [&_td]:align-middle [&_th]:font-semibold [&_th]:whitespace-normal [&_th]:leading-5 [&_th]:max-w-[220px]"
                      style={{ minWidth: `${getListingTableMinWidth()}px` }}
                    >
                      <TableHeader className="sticky top-0 z-10 bg-slate-50 shadow-sm">
                        {renderListingHeader()}
                      </TableHeader>
                      <TableBody>
                        {!hasSearched ? (
                          <TableRow>
                            <TableCell
                              colSpan={Math.max(getListingColumnCount(), 1)}
                              className="py-10 text-center text-slate-400"
                            >
                              {buildListingInitialMessage(subTab)}
                            </TableCell>
                          </TableRow>
                        ) : listingDataLoading ? (
                          <TableRow>
                            <TableCell
                              colSpan={Math.max(getListingColumnCount(), 1)}
                              className="py-10 text-center text-slate-400"
                            >
                              <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                            </TableCell>
                          </TableRow>
                        ) : subTab === 'discipline' ? (
                          paginatedDisciplineListingRows.length ? (
                            paginatedDisciplineListingRows.map((row) =>
                              renderDisciplineListingRow(row)
                            )
                          ) : (
                            <TableRow>
                              <TableCell
                                colSpan={Math.max(getListingColumnCount(), 1)}
                                className="py-10 text-center text-slate-400"
                              >
                                {buildListingMessage(subTab)}
                              </TableCell>
                            </TableRow>
                          )
                        ) : paginatedListingEmployees.length ? (
                          paginatedListingEmployees.map((employee, index) =>
                            renderEmployeeRow(
                              employee,
                              (page - 1) * itemsPerPage + index
                            )
                          )
                        ) : (
                          <TableRow>
                            <TableCell
                              colSpan={Math.max(getListingColumnCount(), 1)}
                              className="py-10 text-center text-slate-400"
                            >
                              {buildListingMessage(subTab)}
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </table>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        </div>
      </div>
    </div>
  );
}
