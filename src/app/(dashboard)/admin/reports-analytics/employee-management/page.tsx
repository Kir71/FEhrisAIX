'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Columns3,
  Download,
  Loader2,
  Search,
  Users,
  UserCheck,
  UserMinus,
  Clock3,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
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
  exportEmployeeManagementReport,
  getEmployeeManagementReport,
  type EmployeeManagementEmployeeItem,
  type EmployeeManagementReportData,
} from '@/services/api/employee-management-report';

type MainTab = 'summary' | 'listing';
type SubTab = 'details' | 'leave' | 'tax' | 'discipline';
type EmployeeStatusFilter = 'all' | 'active' | 'inactive';
type DisciplineMonthlyData = Record<string, number[]>;

const DEFAULT_PAGE_SIZE = 20;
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

const formatPercent = (value?: number | null) => `${Number(value || 0).toFixed(2)}%`;

const formatNumber = (value?: number | null) =>
  new Intl.NumberFormat('en-MY').format(Number(value || 0));

const formatTenure = (value?: number | null) =>
  value === null || value === undefined ? '-' : `${value.toFixed(2)} yrs`;

const downloadBlob = (blob: Blob, filename: string) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

const getExportFilename = (response: Response) => {
  const disposition = response.headers.get('content-disposition');
  const match = disposition?.match(/filename="?([^"]+)"?/i);
  return match?.[1] || 'employee-management-report.xlsx';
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
  { key: 'resigned_date', label: 'Resigned Date' },
  { key: 'marital_status', label: 'Marital Status' },
  { key: 'spouse_name', label: 'Spouse Name' },
  { key: 'spouse_nric', label: 'Spouse NRIC / Passport No' },
  { key: 'spouse_working_status', label: 'Spouse Working Status' },
  { key: 'spouse_company', label: 'Spouse Company' },
  { key: 'spouse_income_tax', label: 'Spouse Income Tax' },
  { key: 'below18', label: 'No of Children below 18' },
  { key: 'spm', label: 'No of Children above and 18 (SPM)' },
  { key: 'cert', label: 'No of Children above and 18 (Cert)' },
  { key: 'diploma_degree', label: 'No of Children above and 18 (Diploma/Degree)' },
  { key: 'graduated', label: 'No of Graduated Children' },
  { key: 'dependent', label: 'No of Children - Dependent' },
  { key: 'dependent_spm', label: 'No of Children more or equal to 18 (SPM) - Dependent' },
  { key: 'dependent_cert', label: 'No of Children more or equal 18 (Cert) - Dependant' },
  { key: 'dependent_diploma_degree', label: 'No of Children more or equal 18 (Diploma/Degree) - Dependant' },
  { key: 'dependent_graduated', label: 'No of Graduated Children - Dependant' },
] as const;

const LEAVE_COLUMNS = [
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
  { key: 'annual', label: 'Annual (used / entitlement)' },
  { key: 'medical', label: 'Medical (used / entitlement)' },
  { key: 'hospitalization', label: 'Hospitalization (used / entitlement)' },
  { key: 'compassionate', label: 'Compassionate (used / entitlement)' },
  { key: 'marriage', label: 'Marriage (used / entitlement)' },
  { key: 'hajj', label: 'Hajj (used / entitlement)' },
  { key: 'paternity', label: 'Paternity (used / entitlement)' },
  { key: 'maternity', label: 'Maternity (used / entitlement)' },
  { key: 'meeting_seminar', label: 'Meeting/Seminar (used / entitlement)' },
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
  { key: 'child_1_name', label: 'Anak 1 Nama' },
  { key: 'child_1_nric', label: 'Anak 1 No. KP' },
  { key: 'child_2_name', label: 'Anak 2 Nama' },
  { key: 'child_2_nric', label: 'Anak 2 No. KP' },
  { key: 'child_3_name', label: 'Anak 3 Nama' },
  { key: 'child_3_nric', label: 'Anak 3 No. KP' },
  { key: 'child_4_name', label: 'Anak 4 Nama' },
  { key: 'child_4_nric', label: 'Anak 4 No. KP' },
] as const;

const DISCIPLINE_COLUMNS = [
  { key: 'employee_no', label: 'Emp ID' },
  { key: 'employee_name', label: 'Name' },
  ...MONTH_KEYS.flatMap((month) => [
    { key: `${month}_w1`, label: `${month.slice(0, 3).toUpperCase()} W1` },
    { key: `${month}_w2`, label: `${month.slice(0, 3).toUpperCase()} W2` },
    { key: `${month}_w3`, label: `${month.slice(0, 3).toUpperCase()} W3` },
    { key: `${month}_w4`, label: `${month.slice(0, 3).toUpperCase()} W4` },
  ]),
  { key: 'total', label: 'Total' },
  { key: 'summary', label: 'Summary' },
] as const;

const LISTING_COLUMN_LABELS = {
  details: DETAIL_COLUMNS,
  leave: LEAVE_COLUMNS,
  tax: TAX_COLUMNS,
  discipline: DISCIPLINE_COLUMNS,
} as const;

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

const getLeaveDisplay = (value?: { display?: string | null } | null) =>
  value?.display || '-';

const getEmployeeDisplayName = (employee: EmployeeManagementEmployeeItem) =>
  employee.employee_name ||
  [employee.first_name, employee.last_name].filter(Boolean).join(' ') ||
  '-';

const getDisciplineSummary = (monthlyData?: DisciplineMonthlyData | null) =>
  MONTH_KEYS.map((month) => {
    const total = (monthlyData?.[month] || []).reduce(
      (sum, value) => sum + Number(value || 0),
      0
    );
    return `${month.slice(0, 3).toUpperCase()}:${total}`;
  }).join(' | ');

export default function EmployeeManagementReportPage() {
  const [activeTab, setActiveTab] = useState<MainTab>('summary');
  const [subTab, setSubTab] = useState<SubTab>('details');
  const [report, setReport] = useState<EmployeeManagementReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [isTableDragging, setIsTableDragging] = useState(false);
  const [showColumnPanel, setShowColumnPanel] = useState(false);
  const [draftSearch, setDraftSearch] = useState('');
  const [search, setSearch] = useState('');
  const [branchId, setBranchId] = useState<string>('all');
  const [departmentId, setDepartmentId] = useState<string>('all');
  const [divisionId, setDivisionId] = useState<string>('all');
  const [employeeStatus, setEmployeeStatus] =
    useState<EmployeeStatusFilter>('all');
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(DEFAULT_PAGE_SIZE);
  const columnRef = useRef<HTMLDivElement>(null);
  const tableScrollRef = useRef<HTMLDivElement>(null);
  const tableDragStateRef = useRef({
    isDragging: false,
    startX: 0,
    scrollLeft: 0,
  });
  const [visibleColumns, setVisibleColumns] = useState({
    details: buildVisibleMap(DETAIL_COLUMNS),
    leave: buildVisibleMap(LEAVE_COLUMNS),
    tax: buildVisibleMap(TAX_COLUMNS),
    discipline: buildVisibleMap(DISCIPLINE_COLUMNS),
  });

  const { branches, getAllBranches } = useBranchStore();
  const { departments, getAllDepartments } = useDepartmentStore();
  const { divisions, getAllDivisions } = useDivisionStore();
  const employees = report?.employees || [];
  const branchSummary = report?.distributions.by_branch || [];
  const movementTrend = report?.trends.monthly_workforce_movements || [];
  const recentJoiners = report?.spotlight.recent_joiners || [];
  const probationEndingSoon = report?.spotlight.probation_ending_soon || [];
  const pagination = report?.pagination;
  const summary = report?.summary;

  useEffect(() => {
    getAllBranches();
    getAllDepartments();
    getAllDivisions();
  }, [getAllBranches, getAllDepartments, getAllDivisions]);

  useEffect(() => {
    let isMounted = true;

    const loadReport = async () => {
      setLoading(true);

      const response = await getEmployeeManagementReport({
        branch_id: branchId === 'all' ? undefined : Number(branchId),
        department_id: departmentId === 'all' ? undefined : Number(departmentId),
        division_id: divisionId === 'all' ? undefined : Number(divisionId),
        employee_status: employeeStatus,
        search: search || undefined,
        page,
        limit: itemsPerPage,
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
  }, [branchId, departmentId, divisionId, employeeStatus, search, page, itemsPerPage]);

  useEffect(() => {
    setShowColumnPanel(false);
  }, [subTab]);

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
    setPage(1);
    setSearch(draftSearch.trim());
  };

  const handleExport = async () => {
    setExporting(true);

    try {
      const response = await exportEmployeeManagementReport({
        branch_id: branchId === 'all' ? undefined : Number(branchId),
        department_id: departmentId === 'all' ? undefined : Number(departmentId),
        division_id: divisionId === 'all' ? undefined : Number(divisionId),
        employee_status: employeeStatus,
        search: search || undefined,
      });

      if (!response.ok) {
        throw new Error('Failed to export employee management report.');
      }

      const blob = await response.blob();
      downloadBlob(blob, getExportFilename(response));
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

  const handleFilterChange = (
    setter: (value: string) => void,
    value: string
  ) => {
    setter(value);
    setPage(1);
  };

  const currentVisibleColumns:any = visibleColumns[subTab];

  const getListingColumnCount = () =>
    LISTING_COLUMN_LABELS[subTab].filter((column) => currentVisibleColumns[column.key])
      .length;

  const getListingTableWidth = () => {
    switch (subTab) {
      case 'details':
        return 'min-w-[3000px]';
      case 'leave':
        return 'min-w-[3600px]';
      case 'tax':
        return 'min-w-[3200px]';
      case 'discipline':
        return 'min-w-[4200px]';
      default:
        return 'min-w-[1400px]';
    }
  };

  const renderListingHeader = () => {
    if (subTab === 'details') {
      return (
        <TableRow className="bg-slate-50 hover:bg-slate-50">
          {DETAIL_COLUMNS.map((column:any) =>
            currentVisibleColumns[column.key] ? (
              <TableHead key={column.key}>{column.label}</TableHead>
            ) : null
          )}
        </TableRow>
      );
    }

    if (subTab === 'leave') {
      return (
        <TableRow className="bg-slate-50 hover:bg-slate-50">
          {LEAVE_COLUMNS.map((column) =>
            currentVisibleColumns[column.key] ? (
              <TableHead key={column.key}>{column.label}</TableHead>
            ) : null
          )}
        </TableRow>
      );
    }

    if (subTab === 'tax') {
      return (
        <TableRow className="bg-slate-50 hover:bg-slate-50">
          {TAX_COLUMNS.map((column) =>
            currentVisibleColumns[column.key] ? (
              <TableHead key={column.key}>{column.label}</TableHead>
            ) : null
          )}
        </TableRow>
      );
    }

    return (
      <TableRow className="bg-slate-50 hover:bg-slate-50">
        {DISCIPLINE_COLUMNS.map((column) =>
          currentVisibleColumns[column.key] ? (
            <TableHead
              key={column.key}
              className={cn(
                column.key === 'total' ? 'text-center' : undefined
              )}
            >
              {column.label}
            </TableHead>
          ) : null
        )}
      </TableRow>
    );
  };

  const renderEmployeeRow = (
    employee: EmployeeManagementEmployeeItem,
    index: number
  ) => {
    const childBreakdown = employee.child_counts || EMPTY_CHILD_COUNTS;
    const children = employee.children || [];
    const discipline = employee.discipline_summary?.monthly_data || {};

    if (subTab === 'details') {
      const cells = [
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
        { key: 'resigned_date', content: formatDate(employee.resigned_date) },
        { key: 'marital_status', content: employee.marital_status || '-' },
        { key: 'spouse_name', content: employee.spouse_name || '-' },
        { key: 'spouse_nric', content: employee.spouse_nric || '-' },
        { key: 'spouse_working_status', content: employee.spouse_working_status || '-' },
        { key: 'spouse_company', content: employee.spouse_company || '-' },
        { key: 'spouse_income_tax', content: employee.spouse_income_tax || employee.tax_no || '-' },
        { key: 'below18', content: childBreakdown.below18 },
        { key: 'spm', content: childBreakdown.spm },
        { key: 'cert', content: childBreakdown.cert },
        { key: 'diploma_degree', content: childBreakdown.diploma_degree },
        { key: 'graduated', content: childBreakdown.graduated },
        { key: 'dependent', content: childBreakdown.dependent },
        { key: 'dependent_spm', content: childBreakdown.dependent_spm },
        { key: 'dependent_cert', content: childBreakdown.dependent_cert },
        { key: 'dependent_diploma_degree', content: childBreakdown.dependent_diploma_degree },
        { key: 'dependent_graduated', content: childBreakdown.dependent_graduated },
      ] as const;

      return (
        <TableRow key={employee.id}>
          {cells.map((cell:any) =>
            currentVisibleColumns[cell.key] ? (
              <TableCell key={cell.key} className={cell.className}>
                {cell.content}
              </TableCell>
            ) : null
          )}
        </TableRow>
      );
    }

    if (subTab === 'leave') {
      const cells = [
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
        { key: 'tenure_years', content: formatTenure(employee.tenure_years) },
        { key: 'job_title_grade_level', content: employee.job_title_grade_level || '-' },
        { key: 'annual', content: getLeaveDisplay(employee.leave_summary?.annual) },
        { key: 'medical', content: getLeaveDisplay(employee.leave_summary?.medical) },
        { key: 'hospitalization', content: getLeaveDisplay(employee.leave_summary?.hospitalization) },
        { key: 'compassionate', content: getLeaveDisplay(employee.leave_summary?.compassionate) },
        { key: 'marriage', content: getLeaveDisplay(employee.leave_summary?.marriage) },
        { key: 'hajj', content: getLeaveDisplay(employee.leave_summary?.hajj) },
        { key: 'paternity', content: getLeaveDisplay(employee.leave_summary?.paternity) },
        { key: 'maternity', content: getLeaveDisplay(employee.leave_summary?.maternity) },
        { key: 'meeting_seminar', content: getLeaveDisplay(employee.leave_summary?.meeting_seminar) },
      ] as const;

      return (
        <TableRow key={employee.id}>
          {cells.map((cell:any) =>
            currentVisibleColumns[cell.key] ? (
              <TableCell key={cell.key} className={cell.className}>
                {cell.content}
              </TableCell>
            ) : null
          )}
        </TableRow>
      );
    }

    if (subTab === 'tax') {
      const cells = [
        { key: 'row_no', content: index + 1, className: 'font-medium' },
        { key: 'employee_name', content: getEmployeeDisplayName(employee) },
        { key: 'marital_status', content: employee.marital_status || '-' },
        { key: 'no_of_children', content: employee.no_of_children ?? 0 },
        { key: 'below18', content: childBreakdown.below18 },
        { key: 'spm', content: childBreakdown.spm },
        { key: 'cert', content: childBreakdown.cert },
        { key: 'diploma_degree', content: childBreakdown.diploma_degree },
        { key: 'graduated', content: childBreakdown.graduated },
        { key: 'child_1_name', content: children[0]?.full_name || '-' },
        { key: 'child_1_nric', content: children[0]?.nric || '-' },
        { key: 'child_2_name', content: children[1]?.full_name || '-' },
        { key: 'child_2_nric', content: children[1]?.nric || '-' },
        { key: 'child_3_name', content: children[2]?.full_name || '-' },
        { key: 'child_3_nric', content: children[2]?.nric || '-' },
        { key: 'child_4_name', content: children[3]?.full_name || '-' },
        { key: 'child_4_nric', content: children[3]?.nric || '-' },
      ] as const;

      return (
        <TableRow key={employee.id}>
          {cells.map((cell:any) =>
            currentVisibleColumns[cell.key] ? (
              <TableCell key={cell.key} className={cell.className}>
                {cell.content}
              </TableCell>
            ) : null
          )}
        </TableRow>
      );
    }

    const disciplineCells = [
      { key: 'employee_no', content: employee.employee_no, className: 'font-medium' },
      { key: 'employee_name', content: getEmployeeDisplayName(employee) },
      ...MONTH_KEYS.flatMap((month) => [
        { key: `${month}_w1`, content: discipline[month]?.[0] ?? 0, className: 'text-center' },
        { key: `${month}_w2`, content: discipline[month]?.[1] ?? 0, className: 'text-center' },
        { key: `${month}_w3`, content: discipline[month]?.[2] ?? 0, className: 'text-center' },
        { key: `${month}_w4`, content: discipline[month]?.[3] ?? 0, className: 'text-center' },
      ]),
      { key: 'total', content: employee.discipline_summary?.total ?? 0, className: 'text-center font-medium' },
      { key: 'summary', content: getDisciplineSummary(employee.discipline_summary?.monthly_data), className: 'text-xs' },
    ] as const;

    return (
      <TableRow key={employee.id}>
        {disciplineCells.map((cell:any) =>
          currentVisibleColumns[cell.key] ? (
            <TableCell key={cell.key} className={cell.className}>
              {cell.content}
            </TableCell>
          ) : null
        )}
      </TableRow>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="border-b">
        <div className="px-6 py-4">
          <div className="flex items-center gap-4">
            {/* <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button> */}
            <div>
              <h1 className="text-xl font-bold text-slate-800">
                Employee Management Report
              </h1>
              <p className="text-sm text-slate-500">
                Workforce summary, movement trends, and employee listing.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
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
                <p className="text-sm text-slate-500">Avg Tenure</p>
                <p className="text-2xl font-bold text-slate-900">
                  {loading ? '-' : formatTenure(summary?.average_tenure_years)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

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
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <Card className="border-slate-200 shadow-sm xl:col-span-5">
                <CardHeader>
                  <CardTitle className="text-lg text-slate-800">
                    Branch Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-hidden rounded-md border border-slate-200">
                    <Table>
                      <TableHeader className="bg-[#006684]">
                        <TableRow className="hover:bg-[#006684]">
                          <TableHead className="text-white">Branch</TableHead>
                          <TableHead className="text-center text-white">
                            Total
                          </TableHead>
                          <TableHead className="text-center text-white">
                            Active
                          </TableHead>
                          <TableHead className="text-center text-white">
                            Inactive
                          </TableHead>
                          <TableHead className="text-center text-white">
                            Share
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {loading ? (
                          <TableRow>
                            <TableCell
                              colSpan={5}
                              className="py-10 text-center text-slate-400"
                            >
                              <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                            </TableCell>
                          </TableRow>
                        ) : branchSummary.length ? (
                          branchSummary.map((row) => (
                            <TableRow key={`${row.id}-${row.name}`}>
                              <TableCell className="font-medium">
                                {row.name}
                              </TableCell>
                              <TableCell className="text-center">
                                {formatNumber(row.total_employees)}
                              </TableCell>
                              <TableCell className="text-center">
                                {formatNumber(row.active_employees)}
                              </TableCell>
                              <TableCell className="text-center">
                                {formatNumber(row.inactive_employees)}
                              </TableCell>
                              <TableCell className="text-center">
                                {formatPercent(row.share_percentage)}
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell
                              colSpan={5}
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

              <Card className="border-slate-200 shadow-sm xl:col-span-7">
                <CardHeader>
                  <CardTitle className="text-lg text-slate-800">
                    Monthly Workforce Movement
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[360px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={movementTrend}>
                        <CartesianGrid
                          stroke="#e2e8f0"
                          strokeDasharray="3 3"
                          vertical={false}
                        />
                        <XAxis dataKey="month_label" tickLine={false} axisLine={false} />
                        <YAxis tickLine={false} axisLine={false} />
                        <Tooltip />
                        <Legend />
                        <Bar
                          dataKey="joiners"
                          fill="#3b82f6"
                          name="Joiners"
                          radius={[4, 4, 0, 0]}
                          barSize={24}
                        />
                        <Line
                          type="monotone"
                          dataKey="confirmations"
                          stroke="#10b981"
                          strokeWidth={2}
                          name="Confirmations"
                        />
                        <Line
                          type="monotone"
                          dataKey="resignations"
                          stroke="#f97316"
                          strokeWidth={2}
                          name="Resignations"
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg text-slate-800">
                    Recent Joiners
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {loading ? (
                    <div className="py-10 text-center text-slate-400">
                      <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                    </div>
                  ) : recentJoiners.length ? (
                    recentJoiners.map((employee) => (
                      <div
                        key={employee.id}
                        className="flex items-start justify-between rounded-xl border border-slate-200 bg-white p-4"
                      >
                        <div>
                          <p className="font-semibold text-slate-800">
                            {employee.employee_name}
                          </p>
                          <p className="text-sm text-slate-500">
                            {employee.employee_no} • {employee.job_title || 'No Job Title'}
                          </p>
                          <p className="text-sm text-slate-500">
                            {employee.branch_name || '-'} / {employee.department_name || '-'}
                          </p>
                        </div>
                        <div className="text-right text-sm text-slate-500">
                          <p>{formatDate(employee.joined_date)}</p>
                          <p>{formatTenure(employee.tenure_years)}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="py-10 text-center text-slate-400">
                      No recent joiners found.
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg text-slate-800">
                    Probation Ending Soon
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {loading ? (
                    <div className="py-10 text-center text-slate-400">
                      <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                    </div>
                  ) : probationEndingSoon.length ? (
                    probationEndingSoon.map((employee) => (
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
                            {employee.branch_name || '-'} / {employee.department_name || '-'}
                          </p>
                        </div>
                        <div className="text-right text-sm text-slate-500">
                          <p>{formatDate(employee.probation_end_date)}</p>
                          <p>
                            {employee.days_to_probation_end ?? '-'} day
                            {employee.days_to_probation_end === 1 ? '' : 's'}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="py-10 text-center text-slate-400">
                      No probation alerts found.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="listing" className="m-0 min-w-0">
            <Card className={cn('min-w-0', REPORT_INNER_CARD_CLASS)}>
              <CardHeader className="border-b border-slate-200">
                <CardTitle className="text-lg font-bold text-slate-700">
                  Employee Listing
                </CardTitle>
              </CardHeader>

              <div className="sticky top-14 z-40 bg-white shadow-sm">
                <div className="border-b border-slate-200 p-6">
                  <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-2 xl:grid-cols-8">
                    <div className="xl:col-span-2">
                      <Label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">
                        Search Employee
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
                          placeholder="Name, employee no, email, branch, department..."
                          className="pl-9"
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">
                        Status
                      </Label>
                      <Select
                        value={employeeStatus}
                        onValueChange={(value) => {
                          setEmployeeStatus(value as EmployeeStatusFilter);
                          setPage(1);
                        }}
                      >
                        <SelectTrigger>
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
                      <Label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">
                        Branch
                      </Label>
                      <Select
                        value={branchId}
                        onValueChange={(value) =>
                          handleFilterChange(setBranchId, value)
                        }
                      >
                        <SelectTrigger>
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
                      <Label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">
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

                    <div>
                      <Label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">
                        Division
                      </Label>
                      <Select
                        value={divisionId}
                        onValueChange={(value) =>
                          handleFilterChange(setDivisionId, value)
                        }
                      >
                        <SelectTrigger>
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

                    <Button
                      onClick={handleSearch}
                      className="bg-black text-white hover:bg-slate-800 xl:self-end"
                    >
                      Search
                    </Button>
                    <Button
                      onClick={handleExport}
                      disabled={exporting}
                      className="bg-[#006684] px-3 text-white hover:bg-[#00506a] xl:self-end"
                      title="Download to Excel"
                      aria-label="Download to Excel"
                    >
                      {exporting ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Download className="mr-2 h-4 w-4" />
                      )}
                      Excel
                    </Button>
                  </div>
                </div>

                <div className="border-b border-slate-200 px-6 py-4">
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
                      {pagination
                        ? `${((pagination.page - 1) * (pagination.limit || itemsPerPage)) + 1}–${Math.min(
                            pagination.page * (pagination.limit || itemsPerPage),
                            pagination.total_records
                          )} of ${pagination.total_records}`
                        : '0 items'}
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
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPage((current) => Math.max(1, current - 1))}
                      disabled={loading || page <= 1}
                      className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <div className="flex items-center gap-1">
                      {Array.from(
                        { length: Math.min(pagination?.total_pages || 1, 5) },
                        (_, i) => {
                          const totalPages = pagination?.total_pages || 1;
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
                          pagination?.total_pages
                            ? Math.min(pagination.total_pages, current + 1)
                            : current + 1
                        )
                      }
                      disabled={
                        loading ||
                        (!!pagination?.total_pages && page >= pagination.total_pages)
                      }
                      className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Next
                    </button>
                    <div className="relative" ref={columnRef}>
                      <button
                        onClick={() => setShowColumnPanel((open) => !open)}
                        className="h-8 w-8 rounded p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                        title="Column settings"
                      >
                        <Columns3 className="h-4 w-4" />
                      </button>

                      {showColumnPanel && (
                        <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-lg border border-slate-200 bg-white shadow-lg">
                          <div className="border-b border-slate-200 px-4 py-3">
                            <p className="text-xs font-semibold text-slate-700">Visible Columns</p>
                          </div>
                          <div className="max-h-80 space-y-2 overflow-y-auto px-4 py-3">
                            {LISTING_COLUMN_LABELS[subTab].map((column) => (
                              <label
                                key={column.key}
                                className="flex cursor-pointer items-center gap-2"
                              >
                                <input
                                  type="checkbox"
                                  checked={currentVisibleColumns[column.key]}
                                  onChange={() => {
                                    setVisibleColumns((prev:any) => ({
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
                      {pagination
                        ? `Showing ${pagination.returned_records} of ${pagination.total_records} employees`
                        : 'Loading records...'}
                    </p>
                  </div>

                  <div
                    ref={tableScrollRef}
                    className={cn(
                      'w-full max-w-full overflow-x-auto overflow-y-hidden touch-pan-y',
                      isTableDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
                    )}
                    onDragStart={(event) => event.preventDefault()}
                    onMouseDown={handleTableMouseDown}
                    onTouchStart={handleTableTouchStart}
                    onTouchEnd={endTableDrag}
                    onTouchCancel={endTableDrag}
                  >
                    <table
                      className={cn(
                        'caption-bottom text-sm w-max whitespace-nowrap [&_td]:align-middle [&_th]:whitespace-nowrap',
                        getListingTableWidth()
                      )}
                    >
                      <TableHeader>
                        {renderListingHeader()}
                      </TableHeader>
                      <TableBody>
                        {loading ? (
                          <TableRow>
                            <TableCell
                              colSpan={Math.max(getListingColumnCount(), 1)}
                              className="py-10 text-center text-slate-400"
                            >
                              <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                            </TableCell>
                          </TableRow>
                        ) : employees.length ? (
                          employees.map((employee, index) =>
                            renderEmployeeRow(employee, index)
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

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Lifecycle Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={report?.distributions.by_lifecycle_status || []}>
                    <CartesianGrid
                      stroke="#e2e8f0"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} />
                    <YAxis tickLine={false} axisLine={false} />
                    <Tooltip />
                    <Bar
                      dataKey="total_employees"
                      fill="#0f766e"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Gender Snapshot</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-600">
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
                <span>Male Employees</span>
                <span className="font-semibold text-slate-900">
                  {loading ? '-' : formatNumber(summary?.male_employees)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
                <span>Female Employees</span>
                <span className="font-semibold text-slate-900">
                  {loading ? '-' : formatNumber(summary?.female_employees)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
                <span>Unspecified</span>
                <span className="font-semibold text-slate-900">
                  {loading
                    ? '-'
                    : formatNumber(summary?.unspecified_gender_employees)}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Workforce Snapshot</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-600">
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
                <span>Confirmed Employees</span>
                <span className="font-semibold text-slate-900">
                  {loading ? '-' : formatNumber(summary?.confirmed_employees)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
                <span>On Probation</span>
                <span className="font-semibold text-slate-900">
                  {loading ? '-' : formatNumber(summary?.on_probation_employees)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
                <span>Serving Notice</span>
                <span className="font-semibold text-slate-900">
                  {loading
                    ? '-'
                    : formatNumber(summary?.serving_notice_employees)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
