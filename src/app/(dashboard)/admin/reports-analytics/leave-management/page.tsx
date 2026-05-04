'use client';

import type React from 'react';
import { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Filter,
  Download,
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
  ChevronsLeft,
  ChevronsRight,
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

const EMPLOYEE_LEAVE_SUMMARY_KEYS = [
  'annual',
  'medical',
  'hospitalization',
  'compassionate',
  'marriage',
  'hajj',
  'paternity',
  'maternity',
  'meeting_seminar',
] as const;

const CHART_COLORS = ['#0f766e', '#2563eb', '#d97706', '#7c3aed', '#dc2626', '#059669'];
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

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
  balanceDays: number;
  entitledDays: number;
};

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

const formatPercentage = (value: number) => `${value.toFixed(2)}%`;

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
    balanceDays: Number(category.balance_days || 0),
    entitledDays: Number(category.entitled_days || 0),
  };
};

const extractEmployeeLeaveMetrics = (
  employee: EmployeeManagementEmployeeItem
): Record<string, EmployeeLeaveMetric> => {
  const metrics: Record<string, EmployeeLeaveMetric> = {};

  for (const key of EMPLOYEE_LEAVE_SUMMARY_KEYS) {
    const metric = getLeaveMetricFromCategory(employee.leave_summary?.[key]);

    if (!metric) {
      continue;
    }

    metrics[normalizeLeaveTypeKey(metric.leaveTypeName || metric.leaveTypeCode)] = metric;
  }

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
  const [exportingWorkbook, setExportingWorkbook] = useState(false);
  const [activeTab, setActiveTab] = useState<LeaveReportTab>('details');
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

        entitlementColumns.forEach((column) => {
          row[`${column.name} Count`] = item.entitlementCounts[column.key] || 0;
        });

        return row;
      });

      const leaveTypeSheetRows = leaveTypeRows.map((item) => ({
        'Leave Type': item.leave_type,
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

        entitlementColumns.forEach((column) => {
          row[`${column.name} Count`] = item.entitlementCounts[column.key] || 0;
        });

        return row;
      });

      const divisionSheetRows = divisionRows.map((item) => {
        const row: Record<string, unknown> = {
          Division: item.division_name || 'Unassigned',
          Applications: item.count,
          'Total Days': item.total_days,
        };

        entitlementColumns.forEach((column) => {
          row[`${column.name} Count`] = item.entitlementCounts[column.key] || 0;
        });

        return row;
      });

      const employeeSheetRows = employeeRows.map((item) => {
        const row: Record<string, unknown> = {
          'Employee No': item.employee_no,
          'Employee Name': item.employee_name,
          Department: item.department_name || '-',
          Division: item.division_name || '-',
          Applications: item.total_applications,
          'Total Days': item.total_days,
        };

        entitlementColumns.forEach((column) => {
          const metric = item.leaveMetrics[column.key];
          row[`${column.name} (used/balance)`] = metric
            ? `${metric.usedDays}/${metric.balanceDays}`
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

  // Pagination
  const totalPages = Math.ceil(filteredDetails.length / pageSize);
  const paginatedDetails = filteredDetails.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  useEffect(() => {
    const targetEmployees = reportData?.summary.by_employee || [];

    if (targetEmployees.length === 0) {
      setEmployeeLeaveMetrics({});
      setEmployeeLeaveMetricsLoading(false);
      return;
    }

    let ignore = false;

    const loadEmployeeLeaveMetrics = async () => {
      setEmployeeLeaveMetricsLoading(true);
      setEmployeeLeaveMetrics({});

      try {
        const pendingEmployeeIds = new Set(
          targetEmployees.map((employee) => employee.employee_id)
        );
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
            if (!pendingEmployeeIds.has(employee.id)) {
              return;
            }

            metricsByEmployee[employee.id] = extractEmployeeLeaveMetrics(employee);
            pendingEmployeeIds.delete(employee.id);
          });

          page += 1;
        } while (page <= totalPages && pendingEmployeeIds.size > 0);

        if (!ignore) {
          setEmployeeLeaveMetrics(metricsByEmployee);
        }
      } catch (loadError) {
        if (!ignore) {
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
  }, [employeeLeaveMetrics, reportData?.summary.by_leave_type]);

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

  const leaveTypeRows = useMemo(() => {
    const totalApplications = reportData?.summary.total_applications || 0;
    const balanceTotals = entitlementColumns.reduce<Record<string, number>>((totals, column) => {
      totals[column.key] = 0;
      return totals;
    }, {});

    Object.values(employeeLeaveMetrics).forEach((employeeMetricsByType) => {
      Object.entries(employeeMetricsByType).forEach(([key, metric]) => {
        balanceTotals[key] = (balanceTotals[key] || 0) + metric.balanceDays;
      });
    });

    return (reportData?.summary.by_leave_type || []).map((item) => {
      const key = normalizeLeaveTypeKey(item.leave_type || item.leave_type_code);
      const percentage =
        totalApplications > 0 ? (item.count / totalApplications) * 100 : 0;

      return {
        ...item,
        key,
        percentage,
        availableBalance: balanceTotals[key] || 0,
      };
    });
  }, [employeeLeaveMetrics, entitlementColumns, reportData?.summary]);

  const employeeRows = useMemo(() => {
    return (reportData?.summary.by_employee || []).map((item) => ({
      ...item,
      leaveMetrics: employeeLeaveMetrics[item.employee_id] || {},
    }));
  }, [employeeLeaveMetrics, reportData?.summary.by_employee]);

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
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {/* <Button variant="outline" size="sm" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button> */}
              <div>
                <h1 className="text-xl font-semibold">Monthly Leave Report</h1>
                <p className="text-sm text-muted-foreground">
                  View and analyze leave applications by month
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                onClick={handleExport}
                disabled={!reportData || exportingWorkbook || employeeLeaveMetricsLoading}
              >
                <Download className="h-4 w-4 mr-2" />
                {exportingWorkbook ? 'Exporting...' : 'Export Excel'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Filters */}
        <Card className="mb-6">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Report Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Year */}
              <div className="space-y-2">
                <Label>Year *</Label>
                <Select
                  value={selectedYear.toString()}
                  onValueChange={(value) => setSelectedYear(parseInt(value))}
                >
                  <SelectTrigger>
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
                  <SelectTrigger>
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
                      className="w-full justify-between h-9 font-normal"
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
                  <SelectTrigger>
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
                      className="w-full justify-between h-9 font-normal"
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
                      className="w-full justify-between h-9 font-normal"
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

            <div className="flex justify-end mt-4">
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
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <p className="text-red-600">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Report Content */}
        {reportData && (
          <>
            {/* Report Header Info */}
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">
                  {reportData.report_period.month_name} {reportData.report_period.year}
                </h2>
                <p className="text-sm text-muted-foreground">
                  Branch: {reportData.branch.name} | Period: {reportData.report_period.start_date} to {reportData.report_period.end_date}
                </p>
              </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Applications</p>
                      <p className="text-2xl font-bold">{reportData.summary.total_applications}</p>
                    </div>
                    <div className="p-3 bg-blue-100 rounded-full">
                      <FileText className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Days</p>
                      <p className="text-2xl font-bold">{reportData.summary.total_days}</p>
                    </div>
                    <div className="p-3 bg-purple-100 rounded-full">
                      <Calendar className="h-6 w-6 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Employees</p>
                      <p className="text-2xl font-bold">{reportData.summary.by_employee.length}</p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-full">
                      <Users className="h-6 w-6 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Leave Types</p>
                      <p className="text-2xl font-bold">{reportData.summary.by_leave_type.length}</p>
                    </div>
                    <div className="p-3 bg-orange-100 rounded-full">
                      <FileText className="h-6 w-6 text-orange-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tabs for Summary and Details */}
            <Tabs
              value={activeTab}
              onValueChange={(value) => setActiveTab(value as LeaveReportTab)}
              className="w-full"
            >
              <TabsList className="mb-4">
                <TabsTrigger value="details">Leave Details</TabsTrigger>
                <TabsTrigger value="by-status">By Status</TabsTrigger>
                <TabsTrigger value="by-leave-type">By Leave Type</TabsTrigger>
                <TabsTrigger value="by-department">By Department</TabsTrigger>
                <TabsTrigger value="by-division">By Division</TabsTrigger>
                <TabsTrigger value="by-employee">By Employee</TabsTrigger>
                {
                 selectedBranchId === '0' && <TabsTrigger value="by-branch">By Branch</TabsTrigger>
                }
                
              </TabsList>

              {/* Details Tab */}
              <TabsContent value="details">
                <Card>
                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">Leave Applications</CardTitle>
                      <div className="flex items-center gap-2">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                          <Input
                            type="text"
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={(e) => {
                              setSearchTerm(e.target.value);
                              setCurrentPage(1);
                            }}
                            className="w-64 pl-10"
                          />
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-12">No</TableHead>
                            <TableHead>Employee</TableHead>
                            <TableHead>Department</TableHead>
                            <TableHead>Division</TableHead>
                            <TableHead>Leave Type</TableHead>
                            <TableHead>Duration</TableHead>
                            <TableHead>Leave Duration</TableHead>
                            {/* <TableHead className="text-center">Total Days</TableHead> */}
                            <TableHead>Status</TableHead>
                            <TableHead>Applied</TableHead>
                            <TableHead>Approved By</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {paginatedDetails.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                                No leave applications found
                              </TableCell>
                            </TableRow>
                          ) : (
                            paginatedDetails.map((item, index) => (
                              <TableRow key={`${item.id}-${index}`}>
                                <TableCell className="text-muted-foreground">
                                  {(currentPage - 1) * pageSize + index + 1}
                                </TableCell>
                                <TableCell>
                                  <div>
                                    <p className="font-medium">{item.employee_name}</p>
                                    <p className="text-xs text-muted-foreground">{item.employee_no}</p>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <span className="text-sm">{item.department_name || '-'}</span>
                                </TableCell>
                                <TableCell>
                                  <span className="text-sm">{item.division_name || '-'}</span>
                                </TableCell>
                                <TableCell>{item.leave_type}</TableCell>
                                <TableCell>
                                  <div>
                                    <p className="text-sm">{formatDate(item.start_date)}</p>
                                    <p className="text-xs text-muted-foreground">to {formatDate(item.end_date)}</p>
                                  </div>
                                </TableCell>
                                <TableCell>{item.total_days} Days ({formatDayType(item.day_type)})</TableCell>
                                {/* <TableCell className="text-center">
                                  <span className="font-medium">{item.total_days}</span>
                                </TableCell> */}
                                <TableCell>
                                  {getStatusBadge(item.status_code, item.status)}
                                </TableCell>
                                <TableCell className="text-sm">
                                  {formatDateTime(item.applied_at)}
                                </TableCell>
                                <TableCell>
                                  {item.approved_by_name ? (
                                    <div>
                                      <p className="text-sm">{item.approved_by_name}</p>
                                      <p className="text-xs text-muted-foreground">
                                        {formatDateTime(item.approved_at)}
                                      </p>
                                    </div>
                                  ) : (
                                    <span className="text-muted-foreground">-</span>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>

                    {/* Pagination */}
                    {filteredDetails.length > 0 && (
                      <div className="flex items-center justify-between mt-4">
                        <div className="text-sm text-muted-foreground">
                          Showing {(currentPage - 1) * pageSize + 1} to{' '}
                          {Math.min(currentPage * pageSize, filteredDetails.length)} of{' '}
                          {filteredDetails.length} entries
                        </div>
                        <div className="flex items-center gap-2">
                          <Select
                            value={pageSize.toString()}
                            onValueChange={(value) => {
                              setPageSize(parseInt(value));
                              setCurrentPage(1);
                            }}
                          >
                            <SelectTrigger className="w-20">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="10">10</SelectItem>
                              <SelectItem value="20">20</SelectItem>
                              <SelectItem value="50">50</SelectItem>
                              <SelectItem value="100">100</SelectItem>
                            </SelectContent>
                          </Select>

                          <div className="flex items-center gap-1">
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => setCurrentPage(1)}
                              disabled={currentPage === 1}
                            >
                              <ChevronsLeft className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                              disabled={currentPage === 1}
                            >
                              <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <span className="px-3 text-sm">
                              Page {currentPage} of {totalPages}
                            </span>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                              disabled={currentPage === totalPages}
                            >
                              <ChevronRight className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => setCurrentPage(totalPages)}
                              disabled={currentPage === totalPages}
                            >
                              <ChevronsRight className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* By Status Tab */}
              <TabsContent value="by-status">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Summary by Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto rounded-md border">
                      <Table className="min-w-max">
                        <TableHeader>
                          <TableRow>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-center">Applications</TableHead>
                            <TableHead className="text-center">Total Days</TableHead>
                            {entitlementColumns.map((column) => (
                              <TableHead key={column.key} className="text-center">
                                {column.name} Count
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {statusRows.map((item) => (
                            <TableRow key={item.status_id}>
                              <TableCell>
                                {getStatusBadge(item.status_code, item.status)}
                              </TableCell>
                              <TableCell className="text-center font-medium">
                                {item.count}
                              </TableCell>
                              <TableCell className="text-center">{item.total_days}</TableCell>
                              {entitlementColumns.map((column) => (
                                <TableCell key={column.key} className="text-center">
                                  {item.entitlementCounts[column.key] || 0}
                                </TableCell>
                              ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* By Leave Type Tab */}
              <TabsContent value="by-leave-type">
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Summary by Leave Type</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Leave Type</TableHead>
                              <TableHead className="text-center">Applications</TableHead>
                              <TableHead className="text-center">Total Days</TableHead>
                              <TableHead className="text-center">Percentage</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {leaveTypeRows.map((item) => (
                              <TableRow key={item.leave_type_id}>
                                <TableCell className="font-medium">{item.leave_type}</TableCell>
                                <TableCell className="text-center">{item.count}</TableCell>
                                <TableCell className="text-center">{item.total_days}</TableCell>
                                <TableCell className="text-center">
                                  {formatPercentage(item.percentage)}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">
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
              <TabsContent value="by-department">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Summary by Department</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto rounded-md border">
                      <Table className="min-w-max">
                        <TableHeader>
                          <TableRow>
                            <TableHead>Department</TableHead>
                            <TableHead className="text-center">Applications</TableHead>
                            <TableHead className="text-center">Total Days</TableHead>
                            {entitlementColumns.map((column) => (
                              <TableHead key={column.key} className="text-center">
                                {column.name} Count
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {departmentRows.length === 0 ? (
                            <TableRow>
                              <TableCell
                                colSpan={3 + entitlementColumns.length}
                                className="text-center py-8 text-muted-foreground"
                              >
                                No department data available
                              </TableCell>
                            </TableRow>
                          ) : (
                            departmentRows.map((item, index) => (
                              <TableRow key={item.department_id || `dept-${index}`}>
                                <TableCell className="font-medium">
                                  {item.department_name || 'Unassigned'}
                                </TableCell>
                                <TableCell className="text-center">{item.count}</TableCell>
                                <TableCell className="text-center">{item.total_days}</TableCell>
                                {entitlementColumns.map((column) => (
                                  <TableCell key={column.key} className="text-center">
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
              <TabsContent value="by-division">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Summary by Division</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto rounded-md border">
                      <Table className="min-w-max">
                        <TableHeader>
                          <TableRow>
                            <TableHead>Division</TableHead>
                            <TableHead className="text-center">Applications</TableHead>
                            <TableHead className="text-center">Total Days</TableHead>
                            {entitlementColumns.map((column) => (
                              <TableHead key={column.key} className="text-center">
                                {column.name} Count
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {divisionRows.length === 0 ? (
                            <TableRow>
                              <TableCell
                                colSpan={3 + entitlementColumns.length}
                                className="text-center py-8 text-muted-foreground"
                              >
                                No division data available
                              </TableCell>
                            </TableRow>
                          ) : (
                            divisionRows.map((item, index) => (
                              <TableRow key={item.division_id || `div-${index}`}>
                                <TableCell className="font-medium">
                                  {item.division_name || 'Unassigned'}
                                </TableCell>
                                <TableCell className="text-center">{item.count}</TableCell>
                                <TableCell className="text-center">{item.total_days}</TableCell>
                                {entitlementColumns.map((column) => (
                                  <TableCell key={column.key} className="text-center">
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
              <TabsContent value="by-employee">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-4">
                      <CardTitle className="text-base">Summary by Employee</CardTitle>
                      {employeeLeaveMetricsLoading && (
                        <p className="text-sm text-muted-foreground">
                          Loading leave entitlement balances...
                        </p>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto rounded-md border">
                      <Table className="min-w-max">
                        <TableHeader>
                          <TableRow>
                            <TableHead>Employee No</TableHead>
                            <TableHead>Employee Name</TableHead>
                            <TableHead>Department</TableHead>
                            <TableHead>Division</TableHead>
                            <TableHead className="text-center">Applications</TableHead>
                            <TableHead className="text-center">Total Days</TableHead>
                            {entitlementColumns.map((column) => (
                              <TableHead key={column.key} className="text-center">
                                {column.name} (used/balance)
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {employeeRows.map((item) => (
                            <TableRow key={item.employee_id}>
                              <TableCell className="font-medium">{item.employee_no}</TableCell>
                              <TableCell>{item.employee_name}</TableCell>
                              <TableCell>{item.department_name || '-'}</TableCell>
                              <TableCell>{item.division_name || '-'}</TableCell>
                              <TableCell className="text-center">{item.total_applications}</TableCell>
                              <TableCell className="text-center">{item.total_days}</TableCell>
                              {entitlementColumns.map((column) => {
                                const metric = item.leaveMetrics[column.key];

                                return (
                                  <TableCell key={column.key} className="text-center">
                                    {metric
                                      ? `${metric.usedDays}/${metric.balanceDays}`
                                      : '-'}
                                  </TableCell>
                                );
                              })}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

                            {/* By Division Tab */}
              <TabsContent value="by-branch">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Summary by Branch</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Branch</TableHead>
                            <TableHead className="text-center">Applications</TableHead>
                            <TableHead className="text-center">Total Days</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {branchRows.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                                No division data available
                              </TableCell>
                            </TableRow>
                          ) : (
                            branchRows.map((item, index) => (
                              <TableRow key={item.branch_id || `div-${index}`}>
                                <TableCell className="font-medium">
                                  {item.branch_name || 'Unassigned'}
                                </TableCell>
                                <TableCell className="text-center">{item.count}</TableCell>
                                <TableCell className="text-center">{item.total_days}</TableCell>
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
          </>
        )}

        {/* Empty State */}
        {!reportData && !loading && !error && (
          <Card>
            <CardContent className="py-16">
              <div className="text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No Report Generated</h3>
                <p className="text-muted-foreground mb-4">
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
