'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  Filter,
  Download,
  FileSpreadsheet,
  Loader2,
  Calendar,
  Users,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  ChevronDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Columns3,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { useLeaveReportStore } from '@/lib/stores/hr/leave-report';
import { useBranchStore } from '@/lib/stores/hr/branch';
import { useDepartmentStore } from '@/lib/stores/hr/department';
import { useDivisionStore } from '@/lib/stores/hr/division';
import { formatDayType } from '@/components/utils/dayTypeFormat';
import {
  getEmployeeManagementReport,
  type EmployeeManagementEmployeeItem,
  type EmployeeManagementLeaveCategoryItem,
} from '@/services/api/employee-management-report';
import {
  getLeaveTypeTrendReport,
  type LeaveTypeTrendMonthItem,
} from '@/services/api/leave-report';
import { cn } from '@/lib/utils';

// Leave Status Configuration
const STATUS_CONFIG: Record<string, { color: string; bgColor: string; icon: React.ReactNode }> = {
  PENDING: { color: 'text-yellow-700', bgColor: 'bg-yellow-100', icon: <Clock className="w-3 h-3" /> },
  PENDING_SUPERVISOR: { color: 'text-yellow-700', bgColor: 'bg-yellow-100', icon: <Clock className="w-3 h-3" /> },
  PENDING_HR: { color: 'text-orange-700', bgColor: 'bg-orange-100', icon: <Clock className="w-3 h-3" /> },
  UNDER_REVIEW: { color: 'text-blue-700', bgColor: 'bg-blue-100', icon: <FileText className="w-3 h-3" /> },
  APPROVED: { color: 'text-green-700', bgColor: 'bg-green-100', icon: <CheckCircle className="w-3 h-3" /> },
  FULLY_APPROVED: { color: 'text-green-700', bgColor: 'bg-green-100', icon: <CheckCircle className="w-3 h-3" /> },
  REJECTED: { color: 'text-red-700', bgColor: 'bg-red-100', icon: <XCircle className="w-3 h-3" /> },
  CANCELLED: { color: 'text-gray-700', bgColor: 'bg-gray-100', icon: <XCircle className="w-3 h-3" /> },
  WITHDRAWN: { color: 'text-gray-700', bgColor: 'bg-gray-100', icon: <XCircle className="w-3 h-3" /> },
};

// Leave Statuses for filter
const LEAVE_STATUSES = [
  { id: 1, code: 'PENDING', description: 'Pending Approval' },
  { id: 2, code: 'APPROVED', description: 'Approved' },
  { id: 3, code: 'REJECTED', description: 'Rejected' },
  { id: 4, code: 'CANCELLED', description: 'Cancelled' },
  { id: 5, code: 'WITHDRAWN', description: 'Withdrawn' },
  { id: 6, code: 'PENDING_SUPERVISOR', description: 'Pending Supervisor Approval' },
  { id: 7, code: 'UNDER_REVIEW', description: 'Under Management Review' },
  { id: 8, code: 'PENDING_HR', description: 'Pending HR Approval' },
  { id: 9, code: 'FULLY_APPROVED', description: 'Fully Approved (All Tiers)' },
];

// Month names
const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

// Generate years (current year and last year only)
const generateYears = () => {
  const currentYear = new Date().getFullYear();
  return [currentYear, currentYear - 1];
};

const YEARS = generateYears();

const CHART_COLORS = ['#0f766e', '#2563eb', '#d97706', '#7c3aed', '#dc2626', '#059669'];
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const REPORT_CARD_CLASS = 'border border-slate-200 bg-white shadow-sm';
const REPORT_TABS_SHELL_CLASS = 'rounded-lg border border-slate-200 bg-white';
const REPORT_INNER_CARD_CLASS =
  'rounded-none border-0 bg-transparent shadow-none';
const REPORT_TABS_LIST_CLASS =
  'h-auto w-full justify-start rounded-none border-b border-slate-200 bg-white p-0';
const REPORT_TABS_TRIGGER_CLASS =
  'rounded-none border-b-2 border-transparent px-6 py-4 text-sm font-medium text-slate-600 shadow-none data-[state=active]:border-blue-600 data-[state=active]:bg-white data-[state=active]:text-blue-600';
const REPORT_TABLE_WRAPPER_CLASS =
  'overflow-x-auto rounded-lg border border-slate-200 bg-white';
const REPORT_TABLE_HEADER_ROW_CLASS =
  'border-slate-200 bg-slate-50 hover:bg-slate-50';

type EntitlementColumn = {
  key: string;
  name: string;
  code?: string | null;
};

type GroupBreakdown = {
  applications: number;
  totalDays: number;
  entitlementCounts: Record<string, number>;
};

type EmployeeLeaveMetric = {
  leaveTypeName: string;
  leaveTypeCode?: string | null;
  usedDays: number;
  ellUsedDays: number;
  balanceDays: number;
  entitledDays: number;
  display?: string | null;
};

type EmployeeEntitlementDisplayColumn =
  | { kind: 'annual-group' }
  | { kind: 'standard'; column: EntitlementColumn };

type LeaveTypeTrendPoint = {
  month: string;
  [leaveType: string]: string | number;
};

type LeaveReportTab =
  | 'details'
  | 'by-status'
  | 'by-leave-type'
  | 'by-department'
  | 'by-division'
  | 'by-employee'
  | 'by-branch';

const normalizeLeaveTypeKey = (value?: string | null) =>
  value
    ?.toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'unknown_leave_type';

const stripLeaveWord = (value: string) =>
  value
    .replace(/\bleave\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

const formatPercentage = (value: number) => `${value.toFixed(2)}%`;
const formatLeaveColumnLabel = (value: string) =>
  stripLeaveWord(value) || 'Leave Type';
const formatEmployeeLeaveMetricLabel = (value: string) =>
  `${formatLeaveColumnLabel(value)} (Used / Enti.)`;
const isAnnualLeaveGroupColumn = (
  column: Pick<EntitlementColumn, 'name' | 'code'>
) =>
  (column.code || '').trim().toUpperCase() === 'ALL' ||
  formatLeaveColumnLabel(column.name).toLowerCase() === 'annual';
const isEmergencyLeaveStandaloneColumn = (
  column: Pick<EntitlementColumn, 'name' | 'code'>
) => (column.code || '').trim().toUpperCase() === 'EL';
const formatEmployeeAnnualAlUsedDays = (metric?: EmployeeLeaveMetric | null) => {
  if (!metric) {
    return '-';
  }

  return String(Math.max(Number(metric.usedDays || 0) - Number(metric.ellUsedDays || 0), 0));
};
const formatEmployeeAnnualEllUsedDays = (metric?: EmployeeLeaveMetric | null) =>
  metric ? String(metric.ellUsedDays) : '-';
const formatEmployeeAnnualTotal = (annualMetric?: EmployeeLeaveMetric | null) => {
  if (!annualMetric) {
    return '-';
  }

  if (annualMetric.display) {
    return annualMetric.display;
  }

  const totalUsedDays =
    Number(annualMetric.usedDays || 0) + Number(annualMetric.ellUsedDays || 0);
  const entitledDays = Number(annualMetric.entitledDays || 0);

  return entitledDays > 0 ? `${totalUsedDays}/${entitledDays}` : String(totalUsedDays);
};

const getVisiblePageNumbers = (currentPage: number, totalPages: number) =>
  Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
    if (totalPages <= 5) {
      return i + 1;
    }

    if (currentPage <= 3) {
      return i + 1;
    }

    if (currentPage >= totalPages - 2) {
      return totalPages - 4 + i;
    }

    return currentPage - 2 + i;
  });

const buildDynamicColumnWidths = (rows: Record<string, unknown>[]) => {
  const headers = rows.flatMap((row) => Object.keys(row));

  return Array.from(new Set(headers)).map((header) => {
    const width = rows.reduce((maxWidth, row) => {
      const cellValue = row[header];
      const cellLength = String(cellValue ?? '').length;
      return Math.max(maxWidth, cellLength, header.length);
    }, 10);

    return { wch: Math.min(Math.max(width + 2, 12), 28) };
  });
};

const appendWorksheet = (
  workbook: XLSX.WorkBook,
  name: string,
  rows: Record<string, unknown>[]
) => {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = buildDynamicColumnWidths(rows);
  XLSX.utils.book_append_sheet(workbook, worksheet, name.slice(0, 31));
};

const getLeaveMetricFromCategory = (
  category?: EmployeeManagementLeaveCategoryItem | null
): EmployeeLeaveMetric | null => {
  if (!category?.leave_type_name && !category?.leave_type_code) {
    return null;
  }

  return {
    leaveTypeName: category.leave_type_name || category.leave_type_code || 'Unknown',
    leaveTypeCode: category.leave_type_code,
    usedDays: Number(category.used_days || 0),
    ellUsedDays: Number(category.ell_used_days || 0),
    balanceDays: Number(category.balance_days || 0),
    entitledDays: Number(category.entitled_days || 0),
    display: category.display || null,
  };
};

const extractEmployeeLeaveMetrics = (
  employee: EmployeeManagementEmployeeItem
): Record<string, EmployeeLeaveMetric> => {
  const metrics: Record<string, EmployeeLeaveMetric> = {};
  const summaryItems = employee.leave_summary?.items;

  if (Array.isArray(summaryItems) && summaryItems.length > 0) {
    summaryItems.forEach((category) => {
      const metric = getLeaveMetricFromCategory(category);

      if (!metric) {
        return;
      }

      metrics[normalizeLeaveTypeKey(metric.leaveTypeName || metric.leaveTypeCode)] = metric;
    });

    return metrics;
  }

  const summaryByCode = employee.leave_summary?.by_code;

  if (summaryByCode) {
    Object.values(summaryByCode).forEach((category) => {
      const metric = getLeaveMetricFromCategory(category);

      if (!metric) {
        return;
      }

      metrics[normalizeLeaveTypeKey(metric.leaveTypeName || metric.leaveTypeCode)] = metric;
    });

    return metrics;
  }

  const legacySummary = employee.leave_summary as
    | Record<string, EmployeeManagementLeaveCategoryItem | number | undefined>
    | undefined;

  Object.values(legacySummary || {}).forEach((category) => {
    if (!category || typeof category !== 'object' || !('leave_type_code' in category || 'leave_type_name' in category)) {
      return;
    }

    const metric = getLeaveMetricFromCategory(category as EmployeeManagementLeaveCategoryItem);

    if (!metric) {
      return;
    }

    metrics[normalizeLeaveTypeKey(metric.leaveTypeName || metric.leaveTypeCode)] = metric;
  });

  return metrics;
};

const createEmptyBreakdown = (): GroupBreakdown => ({
  applications: 0,
  totalDays: 0,
  entitlementCounts: {},
});

const updateBreakdownMap = (
  map: Map<string, GroupBreakdown>,
  groupKey: string,
  leaveTypeKey: string,
  totalDays: number
) => {
  const current = map.get(groupKey) || createEmptyBreakdown();
  current.applications += 1;
  current.totalDays += Number(totalDays || 0);
  current.entitlementCounts[leaveTypeKey] =
    (current.entitlementCounts[leaveTypeKey] || 0) + 1;
  map.set(groupKey, current);
};

const getApplicableEntitlementColumns = <
  T extends { entitlementCounts: Record<string, number> },
>(
  columns: EntitlementColumn[],
  rows: T[]
) =>
  columns.filter((column) =>
    rows.some((row) => Number(row.entitlementCounts[column.key] || 0) > 0)
  );

export default function LeaveManagementReportPage() {
  // Stores
  const {
    reportData,
    loading,
    error,
    fetchMonthlyLeaveReport,
    clearReport,
  } = useLeaveReportStore();

  const { branches, getAllBranches } = useBranchStore();
  const { departments, getAllDepartments } = useDepartmentStore();
  const { divisions, getAllDivisions } = useDivisionStore();

  // Filter states
  const currentDate = new Date();
  const [selectedYear, setSelectedYear] = useState<number>(currentDate.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(currentDate.getMonth() + 1);
  const [selectedBranchId, setSelectedBranchId] = useState<string>('');
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string>('');
  const [selectedDivisionId, setSelectedDivisionId] = useState<string>('');
  const [selectedStatusId, setSelectedStatusId] = useState<string>('');

  // Search and pagination
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusCurrentPage, setStatusCurrentPage] = useState(1);
  const [statusPageSize, setStatusPageSize] = useState(10);
  const [leaveTypeCurrentPage, setLeaveTypeCurrentPage] = useState(1);
  const [leaveTypePageSize, setLeaveTypePageSize] = useState(10);
  const [employeeCurrentPage, setEmployeeCurrentPage] = useState(1);
  const [employeePageSize, setEmployeePageSize] = useState(10);
  const [employeeSearchTerm, setEmployeeSearchTerm] = useState('');
  const [departmentSearchTerm, setDepartmentSearchTerm] = useState('');
  const [departmentCurrentPage, setDepartmentCurrentPage] = useState(1);
  const [departmentPageSize, setDepartmentPageSize] = useState(10);
  const [divisionSearchTerm, setDivisionSearchTerm] = useState('');
  const [divisionCurrentPage, setDivisionCurrentPage] = useState(1);
  const [divisionPageSize, setDivisionPageSize] = useState(10);
  const [branchSearchTerm, setBranchSearchTerm] = useState('');
  const [branchCurrentPage, setBranchCurrentPage] = useState(1);
  const [branchPageSize, setBranchPageSize] = useState(10);
  const [showColumnPanel, setShowColumnPanel] = useState(false);
  const [showStatusColumnPanel, setShowStatusColumnPanel] = useState(false);
  const [showEmployeeColumnPanel, setShowEmployeeColumnPanel] = useState(false);
  const [showDepartmentColumnPanel, setShowDepartmentColumnPanel] = useState(false);
  const [showDivisionColumnPanel, setShowDivisionColumnPanel] = useState(false);
  const [showBranchColumnPanel, setShowBranchColumnPanel] = useState(false);
  const [exportingWorkbook, setExportingWorkbook] = useState(false);
  const [activeTab, setActiveTab] = useState<LeaveReportTab>('details');
  const [isDetailsTableDragging, setIsDetailsTableDragging] = useState(false);
  const [isEmployeeTableDragging, setIsEmployeeTableDragging] = useState(false);
  const [isStatusTableDragging, setIsStatusTableDragging] = useState(false);
  const columnRef = useRef<HTMLDivElement>(null);
  const statusColumnRef = useRef<HTMLDivElement>(null);
  const employeeColumnRef = useRef<HTMLDivElement>(null);
  const departmentColumnRef = useRef<HTMLDivElement>(null);
  const divisionColumnRef = useRef<HTMLDivElement>(null);
  const branchColumnRef = useRef<HTMLDivElement>(null);
  const detailsHeaderScrollRef = useRef<HTMLDivElement>(null);
  const detailsBodyScrollRef = useRef<HTMLDivElement>(null);
  const detailsScrollSyncSourceRef = useRef<'header' | 'body' | null>(null);
  const detailsTableDragStateRef = useRef({
    isDragging: false,
    startX: 0,
    scrollLeft: 0,
  });
  const employeeHeaderScrollRef = useRef<HTMLDivElement>(null);
  const employeeBodyScrollRef = useRef<HTMLDivElement>(null);
  const employeeScrollSyncSourceRef = useRef<'header' | 'body' | null>(null);
  const employeeTableDragStateRef = useRef({
    isDragging: false,
    startX: 0,
    scrollLeft: 0,
  });
  const statusTableScrollRef = useRef<HTMLDivElement>(null);
  const statusTableDragStateRef = useRef({
    isDragging: false,
    startX: 0,
    scrollLeft: 0,
  });
  const [visibleColumns, setVisibleColumns] = useState({
    department: true,
    division: true,
    leaveType: true,
    duration: true,
    leaveDuration: true,
    status: true,
    applied: true,
    approvedBy: true,
  });
  const [visibleEmployeeColumns, setVisibleEmployeeColumns] = useState({
    employeeNo: true,
    employeeName: true,
    department: true,
    division: true,
  });
  const [visibleStatusColumns, setVisibleStatusColumns] = useState({
    status: true,
    applications: true,
    totalDays: true,
  });
  const [hiddenStatusEntitlementColumns, setHiddenStatusEntitlementColumns] = useState<
    Record<string, boolean>
  >({});
  const [hiddenEmployeeEntitlementColumns, setHiddenEmployeeEntitlementColumns] = useState<
    Record<string, boolean>
  >({});
  const [visibleDepartmentColumns, setVisibleDepartmentColumns] = useState({
    department: true,
    applications: true,
    totalDays: true,
  });
  const [hiddenDepartmentEntitlementColumns, setHiddenDepartmentEntitlementColumns] =
    useState<Record<string, boolean>>({});
  const [visibleDivisionColumns, setVisibleDivisionColumns] = useState({
    division: true,
    applications: true,
    totalDays: true,
  });
  const [hiddenDivisionEntitlementColumns, setHiddenDivisionEntitlementColumns] =
    useState<Record<string, boolean>>({});
  const [visibleBranchColumns, setVisibleBranchColumns] = useState({
    branch: true,
    applications: true,
    totalDays: true,
  });
  const [employeeDirectoryRows, setEmployeeDirectoryRows] = useState<
    EmployeeManagementEmployeeItem[]
  >([]);
  const [employeeLeaveMetrics, setEmployeeLeaveMetrics] = useState<
    Record<number, Record<string, EmployeeLeaveMetric>>
  >({});
  const [employeeLeaveMetricsLoading, setEmployeeLeaveMetricsLoading] = useState(false);
  const [leaveTypeTrendMonths, setLeaveTypeTrendMonths] = useState<LeaveTypeTrendMonthItem[]>([]);
  const [leaveTypeTrendLoading, setLeaveTypeTrendLoading] = useState(false);

  // Popover states
  const [branchPopoverOpen, setBranchPopoverOpen] = useState(false);
  const [departmentPopoverOpen, setDepartmentPopoverOpen] = useState(false);
  const [divisionPopoverOpen, setDivisionPopoverOpen] = useState(false);

  // Fetch branches, departments, and divisions on mount
  useEffect(() => {
    getAllBranches();
    getAllDepartments();
    getAllDivisions();
  }, [getAllBranches, getAllDepartments, getAllDivisions]);

  // Clear report when filters change significantly
  useEffect(() => {
    clearReport();
  }, [selectedBranchId, clearReport]);

  useEffect(() => {
    if (selectedBranchId !== '0' && activeTab === 'by-branch') {
      setActiveTab('details');
    }
  }, [activeTab, selectedBranchId]);

  useEffect(() => {
    setShowColumnPanel(false);
    setShowStatusColumnPanel(false);
    setShowEmployeeColumnPanel(false);
    setShowDepartmentColumnPanel(false);
    setShowDivisionColumnPanel(false);
    setShowBranchColumnPanel(false);
  }, [activeTab]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        columnRef.current &&
        event.target instanceof Node &&
        !columnRef.current.contains(event.target)
      ) {
        setShowColumnPanel(false);
      }

      if (
        statusColumnRef.current &&
        event.target instanceof Node &&
        !statusColumnRef.current.contains(event.target)
      ) {
        setShowStatusColumnPanel(false);
      }

      if (
        employeeColumnRef.current &&
        event.target instanceof Node &&
        !employeeColumnRef.current.contains(event.target)
      ) {
        setShowEmployeeColumnPanel(false);
      }

      if (
        departmentColumnRef.current &&
        event.target instanceof Node &&
        !departmentColumnRef.current.contains(event.target)
      ) {
        setShowDepartmentColumnPanel(false);
      }

      if (
        divisionColumnRef.current &&
        event.target instanceof Node &&
        !divisionColumnRef.current.contains(event.target)
      ) {
        setShowDivisionColumnPanel(false);
      }

      if (
        branchColumnRef.current &&
        event.target instanceof Node &&
        !branchColumnRef.current.contains(event.target)
      ) {
        setShowBranchColumnPanel(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      const detailsContainer = detailsBodyScrollRef.current;
      const employeeContainer = employeeBodyScrollRef.current;
      const container = statusTableScrollRef.current;

      if (detailsContainer && detailsTableDragStateRef.current.isDragging) {
        const deltaX = event.clientX - detailsTableDragStateRef.current.startX;
        syncDetailsHorizontalScroll(detailsTableDragStateRef.current.scrollLeft - deltaX);
      }

      if (employeeContainer && employeeTableDragStateRef.current.isDragging) {
        const deltaX = event.clientX - employeeTableDragStateRef.current.startX;
        syncEmployeeHorizontalScroll(employeeTableDragStateRef.current.scrollLeft - deltaX);
      }

      if (container && statusTableDragStateRef.current.isDragging) {
        const deltaX = event.clientX - statusTableDragStateRef.current.startX;
        container.scrollLeft = statusTableDragStateRef.current.scrollLeft - deltaX;
      }
    };

    const handleTouchMove = (event: TouchEvent) => {
      const detailsContainer = detailsBodyScrollRef.current;
      const employeeContainer = employeeBodyScrollRef.current;
      const container = statusTableScrollRef.current;

      if (detailsContainer && detailsTableDragStateRef.current.isDragging && event.touches.length === 1) {
        const deltaX = event.touches[0].clientX - detailsTableDragStateRef.current.startX;
        syncDetailsHorizontalScroll(detailsTableDragStateRef.current.scrollLeft - deltaX);
        event.preventDefault();
      }

      if (employeeContainer && employeeTableDragStateRef.current.isDragging && event.touches.length === 1) {
        const deltaX = event.touches[0].clientX - employeeTableDragStateRef.current.startX;
        syncEmployeeHorizontalScroll(employeeTableDragStateRef.current.scrollLeft - deltaX);
        event.preventDefault();
      }

      if (container && statusTableDragStateRef.current.isDragging && event.touches.length === 1) {
        const deltaX = event.touches[0].clientX - statusTableDragStateRef.current.startX;
        container.scrollLeft = statusTableDragStateRef.current.scrollLeft - deltaX;
        event.preventDefault();
      }
    };

    const stopDrag = () => {
      detailsTableDragStateRef.current.isDragging = false;
      setIsDetailsTableDragging(false);
      employeeTableDragStateRef.current.isDragging = false;
      setIsEmployeeTableDragging(false);
      statusTableDragStateRef.current.isDragging = false;
      setIsStatusTableDragging(false);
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

  const startStatusTableDrag = (clientX: number) => {
    const container = statusTableScrollRef.current;

    if (!container) {
      return;
    }

    statusTableDragStateRef.current = {
      isDragging: true,
      startX: clientX,
      scrollLeft: container.scrollLeft,
    };

    setIsStatusTableDragging(true);
    document.body.style.cursor = 'grabbing';
    document.body.style.userSelect = 'none';
  };

  const handleStatusTableMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.button !== 0 || isInteractiveDragTarget(event.target)) {
      return;
    }

    event.preventDefault();
    startStatusTableDrag(event.clientX);
  };

  const handleStatusTableTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (isInteractiveDragTarget(event.target) || event.touches.length !== 1) {
      return;
    }

    startStatusTableDrag(event.touches[0].clientX);
  };

  const syncDetailsHorizontalScroll = (scrollLeft: number) => {
    if (detailsBodyScrollRef.current) {
      detailsBodyScrollRef.current.scrollLeft = scrollLeft;
    }

    if (detailsHeaderScrollRef.current) {
      detailsHeaderScrollRef.current.scrollLeft = scrollLeft;
    }
  };

  const startDetailsTableDrag = (clientX: number) => {
    const container = detailsBodyScrollRef.current;

    if (!container) {
      return;
    }

    detailsTableDragStateRef.current = {
      isDragging: true,
      startX: clientX,
      scrollLeft: container.scrollLeft,
    };

    setIsDetailsTableDragging(true);
    document.body.style.cursor = 'grabbing';
    document.body.style.userSelect = 'none';
  };

  const handleDetailsTableMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.button !== 0 || isInteractiveDragTarget(event.target)) {
      return;
    }

    event.preventDefault();
    startDetailsTableDrag(event.clientX);
  };

  const handleDetailsTableTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (isInteractiveDragTarget(event.target) || event.touches.length !== 1) {
      return;
    }

    startDetailsTableDrag(event.touches[0].clientX);
  };

  const syncEmployeeHorizontalScroll = (scrollLeft: number) => {
    if (employeeBodyScrollRef.current) {
      employeeBodyScrollRef.current.scrollLeft = scrollLeft;
    }

    if (employeeHeaderScrollRef.current) {
      employeeHeaderScrollRef.current.scrollLeft = scrollLeft;
    }
  };

  const startEmployeeTableDrag = (clientX: number) => {
    const container = employeeBodyScrollRef.current;

    if (!container) {
      return;
    }

    employeeTableDragStateRef.current = {
      isDragging: true,
      startX: clientX,
      scrollLeft: container.scrollLeft,
    };

    setIsEmployeeTableDragging(true);
    document.body.style.cursor = 'grabbing';
    document.body.style.userSelect = 'none';
  };

  const handleEmployeeTableMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.button !== 0 || isInteractiveDragTarget(event.target)) {
      return;
    }

    event.preventDefault();
    startEmployeeTableDrag(event.clientX);
  };

  const handleEmployeeTableTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (isInteractiveDragTarget(event.target) || event.touches.length !== 1) {
      return;
    }

    startEmployeeTableDrag(event.touches[0].clientX);
  };

  const syncEmployeeTableScroll = (source: 'header' | 'body') => {
    const sourceElement =
      source === 'header'
        ? employeeHeaderScrollRef.current
        : employeeBodyScrollRef.current;
    const targetElement =
      source === 'header'
        ? employeeBodyScrollRef.current
        : employeeHeaderScrollRef.current;

    if (!sourceElement || !targetElement) {
      return;
    }

    if (
      employeeScrollSyncSourceRef.current &&
      employeeScrollSyncSourceRef.current !== source
    ) {
      return;
    }

    employeeScrollSyncSourceRef.current = source;
    targetElement.scrollLeft = sourceElement.scrollLeft;

    window.requestAnimationFrame(() => {
      if (employeeScrollSyncSourceRef.current === source) {
        employeeScrollSyncSourceRef.current = null;
      }
    });
  };

  const syncDetailsTableScroll = (source: 'header' | 'body') => {
    const sourceElement =
      source === 'header'
        ? detailsHeaderScrollRef.current
        : detailsBodyScrollRef.current;
    const targetElement =
      source === 'header'
        ? detailsBodyScrollRef.current
        : detailsHeaderScrollRef.current;

    if (!sourceElement || !targetElement) {
      return;
    }

    if (
      detailsScrollSyncSourceRef.current &&
      detailsScrollSyncSourceRef.current !== source
    ) {
      return;
    }

    detailsScrollSyncSourceRef.current = source;
    targetElement.scrollLeft = sourceElement.scrollLeft;

    window.requestAnimationFrame(() => {
      if (detailsScrollSyncSourceRef.current === source) {
        detailsScrollSyncSourceRef.current = null;
      }
    });
  };

  const endStatusTableDrag = () => {
    detailsTableDragStateRef.current.isDragging = false;
    setIsDetailsTableDragging(false);
    employeeTableDragStateRef.current.isDragging = false;
    setIsEmployeeTableDragging(false);
    statusTableDragStateRef.current.isDragging = false;
    setIsStatusTableDragging(false);
    document.body.style.removeProperty('cursor');
    document.body.style.removeProperty('user-select');
  };

  useEffect(() => {
    if (!reportData || !selectedBranchId) {
      setLeaveTypeTrendMonths([]);
      setLeaveTypeTrendLoading(false);
      return;
    }

    let ignore = false;

    const loadLeaveTypeTrend = async () => {
      setLeaveTypeTrendLoading(true);

      try {
        const response = await getLeaveTypeTrendReport({
          year: selectedYear,
          branch_id: Number(selectedBranchId),
          department_id: selectedDepartmentId ? Number(selectedDepartmentId) : undefined,
          division_id: selectedDivisionId ? Number(selectedDivisionId) : undefined,
          status_id: selectedStatusId ? Number(selectedStatusId) : undefined,
        });

        if (!ignore && response.ok && response.data?.success && response.data.data) {
          setLeaveTypeTrendMonths(response.data.data.months || []);
          return;
        }

        if (!ignore) {
          setLeaveTypeTrendMonths([]);
        }
      } catch (trendError) {
        if (!ignore) {
          setLeaveTypeTrendMonths([]);
        }

        console.error('Failed to load leave type trend', trendError);
      } finally {
        if (!ignore) {
          setLeaveTypeTrendLoading(false);
        }
      }
    };

    loadLeaveTypeTrend();

    return () => {
      ignore = true;
    };
  }, [
    reportData,
    selectedBranchId,
    selectedDepartmentId,
    selectedDivisionId,
    selectedStatusId,
    selectedYear,
  ]);

  // Handle generate report
  // FIX: Changed parseInt(selectedDepartmentId) and parseInt(selectedDivisionId) 
  // to use ternary operator to return undefined when empty string
  // parseInt('') returns NaN which causes the filter to not work
  const handleGenerateReport = async () => {
    if (!selectedBranchId) {
      toast.error('Please select a branch');
      return;
    }

    await fetchMonthlyLeaveReport({
      year: selectedYear,
      month: selectedMonth,
      branch_id: parseInt(selectedBranchId),
      department_id: selectedDepartmentId ? parseInt(selectedDepartmentId) : undefined,
      division_id: selectedDivisionId ? parseInt(selectedDivisionId) : undefined,
      status_id: selectedStatusId ? parseInt(selectedStatusId) : undefined,
    });

    setCurrentPage(1);
    setStatusCurrentPage(1);
    setLeaveTypeCurrentPage(1);
    setEmployeeCurrentPage(1);
    setDepartmentCurrentPage(1);
    setDivisionCurrentPage(1);
    setBranchCurrentPage(1);
  };

  const handleExport = async () => {
    if (!reportData) {
      toast.error('Please generate the report before exporting');
      return;
    }

    if (!selectedBranchId) {
      toast.error('Please select a branch');
      return;
    }

    setExportingWorkbook(true);

    try {
      const workbook = XLSX.utils.book_new();
      const detailsRows = filteredDetails.map((item) => ({
        'Employee No': item.employee_no,
        'Employee Name': item.employee_name,
        Department: item.department_name || '-',
        Division: item.division_name || '-',
        'Leave Type': item.leave_type,
        'Start Date': formatDate(item.start_date),
        'End Date': formatDate(item.end_date),
        'Leave Duration': `${item.total_days} Days (${formatDayType(item.day_type)})`,
        Status: item.status,
        Applied: formatDateTime(item.applied_at),
        'Approved By': item.approved_by_name || '-',
        'Approved At': formatDateTime(item.approved_at),
      }));

      const statusSheetRows = statusRows.map((item) => {
        const row: Record<string, unknown> = {
          Status: item.status,
          Applications: item.count,
          'Total Days': item.total_days,
        };

        statusEntitlementColumns.forEach((column) => {
          row[formatLeaveColumnLabel(column.name)] =
            item.entitlementCounts[column.key] || 0;
        });

        return row;
      });

      const leaveTypeSheetRows = leaveTypeRows.map((item) => ({
        Type: stripLeaveWord(item.leave_type) || item.leave_type,
        Applications: item.count,
        'Total Days': item.total_days,
        Percentage: formatPercentage(item.percentage),
      }));
      const leaveTypeTrendSheetRows = leaveTypeChartData.map((item) => {
        const row: Record<string, unknown> = {
          Month: item.month,
        };

        leaveTypeTrendLines.forEach((leaveTypeName) => {
          row[leaveTypeName] = item[leaveTypeName] || 0;
        });

        return row;
      });

      const departmentSheetRows = departmentRows.map((item) => {
        const row: Record<string, unknown> = {
          Department: item.department_name || 'Unassigned',
          Applications: item.count,
          'Total Days': item.total_days,
        };

        departmentEntitlementColumns.forEach((column) => {
          row[formatLeaveColumnLabel(column.name)] =
            item.entitlementCounts[column.key] || 0;
        });

        return row;
      });

      const divisionSheetRows = divisionRows.map((item) => {
        const row: Record<string, unknown> = {
          Division: item.division_name || 'Unassigned',
          Applications: item.count,
          'Total Days': item.total_days,
        };

        divisionEntitlementColumns.forEach((column) => {
          row[formatLeaveColumnLabel(column.name)] =
            item.entitlementCounts[column.key] || 0;
        });

        return row;
      });

      const employeeSheetRows = employeeRows.map((item) => {
        const row: Record<string, unknown> = {
          'Employee No': item.employee_no,
          'Employee Name': item.employee_name,
          Department: item.department_name || '-',
          Division: item.division_name || '-',
        };

        entitlementColumns.forEach((column) => {
          const metric = item.leaveMetrics[column.key];
          row[formatEmployeeLeaveMetricLabel(column.name)] = metric
            ? metric.display || `${metric.usedDays}/${metric.entitledDays}`
            : '-';
        });

        return row;
      });
      const branchSheetRows = branchRows.map((item) => ({
        Branch: item.branch_name || 'Unassigned',
        Applications: item.count,
        'Total Days': item.total_days,
      }));

      const exportConfig: Record<
        LeaveReportTab,
        {
          fileSuffix: string;
          sheets: Array<{
            sheetName: string;
            rows: Record<string, unknown>[];
          }>;
        }
      > = {
        details: {
          fileSuffix: 'leave-details',
          sheets: [{ sheetName: 'Leave Details', rows: detailsRows }],
        },
        'by-status': {
          fileSuffix: 'by-status',
          sheets: [{ sheetName: 'By Status', rows: statusSheetRows }],
        },
        'by-leave-type': {
          fileSuffix: 'by-leave-type',
          sheets: [
            { sheetName: 'By Leave Type', rows: leaveTypeSheetRows },
            {
              sheetName: 'Leave Type Trend',
              rows: leaveTypeTrendSheetRows,
            },
          ],
        },
        'by-department': {
          fileSuffix: 'by-department',
          sheets: [{ sheetName: 'By Department', rows: departmentSheetRows }],
        },
        'by-division': {
          fileSuffix: 'by-division',
          sheets: [{ sheetName: 'By Division', rows: divisionSheetRows }],
        },
        'by-employee': {
          fileSuffix: 'by-employee',
          sheets: [{ sheetName: 'By Employee', rows: employeeSheetRows }],
        },
        'by-branch': {
          fileSuffix: 'by-branch',
          sheets: [{ sheetName: 'By Branch', rows: branchSheetRows }],
        },
      };

      const activeExport = exportConfig[activeTab];

      const availableSheets = activeExport.sheets.filter((sheet) => sheet.rows.length > 0);

      if (availableSheets.length === 0) {
        toast.error('No data available to export for the selected tab');
        return;
      }

      availableSheets.forEach((sheet) => {
        appendWorksheet(workbook, sheet.sheetName, sheet.rows);
      });

      XLSX.writeFile(
        workbook,
        `Leave_Report_${activeExport.fileSuffix}_${selectedYear}_${String(selectedMonth).padStart(2, '0')}.xlsx`,
        { compression: true }
      );

      toast.success('Report exported successfully');
    } catch (exportError) {
      toast.error(
        exportError instanceof Error
          ? exportError.message
          : 'Failed to export report'
      );
    } finally {
      setExportingWorkbook(false);
    }
  };

  // Filter details by search term
  const filteredDetails = useMemo(() => {
    if (!reportData?.details) return [];

    return reportData.details.filter((item) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        item.employee_name.toLowerCase().includes(searchLower) ||
        item.employee_no.toLowerCase().includes(searchLower) ||
        item.leave_type.toLowerCase().includes(searchLower) ||
        item.status.toLowerCase().includes(searchLower) ||
        (item.department_name && item.department_name.toLowerCase().includes(searchLower)) ||
        (item.division_name && item.division_name.toLowerCase().includes(searchLower))
      );
    });
  }, [reportData?.details, searchTerm]);

  const applicationEmployeeCount = useMemo(() => {
    if (!reportData?.details) {
      return 0;
    }

    return new Set(
      reportData.details.map((item) => item.employee_id || item.employee_no)
    ).size;
  }, [reportData?.details]);

  // Pagination
  const totalPages = Math.ceil(filteredDetails.length / pageSize);
  const paginatedDetails = filteredDetails.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  useEffect(() => {
    if (!reportData) {
      setEmployeeDirectoryRows([]);
      setEmployeeLeaveMetrics({});
      setEmployeeLeaveMetricsLoading(false);
      return;
    }

    let ignore = false;

    const loadEmployeeLeaveMetrics = async () => {
      setEmployeeLeaveMetricsLoading(true);
      setEmployeeDirectoryRows([]);
      setEmployeeLeaveMetrics({});

      try {
        const fetchedEmployees: EmployeeManagementEmployeeItem[] = [];
        const metricsByEmployee: Record<number, Record<string, EmployeeLeaveMetric>> = {};
        let page = 1;
        let totalPages = 1;

        do {
          const response = await getEmployeeManagementReport({
            branch_id: selectedBranchId === '0' ? undefined : Number(selectedBranchId),
            department_id: selectedDepartmentId ? Number(selectedDepartmentId) : undefined,
            division_id: selectedDivisionId ? Number(selectedDivisionId) : undefined,
            employee_status: 'all',
            leave_year: selectedYear,
            page,
            limit: 5000,
          });

          if (!response.ok || !response.data?.success || !response.data.data) {
            break;
          }

          const employeeReport = response.data.data;
          totalPages = employeeReport.pagination.total_pages || 1;

          employeeReport.employees.forEach((employee) => {
            fetchedEmployees.push(employee);
            metricsByEmployee[employee.id] = extractEmployeeLeaveMetrics(employee);
          });

          page += 1;
        } while (page <= totalPages);

        if (!ignore) {
          setEmployeeDirectoryRows(fetchedEmployees);
          setEmployeeLeaveMetrics(metricsByEmployee);
        }
      } catch (loadError) {
        if (!ignore) {
          setEmployeeDirectoryRows([]);
          setEmployeeLeaveMetrics({});
        }

        console.error('Failed to load employee leave metrics', loadError);
      } finally {
        if (!ignore) {
          setEmployeeLeaveMetricsLoading(false);
        }
      }
    };

    loadEmployeeLeaveMetrics();

    return () => {
      ignore = true;
    };
  }, [reportData, selectedBranchId, selectedDepartmentId, selectedDivisionId, selectedYear]);

  const entitlementColumns = useMemo<EntitlementColumn[]>(() => {
    const columns = new Map<string, EntitlementColumn>();

    reportData?.summary.by_leave_type.forEach((item) => {
      const key = normalizeLeaveTypeKey(item.leave_type || item.leave_type_code);
      columns.set(key, {
        key,
        name: item.leave_type,
        code: item.leave_type_code,
      });
    });

    reportData?.details.forEach((item) => {
      const key = normalizeLeaveTypeKey(item.leave_type || item.leave_type_code);

      if (!columns.has(key)) {
        columns.set(key, {
          key,
          name: item.leave_type || item.leave_type_code || 'Unknown Leave Type',
          code: item.leave_type_code,
        });
      }
    });

    Object.values(employeeLeaveMetrics).forEach((metrics) => {
      Object.entries(metrics).forEach(([key, metric]) => {
        if (!columns.has(key)) {
          columns.set(key, {
            key,
            name: metric.leaveTypeName,
            code: metric.leaveTypeCode,
          });
        }
      });
    });

    return Array.from(columns.values());
  }, [employeeLeaveMetrics, reportData?.details, reportData?.summary.by_leave_type]);

  const breakdownMaps = useMemo(() => {
    const byStatus = new Map<string, GroupBreakdown>();
    const byDepartment = new Map<string, GroupBreakdown>();
    const byDivision = new Map<string, GroupBreakdown>();
    const byBranch = new Map<string, GroupBreakdown>();

    for (const item of reportData?.details || []) {
      const leaveTypeKey = normalizeLeaveTypeKey(item.leave_type || item.leave_type_code);
      const statusKey = item.status_id?.toString() || item.status_code || item.status;
      const departmentKey =
        item.department_id !== null && item.department_id !== undefined
          ? item.department_id.toString()
          : item.department_name || 'unassigned_department';
      const divisionKey =
        item.division_id !== null && item.division_id !== undefined
          ? item.division_id.toString()
          : item.division_name || 'unassigned_division';
      const branchKey = reportData?.branch.id?.toString() || reportData?.branch.name || 'branch';

      updateBreakdownMap(byStatus, statusKey, leaveTypeKey, item.total_days);
      updateBreakdownMap(byDepartment, departmentKey, leaveTypeKey, item.total_days);
      updateBreakdownMap(byDivision, divisionKey, leaveTypeKey, item.total_days);
      updateBreakdownMap(byBranch, branchKey, leaveTypeKey, item.total_days);
    }

    return {
      byStatus,
      byDepartment,
      byDivision,
      byBranch,
    };
  }, [reportData]);

  const statusRows = useMemo(() => {
    return (reportData?.summary.by_status || []).map((item) => {
      const breakdown =
        breakdownMaps.byStatus.get(item.status_id.toString()) ||
        breakdownMaps.byStatus.get(item.status_code) ||
        createEmptyBreakdown();

      return {
        ...item,
        entitlementCounts: breakdown.entitlementCounts,
      };
    });
  }, [breakdownMaps.byStatus, reportData?.summary.by_status]);

  const departmentRows = useMemo(() => {
    return (reportData?.summary.by_department || []).map((item, index) => {
      const breakdown =
        breakdownMaps.byDepartment.get(
          item.department_id !== null && item.department_id !== undefined
            ? item.department_id.toString()
            : item.department_name || `department-${index}`
        ) || createEmptyBreakdown();

      return {
        ...item,
        entitlementCounts: breakdown.entitlementCounts,
      };
    });
  }, [breakdownMaps.byDepartment, reportData?.summary.by_department]);

  const filteredDepartmentRows = useMemo(() => {
    if (!departmentSearchTerm.trim()) {
      return departmentRows;
    }

    const searchLower = departmentSearchTerm.toLowerCase();

    return departmentRows.filter((item) =>
      (item.department_name || 'unassigned').toLowerCase().includes(searchLower)
    );
  }, [departmentRows, departmentSearchTerm]);

  const divisionRows = useMemo(() => {
    return (reportData?.summary.by_division || []).map((item, index) => {
      const breakdown =
        breakdownMaps.byDivision.get(
          item.division_id !== null && item.division_id !== undefined
            ? item.division_id.toString()
            : item.division_name || `division-${index}`
        ) || createEmptyBreakdown();

      return {
        ...item,
        entitlementCounts: breakdown.entitlementCounts,
      };
    });
  }, [breakdownMaps.byDivision, reportData?.summary.by_division]);

  const filteredDivisionRows = useMemo(() => {
    if (!divisionSearchTerm.trim()) {
      return divisionRows;
    }

    const searchLower = divisionSearchTerm.toLowerCase();

    return divisionRows.filter((item) =>
      (item.division_name || 'unassigned').toLowerCase().includes(searchLower)
    );
  }, [divisionRows, divisionSearchTerm]);

  const statusEntitlementColumns = useMemo(
    () => getApplicableEntitlementColumns(entitlementColumns, statusRows),
    [entitlementColumns, statusRows]
  );

  const departmentEntitlementColumns = useMemo(
    () => getApplicableEntitlementColumns(entitlementColumns, departmentRows),
    [departmentRows, entitlementColumns]
  );

  const divisionEntitlementColumns = useMemo(
    () => getApplicableEntitlementColumns(entitlementColumns, divisionRows),
    [divisionRows, entitlementColumns]
  );

  const branchRows = useMemo(() => {
    return (reportData?.summary.by_branch || []).map((item, index) => {
      const breakdown =
        breakdownMaps.byBranch.get(
          item.branch_id !== null && item.branch_id !== undefined
            ? item.branch_id.toString()
            : item.branch_name || `branch-${index}`
        ) || createEmptyBreakdown();

      return {
        ...item,
        entitlementCounts: breakdown.entitlementCounts,
      };
    });
  }, [breakdownMaps.byBranch, reportData?.summary.by_branch]);

  const filteredBranchRows = useMemo(() => {
    if (!branchSearchTerm.trim()) {
      return branchRows;
    }

    const searchLower = branchSearchTerm.toLowerCase();

    return branchRows.filter((item) =>
      (item.branch_name || 'unassigned').toLowerCase().includes(searchLower)
    );
  }, [branchRows, branchSearchTerm]);

  const leaveTypeRows = useMemo(() => {
    const balanceTotals = entitlementColumns.reduce<Record<string, number>>((totals, column) => {
      totals[column.key] = 0;
      return totals;
    }, {});

    Object.values(employeeLeaveMetrics).forEach((employeeMetricsByType) => {
      Object.entries(employeeMetricsByType).forEach(([key, metric]) => {
        balanceTotals[key] = (balanceTotals[key] || 0) + metric.balanceDays;
      });
    });

    const summaryByKey = new Map(
      (reportData?.summary.by_leave_type || []).map((item) => [
        normalizeLeaveTypeKey(item.leave_type || item.leave_type_code),
        item,
      ])
    );

    const detailAggregates = new Map<
      string,
      {
        leave_type_id: number;
        leave_type_code: string;
        leave_type: string;
        count: number;
        total_days: number;
      }
    >();

    (reportData?.details || []).forEach((item) => {
      const key = normalizeLeaveTypeKey(item.leave_type || item.leave_type_code);
      const current = detailAggregates.get(key);

      if (current) {
        current.count += 1;
        current.total_days += Number(item.total_days || 0);
        return;
      }

      detailAggregates.set(key, {
        leave_type_id: item.leave_type_id,
        leave_type_code: item.leave_type_code,
        leave_type: item.leave_type || item.leave_type_code || 'Unknown Leave Type',
        count: 1,
        total_days: Number(item.total_days || 0),
      });
    });

    const orderedKeys = [
      ...new Set([
        ...(reportData?.summary.by_leave_type || []).map((item) =>
          normalizeLeaveTypeKey(item.leave_type || item.leave_type_code)
        ),
        ...Array.from(detailAggregates.keys()),
      ]),
    ];

    const mergedRows = orderedKeys.map((key) => {
      const summaryItem = summaryByKey.get(key);
      const detailItem = detailAggregates.get(key);
      const count = detailItem?.count ?? summaryItem?.count ?? 0;
      const total_days = detailItem?.total_days ?? summaryItem?.total_days ?? 0;

      return {
        ...(summaryItem || {}),
        ...(detailItem || {}),
        key,
        count,
        total_days,
        leave_type:
          detailItem?.leave_type ||
          summaryItem?.leave_type ||
          summaryItem?.leave_type_code ||
          'Unknown Leave Type',
        leave_type_code:
          detailItem?.leave_type_code || summaryItem?.leave_type_code || '',
      };
    });

    const totalApplications = mergedRows.reduce(
      (sum, item) => sum + Number(item.count || 0),
      0
    );

    return mergedRows.map((item) => ({
      ...item,
      percentage:
        totalApplications > 0 ? (Number(item.count || 0) / totalApplications) * 100 : 0,
      availableBalance: balanceTotals[item.key] || 0,
    }));
  }, [employeeLeaveMetrics, entitlementColumns, reportData?.details, reportData?.summary]);

  const leaveTypeApplicationsTotal = useMemo(
    () => leaveTypeRows.reduce((sum, item) => sum + Number(item.count || 0), 0),
    [leaveTypeRows]
  );

  const employeeRows = useMemo(() => {
    const applicationSummaryByEmployee = new Map(
      (reportData?.summary.by_employee || []).map((item) => [item.employee_id, item])
    );
    const directoryByEmployeeId = new Map(
      employeeDirectoryRows.map((employee) => [employee.id, employee])
    );
    const detailEmployeeMap = new Map<
      number,
      {
        employee_id: number;
        employee_no: string;
        employee_name: string;
        department_id: number | null;
        department_code: string | null;
        department_name: string | null;
        division_id: number | null;
        division_code: string | null;
        division_name: string | null;
      }
    >();

    (reportData?.details || []).forEach((item) => {
      if (!detailEmployeeMap.has(item.employee_id)) {
        detailEmployeeMap.set(item.employee_id, {
          employee_id: item.employee_id,
          employee_no: item.employee_no,
          employee_name: item.employee_name,
          department_id: item.department_id ?? null,
          department_code: item.department_code ?? null,
          department_name: item.department_name ?? null,
          division_id: item.division_id ?? null,
          division_code: item.division_code ?? null,
          division_name: item.division_name ?? null,
        });
      }
    });

    return Array.from(applicationSummaryByEmployee.entries()).map(
      ([employeeId, summaryItem]) => {
        const directoryEmployee = directoryByEmployeeId.get(employeeId);
        const detailEmployee = detailEmployeeMap.get(employeeId);

        return {
          employee_id: employeeId,
          employee_no:
            directoryEmployee?.employee_no ||
            detailEmployee?.employee_no ||
            summaryItem.employee_no ||
            '',
          employee_name:
            directoryEmployee?.employee_name ||
            detailEmployee?.employee_name ||
            summaryItem.employee_name ||
            '',
          department_id:
            directoryEmployee?.department_id ??
            detailEmployee?.department_id ??
            null,
          department_code:
            directoryEmployee?.department_code ??
            detailEmployee?.department_code ??
            null,
          department_name:
            directoryEmployee?.department_name ??
            detailEmployee?.department_name ??
            null,
          division_id:
            directoryEmployee?.division_id ??
            detailEmployee?.division_id ??
            null,
          division_code:
            directoryEmployee?.division_code ??
            detailEmployee?.division_code ??
            null,
          division_name:
            directoryEmployee?.division_name ??
            detailEmployee?.division_name ??
            null,
          total_applications: summaryItem?.total_applications ?? 0,
          total_days: summaryItem?.total_days ?? 0,
          leaveMetrics: employeeLeaveMetrics[employeeId] || {},
        };
      }
    );
  }, [
    employeeDirectoryRows,
    employeeLeaveMetrics,
    reportData?.details,
    reportData?.summary.by_employee,
  ]);

  const filteredEmployeeRows = useMemo(() => {
    if (!employeeSearchTerm.trim()) {
      return employeeRows;
    }

    const searchLower = employeeSearchTerm.toLowerCase();

    return employeeRows.filter((item) => {
      return (
        item.employee_name.toLowerCase().includes(searchLower) ||
        item.employee_no.toLowerCase().includes(searchLower) ||
        (item.department_name || '').toLowerCase().includes(searchLower) ||
        (item.division_name || '').toLowerCase().includes(searchLower)
      );
    });
  }, [employeeRows, employeeSearchTerm]);

  const visibleEmployeeEntitlementColumns:any = useMemo(
    () =>
      entitlementColumns.filter((column) => !hiddenEmployeeEntitlementColumns[column.key]),
    [entitlementColumns, hiddenEmployeeEntitlementColumns]
  );

  const visibleEmployeeAnnualEntitlementColumn = useMemo(
    () =>
      visibleEmployeeEntitlementColumns.find((column:any) => isAnnualLeaveGroupColumn(column)) ||
      null,
    [visibleEmployeeEntitlementColumns]
  );

  const employeeEntitlementDisplayColumns = useMemo<EmployeeEntitlementDisplayColumn[]>(() => {
    let annualGroupAdded = false;

    return visibleEmployeeEntitlementColumns.flatMap((column:any) => {
      if (isAnnualLeaveGroupColumn(column)) {
        if (annualGroupAdded) {
          return [];
        }

        annualGroupAdded = true;

        return [{ kind: 'annual-group' as const }];
      }

      if (
        isEmergencyLeaveStandaloneColumn(column) &&
        visibleEmployeeAnnualEntitlementColumn
      ) {
        return [];
      }

      return [{ kind: 'standard' as const, column }];
    });
  }, [visibleEmployeeAnnualEntitlementColumn, visibleEmployeeEntitlementColumns]);

  const hasEmployeeAnnualGroup = employeeEntitlementDisplayColumns.some(
    (entry) => entry.kind === 'annual-group'
  );

  const visibleStatusEntitlementColumns = useMemo(
    () =>
      statusEntitlementColumns.filter((column) => !hiddenStatusEntitlementColumns[column.key]),
    [hiddenStatusEntitlementColumns, statusEntitlementColumns]
  );

  const visibleDepartmentEntitlementColumns = useMemo(
    () =>
      departmentEntitlementColumns.filter(
        (column) => !hiddenDepartmentEntitlementColumns[column.key]
      ),
    [departmentEntitlementColumns, hiddenDepartmentEntitlementColumns]
  );

  const detailsTableColumns = useMemo(
    () => [
      { key: 'no', width: 48, visible: true },
      { key: 'employee', width: 220, visible: true },
      { key: 'department', width: 180, visible: visibleColumns.department },
      { key: 'division', width: 180, visible: visibleColumns.division },
      { key: 'leaveType', width: 180, visible: visibleColumns.leaveType },
      { key: 'duration', width: 150, visible: visibleColumns.duration },
      { key: 'leaveDuration', width: 180, visible: visibleColumns.leaveDuration },
      { key: 'status', width: 180, visible: visibleColumns.status },
      { key: 'applied', width: 180, visible: visibleColumns.applied },
      { key: 'approvedBy', width: 220, visible: visibleColumns.approvedBy },
    ].filter((column) => column.visible),
    [visibleColumns]
  );

  const detailsTableWidth = useMemo(
    () => detailsTableColumns.reduce((total, column) => total + column.width, 0),
    [detailsTableColumns]
  );

  const visibleDivisionEntitlementColumns = useMemo(
    () =>
      divisionEntitlementColumns.filter(
        (column) => !hiddenDivisionEntitlementColumns[column.key]
      ),
    [divisionEntitlementColumns, hiddenDivisionEntitlementColumns]
  );

  const employeeTableColumns = useMemo(
    () => [
      { key: 'employeeNo', width: 140, visible: visibleEmployeeColumns.employeeNo },
      { key: 'employeeName', width: 220, visible: visibleEmployeeColumns.employeeName },
      { key: 'department', width: 180, visible: visibleEmployeeColumns.department },
      { key: 'division', width: 180, visible: visibleEmployeeColumns.division },
      ...employeeEntitlementDisplayColumns.flatMap((entry) =>
        entry.kind === 'annual-group'
          ? [
              { key: 'annual-al', width: 64, visible: true },
              { key: 'annual-el', width: 64, visible: true },
              { key: 'annual-total', width: 96, visible: true },
            ]
          : [
              {
                key: `entitlement-${entry.column.key}`,
                width: 140,
                visible: true,
              },
            ]
      ),
    ].filter((column) => column.visible),
    [employeeEntitlementDisplayColumns, visibleEmployeeColumns]
  );

  const employeeTableWidth = useMemo(
    () => employeeTableColumns.reduce((total, column) => total + column.width, 0),
    [employeeTableColumns]
  );

  const employeeVisibleColumnCount =
    Object.values(visibleEmployeeColumns).filter(Boolean).length +
    employeeEntitlementDisplayColumns.reduce(
      (count, entry) => count + (entry.kind === 'annual-group' ? 3 : 1),
      0
    );
  const departmentVisibleColumnCount =
    Object.values(visibleDepartmentColumns).filter(Boolean).length +
    visibleDepartmentEntitlementColumns.length;
  const divisionVisibleColumnCount =
    Object.values(visibleDivisionColumns).filter(Boolean).length +
    visibleDivisionEntitlementColumns.length;
  const branchVisibleColumnCount =
    Object.values(visibleBranchColumns).filter(Boolean).length;

  const totalEmployeePages = Math.ceil(filteredEmployeeRows.length / employeePageSize);
  const paginatedEmployeeRows = filteredEmployeeRows.slice(
    (employeeCurrentPage - 1) * employeePageSize,
    employeeCurrentPage * employeePageSize
  );

  const totalStatusPages = Math.ceil(statusRows.length / statusPageSize);
  const paginatedStatusRows = statusRows.slice(
    (statusCurrentPage - 1) * statusPageSize,
    statusCurrentPage * statusPageSize
  );

  const totalLeaveTypePages = Math.ceil(leaveTypeRows.length / leaveTypePageSize);
  const paginatedLeaveTypeRows = leaveTypeRows.slice(
    (leaveTypeCurrentPage - 1) * leaveTypePageSize,
    leaveTypeCurrentPage * leaveTypePageSize
  );

  const totalDepartmentPages = Math.ceil(filteredDepartmentRows.length / departmentPageSize);
  const paginatedDepartmentRows = filteredDepartmentRows.slice(
    (departmentCurrentPage - 1) * departmentPageSize,
    departmentCurrentPage * departmentPageSize
  );

  const totalDivisionPages = Math.ceil(filteredDivisionRows.length / divisionPageSize);
  const paginatedDivisionRows = filteredDivisionRows.slice(
    (divisionCurrentPage - 1) * divisionPageSize,
    divisionCurrentPage * divisionPageSize
  );

  const totalBranchPages = Math.ceil(filteredBranchRows.length / branchPageSize);
  const paginatedBranchRows = filteredBranchRows.slice(
    (branchCurrentPage - 1) * branchPageSize,
    branchCurrentPage * branchPageSize
  );

  useEffect(() => {
    if (statusRows.length === 0) {
      if (statusCurrentPage !== 1) {
        setStatusCurrentPage(1);
      }
      return;
    }

    if (statusCurrentPage > totalStatusPages) {
      setStatusCurrentPage(totalStatusPages);
    }
  }, [statusCurrentPage, statusRows.length, totalStatusPages]);

  useEffect(() => {
    if (leaveTypeRows.length === 0) {
      if (leaveTypeCurrentPage !== 1) {
        setLeaveTypeCurrentPage(1);
      }
      return;
    }

    if (leaveTypeCurrentPage > totalLeaveTypePages) {
      setLeaveTypeCurrentPage(totalLeaveTypePages);
    }
  }, [leaveTypeCurrentPage, leaveTypeRows.length, totalLeaveTypePages]);

  useEffect(() => {
    if (filteredEmployeeRows.length === 0) {
      if (employeeCurrentPage !== 1) {
        setEmployeeCurrentPage(1);
      }
      return;
    }

    if (employeeCurrentPage > totalEmployeePages) {
      setEmployeeCurrentPage(totalEmployeePages);
    }
  }, [employeeCurrentPage, filteredEmployeeRows.length, totalEmployeePages]);

  useEffect(() => {
    if (filteredDepartmentRows.length === 0) {
      if (departmentCurrentPage !== 1) {
        setDepartmentCurrentPage(1);
      }
      return;
    }

    if (departmentCurrentPage > totalDepartmentPages) {
      setDepartmentCurrentPage(totalDepartmentPages);
    }
  }, [departmentCurrentPage, filteredDepartmentRows.length, totalDepartmentPages]);

  useEffect(() => {
    if (filteredDivisionRows.length === 0) {
      if (divisionCurrentPage !== 1) {
        setDivisionCurrentPage(1);
      }
      return;
    }

    if (divisionCurrentPage > totalDivisionPages) {
      setDivisionCurrentPage(totalDivisionPages);
    }
  }, [divisionCurrentPage, filteredDivisionRows.length, totalDivisionPages]);

  useEffect(() => {
    if (filteredBranchRows.length === 0) {
      if (branchCurrentPage !== 1) {
        setBranchCurrentPage(1);
      }
      return;
    }

    if (branchCurrentPage > totalBranchPages) {
      setBranchCurrentPage(totalBranchPages);
    }
  }, [branchCurrentPage, filteredBranchRows.length, totalBranchPages]);

  const leaveTypeChartData = useMemo(() => {
    const leaveTypeNames = Array.from(
      new Set([
        ...leaveTypeRows.map((item) => item.leave_type),
        ...leaveTypeTrendMonths.flatMap((month) =>
          month.leave_types.map((leaveType) => leaveType.leave_type)
        ),
      ])
    );

    return MONTH_LABELS.map((defaultMonthLabel, index) => {
      const monthNumber = index + 1;
      const trendMonth = leaveTypeTrendMonths.find((item) => item.month === monthNumber);
      const chartPoint: LeaveTypeTrendPoint = {
        month: trendMonth?.month_label || defaultMonthLabel,
      };

      leaveTypeNames.forEach((leaveTypeName) => {
        const matchingLeaveType = trendMonth?.leave_types.find(
          (leaveType) => leaveType.leave_type === leaveTypeName
        );

        chartPoint[leaveTypeName] = matchingLeaveType?.total_days || 0;
      });

      return chartPoint;
    });
  }, [leaveTypeRows, leaveTypeTrendMonths]);

  const leaveTypeTrendLines = useMemo(() => {
    return Array.from(
      new Set([
        ...leaveTypeRows.map((item) => item.leave_type),
        ...leaveTypeTrendMonths.flatMap((month) =>
          month.leave_types.map((leaveType) => leaveType.leave_type)
        ),
      ])
    );
  }, [leaveTypeRows, leaveTypeTrendMonths]);

  // Format date
  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-MY', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  // Format datetime
  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('en-MY', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Get status badge
  const getStatusBadge = (statusCode: string, statusText: string) => {
    const config = STATUS_CONFIG[statusCode] || STATUS_CONFIG.PENDING;
    return (
      <Badge variant="outline" className={`${config.bgColor} ${config.color} border-0 gap-1`}>
        {config.icon}
        {statusText}
      </Badge>
    );
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Monthly Leave Report</h1>
          <p className="mt-1 text-sm text-slate-600">
            View and analyze leave applications by month
          </p>
        </div>
        <div className="flex items-center">
          <Button
            variant="outline"
            onClick={handleExport}
            disabled={!reportData || exportingWorkbook || employeeLeaveMetricsLoading}
          >
            <Download className="mr-2 h-4 w-4" />
            {exportingWorkbook ? 'Exporting...' : 'Export Excel'}
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        <Card className={REPORT_CARD_CLASS}>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Filter className="h-4 w-4" />
              Report Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              {/* Year */}
              <div className="space-y-2">
                <Label>Year *</Label>
                <Select
                  value={selectedYear.toString()}
                  onValueChange={(value) => setSelectedYear(parseInt(value))}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select year" />
                  </SelectTrigger>
                  <SelectContent>
                    {YEARS.map((year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Month */}
              <div className="space-y-2">
                <Label>Month *</Label>
                <Select
                  value={selectedMonth.toString()}
                  onValueChange={(value) => setSelectedMonth(parseInt(value))}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select month" />
                  </SelectTrigger>
                  <SelectContent>
                    {MONTHS.map((month) => (
                      <SelectItem key={month.value} value={month.value.toString()}>
                        {month.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Branch */}
              <div className="space-y-2">
                <Label>Branch *</Label>
                <Popover open={branchPopoverOpen} onOpenChange={setBranchPopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="h-10 w-full justify-between font-normal"
                    >
                      <span className={selectedBranchId ? 'text-foreground' : 'text-muted-foreground'}>
                        {selectedBranchId === '0'
                          ? 'All Branches'
                          : selectedBranchId
                            ? branches.find((b) => b.id.toString() === selectedBranchId)?.name
                            : 'Select branch'}
                      </span>
                      <ChevronDown className="h-4 w-4 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Search branch..." />
                      <CommandList>
                        <CommandEmpty>No branch found.</CommandEmpty>
                        <CommandGroup>
                          <CommandItem
                            value="All branches"
                            onSelect={() => {
                              setSelectedBranchId('0');
                              setBranchPopoverOpen(false);
                            }}
                          >
                            <Check
                              className={`mr-2 h-4 w-4 ${selectedBranchId === '0' ? 'opacity-100' : 'opacity-0'
                                }`}
                            />
                            All branches
                          </CommandItem>
                          {branches.map((branch) => (
                            <CommandItem
                              key={branch.id}
                              value={branch.name}
                              onSelect={() => {
                                setSelectedBranchId(branch.id.toString());
                                setBranchPopoverOpen(false);
                              }}
                            >
                              <Check
                                className={`mr-2 h-4 w-4 ${selectedBranchId === branch.id.toString()
                                  ? 'opacity-100'
                                  : 'opacity-0'
                                  }`}
                              />
                              {branch.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              {/* Status */}
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={selectedStatusId}
                  onValueChange={(value) => setSelectedStatusId(value === 'all' ? '' : value)}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    {LEAVE_STATUSES.map((status) => (
                      <SelectItem key={status.id} value={status.id.toString()}>
                        {status.description}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Department */}
              <div className="space-y-2">
                <Label>Department</Label>
                <Popover open={departmentPopoverOpen} onOpenChange={setDepartmentPopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="h-10 w-full justify-between font-normal"
                    >
                      <span className={selectedDepartmentId ? 'text-foreground' : 'text-muted-foreground'}>
                        {selectedDepartmentId
                          ? departments.find((d) => d.id.toString() === selectedDepartmentId)?.name
                          : 'All Departments'}
                      </span>
                      <ChevronDown className="h-4 w-4 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Search department..." />
                      <CommandList>
                        <CommandEmpty>No department found.</CommandEmpty>
                        <CommandGroup>
                          <CommandItem
                            value="all"
                            onSelect={() => {
                              setSelectedDepartmentId('');
                              setDepartmentPopoverOpen(false);
                            }}
                          >
                            <Check
                              className={`mr-2 h-4 w-4 ${selectedDepartmentId === '' ? 'opacity-100' : 'opacity-0'
                                }`}
                            />
                            All Departments
                          </CommandItem>
                          {departments.map((department) => (
                            <CommandItem
                              key={department.id}
                              value={department.name}
                              onSelect={() => {
                                setSelectedDepartmentId(department.id.toString());
                                setDepartmentPopoverOpen(false);
                              }}
                            >
                              <Check
                                className={`mr-2 h-4 w-4 ${selectedDepartmentId === department.id.toString()
                                  ? 'opacity-100'
                                  : 'opacity-0'
                                  }`}
                              />
                              {department.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              {/* Division */}
              <div className="space-y-2">
                <Label>Division</Label>
                <Popover open={divisionPopoverOpen} onOpenChange={setDivisionPopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="h-10 w-full justify-between font-normal"
                    >
                      <span className={selectedDivisionId ? 'text-foreground' : 'text-muted-foreground'}>
                        {selectedDivisionId
                          ? divisions.find((d) => d.id.toString() === selectedDivisionId)?.name
                          : 'All Divisions'}
                      </span>
                      <ChevronDown className="h-4 w-4 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Search division..." />
                      <CommandList>
                        <CommandEmpty>No division found.</CommandEmpty>
                        <CommandGroup>
                          <CommandItem
                            value="all"
                            onSelect={() => {
                              setSelectedDivisionId('');
                              setDivisionPopoverOpen(false);
                            }}
                          >
                            <Check
                              className={`mr-2 h-4 w-4 ${selectedDivisionId === '' ? 'opacity-100' : 'opacity-0'
                                }`}
                            />
                            All Divisions
                          </CommandItem>
                          {divisions.map((division) => (
                            <CommandItem
                              key={division.id}
                              value={division.name}
                              onSelect={() => {
                                setSelectedDivisionId(division.id.toString());
                                setDivisionPopoverOpen(false);
                              }}
                            >
                              <Check
                                className={`mr-2 h-4 w-4 ${selectedDivisionId === division.id.toString()
                                  ? 'opacity-100'
                                  : 'opacity-0'
                                  }`}
                              />
                              {division.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <Button
                onClick={handleGenerateReport}
                disabled={!selectedBranchId || loading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {loading ? 'Generating...' : 'Generate Report'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Error State */}
        {error && (
          <Card className="border-red-200 bg-red-50 shadow-sm">
            <CardContent className="pt-6">
              <p className="text-red-600">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Report Content */}
        {reportData && (
          <>
            {/* Report Header Info */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {reportData.report_period.month_name} {reportData.report_period.year}
                </h2>
                <p className="text-sm text-slate-600">
                  Branch: {reportData.branch.name} | Period: {reportData.report_period.start_date} to {reportData.report_period.end_date}
                </p>
              </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card className={REPORT_CARD_CLASS}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Applications</p>
                      <p className="text-2xl font-bold">{leaveTypeApplicationsTotal}</p>
                    </div>
                    <div className="rounded-full bg-blue-100 p-3">
                      <FileText className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className={REPORT_CARD_CLASS}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Days</p>
                      <p className="text-2xl font-bold">{reportData.summary.total_days}</p>
                    </div>
                    <div className="rounded-full bg-purple-100 p-3">
                      <Calendar className="h-6 w-6 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className={REPORT_CARD_CLASS}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Employees</p>
                      <p className="text-2xl font-bold">
                        {employeeLeaveMetricsLoading
                          ? '...'
                          : applicationEmployeeCount}
                      </p>
                    </div>
                    <div className="rounded-full bg-green-100 p-3">
                      <Users className="h-6 w-6 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className={REPORT_CARD_CLASS}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Leave Types</p>
                      <p className="text-2xl font-bold">{leaveTypeRows.length}</p>
                    </div>
                    <div className="rounded-full bg-orange-100 p-3">
                      <FileText className="h-6 w-6 text-orange-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tabs for Summary and Details */}
            <div className={REPORT_TABS_SHELL_CLASS}>
              <Tabs
                value={activeTab}
                onValueChange={(value) => setActiveTab(value as LeaveReportTab)}
                className="w-full"
              >
                <div className="sticky top-14 z-40 bg-white shadow-sm">
                  <TabsList className={REPORT_TABS_LIST_CLASS}>
                    <TabsTrigger value="details" className={REPORT_TABS_TRIGGER_CLASS}>Leave Details</TabsTrigger>
                    <TabsTrigger value="by-status" className={REPORT_TABS_TRIGGER_CLASS}>By Status</TabsTrigger>
                    <TabsTrigger value="by-leave-type" className={REPORT_TABS_TRIGGER_CLASS}>By Leave Type</TabsTrigger>
                    <TabsTrigger value="by-department" className={REPORT_TABS_TRIGGER_CLASS}>By Department</TabsTrigger>
                    <TabsTrigger value="by-division" className={REPORT_TABS_TRIGGER_CLASS}>By Division</TabsTrigger>
                    <TabsTrigger value="by-employee" className={REPORT_TABS_TRIGGER_CLASS}>By Employee</TabsTrigger>
                    {
                     selectedBranchId === '0' && <TabsTrigger value="by-branch" className={REPORT_TABS_TRIGGER_CLASS}>By Branch</TabsTrigger>
                    }
                  </TabsList>
                </div>

              {/* Details Tab */}
              <TabsContent value="details" className="m-0">
                <Card className={cn('min-w-0', REPORT_INNER_CARD_CLASS)}>
                  <CardHeader className="border-b border-slate-200 pb-4">
                    <div>
                      <CardTitle className="text-base font-semibold text-slate-900">
                        Leave Applications
                      </CardTitle>
                      <p className="mt-1 text-sm text-slate-600">
                        Review monthly leave applications with the same controls used in leave status.
                      </p>
                    </div>
                  </CardHeader>
                  <div className="sticky top-[7rem] z-30 bg-white shadow-sm">
                    <div className="border-b border-slate-200 px-6 py-4">
                      <div className="relative w-full lg:w-80">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                          type="text"
                          placeholder="Search employee, department, division..."
                          value={searchTerm}
                          onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                          }}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-b border-slate-200 px-6 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-slate-600">
                          {filteredDetails.length === 0
                            ? '0 items'
                            : `${(currentPage - 1) * pageSize + 1}–${Math.min(
                                currentPage * pageSize,
                                filteredDetails.length
                              )} of ${filteredDetails.length}`}
                        </span>
                        <select
                          value={pageSize}
                          onChange={(e) => {
                            setPageSize(Number(e.target.value));
                            setCurrentPage(1);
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
                          disabled={!reportData || exportingWorkbook || employeeLeaveMetricsLoading}
                          className="h-8 w-8 border-slate-200 text-slate-600 hover:bg-slate-50"
                          title="Export to Excel"
                          aria-label="Export to Excel"
                        >
                          {exportingWorkbook ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <FileSpreadsheet className="h-4 w-4" />
                          )}
                        </Button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                          disabled={currentPage === 1}
                          className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <ChevronLeft className="h-3 w-3" />
                        </button>
                        <div className="flex items-center gap-1">
                          {getVisiblePageNumbers(currentPage, totalPages).map((pageNum) => (
                            <button
                              key={pageNum}
                              onClick={() => setCurrentPage(pageNum)}
                              className={cn(
                                'h-8 rounded border px-2 py-1 text-xs font-medium transition-colors',
                                currentPage === pageNum
                                  ? 'border-blue-600 bg-blue-600 text-white'
                                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                              )}
                            >
                              {pageNum}
                            </button>
                          ))}
                        </div>
                        <button
                          onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                          disabled={currentPage === totalPages || totalPages === 0}
                          className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <ChevronRight className="h-3 w-3" />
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
                            <div className="absolute right-0 top-full z-50 mt-2 w-48 rounded-lg border border-slate-200 bg-white shadow-lg">
                              <div className="border-b border-slate-200 px-4 py-3">
                                <p className="text-xs font-semibold text-slate-700">Visible Columns</p>
                              </div>
                              <div className="max-h-80 space-y-2 overflow-y-auto px-4 py-3">
                                {Object.entries(visibleColumns).map(([column, visible]) => (
                                  <label
                                    key={column}
                                    className="flex cursor-pointer items-center gap-2"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={visible}
                                      onChange={() => {
                                        setVisibleColumns((prev) => ({
                                          ...prev,
                                          [column]: !prev[column as keyof typeof visibleColumns],
                                        }));
                                      }}
                                      className="h-4 w-4 rounded border-slate-300"
                                    />
                                    <span className="text-xs text-slate-700">
                                      {column
                                        .replace(/([A-Z])/g, ' $1')
                                        .replace(/^./, (value) => value.toUpperCase())}
                                    </span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="border-x border-slate-200">
                      <div
                        ref={detailsHeaderScrollRef}
                        className="overflow-hidden"
                      >
                        <table
                          className="caption-bottom table-fixed border-separate border-spacing-0 text-xs"
                          style={{
                            width: `${detailsTableWidth}px`,
                            minWidth: `${detailsTableWidth}px`,
                            maxWidth: `${detailsTableWidth}px`,
                          }}
                        >
                          <colgroup>
                            {detailsTableColumns.map((column) => (
                              <col
                                key={`details-header-col-${column.key}`}
                                style={{
                                  width: `${column.width}px`,
                                  minWidth: `${column.width}px`,
                                  maxWidth: `${column.width}px`,
                                }}
                              />
                            ))}
                          </colgroup>
                          <thead className="[&_tr]:border-b">
                            <tr className={REPORT_TABLE_HEADER_ROW_CLASS}>
                              <th className="h-10 w-12 min-w-12 border-b border-r border-slate-200 bg-slate-50 px-2 text-left align-middle font-medium text-muted-foreground">
                                No
                              </th>
                              <th className="h-10 min-w-[220px] border-b border-r border-slate-200 bg-slate-50 px-2 text-left align-middle font-medium text-muted-foreground">
                                Employee
                              </th>
                              {visibleColumns.department && (
                                <th className="h-10 min-w-[180px] border-b border-r border-slate-200 bg-slate-50 px-2 text-left align-middle font-medium text-muted-foreground">
                                  Department
                                </th>
                              )}
                              {visibleColumns.division && (
                                <th className="h-10 min-w-[180px] border-b border-r border-slate-200 bg-slate-50 px-2 text-left align-middle font-medium text-muted-foreground">
                                  Division
                                </th>
                              )}
                              {visibleColumns.leaveType && (
                                <th className="h-10 min-w-[180px] border-b border-r border-slate-200 bg-slate-50 px-2 text-left align-middle font-medium text-muted-foreground">
                                  Leave Type
                                </th>
                              )}
                              {visibleColumns.duration && (
                                <th className="h-10 min-w-[150px] border-b border-r border-slate-200 bg-slate-50 px-2 text-left align-middle font-medium text-muted-foreground">
                                  Duration
                                </th>
                              )}
                              {visibleColumns.leaveDuration && (
                                <th className="h-10 min-w-[180px] border-b border-r border-slate-200 bg-slate-50 px-2 text-left align-middle font-medium text-muted-foreground">
                                  Leave Duration
                                </th>
                              )}
                              {visibleColumns.status && (
                                <th className="h-10 min-w-[180px] border-b border-r border-slate-200 bg-slate-50 px-2 text-left align-middle font-medium text-muted-foreground">
                                  Status
                                </th>
                              )}
                              {visibleColumns.applied && (
                                <th className="h-10 min-w-[180px] border-b border-r border-slate-200 bg-slate-50 px-2 text-left align-middle font-medium text-muted-foreground">
                                  Applied
                                </th>
                              )}
                              {visibleColumns.approvedBy && (
                                <th className="h-10 min-w-[220px] border-b border-r border-slate-200 bg-slate-50 px-2 text-left align-middle font-medium text-muted-foreground">
                                  Approved By
                                </th>
                              )}
                            </tr>
                          </thead>
                        </table>
                      </div>
                    </div>
                  </div>

                  <CardContent className="p-0">
                    <div
                      ref={detailsBodyScrollRef}
                      onScroll={() => syncDetailsTableScroll('body')}
                      className={cn(
                        'relative w-full max-w-full overflow-x-auto overflow-y-hidden border border-slate-200 border-t-0 bg-white touch-pan-y [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden',
                        isDetailsTableDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
                      )}
                      onDragStart={(event) => event.preventDefault()}
                      onMouseDown={handleDetailsTableMouseDown}
                      onTouchStart={handleDetailsTableTouchStart}
                      onTouchEnd={endStatusTableDrag}
                      onTouchCancel={endStatusTableDrag}
                    >
                      <table
                        className="caption-bottom table-fixed border-separate border-spacing-0 text-xs whitespace-nowrap"
                        style={{
                          width: `${detailsTableWidth}px`,
                          minWidth: `${detailsTableWidth}px`,
                          maxWidth: `${detailsTableWidth}px`,
                        }}
                      >
                        <colgroup>
                          {detailsTableColumns.map((column) => (
                            <col
                              key={`details-body-col-${column.key}`}
                              style={{
                                width: `${column.width}px`,
                                minWidth: `${column.width}px`,
                                maxWidth: `${column.width}px`,
                              }}
                            />
                          ))}
                        </colgroup>
                        <tbody className="[&_tr:last-child]:border-0">
                          {paginatedDetails.length === 0 ? (
                            <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                              <td
                                colSpan={2 + Object.values(visibleColumns).filter(Boolean).length}
                                className="border-b border-slate-200 p-2 py-12 text-center align-middle"
                              >
                                <FileText className="mx-auto mb-4 h-12 w-12 text-muted-foreground opacity-50" />
                                <p className="text-muted-foreground">No leave applications found</p>
                              </td>
                            </tr>
                          ) : (
                            paginatedDetails.map((item, index) => (
                              <tr
                                key={`${item.id}-${index}`}
                                className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
                              >
                                <td className="w-12 min-w-12 border-b border-r border-slate-200 p-2 align-middle text-muted-foreground">
                                  {(currentPage - 1) * pageSize + index + 1}
                                </td>
                                <td className="min-w-[220px] border-b border-r border-slate-200 p-2 align-middle whitespace-normal break-words">
                                  <div>
                                    <p className="font-medium">{item.employee_name}</p>
                                    <p className="text-xs text-muted-foreground">{item.employee_no}</p>
                                  </div>
                                </td>
                              {visibleColumns.department && (
                                  <td className="min-w-[180px] border-b border-r border-slate-200 p-2 align-middle whitespace-normal break-words">
                                    <span className="text-sm">{item.department_name || '-'}</span>
                                  </td>
                                )}
                                {visibleColumns.division && (
                                  <td className="min-w-[180px] border-b border-r border-slate-200 p-2 align-middle whitespace-normal break-words">
                                    <span className="text-sm">{item.division_name || '-'}</span>
                                  </td>
                                )}
                                {visibleColumns.leaveType && (
                                  <td className="min-w-[180px] border-b border-r border-slate-200 p-2 align-middle whitespace-normal break-words">{item.leave_type}</td>
                                )}
                                {visibleColumns.duration && (
                                  <td className="min-w-[150px] border-b border-r border-slate-200 p-2 align-middle whitespace-normal break-words">
                                    <div>
                                      <p className="text-sm">{formatDate(item.start_date)}</p>
                                      <p className="text-xs text-muted-foreground">to {formatDate(item.end_date)}</p>
                                    </div>
                                  </td>
                                )}
                                {visibleColumns.leaveDuration && (
                                  <td className="min-w-[180px] border-b border-r border-slate-200 p-2 align-middle whitespace-normal break-words">
                                    {item.total_days} Days ({formatDayType(item.day_type)})
                                  </td>
                                )}
                                {visibleColumns.status && (
                                  <td className="min-w-[180px] border-b border-r border-slate-200 p-2 align-middle whitespace-normal break-words">
                                    {getStatusBadge(item.status_code, item.status)}
                                  </td>
                                )}
                                {visibleColumns.applied && (
                                  <td className="min-w-[180px] border-b border-r border-slate-200 p-2 align-middle whitespace-normal break-words text-sm">
                                    {formatDateTime(item.applied_at)}
                                  </td>
                                )}
                                {visibleColumns.approvedBy && (
                                  <td className="min-w-[220px] border-b border-r border-slate-200 p-2 align-middle whitespace-normal break-words">
                                    {item.approved_by_name ? (
                                      <div className="max-w-full">
                                        <p className="text-sm break-words">{item.approved_by_name}</p>
                                        <p className="text-xs text-muted-foreground">
                                          {formatDateTime(item.approved_at)}
                                        </p>
                                      </div>
                                    ) : (
                                      <span className="text-muted-foreground">-</span>
                                    )}
                                  </td>
                                )}
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* By Status Tab */}
              <TabsContent value="by-status" className="m-0">
                <Card className={REPORT_INNER_CARD_CLASS}>
                  <CardHeader>
                    <CardTitle className="text-base font-semibold text-slate-900">
                      Summary by Status
                    </CardTitle>
                  </CardHeader>
                  <div className="sticky top-14 z-30 bg-white shadow-sm">
                    <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-6 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-slate-600">
                          {statusRows.length === 0
                            ? '0 items'
                            : `${(statusCurrentPage - 1) * statusPageSize + 1}–${Math.min(
                                statusCurrentPage * statusPageSize,
                                statusRows.length
                              )} of ${statusRows.length}`}
                        </span>
                        <select
                          value={statusPageSize}
                          onChange={(e) => {
                            setStatusPageSize(Number(e.target.value));
                            setStatusCurrentPage(1);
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
                          disabled={!reportData || exportingWorkbook || employeeLeaveMetricsLoading}
                          className="h-8 w-8 border-slate-200 text-slate-600 hover:bg-slate-50"
                          title="Export to Excel"
                          aria-label="Export to Excel"
                        >
                          {exportingWorkbook ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <FileSpreadsheet className="h-4 w-4" />
                          )}
                        </Button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            setStatusCurrentPage(Math.max(1, statusCurrentPage - 1))
                          }
                          disabled={statusCurrentPage === 1}
                          className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <ChevronLeft className="h-3 w-3" />
                        </button>
                        <div className="flex items-center gap-1">
                          {getVisiblePageNumbers(
                            statusCurrentPage,
                            totalStatusPages
                          ).map((pageNum) => (
                            <button
                              key={pageNum}
                              onClick={() => setStatusCurrentPage(pageNum)}
                              className={cn(
                                'h-8 rounded border px-2 py-1 text-xs font-medium transition-colors',
                                statusCurrentPage === pageNum
                                  ? 'border-blue-600 bg-blue-600 text-white'
                                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                              )}
                            >
                              {pageNum}
                            </button>
                          ))}
                        </div>
                        <button
                          onClick={() =>
                            setStatusCurrentPage(
                              Math.min(totalStatusPages, statusCurrentPage + 1)
                            )
                          }
                          disabled={
                            statusCurrentPage === totalStatusPages ||
                            totalStatusPages === 0
                          }
                          className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <ChevronRight className="h-3 w-3" />
                        </button>
                        <div className="relative" ref={statusColumnRef}>
                          <button
                            onClick={() =>
                              setShowStatusColumnPanel((open) => !open)
                            }
                            className="h-8 w-8 rounded p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                            title="Column settings"
                          >
                            <Columns3 className="h-4 w-4" />
                          </button>

                          {showStatusColumnPanel && (
                            <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-lg border border-slate-200 bg-white shadow-lg">
                              <div className="border-b border-slate-200 px-4 py-3">
                                <p className="text-xs font-semibold text-slate-700">
                                  Visible Columns
                                </p>
                              </div>
                              <div className="max-h-80 space-y-3 overflow-y-auto px-4 py-3">
                                <div className="space-y-2">
                                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                    Fixed Columns
                                  </p>
                                  {Object.entries(visibleStatusColumns).map(
                                    ([column, visible]) => (
                                      <label
                                        key={column}
                                        className="flex cursor-pointer items-center gap-2"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={visible}
                                          onChange={() => {
                                            setVisibleStatusColumns((prev) => ({
                                              ...prev,
                                              [column]:
                                                !prev[
                                                  column as keyof typeof visibleStatusColumns
                                                ],
                                            }));
                                          }}
                                          className="h-4 w-4 rounded border-slate-300"
                                        />
                                        <span className="text-xs text-slate-700">
                                          {column
                                            .replace(/([A-Z])/g, ' $1')
                                            .replace(/^./, (value) => value.toUpperCase())}
                                        </span>
                                      </label>
                                    )
                                  )}
                                </div>

                                <div className="space-y-2">
                                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                    Leave Type Columns
                                  </p>
                                  {statusEntitlementColumns.length === 0 ? (
                                    <p className="text-xs text-slate-500">
                                      No leave type columns available
                                    </p>
                                  ) : (
                                    statusEntitlementColumns.map((column) => (
                                      <label
                                        key={column.key}
                                        className="flex cursor-pointer items-center gap-2"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={!hiddenStatusEntitlementColumns[column.key]}
                                          onChange={() => {
                                            setHiddenStatusEntitlementColumns((prev) => {
                                              const next = { ...prev };
                                              if (next[column.key]) {
                                                delete next[column.key];
                                              } else {
                                                next[column.key] = true;
                                              }
                                              return next;
                                            });
                                          }}
                                          className="h-4 w-4 rounded border-slate-300"
                                        />
                                        <span className="text-xs text-slate-700">
                                          {formatLeaveColumnLabel(column.name)}
                                        </span>
                                      </label>
                                    ))
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <CardContent>
                    <div
                      ref={statusTableScrollRef}
                      className={cn(
                        REPORT_TABLE_WRAPPER_CLASS,
                        'w-full max-w-full overflow-x-auto overflow-y-hidden touch-pan-y',
                        isStatusTableDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
                      )}
                      onDragStart={(event) => event.preventDefault()}
                      onMouseDown={handleStatusTableMouseDown}
                      onTouchStart={handleStatusTableTouchStart}
                      onTouchEnd={endStatusTableDrag}
                      onTouchCancel={endStatusTableDrag}
                    >
                      <table className="w-max min-w-full caption-bottom text-sm">
                        <TableHeader>
                          <TableRow className={REPORT_TABLE_HEADER_ROW_CLASS}>
                            {visibleStatusColumns.status && (
                              <TableHead className="border-b border-r border-slate-200 bg-slate-50">
                                Status
                              </TableHead>
                            )}
                            {visibleStatusColumns.applications && (
                              <TableHead className="border-b border-r border-slate-200 bg-slate-50 text-center">Applications</TableHead>
                            )}
                            {visibleStatusColumns.totalDays && (
                              <TableHead className="border-b border-r border-slate-200 bg-slate-50 text-center">Total Days</TableHead>
                            )}
                            {visibleStatusEntitlementColumns.map((column) => (
                              <TableHead key={column.key} className="border-b border-r border-slate-200 bg-slate-50 text-center">
                                {formatLeaveColumnLabel(column.name)}
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {paginatedStatusRows.map((item) => (
                            <TableRow key={item.status_id}>
                              {visibleStatusColumns.status && (
                                <TableCell className="border-b border-r border-slate-200">
                                  {getStatusBadge(item.status_code, item.status)}
                                </TableCell>
                              )}
                              {visibleStatusColumns.applications && (
                                <TableCell className="border-b border-r border-slate-200 text-center font-medium">
                                  {item.count}
                                </TableCell>
                              )}
                              {visibleStatusColumns.totalDays && (
                                <TableCell className="border-b border-r border-slate-200 text-center">{item.total_days}</TableCell>
                              )}
                              {visibleStatusEntitlementColumns.map((column) => (
                                <TableCell key={column.key} className="border-b border-r border-slate-200 text-center">
                                  {item.entitlementCounts[column.key] || 0}
                                </TableCell>
                              ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* By Leave Type Tab */}
              <TabsContent value="by-leave-type" className="m-0">
                <div className="space-y-6">
                  <Card className={REPORT_INNER_CARD_CLASS}>
                    <CardHeader>
                      <CardTitle className="text-base font-semibold text-slate-900">
                        Summary by Leave Type
                      </CardTitle>
                    </CardHeader>
                    <div className="sticky top-14 z-30 bg-white shadow-sm">
                      <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-6 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-slate-600">
                            {leaveTypeRows.length === 0
                              ? '0 items'
                              : `${(leaveTypeCurrentPage - 1) * leaveTypePageSize + 1}–${Math.min(
                                  leaveTypeCurrentPage * leaveTypePageSize,
                                  leaveTypeRows.length
                                )} of ${leaveTypeRows.length}`}
                          </span>
                          <select
                            value={leaveTypePageSize}
                            onChange={(e) => {
                              setLeaveTypePageSize(Number(e.target.value));
                              setLeaveTypeCurrentPage(1);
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
                            disabled={!reportData || exportingWorkbook || employeeLeaveMetricsLoading}
                            className="h-8 w-8 border-slate-200 text-slate-600 hover:bg-slate-50"
                            title="Export to Excel"
                            aria-label="Export to Excel"
                          >
                            {exportingWorkbook ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <FileSpreadsheet className="h-4 w-4" />
                            )}
                          </Button>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              setLeaveTypeCurrentPage(
                                Math.max(1, leaveTypeCurrentPage - 1)
                              )
                            }
                            disabled={leaveTypeCurrentPage === 1}
                            className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <ChevronLeft className="h-3 w-3" />
                          </button>
                          <div className="flex items-center gap-1">
                            {getVisiblePageNumbers(
                              leaveTypeCurrentPage,
                              totalLeaveTypePages
                            ).map((pageNum) => (
                              <button
                                key={pageNum}
                                onClick={() => setLeaveTypeCurrentPage(pageNum)}
                                className={cn(
                                  'h-8 rounded border px-2 py-1 text-xs font-medium transition-colors',
                                  leaveTypeCurrentPage === pageNum
                                    ? 'border-blue-600 bg-blue-600 text-white'
                                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                )}
                              >
                                {pageNum}
                              </button>
                            ))}
                          </div>
                          <button
                            onClick={() =>
                              setLeaveTypeCurrentPage(
                                Math.min(totalLeaveTypePages, leaveTypeCurrentPage + 1)
                              )
                            }
                            disabled={
                              leaveTypeCurrentPage === totalLeaveTypePages ||
                              totalLeaveTypePages === 0
                            }
                            className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <ChevronRight className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                    <CardContent>
                      <div className={REPORT_TABLE_WRAPPER_CLASS}>
                        <Table>
                          <TableHeader>
                            <TableRow className={REPORT_TABLE_HEADER_ROW_CLASS}>
                              <TableHead className="border-b border-r border-slate-200 bg-slate-50">Type</TableHead>
                              <TableHead className="border-b border-r border-slate-200 bg-slate-50 text-center">Applications</TableHead>
                              <TableHead className="border-b border-r border-slate-200 bg-slate-50 text-center">Total Days</TableHead>
                              <TableHead className="border-b border-r border-slate-200 bg-slate-50 text-center">Percentage</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {paginatedLeaveTypeRows.map((item) => (
                              <TableRow key={item.leave_type_id}>
                                <TableCell className="border-b border-r border-slate-200 font-medium">
                                  {stripLeaveWord(item.leave_type) || item.leave_type}
                                </TableCell>
                                <TableCell className="border-b border-r border-slate-200 text-center">{item.count}</TableCell>
                                <TableCell className="border-b border-r border-slate-200 text-center">{item.total_days}</TableCell>
                                <TableCell className="border-b border-r border-slate-200 text-center">
                                  {formatPercentage(item.percentage)}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className={REPORT_INNER_CARD_CLASS}>
                    <CardHeader>
                      <CardTitle className="text-base font-semibold text-slate-900">
                        Leave Days Taken Trend by Leave Type (Jan to Dec)
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {leaveTypeTrendLoading ? (
                        <div className="flex h-[360px] items-center justify-center text-sm text-muted-foreground">
                          Loading leave type trend...
                        </div>
                      ) : leaveTypeTrendLines.length === 0 ? (
                        <div className="flex h-[360px] items-center justify-center text-sm text-muted-foreground">
                          No leave type trend data available
                        </div>
                      ) : (
                        <div className="h-[360px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                              data={leaveTypeChartData}
                              margin={{ top: 12, right: 16, left: 0, bottom: 20 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" vertical={false} />
                              <XAxis
                                dataKey="month"
                                tickLine={false}
                                axisLine={false}
                              />
                              <YAxis tickLine={false} axisLine={false} />
                              <Tooltip
                                formatter={(value: number, name: string) => [
                                  `${value} days`,
                                  name,
                                ]}
                              />
                              <Legend />
                              {leaveTypeTrendLines.map((leaveTypeName, index) => (
                                <Line
                                  key={leaveTypeName}
                                  type="monotone"
                                  dataKey={leaveTypeName}
                                  name={leaveTypeName}
                                  stroke={CHART_COLORS[index % CHART_COLORS.length]}
                                  strokeWidth={2}
                                  dot={{ r: 3 }}
                                  activeDot={{ r: 5 }}
                                />
                              ))}
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* By Department Tab */}
              <TabsContent value="by-department" className="m-0">
                <Card className={REPORT_INNER_CARD_CLASS}>
                  <CardHeader>
                    <CardTitle className="text-base font-semibold text-slate-900">Summary by Department</CardTitle>
                  </CardHeader>
                  <div className="sticky top-14 z-30 bg-white shadow-sm">
                    <div className="border-b border-slate-200 px-6 py-4">
                      <div className="relative w-full lg:w-80">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                          type="text"
                          placeholder="Search department..."
                          value={departmentSearchTerm}
                          onChange={(e) => {
                            setDepartmentSearchTerm(e.target.value);
                            setDepartmentCurrentPage(1);
                          }}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-6 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-slate-600">
                          {filteredDepartmentRows.length === 0
                            ? '0 items'
                            : `${(departmentCurrentPage - 1) * departmentPageSize + 1}–${Math.min(
                                departmentCurrentPage * departmentPageSize,
                                filteredDepartmentRows.length
                              )} of ${filteredDepartmentRows.length}`}
                        </span>
                        <select
                          value={departmentPageSize}
                          onChange={(e) => {
                            setDepartmentPageSize(Number(e.target.value));
                            setDepartmentCurrentPage(1);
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
                          disabled={!reportData || exportingWorkbook || employeeLeaveMetricsLoading}
                          className="h-8 w-8 border-slate-200 text-slate-600 hover:bg-slate-50"
                          title="Export to Excel"
                          aria-label="Export to Excel"
                        >
                          {exportingWorkbook ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <FileSpreadsheet className="h-4 w-4" />
                          )}
                        </Button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            setDepartmentCurrentPage(
                              Math.max(1, departmentCurrentPage - 1)
                            )
                          }
                          disabled={departmentCurrentPage === 1}
                          className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <ChevronLeft className="h-3 w-3" />
                        </button>
                        <div className="flex items-center gap-1">
                          {getVisiblePageNumbers(
                            departmentCurrentPage,
                            totalDepartmentPages
                          ).map((pageNum) => (
                            <button
                              key={pageNum}
                              onClick={() => setDepartmentCurrentPage(pageNum)}
                              className={cn(
                                'h-8 rounded border px-2 py-1 text-xs font-medium transition-colors',
                                departmentCurrentPage === pageNum
                                  ? 'border-blue-600 bg-blue-600 text-white'
                                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                              )}
                            >
                              {pageNum}
                            </button>
                          ))}
                        </div>
                        <button
                          onClick={() =>
                            setDepartmentCurrentPage(
                              Math.min(totalDepartmentPages, departmentCurrentPage + 1)
                            )
                          }
                          disabled={
                            departmentCurrentPage === totalDepartmentPages ||
                            totalDepartmentPages === 0
                          }
                          className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <ChevronRight className="h-3 w-3" />
                        </button>
                        <div className="relative" ref={departmentColumnRef}>
                          <button
                            onClick={() =>
                              setShowDepartmentColumnPanel((open) => !open)
                            }
                            className="h-8 w-8 rounded p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                            title="Column settings"
                          >
                            <Columns3 className="h-4 w-4" />
                          </button>

                          {showDepartmentColumnPanel && (
                            <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-lg border border-slate-200 bg-white shadow-lg">
                              <div className="border-b border-slate-200 px-4 py-3">
                                <p className="text-xs font-semibold text-slate-700">
                                  Visible Columns
                                </p>
                              </div>
                              <div className="max-h-80 space-y-3 overflow-y-auto px-4 py-3">
                                <div className="space-y-2">
                                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                    Fixed Columns
                                  </p>
                                  {Object.entries(visibleDepartmentColumns).map(
                                    ([column, visible]) => (
                                      <label
                                        key={column}
                                        className="flex cursor-pointer items-center gap-2"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={visible}
                                          onChange={() => {
                                            setVisibleDepartmentColumns((prev) => ({
                                              ...prev,
                                              [column]:
                                                !prev[
                                                  column as keyof typeof visibleDepartmentColumns
                                                ],
                                            }));
                                          }}
                                          className="h-4 w-4 rounded border-slate-300"
                                        />
                                        <span className="text-xs text-slate-700">
                                          {column
                                            .replace(/([A-Z])/g, ' $1')
                                            .replace(/^./, (value) => value.toUpperCase())}
                                        </span>
                                      </label>
                                    )
                                  )}
                                </div>

                                <div className="space-y-2">
                                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                    Leave Type Columns
                                  </p>
                                  {departmentEntitlementColumns.length === 0 ? (
                                    <p className="text-xs text-slate-500">
                                      No leave type columns available
                                    </p>
                                  ) : (
                                    departmentEntitlementColumns.map((column) => (
                                      <label
                                        key={column.key}
                                        className="flex cursor-pointer items-center gap-2"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={
                                            !hiddenDepartmentEntitlementColumns[column.key]
                                          }
                                          onChange={() => {
                                            setHiddenDepartmentEntitlementColumns((prev) => {
                                              const next = { ...prev };
                                              if (next[column.key]) {
                                                delete next[column.key];
                                              } else {
                                                next[column.key] = true;
                                              }
                                              return next;
                                            });
                                          }}
                                          className="h-4 w-4 rounded border-slate-300"
                                        />
                                        <span className="text-xs text-slate-700">
                                          {formatLeaveColumnLabel(column.name)}
                                        </span>
                                      </label>
                                    ))
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <CardContent className="p-0">
                    <div className={REPORT_TABLE_WRAPPER_CLASS}>
                      <Table className="min-w-max">
                        <TableHeader>
                          <TableRow className={REPORT_TABLE_HEADER_ROW_CLASS}>
                            {visibleDepartmentColumns.department && (
                              <TableHead className="border-b border-r border-slate-200 bg-slate-50">Department</TableHead>
                            )}
                            {visibleDepartmentColumns.applications && (
                              <TableHead className="border-b border-r border-slate-200 bg-slate-50 text-center">Applications</TableHead>
                            )}
                            {visibleDepartmentColumns.totalDays && (
                              <TableHead className="border-b border-r border-slate-200 bg-slate-50 text-center">Total Days</TableHead>
                            )}
                            {visibleDepartmentEntitlementColumns.map((column) => (
                              <TableHead key={column.key} className="border-b border-r border-slate-200 bg-slate-50 text-center">
                                {formatLeaveColumnLabel(column.name)}
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {paginatedDepartmentRows.length === 0 ? (
                            <TableRow>
                              <TableCell
                                colSpan={Math.max(departmentVisibleColumnCount, 1)}
                                className="text-center py-8 text-muted-foreground"
                              >
                                No department data available
                              </TableCell>
                            </TableRow>
                          ) : (
                            paginatedDepartmentRows.map((item, index) => (
                              <TableRow key={item.department_id || `dept-${index}`}>
                                {visibleDepartmentColumns.department && (
                                  <TableCell className="border-b border-r border-slate-200 font-medium">
                                    {item.department_name || 'Unassigned'}
                                  </TableCell>
                                )}
                                {visibleDepartmentColumns.applications && (
                                  <TableCell className="border-b border-r border-slate-200 text-center">{item.count}</TableCell>
                                )}
                                {visibleDepartmentColumns.totalDays && (
                                  <TableCell className="border-b border-r border-slate-200 text-center">{item.total_days}</TableCell>
                                )}
                                {visibleDepartmentEntitlementColumns.map((column) => (
                                  <TableCell key={column.key} className="border-b border-r border-slate-200 text-center">
                                    {item.entitlementCounts[column.key] || 0}
                                  </TableCell>
                                ))}
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* By Division Tab */}
              <TabsContent value="by-division" className="m-0">
                <Card className={REPORT_INNER_CARD_CLASS}>
                  <CardHeader>
                    <CardTitle className="text-base font-semibold text-slate-900">Summary by Division</CardTitle>
                  </CardHeader>
                  <div className="sticky top-14 z-30 bg-white shadow-sm">
                    <div className="border-b border-slate-200 px-6 py-4">
                      <div className="relative w-full lg:w-80">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                          type="text"
                          placeholder="Search division..."
                          value={divisionSearchTerm}
                          onChange={(e) => {
                            setDivisionSearchTerm(e.target.value);
                            setDivisionCurrentPage(1);
                          }}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-6 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-slate-600">
                          {filteredDivisionRows.length === 0
                            ? '0 items'
                            : `${(divisionCurrentPage - 1) * divisionPageSize + 1}–${Math.min(
                                divisionCurrentPage * divisionPageSize,
                                filteredDivisionRows.length
                              )} of ${filteredDivisionRows.length}`}
                        </span>
                        <select
                          value={divisionPageSize}
                          onChange={(e) => {
                            setDivisionPageSize(Number(e.target.value));
                            setDivisionCurrentPage(1);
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
                          disabled={!reportData || exportingWorkbook || employeeLeaveMetricsLoading}
                          className="h-8 w-8 border-slate-200 text-slate-600 hover:bg-slate-50"
                          title="Export to Excel"
                          aria-label="Export to Excel"
                        >
                          {exportingWorkbook ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <FileSpreadsheet className="h-4 w-4" />
                          )}
                        </Button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            setDivisionCurrentPage(Math.max(1, divisionCurrentPage - 1))
                          }
                          disabled={divisionCurrentPage === 1}
                          className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <ChevronLeft className="h-3 w-3" />
                        </button>
                        <div className="flex items-center gap-1">
                          {getVisiblePageNumbers(
                            divisionCurrentPage,
                            totalDivisionPages
                          ).map((pageNum) => (
                            <button
                              key={pageNum}
                              onClick={() => setDivisionCurrentPage(pageNum)}
                              className={cn(
                                'h-8 rounded border px-2 py-1 text-xs font-medium transition-colors',
                                divisionCurrentPage === pageNum
                                  ? 'border-blue-600 bg-blue-600 text-white'
                                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                              )}
                            >
                              {pageNum}
                            </button>
                          ))}
                        </div>
                        <button
                          onClick={() =>
                            setDivisionCurrentPage(
                              Math.min(totalDivisionPages, divisionCurrentPage + 1)
                            )
                          }
                          disabled={
                            divisionCurrentPage === totalDivisionPages ||
                            totalDivisionPages === 0
                          }
                          className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <ChevronRight className="h-3 w-3" />
                        </button>
                        <div className="relative" ref={divisionColumnRef}>
                          <button
                            onClick={() =>
                              setShowDivisionColumnPanel((open) => !open)
                            }
                            className="h-8 w-8 rounded p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                            title="Column settings"
                          >
                            <Columns3 className="h-4 w-4" />
                          </button>

                          {showDivisionColumnPanel && (
                            <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-lg border border-slate-200 bg-white shadow-lg">
                              <div className="border-b border-slate-200 px-4 py-3">
                                <p className="text-xs font-semibold text-slate-700">
                                  Visible Columns
                                </p>
                              </div>
                              <div className="max-h-80 space-y-3 overflow-y-auto px-4 py-3">
                                <div className="space-y-2">
                                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                    Fixed Columns
                                  </p>
                                  {Object.entries(visibleDivisionColumns).map(
                                    ([column, visible]) => (
                                      <label
                                        key={column}
                                        className="flex cursor-pointer items-center gap-2"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={visible}
                                          onChange={() => {
                                            setVisibleDivisionColumns((prev) => ({
                                              ...prev,
                                              [column]:
                                                !prev[
                                                  column as keyof typeof visibleDivisionColumns
                                                ],
                                            }));
                                          }}
                                          className="h-4 w-4 rounded border-slate-300"
                                        />
                                        <span className="text-xs text-slate-700">
                                          {column
                                            .replace(/([A-Z])/g, ' $1')
                                            .replace(/^./, (value) => value.toUpperCase())}
                                        </span>
                                      </label>
                                    )
                                  )}
                                </div>

                                <div className="space-y-2">
                                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                    Leave Type Columns
                                  </p>
                                  {divisionEntitlementColumns.length === 0 ? (
                                    <p className="text-xs text-slate-500">
                                      No leave type columns available
                                    </p>
                                  ) : (
                                    divisionEntitlementColumns.map((column) => (
                                      <label
                                        key={column.key}
                                        className="flex cursor-pointer items-center gap-2"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={
                                            !hiddenDivisionEntitlementColumns[column.key]
                                          }
                                          onChange={() => {
                                            setHiddenDivisionEntitlementColumns((prev) => {
                                              const next = { ...prev };
                                              if (next[column.key]) {
                                                delete next[column.key];
                                              } else {
                                                next[column.key] = true;
                                              }
                                              return next;
                                            });
                                          }}
                                          className="h-4 w-4 rounded border-slate-300"
                                        />
                                        <span className="text-xs text-slate-700">
                                          {formatLeaveColumnLabel(column.name)}
                                        </span>
                                      </label>
                                    ))
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <CardContent className="p-0">
                    <div className={REPORT_TABLE_WRAPPER_CLASS}>
                      <Table className="min-w-max">
                        <TableHeader>
                          <TableRow className={REPORT_TABLE_HEADER_ROW_CLASS}>
                            {visibleDivisionColumns.division && (
                              <TableHead className="border-b border-r border-slate-200 bg-slate-50">Division</TableHead>
                            )}
                            {visibleDivisionColumns.applications && (
                              <TableHead className="border-b border-r border-slate-200 bg-slate-50 text-center">Applications</TableHead>
                            )}
                            {visibleDivisionColumns.totalDays && (
                              <TableHead className="border-b border-r border-slate-200 bg-slate-50 text-center">Total Days</TableHead>
                            )}
                            {visibleDivisionEntitlementColumns.map((column) => (
                              <TableHead key={column.key} className="border-b border-r border-slate-200 bg-slate-50 text-center">
                                {formatLeaveColumnLabel(column.name)}
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {paginatedDivisionRows.length === 0 ? (
                            <TableRow>
                              <TableCell
                                colSpan={Math.max(divisionVisibleColumnCount, 1)}
                                className="text-center py-8 text-muted-foreground"
                              >
                                No division data available
                              </TableCell>
                            </TableRow>
                          ) : (
                            paginatedDivisionRows.map((item, index) => (
                              <TableRow key={item.division_id || `div-${index}`}>
                                {visibleDivisionColumns.division && (
                                  <TableCell className="border-b border-r border-slate-200 font-medium">
                                    {item.division_name || 'Unassigned'}
                                  </TableCell>
                                )}
                                {visibleDivisionColumns.applications && (
                                  <TableCell className="border-b border-r border-slate-200 text-center">{item.count}</TableCell>
                                )}
                                {visibleDivisionColumns.totalDays && (
                                  <TableCell className="border-b border-r border-slate-200 text-center">{item.total_days}</TableCell>
                                )}
                                {visibleDivisionEntitlementColumns.map((column) => (
                                  <TableCell key={column.key} className="border-b border-r border-slate-200 text-center">
                                    {item.entitlementCounts[column.key] || 0}
                                  </TableCell>
                                ))}
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* By Employee Tab */}
              <TabsContent value="by-employee" className="m-0">
                <Card className={REPORT_INNER_CARD_CLASS}>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-4">
                      <CardTitle className="text-base font-semibold text-slate-900">Summary by Employee</CardTitle>
                      {employeeLeaveMetricsLoading && (
                        <p className="text-sm text-muted-foreground">
                          Loading leave entitlement balances...
                        </p>
                      )}
                    </div>
                  </CardHeader>
                  <div className="sticky top-[7rem] z-30 bg-white shadow-sm">
                    <div className="border-b border-slate-200 px-6 py-4">
                      <div className="relative w-full lg:w-80">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                          type="text"
                          placeholder="Search employee, department, division..."
                          value={employeeSearchTerm}
                          onChange={(e) => {
                            setEmployeeSearchTerm(e.target.value);
                            setEmployeeCurrentPage(1);
                          }}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-6 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-slate-600">
                          {filteredEmployeeRows.length === 0
                            ? '0 items'
                            : `${(employeeCurrentPage - 1) * employeePageSize + 1}–${Math.min(
                                employeeCurrentPage * employeePageSize,
                                filteredEmployeeRows.length
                              )} of ${filteredEmployeeRows.length}`}
                        </span>
                        <select
                          value={employeePageSize}
                          onChange={(e) => {
                            setEmployeePageSize(Number(e.target.value));
                            setEmployeeCurrentPage(1);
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
                          disabled={!reportData || exportingWorkbook || employeeLeaveMetricsLoading}
                          className="h-8 w-8 border-slate-200 text-slate-600 hover:bg-slate-50"
                          title="Export to Excel"
                          aria-label="Export to Excel"
                        >
                          {exportingWorkbook ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <FileSpreadsheet className="h-4 w-4" />
                          )}
                        </Button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            setEmployeeCurrentPage(Math.max(1, employeeCurrentPage - 1))
                          }
                          disabled={employeeCurrentPage === 1}
                          className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <ChevronLeft className="h-3 w-3" />
                        </button>
                        <div className="flex items-center gap-1">
                          {getVisiblePageNumbers(
                            employeeCurrentPage,
                            totalEmployeePages
                          ).map((pageNum) => (
                            <button
                              key={pageNum}
                              onClick={() => setEmployeeCurrentPage(pageNum)}
                              className={cn(
                                'h-8 rounded border px-2 py-1 text-xs font-medium transition-colors',
                                employeeCurrentPage === pageNum
                                  ? 'border-blue-600 bg-blue-600 text-white'
                                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                              )}
                            >
                              {pageNum}
                            </button>
                          ))}
                        </div>
                        <button
                          onClick={() =>
                            setEmployeeCurrentPage(
                              Math.min(totalEmployeePages, employeeCurrentPage + 1)
                            )
                          }
                          disabled={
                            employeeCurrentPage === totalEmployeePages ||
                            totalEmployeePages === 0
                          }
                          className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <ChevronRight className="h-3 w-3" />
                        </button>
                        <div className="relative" ref={employeeColumnRef}>
                          <button
                            onClick={() =>
                              setShowEmployeeColumnPanel((open) => !open)
                            }
                            className="h-8 w-8 rounded p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                            title="Column settings"
                          >
                            <Columns3 className="h-4 w-4" />
                          </button>

                          {showEmployeeColumnPanel && (
                            <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-lg border border-slate-200 bg-white shadow-lg">
                              <div className="border-b border-slate-200 px-4 py-3">
                                <p className="text-xs font-semibold text-slate-700">
                                  Visible Columns
                                </p>
                              </div>
                              <div className="max-h-80 space-y-3 overflow-y-auto px-4 py-3">
                                <div className="space-y-2">
                                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                    Fixed Columns
                                  </p>
                                  {Object.entries(visibleEmployeeColumns).map(
                                    ([column, visible]) => (
                                      <label
                                        key={column}
                                        className="flex cursor-pointer items-center gap-2"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={visible}
                                          onChange={() => {
                                            setVisibleEmployeeColumns((prev) => ({
                                              ...prev,
                                              [column]:
                                                !prev[
                                                  column as keyof typeof visibleEmployeeColumns
                                                ],
                                            }));
                                          }}
                                          className="h-4 w-4 rounded border-slate-300"
                                        />
                                        <span className="text-xs text-slate-700">
                                          {column
                                            .replace(/([A-Z])/g, ' $1')
                                            .replace(/^./, (value) =>
                                              value.toUpperCase()
                                            )}
                                        </span>
                                      </label>
                                    )
                                  )}
                                </div>

                                <div className="space-y-2">
                                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                    Leave Type Columns
                                  </p>
                                  {entitlementColumns.length === 0 ? (
                                    <p className="text-xs text-slate-500">
                                      No leave type columns available
                                    </p>
                                  ) : (
                                    entitlementColumns.map((column) => (
                                      <label
                                        key={column.key}
                                        className="flex cursor-pointer items-center gap-2"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={
                                            !hiddenEmployeeEntitlementColumns[column.key]
                                          }
                                          onChange={() => {
                                            setHiddenEmployeeEntitlementColumns(
                                              (prev) => {
                                                const next = { ...prev };

                                                if (next[column.key]) {
                                                  delete next[column.key];
                                                } else {
                                                  next[column.key] = true;
                                                }

                                                return next;
                                              }
                                            );
                                          }}
                                          className="h-4 w-4 rounded border-slate-300"
                                        />
                                        <span className="text-xs text-slate-700">
                                          {formatEmployeeLeaveMetricLabel(column.name)}
                                        </span>
                                      </label>
                                    ))
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="border-x border-slate-200">
                      <div
                        ref={employeeHeaderScrollRef}
                        className="overflow-hidden"
                      >
                        <table
                          className="caption-bottom table-fixed border-separate border-spacing-0 text-xs whitespace-nowrap"
                          style={{
                            width: `${employeeTableWidth}px`,
                            minWidth: `${employeeTableWidth}px`,
                            maxWidth: `${employeeTableWidth}px`,
                          }}
                        >
                          <colgroup>
                            {employeeTableColumns.map((column) => (
                              <col
                                key={`employee-header-col-${column.key}`}
                                style={{
                                  width: `${column.width}px`,
                                  minWidth: `${column.width}px`,
                                  maxWidth: `${column.width}px`,
                                }}
                              />
                            ))}
                          </colgroup>
                          <thead className="[&_tr]:border-b">
                            <tr className={REPORT_TABLE_HEADER_ROW_CLASS}>
                              {visibleEmployeeColumns.employeeNo && (
                                <th
                                  rowSpan={hasEmployeeAnnualGroup ? 2 : 1}
                                  className="h-10 border-b border-r border-slate-200 bg-slate-50 px-2 text-left align-middle font-medium text-muted-foreground whitespace-normal break-words"
                                >
                                  Employee No
                                </th>
                              )}
                              {visibleEmployeeColumns.employeeName && (
                                <th
                                  rowSpan={hasEmployeeAnnualGroup ? 2 : 1}
                                  className="h-10 border-b border-r border-slate-200 bg-slate-50 px-2 text-left align-middle font-medium text-muted-foreground whitespace-normal break-words"
                                >
                                  Employee Name
                                </th>
                              )}
                              {visibleEmployeeColumns.department && (
                                <th
                                  rowSpan={hasEmployeeAnnualGroup ? 2 : 1}
                                  className="h-10 border-b border-r border-slate-200 bg-slate-50 px-2 text-left align-middle font-medium text-muted-foreground whitespace-normal break-words"
                                >
                                  Department
                                </th>
                              )}
                              {visibleEmployeeColumns.division && (
                                <th
                                  rowSpan={hasEmployeeAnnualGroup ? 2 : 1}
                                  className="h-10 border-b border-r border-slate-200 bg-slate-50 px-2 text-left align-middle font-medium text-muted-foreground whitespace-normal break-words"
                                >
                                  Division
                                </th>
                              )}
                              {employeeEntitlementDisplayColumns.map((entry) =>
                                entry.kind === 'annual-group' ? (
                                  <th
                                    key="annual-group"
                                    colSpan={3}
                                    className="h-10 border-b border-r border-slate-200 bg-slate-50 px-2 text-center align-middle font-medium leading-4 text-muted-foreground whitespace-normal break-words"
                                  >
                                    <span className="block">Annual</span>
                                    <span className="block">(Used / Enti.)</span>
                                  </th>
                                ) : (
                                  <th
                                    key={entry.column.key}
                                    rowSpan={hasEmployeeAnnualGroup ? 2 : 1}
                                    className="h-10 border-b border-r border-slate-200 bg-slate-50 px-2 text-center align-middle font-medium leading-4 text-muted-foreground whitespace-normal break-words"
                                  >
                                    <span className="block">
                                      {formatLeaveColumnLabel(entry.column.name)}
                                    </span>
                                    <span className="block">(Used / Enti.)</span>
                                  </th>
                                )
                              )}
                            </tr>
                            {hasEmployeeAnnualGroup && (
                              <tr className={REPORT_TABLE_HEADER_ROW_CLASS}>
                                <th className="h-10 border-b border-r border-slate-200 bg-slate-50 px-2 text-center align-middle font-medium text-muted-foreground">
                                  AL
                                </th>
                                <th className="h-10 border-b border-r border-slate-200 bg-slate-50 px-2 text-center align-middle font-medium text-muted-foreground">
                                  EL
                                </th>
                                <th className="h-10 border-b border-r border-slate-200 bg-slate-50 px-2 text-center align-middle font-medium text-muted-foreground">
                                  Total
                                </th>
                              </tr>
                            )}
                          </thead>
                        </table>
                      </div>
                    </div>
                  </div>

                  <CardContent className="p-0">
                    <div
                      ref={employeeBodyScrollRef}
                      onScroll={() => syncEmployeeTableScroll('body')}
                      className={cn(
                        'relative w-full max-w-full overflow-x-auto overflow-y-hidden border border-slate-200 border-t-0 bg-white touch-pan-y [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden',
                        isEmployeeTableDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
                      )}
                      onDragStart={(event) => event.preventDefault()}
                      onMouseDown={handleEmployeeTableMouseDown}
                      onTouchStart={handleEmployeeTableTouchStart}
                      onTouchEnd={endStatusTableDrag}
                      onTouchCancel={endStatusTableDrag}
                    >
                        <table
                          className="caption-bottom table-fixed border-separate border-spacing-0 text-xs"
                        style={{
                          width: `${employeeTableWidth}px`,
                          minWidth: `${employeeTableWidth}px`,
                          maxWidth: `${employeeTableWidth}px`,
                        }}
                      >
                        <colgroup>
                          {employeeTableColumns.map((column) => (
                            <col
                              key={`employee-body-col-${column.key}`}
                              style={{
                                width: `${column.width}px`,
                                minWidth: `${column.width}px`,
                                maxWidth: `${column.width}px`,
                              }}
                            />
                          ))}
                        </colgroup>
                        <tbody className="[&_tr:last-child]:border-0">
                          {paginatedEmployeeRows.length === 0 ? (
                            <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                              <td
                                colSpan={Math.max(employeeVisibleColumnCount, 1)}
                                className="border-b border-slate-200 py-8 text-center text-muted-foreground"
                              >
                                No employee data available
                              </td>
                            </tr>
                          ) : (
                            paginatedEmployeeRows.map((item) => (
                              <tr
                                key={item.employee_id}
                                className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
                              >
                                {visibleEmployeeColumns.employeeNo && (
                                  <td className="border-b border-r border-slate-200 p-2 align-middle font-medium whitespace-normal break-words">
                                    {item.employee_no}
                                  </td>
                                )}
                                {visibleEmployeeColumns.employeeName && (
                                  <td className="border-b border-r border-slate-200 p-2 align-middle whitespace-normal break-words">
                                    {item.employee_name}
                                  </td>
                                )}
                                {visibleEmployeeColumns.department && (
                                  <td className="border-b border-r border-slate-200 p-2 align-middle whitespace-normal break-words">
                                    {item.department_name || '-'}
                                  </td>
                                )}
                                {visibleEmployeeColumns.division && (
                                  <td className="border-b border-r border-slate-200 p-2 align-middle whitespace-normal break-words">
                                    {item.division_name || '-'}
                                  </td>
                                )}
                                {employeeEntitlementDisplayColumns.map((entry) => {
                                  if (entry.kind === 'annual-group') {
                                    const annualMetric =
                                      visibleEmployeeAnnualEntitlementColumn
                                        ? item.leaveMetrics[
                                            visibleEmployeeAnnualEntitlementColumn.key
                                          ]
                                        : null;

                                    return (
                                      <React.Fragment key="annual-group">
                                        <td className="border-b border-r border-slate-200 p-2 text-center align-middle">
                                          {formatEmployeeAnnualAlUsedDays(annualMetric)}
                                        </td>
                                        <td className="border-b border-r border-slate-200 p-2 text-center align-middle">
                                          {formatEmployeeAnnualEllUsedDays(annualMetric)}
                                        </td>
                                        <td className="border-b border-r border-slate-200 p-2 text-center align-middle">
                                          {formatEmployeeAnnualTotal(annualMetric)}
                                        </td>
                                      </React.Fragment>
                                    );
                                  }

                                  const metric = item.leaveMetrics[entry.column.key];

                                  return (
                                    <td
                                      key={entry.column.key}
                                      className="border-b border-r border-slate-200 p-2 text-center align-middle"
                                    >
                                      {metric
                                        ? metric.display || `${metric.usedDays}/${metric.entitledDays}`
                                        : '-'}
                                    </td>
                                  );
                                })}
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

                            {/* By Division Tab */}
              <TabsContent value="by-branch" className="m-0">
                <Card className={REPORT_INNER_CARD_CLASS}>
                  <CardHeader>
                    <CardTitle className="text-base font-semibold text-slate-900">Summary by Branch</CardTitle>
                  </CardHeader>
                  <div className="sticky top-[7rem] z-30 bg-white shadow-sm">
                    <div className="border-b border-slate-200 px-6 py-4">
                      <div className="relative w-full lg:w-80">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                          type="text"
                          placeholder="Search branch..."
                          value={branchSearchTerm}
                          onChange={(e) => {
                            setBranchSearchTerm(e.target.value);
                            setBranchCurrentPage(1);
                          }}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-6 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-slate-600">
                          {filteredBranchRows.length === 0
                            ? '0 items'
                            : `${(branchCurrentPage - 1) * branchPageSize + 1}–${Math.min(
                                branchCurrentPage * branchPageSize,
                                filteredBranchRows.length
                              )} of ${filteredBranchRows.length}`}
                        </span>
                        <select
                          value={branchPageSize}
                          onChange={(e) => {
                            setBranchPageSize(Number(e.target.value));
                            setBranchCurrentPage(1);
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
                          disabled={!reportData || exportingWorkbook || employeeLeaveMetricsLoading}
                          className="h-8 w-8 border-slate-200 text-slate-600 hover:bg-slate-50"
                          title="Export to Excel"
                          aria-label="Export to Excel"
                        >
                          {exportingWorkbook ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <FileSpreadsheet className="h-4 w-4" />
                          )}
                        </Button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            setBranchCurrentPage(Math.max(1, branchCurrentPage - 1))
                          }
                          disabled={branchCurrentPage === 1}
                          className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <ChevronLeft className="h-3 w-3" />
                        </button>
                        <div className="flex items-center gap-1">
                          {getVisiblePageNumbers(branchCurrentPage, totalBranchPages).map(
                            (pageNum) => (
                              <button
                                key={pageNum}
                                onClick={() => setBranchCurrentPage(pageNum)}
                                className={cn(
                                  'h-8 rounded border px-2 py-1 text-xs font-medium transition-colors',
                                  branchCurrentPage === pageNum
                                    ? 'border-blue-600 bg-blue-600 text-white'
                                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                )}
                              >
                                {pageNum}
                              </button>
                            )
                          )}
                        </div>
                        <button
                          onClick={() =>
                            setBranchCurrentPage(
                              Math.min(totalBranchPages, branchCurrentPage + 1)
                            )
                          }
                          disabled={
                            branchCurrentPage === totalBranchPages ||
                            totalBranchPages === 0
                          }
                          className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <ChevronRight className="h-3 w-3" />
                        </button>
                        <div className="relative" ref={branchColumnRef}>
                          <button
                            onClick={() => setShowBranchColumnPanel((open) => !open)}
                            className="h-8 w-8 rounded p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                            title="Column settings"
                          >
                            <Columns3 className="h-4 w-4" />
                          </button>

                          {showBranchColumnPanel && (
                            <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-lg border border-slate-200 bg-white shadow-lg">
                              <div className="border-b border-slate-200 px-4 py-3">
                                <p className="text-xs font-semibold text-slate-700">
                                  Visible Columns
                                </p>
                              </div>
                              <div className="max-h-80 space-y-2 overflow-y-auto px-4 py-3">
                                {Object.entries(visibleBranchColumns).map(([column, visible]) => (
                                  <label
                                    key={column}
                                    className="flex cursor-pointer items-center gap-2"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={visible}
                                      onChange={() => {
                                        setVisibleBranchColumns((prev) => ({
                                          ...prev,
                                          [column]:
                                            !prev[column as keyof typeof visibleBranchColumns],
                                        }));
                                      }}
                                      className="h-4 w-4 rounded border-slate-300"
                                    />
                                    <span className="text-xs text-slate-700">
                                      {column
                                        .replace(/([A-Z])/g, ' $1')
                                        .replace(/^./, (value) => value.toUpperCase())}
                                    </span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <CardContent className="p-0">
                    <div className={REPORT_TABLE_WRAPPER_CLASS}>
                      <Table className="min-w-max">
                        <TableHeader>
                          <TableRow className={REPORT_TABLE_HEADER_ROW_CLASS}>
                            {visibleBranchColumns.branch && (
                              <TableHead className="border-b border-r border-slate-200 bg-slate-50">Branch</TableHead>
                            )}
                            {visibleBranchColumns.applications && (
                              <TableHead className="border-b border-r border-slate-200 bg-slate-50 text-center">Applications</TableHead>
                            )}
                            {visibleBranchColumns.totalDays && (
                              <TableHead className="border-b border-r border-slate-200 bg-slate-50 text-center">Total Days</TableHead>
                            )}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {paginatedBranchRows.length === 0 ? (
                            <TableRow>
                              <TableCell
                                colSpan={Math.max(branchVisibleColumnCount, 1)}
                                className="text-center py-8 text-muted-foreground"
                              >
                                No branch data available
                              </TableCell>
                            </TableRow>
                          ) : (
                            paginatedBranchRows.map((item, index) => (
                              <TableRow key={item.branch_id || `div-${index}`}>
                                {visibleBranchColumns.branch && (
                                  <TableCell className="border-b border-r border-slate-200 font-medium">
                                    {item.branch_name || 'Unassigned'}
                                  </TableCell>
                                )}
                                {visibleBranchColumns.applications && (
                                  <TableCell className="border-b border-r border-slate-200 text-center">{item.count}</TableCell>
                                )}
                                {visibleBranchColumns.totalDays && (
                                  <TableCell className="border-b border-r border-slate-200 text-center">{item.total_days}</TableCell>
                                )}
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              </Tabs>
            </div>
          </>
        )}

        {/* Empty State */}
        {!reportData && !loading && !error && (
          <Card className={REPORT_CARD_CLASS}>
            <CardContent className="py-16">
              <div className="text-center">
                <FileText className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                <h3 className="mb-2 text-lg font-medium">No Report Generated</h3>
                <p className="mb-4 text-muted-foreground">
                  Select the filters above and click "Generate Report" to view leave data
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
