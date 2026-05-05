'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DateRange } from 'react-day-picker';
import {
  CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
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
import {
  getAttendanceManagementReport,
  type AttendanceManagementDetailItem,
  type AttendanceManagementPolicy,
  type AttendanceManagementPunchItem,
  type AttendanceManagementReportData,
} from '@/services/api/attendance-management-report';
import {
  type Employee,
  useEmployeeStore,
} from '@/lib/stores/employee/employee-store';
import { cn } from '@/lib/utils';

type AttendanceStatus = 'On Time' | 'Late' | 'Absent' | 'On Leave';
type DateFilterType =
  | 'today'
  | 'seven_days'
  | 'month_to_date'
  | 'specific_month'
  | 'custom_range';

interface AttendanceRecord {
  employeeId: number;
  employeeNo: string;
  employeeName: string;
  initials: string;
  branchName: string;
  divisionName: string;
  departmentName: string;
  appliedPolicyId: string;
  workDate: string;
  status: AttendanceStatus;
  firstPunchMinutes: number | null;
  lastPunchMinutes: number | null;
  firstPunch: string | null;
  lastPunch: string | null;
  workMinutes: number;
  hoursShortMinutes: number;
  otMinutes: number;
  suggestAction: string;
}

interface ListingEmployeeGroup {
  key: string;
  employeeId: number;
  employeeNo: string;
  employeeName: string;
  initials: string;
  branchName: string;
  divisionName: string;
  departmentName: string;
  appliedPolicyId: string;
  totalDays: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  onLeaveCount: number;
  averageWorkMinutes: number;
  records: AttendanceRecord[];
}

interface SummaryNode {
  key: string;
  label: string;
  level: 0 | 1 | 2;
  present: number;
  absent: number;
  late: number;
  onLeave: number;
  total: number;
  daily: Array<{
    date: string;
    isNonWorkingDay: boolean;
    present: number;
    absent: number;
    late: number;
    onLeave: number;
    total: number;
  }>;
  children?: SummaryNode[];
}

interface AttendanceReportState {
  summaryCards?: AttendanceManagementReportData['summary_cards'];
  policies?: AttendanceManagementReportData['policies'];
  policyMapping?: AttendanceManagementReportData['policy_mapping'];
  detailItems: AttendanceManagementDetailItem[];
  pagination?: NonNullable<
    AttendanceManagementReportData['attendance_details_table']
  >['pagination'];
}

type AttendanceReportRequest =
  | {
    year: number;
    month: number;
    page?: number;
    employee_id?: number;
    department_id?: number;
    branch_id?: number;
    division_id?: number;
  }
  | {
    start_date: string;
    end_date: string;
    page?: number;
    employee_id?: number;
    department_id?: number;
    branch_id?: number;
    division_id?: number;
  };

const MALAYSIA_TIMEZONE = 'Asia/Kuala_Lumpur';
const REQUIRED_WORK_MINUTES = 8 * 60;
const WORK_START_MINUTES = 8 * 60 + 30;
const WORK_END_MINUTES = 17 * 60 + 30;
const SLOT_DEFINITIONS = [
  { key: 'before0800', label: '< 8:00', start: 0, end: 7 * 60 + 59 },
  { key: '0800', label: '8:00-9:00', start: 8 * 60, end: 9 * 60 },
  { key: '0901', label: '9:01-10:00', start: 9 * 60 + 1, end: 10 * 60 },
  { key: '1001', label: '10:01-11:00', start: 10 * 60 + 1, end: 11 * 60 },
  { key: '1101', label: '11:01-12:00', start: 11 * 60 + 1, end: 12 * 60 },
  { key: '1201', label: '12:01-13:00', start: 12 * 60 + 1, end: 13 * 60 },
  { key: '1301', label: '13:01-14:00', start: 13 * 60 + 1, end: 14 * 60 },
  { key: '1401', label: '14:01-15:00', start: 14 * 60 + 1, end: 15 * 60 },
  { key: '1501', label: '15:01-16:00', start: 15 * 60 + 1, end: 16 * 60 },
  { key: '1601', label: '16:01-17:00', start: 16 * 60 + 1, end: 17 * 60 },
  { key: '1701', label: '17:01-18:00', start: 17 * 60 + 1, end: 18 * 60 },
  { key: 'after1800', label: '> 18:00', start: 18 * 60 + 1, end: 24 * 60 },
] as const;
const REPORT_TABS_LIST_CLASS =
  'h-auto w-full justify-start rounded-none border-b border-slate-200 bg-white p-0';
const REPORT_TABS_TRIGGER_CLASS =
  'rounded-none border-b-2 border-transparent px-6 py-4 text-sm font-medium text-slate-600 shadow-none data-[state=active]:border-blue-600 data-[state=active]:bg-white data-[state=active]:text-blue-600';
const REPORT_TABS_SHELL_CLASS = 'rounded-lg border border-slate-200 bg-white';
const REPORT_INNER_CARD_CLASS = 'rounded-none border-0 bg-transparent shadow-none';
const REPORT_TABLE_WRAPPER_CLASS =
  'overflow-x-auto rounded-lg border border-slate-200 bg-white';
const REPORT_TABLE_ROW_CLASS = 'border-slate-200 bg-slate-50 hover:bg-slate-50';

const attendanceReportRequestCache = new Map<
  string,
  Promise<AttendanceManagementReportData>
>();


// Place this right after buildNodeStats, at module level (outside the component)
const synthesizeRecordsForDateRange = (
  detailItems: AttendanceManagementDetailItem[],
  startDate: string,
  endDate: string,
  policies: Record<string, AttendanceManagementPolicy> | undefined,
  employeeIdLookup: Map<number, Employee>,
  employeeNoLookup: Map<string, Employee>
): AttendanceRecord[] => {
  const dates = getDatesInRange(startDate, endDate);

  return detailItems.flatMap((item) => {
    const policyId = item.applied_policy_id || 'default';
    const policy = policies?.[policyId];

    const punchByDate = new Map<string, AttendanceManagementPunchItem>(
      (item.punch_items || []).map((p) => [p.work_date, p])
    );

    return dates
      .filter((date) => {
        if (!policy) return true;
        const weekdayKey = getPolicyWeekdayKey(date);
        return policy.work_days.includes(weekdayKey);
      })
      .map((date) => {
        const existingPunch = punchByDate.get(date);
        const syntheticPunch: AttendanceManagementPunchItem = existingPunch ?? {
          work_date: date,
          first_punch: '-',
          last_punch: '-',
          working_minutes: 0,
          late_minutes: 0,
          status: 'Absent',
        };
        return normalizeAttendanceRecord(item, syntheticPunch, employeeIdLookup, employeeNoLookup);
      });
  });
};

const buildAttendanceRequestKey = (body: AttendanceReportRequest) =>
  JSON.stringify(
    Object.entries(body)
      .filter(([, value]) => value !== undefined && value !== null && value !== '')
      .sort(([left], [right]) => left.localeCompare(right))
  );

const buildWorksheetColumnWidths = (rows: Record<string, unknown>[]) => {
  const headers = rows.flatMap((row) => Object.keys(row));

  return Array.from(new Set(headers)).map((header) => {
    const width = rows.reduce((maxWidth, row) => {
      const cellLength = String(row[header] ?? '').length;
      return Math.max(maxWidth, cellLength, header.length);
    }, 10);

    return { wch: Math.min(Math.max(width + 2, 12), 40) };
  });
};

const formatDateKeyFromDate = (value: Date) =>
  `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(value.getDate()).padStart(2, '0')}`;

const getMalaysiaTodayKey = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: MALAYSIA_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === 'year')?.value;
  const month = parts.find((part) => part.type === 'month')?.value;
  const day = parts.find((part) => part.type === 'day')?.value;

  return `${year}-${month}-${day}`;
};

const addDaysToDateKey = (dateKey: string, days: number) => {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return formatDateKeyFromDate(date);
};

const toFullName = (employee: Employee) =>
  [employee.first_name, employee.last_name].filter(Boolean).join(' ');

const getInitials = (employee: Employee) =>
  [employee.first_name, employee.last_name]
    .filter(Boolean)
    .map((name) => name[0]?.toUpperCase() || '')
    .join('')
    .slice(0, 2);

const formatDisplayDate = (value: string) =>
  new Date(`${value}T12:00:00`).toLocaleDateString('en-MY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: MALAYSIA_TIMEZONE,
  });

const formatDayName = (value: string) =>
  new Date(`${value}T12:00:00`).toLocaleDateString('en-MY', {
    weekday: 'long',
    timeZone: MALAYSIA_TIMEZONE,
  });

const formatPickerDate = (value?: Date) => {
  if (!value) return '';
  return value.toLocaleDateString('en-MY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: MALAYSIA_TIMEZONE,
  });
};

const formatDuration = (minutes: number) => {
  const absolute = Math.max(0, minutes);
  const hours = Math.floor(absolute / 60);
  const mins = absolute % 60;
  return `${hours}h ${mins.toString().padStart(2, '0')}m`;
};

const POLICY_WEEKDAY_KEYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const;

const getPolicyWeekdayKey = (dateKey: string) =>
  POLICY_WEEKDAY_KEYS[new Date(`${dateKey}T12:00:00`).getDay()];

const getMonthRange = (monthValue: string) => {
  const [year, month] = monthValue.split('-').map(Number);
  const start = `${year}-${String(month).padStart(2, '0')}-01`;
  const end = `${year}-${String(month).padStart(2, '0')}-${String(
    new Date(year, month, 0).getDate()
  ).padStart(2, '0')}`;

  return { start, end };
};

const getDatesInRange = (startKey: string, endKey: string) => {
  if (!startKey || !endKey) return [];

  const [startYear, startMonth, startDay] = startKey.split('-').map(Number);
  const [endYear, endMonth, endDay] = endKey.split('-').map(Number);
  const startDate = new Date(startYear, startMonth - 1, startDay);
  const endDate = new Date(endYear, endMonth - 1, endDay);
  const dates: string[] = [];

  const cursor = new Date(startDate);
  while (cursor <= endDate) {
    dates.push(formatDateKeyFromDate(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }

  return dates;
};

const getListingRange = (
  filterType: DateFilterType,
  todayKey: string,
  specificMonth: string,
  customRange?: DateRange
) => {
  if (filterType === 'today') {
    return { start: todayKey, end: todayKey };
  }

  if (filterType === 'seven_days') {
    return { start: addDaysToDateKey(todayKey, -6), end: todayKey };
  }

  if (filterType === 'month_to_date') {
    return { start: `${todayKey.slice(0, 8)}01`, end: todayKey };
  }

  if (filterType === 'custom_range') {
    return {
      start: customRange?.from ? formatDateKeyFromDate(customRange.from) : '',
      end: customRange?.to ? formatDateKeyFromDate(customRange.to) : '',
    };
  }

  return getMonthRange(specificMonth);
};

const parseTimeStringToMinutes = (value: string | null | undefined) => {
  if (!value) return null;

  const trimmed = value.trim();
  const twelveHourMatch = trimmed.match(/^(\d{1,2}):(\d{2})\s?(AM|PM)$/i);
  if (twelveHourMatch) {
    const hours = Number(twelveHourMatch[1]);
    const minutes = Number(twelveHourMatch[2]);
    const suffix = twelveHourMatch[3].toUpperCase();
    const normalizedHours =
      suffix === 'PM' && hours !== 12
        ? hours + 12
        : suffix === 'AM' && hours === 12
          ? 0
          : hours;
    return normalizedHours * 60 + minutes;
  }

  const parts = trimmed.split(':').map(Number);
  if (parts.length >= 2 && parts.every((part) => Number.isFinite(part))) {
    return parts[0] * 60 + parts[1];
  }

  return null;
};

const normalizeStatus = (status: string): AttendanceStatus => {
  const normalized = status.trim().toLowerCase();

  if (normalized === 'late') return 'Late';
  if (normalized === 'absent') return 'Absent';
  if (normalized === 'on leave' || normalized === 'leave') return 'On Leave';
  return 'On Time';
};

const deriveSuggestAction = (
  status: AttendanceStatus,
  hoursShortMinutes: number,
  firstPunchMinutes: number | null,
  lastPunchMinutes: number | null
) => {
  if (status === 'On Leave') return 'On Approved Leave';
  if (status === 'Absent') return 'Absent / Verify with OIC';
  if (hoursShortMinutes >= 300) return 'Take Time Off';
  if (hoursShortMinutes >= 120) return 'Take Half Day';
  if (status === 'Late') return 'Review late arrival';
  if (
    firstPunchMinutes !== null &&
    lastPunchMinutes !== null &&
    (firstPunchMinutes > WORK_START_MINUTES || lastPunchMinutes < WORK_END_MINUTES)
  ) {
    return 'Ask OIC to inform SOP';
  }
  return 'No Action';
};

const sanitizePunchValue = (value: string | null | undefined) => {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed === '-' ? null : trimmed;
};

const derivePunchStatus = (item: AttendanceManagementPunchItem): AttendanceStatus => {
  const explicitStatus = item.status?.trim();
  if (explicitStatus) {
    return normalizeStatus(explicitStatus);
  }

  const firstPunch = sanitizePunchValue(item.first_punch);
  const lastPunch = sanitizePunchValue(item.last_punch);
  if (!firstPunch && !lastPunch) {
    return 'Absent';
  }

  return (item.late_minutes || 0) > 0 ? 'Late' : 'On Time';
};

const normalizeAttendanceRecord = (
  item: AttendanceManagementDetailItem,
  punchItem: AttendanceManagementPunchItem,
  employeeLookup: Map<number, Employee>,
  employeeNoLookup: Map<string, Employee>
): AttendanceRecord => {
  const linkedEmployee =
    employeeLookup.get(item.employee_id) || employeeNoLookup.get(item.employee_no);
  const safeEmployeeNo =
    item.employee_no || linkedEmployee?.employee_no || `EMP-${item.employee_id ?? 'UNKNOWN'}`;
  const safeEmployeeName =
    item.employee_name || (linkedEmployee ? toFullName(linkedEmployee) : safeEmployeeNo);
  const firstPunch = sanitizePunchValue(punchItem.first_punch);
  const lastPunch = sanitizePunchValue(punchItem.last_punch);
  const firstPunchMinutes = parseTimeStringToMinutes(firstPunch);
  const lastPunchMinutes = parseTimeStringToMinutes(lastPunch);
  const status = derivePunchStatus(punchItem);
  const workMinutes = Math.max(punchItem.working_minutes || 0, 0);
  const hoursShortMinutes =
    status === 'On Leave'
      ? 0
      : status === 'Absent'
        ? REQUIRED_WORK_MINUTES
        : Math.max(REQUIRED_WORK_MINUTES - workMinutes, 0);
  const otMinutes =
    status === 'Absent' || status === 'On Leave'
      ? 0
      : Math.max(workMinutes - REQUIRED_WORK_MINUTES, 0);

  return {
    employeeId: item.employee_id,
    employeeNo: safeEmployeeNo,
    employeeName: safeEmployeeName,
    initials: linkedEmployee
      ? getInitials(linkedEmployee)
      : safeEmployeeName
        .split(' ')
        .filter(Boolean)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('')
        .slice(0, 2),
    branchName: item.branch_name || linkedEmployee?.branch_name || 'Unassigned',
    divisionName: item.division_name || linkedEmployee?.division_name || 'Unassigned',
    departmentName:
      item.department_name || linkedEmployee?.department_name || 'Unassigned',
    appliedPolicyId: item.applied_policy_id || 'default',
    workDate: punchItem.work_date,
    status,
    firstPunchMinutes,
    lastPunchMinutes,
    firstPunch,
    lastPunch,
    workMinutes,
    hoursShortMinutes,
    otMinutes,
    suggestAction: deriveSuggestAction(
      status,
      hoursShortMinutes,
      firstPunchMinutes,
      lastPunchMinutes
    ),
  };
};

const getStatusClasses = (status: AttendanceStatus) => {
  if (status === 'Late') {
    return 'border-amber-200 bg-amber-50 text-amber-800';
  }
  if (status === 'Absent') {
    return 'border-rose-200 bg-rose-50 text-rose-800';
  }
  if (status === 'On Leave') {
    return 'border-violet-200 bg-violet-50 text-violet-800';
  }
  return 'border-emerald-200 bg-emerald-50 text-emerald-800';
};

const formatPunchDisplay = (value: string | null) => {
  if (!value) return '';
  const parts = value.split(':');
  if (parts.length >= 2) {
    return `${parts[0]}:${parts[1]}`;
  }
  return value;
};

const getDailyTone = (day: {
  date: string;
  isNonWorkingDay: boolean;
  present: number;
  absent: number;
  late: number;
  onLeave: number;
  total: number;
}) => {
  if (day.isNonWorkingDay) {
    return 'bg-sky-200 ring-1 ring-inset ring-sky-300';
  }
  if (day.total === 0) return 'bg-slate-200';
  if (day.absent / day.total >= 0.18) return 'bg-rose-500';
  if (day.late / day.total >= 0.2) return 'bg-amber-400';
  return 'bg-emerald-400';
};

const getPresentPercentage = (day: {
  present: number;
  total: number;
}) => {
  if (day.total === 0) return 0;
  return Math.round((day.present / day.total) * 100);
};

const getSlotKeyForMinutes = (minutes: number | null) => {
  if (minutes === null) return null;

  const matchedSlot = SLOT_DEFINITIONS.find(
    (slot) => minutes >= slot.start && minutes <= slot.end
  );

  return matchedSlot?.key || null;
};

const getSlotPunchText = (
  record: AttendanceRecord,
  slotKey: (typeof SLOT_DEFINITIONS)[number]['key']
) => {
  if (record.status === 'Absent' || record.status === 'On Leave') {
    return '-';
  }

  const firstSlotKey = getSlotKeyForMinutes(record.firstPunchMinutes);
  const lastSlotKey = getSlotKeyForMinutes(record.lastPunchMinutes);
  const firstInSlot = firstSlotKey === slotKey;
  const lastInSlot = lastSlotKey === slotKey;

  if (firstInSlot && lastInSlot) {
    return `In ${formatPunchDisplay(record.firstPunch)} / Out ${formatPunchDisplay(record.lastPunch)}`;
  }

  if (firstInSlot) {
    return `In ${formatPunchDisplay(record.firstPunch)}`;
  }

  if (lastInSlot) {
    return `Out ${formatPunchDisplay(record.lastPunch)}`;
  }

  return '-';
};

const buildNodeStats = (
  records: AttendanceRecord[],
  dates: string[],
  policies: Record<string, AttendanceManagementPolicy> | undefined
) => {
  const present = records.filter((record) => record.status === 'On Time').length;
  const absent = records.filter((record) => record.status === 'Absent').length;
  const late = records.filter((record) => record.status === 'Late').length;
  const onLeave = records.filter((record) => record.status === 'On Leave').length;
  const policyIds = Array.from(
    new Set(records.map((record) => record.appliedPolicyId || 'default'))
  );

  const daily = dates.map((date) => {
    const dayRecords = records.filter((record) => record.workDate === date);
    const weekdayKey = getPolicyWeekdayKey(date);
    const isNonWorkingDay =
      policyIds.length > 0 &&
      policyIds.every((policyId) => {
        const policy = policies?.[policyId];
        if (!policy) return false;
        return !policy.work_days.includes(weekdayKey);
      });

    return {
      date,
      isNonWorkingDay,
      present: dayRecords.filter((record) => record.status === 'On Time').length,
      absent: dayRecords.filter((record) => record.status === 'Absent').length,
      late: dayRecords.filter((record) => record.status === 'Late').length,
      onLeave: dayRecords.filter((record) => record.status === 'On Leave').length,
      total: dayRecords.length,
    };
  });

  return {
    present,
    absent,
    late,
    onLeave,
    total: records.length,
    daily,
  };
};

const SummaryMetricCard = ({
  label,
  value,
  helper,
}: {
  label: string;
  value: string;
  helper: string;
}) => (
  <div className="rounded-xl border bg-slate-50/80 p-4 shadow-sm">
    <p className="text-sm font-medium text-slate-500">{label}</p>
    <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
      {value}
    </p>
    <p className="mt-1 text-xs text-slate-500">{helper}</p>
  </div>
);

export default function AttendanceManagementPage() {
  const currentMonth = `${new Date().getFullYear()}-${String(
    new Date().getMonth() + 1
  ).padStart(2, '0')}`;
  const malaysiaTodayKey = getMalaysiaTodayKey();

  const { employees, getAllEmployees } = useEmployeeStore();
  const { branches, getAllBranches } = useBranchStore();
  const { departments, getAllDepartments } = useDepartmentStore();
  const { divisions, getAllDivisions } = useDivisionStore();

  const [activeTab, setActiveTab] = useState('summary');

  const [summaryMonth, setSummaryMonth] = useState(currentMonth);
  const [summaryBranchId, setSummaryBranchId] = useState('');
  const [summaryDivisionId, setSummaryDivisionId] = useState('');
  const [summaryDepartmentId, setSummaryDepartmentId] = useState('');
  const [appliedSummaryMonth, setAppliedSummaryMonth] = useState(currentMonth);
  const [appliedSummaryBranchId, setAppliedSummaryBranchId] = useState('');
  const [appliedSummaryDivisionId, setAppliedSummaryDivisionId] = useState('');
  const [appliedSummaryDepartmentId, setAppliedSummaryDepartmentId] = useState('');

  const [listingEmployeeNo, setListingEmployeeNo] = useState('');
  const [listingDateFilter, setListingDateFilter] =
    useState<DateFilterType>('today');
  const [listingSpecificMonth, setListingSpecificMonth] = useState(currentMonth);
  const [listingCustomRange, setListingCustomRange] = useState<DateRange | undefined>();
  const [listingBranchId, setListingBranchId] = useState('');
  const [listingDivisionId, setListingDivisionId] = useState('');
  const [listingDepartmentId, setListingDepartmentId] = useState('');

  const [appliedListingEmployeeNo, setAppliedListingEmployeeNo] = useState('');
  const [appliedListingDateFilter, setAppliedListingDateFilter] =
    useState<DateFilterType>('today');
  const [appliedListingSpecificMonth, setAppliedListingSpecificMonth] =
    useState(currentMonth);
  const [appliedListingCustomRange, setAppliedListingCustomRange] = useState<
    DateRange | undefined
  >();
  const [appliedListingPage, setAppliedListingPage] = useState(1);
  const [appliedListingBranchId, setAppliedListingBranchId] = useState('');
  const [appliedListingDivisionId, setAppliedListingDivisionId] = useState('');
  const [appliedListingDepartmentId, setAppliedListingDepartmentId] = useState('');
  const [listingRangePopoverOpen, setListingRangePopoverOpen] = useState(false);
  const [summaryReport, setSummaryReport] = useState<AttendanceReportState>({
    detailItems: [],
  });
  const [listingReport, setListingReport] = useState<AttendanceReportState>({
    detailItems: [],
  });
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [listingLoading, setListingLoading] = useState(false);

  const [expandedBranches, setExpandedBranches] = useState<string[]>([]);
  const [expandedDivisions, setExpandedDivisions] = useState<string[]>([]);
  const [expandedEmployees, setExpandedEmployees] = useState<string[]>([]);
  // refs
  const listingTableRef = useRef<HTMLDivElement>(null);
  const isTableDragging = useRef(false); // no useState needed
  const tableDragStateRef = useRef({ isDragging: false, startX: 0, scrollLeft: 0 });
  const [isDraggingState, setIsDraggingState] = useState(false);

  // useEffect for window listeners (add after your other useEffects)
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!tableDragStateRef.current.isDragging || !listingTableRef.current) return;
      const delta = e.clientX - tableDragStateRef.current.startX;
      listingTableRef.current.scrollLeft = tableDragStateRef.current.scrollLeft - delta;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!tableDragStateRef.current.isDragging || !listingTableRef.current || e.touches.length !== 1) return;
      const delta = e.touches[0].clientX - tableDragStateRef.current.startX;
      listingTableRef.current.scrollLeft = tableDragStateRef.current.scrollLeft - delta;
      e.preventDefault();
    };

    const stopDrag = () => {
      tableDragStateRef.current.isDragging = false;
      setIsDraggingState(false);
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

  const handleTableMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || isInteractiveDragTarget(e.target)) return;
    e.preventDefault();
    tableDragStateRef.current = {
      isDragging: true,
      startX: e.clientX,
      scrollLeft: listingTableRef.current?.scrollLeft ?? 0,
    };
    setIsDraggingState(true);
    document.body.style.cursor = 'grabbing';
    document.body.style.userSelect = 'none';
  };

  const handleTableTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (isInteractiveDragTarget(e.target) || e.touches.length !== 1) return;
    tableDragStateRef.current = {
      isDragging: true,
      startX: e.touches[0].clientX,
      scrollLeft: listingTableRef.current?.scrollLeft ?? 0,
    };
    setIsDraggingState(true);
  };

  const endTableDrag = () => {
    tableDragStateRef.current.isDragging = false;
    setIsDraggingState(false);
    document.body.style.removeProperty('cursor');
    document.body.style.removeProperty('user-select');
  };
  useEffect(() => {
    getAllEmployees();
    getAllBranches();
    getAllDepartments();
    getAllDivisions();
  }, [getAllBranches, getAllDepartments, getAllDivisions, getAllEmployees]);

  const activeEmployees = useMemo(
    () => employees.filter((employee) => employee.employee_status),
    [employees]
  );

  const employeeIdLookup = useMemo(
    () => new Map(activeEmployees.map((employee) => [employee.id, employee])),
    [activeEmployees]
  );

  const employeeNoLookup = useMemo(
    () =>
      new Map(
        activeEmployees.map((employee) => [employee.employee_no, employee] as const)
      ),
    [activeEmployees]
  );

  const fetchAttendanceReport = useCallback(async (
    body: AttendanceReportRequest
  ) => {
    const requestKey = buildAttendanceRequestKey(body);
    const cachedRequest = attendanceReportRequestCache.get(requestKey);

    if (cachedRequest) {
      return cachedRequest;
    }

    const requestPromise = (async () => {
      const response = await getAttendanceManagementReport(body);
      if (!response.ok) {
        throw new Error(
          (response.data as { message?: string } | null)?.message ||
          'Failed to fetch attendance report'
        );
      }

      const payload = response.data as
        | { success: boolean; data?: AttendanceManagementReportData; message?: string }
        | undefined;

      if (!payload?.success || !payload.data) {
        throw new Error(payload?.message || 'Invalid attendance report response');
      }

      return payload.data;
    })();

    attendanceReportRequestCache.set(requestKey, requestPromise);

    try {
      return await requestPromise;
    } catch (error) {
      attendanceReportRequestCache.delete(requestKey);
      throw error;
    }
  }, []);

  const fetchAllSummaryPages = useCallback(async (
    body: AttendanceReportRequest
  ) => {
    const firstPage = await fetchAttendanceReport({ ...body, page: 1 });
    const totalPages = firstPage.attendance_details_table?.pagination?.total_pages || 1;

    if (totalPages <= 1) {
      return firstPage;
    }

    const remainingPages = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, index) =>
        fetchAttendanceReport({ ...body, page: index + 2 })
      )
    );

    return {
      ...firstPage,
      attendance_details_table: {
        pagination: firstPage.attendance_details_table?.pagination,
        items: [
          ...(firstPage.attendance_details_table?.items || []),
          ...remainingPages.flatMap(
            (pageData) => pageData.attendance_details_table?.items || []
          ),
        ],
      },
    } satisfies AttendanceManagementReportData;
  }, [fetchAttendanceReport]);

  useEffect(() => {
    if (activeTab !== 'summary') {
      return;
    }

    const [year, month] = appliedSummaryMonth.split('-').map(Number);
    let ignore = false;

    const run = async () => {
      setSummaryLoading(true);
      try {
        const data = await fetchAllSummaryPages({
          year,
          month,
          branch_id: appliedSummaryBranchId
            ? Number(appliedSummaryBranchId)
            : undefined,
          division_id: appliedSummaryDivisionId
            ? Number(appliedSummaryDivisionId)
            : undefined,
          department_id: appliedSummaryDepartmentId
            ? Number(appliedSummaryDepartmentId)
            : undefined,
        });

        if (ignore) {
          return;
        }

        setSummaryReport({
          policies: data.policies,
          policyMapping: data.policy_mapping,
          summaryCards: data.summary_cards,
          detailItems: data.attendance_details_table?.items || [],
          pagination: data.attendance_details_table?.pagination,
        });
      } catch (error) {
        if (ignore) {
          return;
        }

        setSummaryReport({ detailItems: [] });
        toast.error(
          error instanceof Error ? error.message : 'Failed to load summary report'
        );
      } finally {
        if (!ignore) {
          setSummaryLoading(false);
        }
      }
    };

    run();

    return () => {
      ignore = true;
    };
  }, [
    activeTab,
    appliedSummaryBranchId,
    appliedSummaryDepartmentId,
    appliedSummaryDivisionId,
    appliedSummaryMonth,
    fetchAllSummaryPages,
  ]);

  const listingRange = useMemo(
    () =>
      getListingRange(
        appliedListingDateFilter,
        malaysiaTodayKey,
        appliedListingSpecificMonth,
        appliedListingCustomRange
      ),
    [
      appliedListingCustomRange,
      appliedListingDateFilter,
      appliedListingSpecificMonth,
      malaysiaTodayKey,
    ]
  );

  useEffect(() => {
    if (activeTab !== 'listing') {
      return;
    }

    const exactEmployee = activeEmployees.find(
      (employee) =>
        employee.employee_no.toLowerCase() === appliedListingEmployeeNo.toLowerCase()
    );
    let ignore = false;
  
    const run = async () => {
      setListingLoading(true);
      try {
        const body =
          appliedListingDateFilter === 'specific_month'
            ? (() => {
              const [year, month] = appliedListingSpecificMonth
                .split('-')
                .map(Number);
              return {
                year,
                month,
                page: appliedListingPage,
                employee_id: exactEmployee?.id,
                branch_id: appliedListingBranchId
                  ? Number(appliedListingBranchId)
                  : undefined,
                division_id: appliedListingDivisionId
                  ? Number(appliedListingDivisionId)
                  : undefined,
                department_id: appliedListingDepartmentId
                  ? Number(appliedListingDepartmentId)
                  : undefined,
              };
            })()
            : {
              start_date: listingRange.start,
              end_date: listingRange.end,
              page: appliedListingPage,
              employee_id: exactEmployee?.id,
              branch_id: appliedListingBranchId
                ? Number(appliedListingBranchId)
                : undefined,
              division_id: appliedListingDivisionId
                ? Number(appliedListingDivisionId)
                : undefined,
              department_id: appliedListingDepartmentId
                ? Number(appliedListingDepartmentId)
                : undefined,
            };

        const data = await fetchAttendanceReport(body);
        if (ignore) {
          return;
        }

        setListingReport({
          policies: data.policies,
          policyMapping: data.policy_mapping,
          summaryCards: data.summary_cards,
          detailItems: data.attendance_details_table?.items || [],
          pagination: data.attendance_details_table?.pagination,
        });
      } catch (error) {
        if (ignore) {
          return;
        }

        setListingReport({ detailItems: [] });
        toast.error(
          error instanceof Error ? error.message : 'Failed to load listing report'
        );
      } finally {
        if (!ignore) {
          setListingLoading(false);
        }
      }
    };

    if (
      appliedListingDateFilter !== 'specific_month' &&
      (!listingRange.start || !listingRange.end)
    ) {
      setListingReport({ detailItems: [] });
      return;
    }

    run();

    return () => {
      ignore = true;
    };
  }, [
    activeTab,
    activeEmployees,
    appliedListingBranchId,
    appliedListingDateFilter,
    appliedListingDepartmentId,
    appliedListingDivisionId,
    appliedListingEmployeeNo,
    appliedListingSpecificMonth,
    appliedListingPage,
    fetchAttendanceReport,
    listingRange.end,
    listingRange.start,
  ]);

  const summaryRange = useMemo(
    () => getMonthRange(appliedSummaryMonth),
    [appliedSummaryMonth]
  );

  const summaryDates = useMemo(
    () => getDatesInRange(summaryRange.start, summaryRange.end),
    [summaryRange.end, summaryRange.start]
  );

  const synthesizeRecordsForDateRange = (
  detailItems: AttendanceManagementDetailItem[],
  startDate: string,
  endDate: string,
  policies: Record<string, AttendanceManagementPolicy> | undefined,
  employeeIdLookup: Map<number, Employee>,
  employeeNoLookup: Map<string, Employee>
): AttendanceRecord[] => {
  const dates = getDatesInRange(startDate, endDate);
  
  return detailItems.flatMap((item) => {
    const policyId = item.applied_policy_id || 'default';
    const policy = policies?.[policyId];
    
    // Build a map of existing punch items by work_date
    const punchByDate = new Map<string, AttendanceManagementPunchItem>(
      (item.punch_items || []).map((p) => [p.work_date, p])
    );
    
    return dates
      .filter((date) => {
        // Skip non-working days per policy
        if (!policy) return true;
        const weekdayKey = getPolicyWeekdayKey(date);
        return policy.work_days.includes(weekdayKey);
      })
      .map((date) => {
        const existingPunch = punchByDate.get(date);
        const syntheticPunch: AttendanceManagementPunchItem = existingPunch ?? {
          work_date: date,
          first_punch: '-',
          last_punch: '-',
          working_minutes: 0,
          late_minutes: 0,
          status: 'Absent',
        };
        return normalizeAttendanceRecord(item, syntheticPunch, employeeIdLookup, employeeNoLookup);
      });
  });
};

// Add this BEFORE the listingRecords useMemo
const listingEffectiveRange = useMemo(() => {
  if (appliedListingDateFilter === 'specific_month') {
    return getMonthRange(appliedListingSpecificMonth);
  }
  return listingRange;
}, [appliedListingDateFilter, appliedListingSpecificMonth, listingRange]);

const listingRecords = useMemo(() => {
  const filtered = listingReport.detailItems.filter((item) =>
    appliedListingEmployeeNo
      ? (item.employee_no || '').toLowerCase().includes(appliedListingEmployeeNo.toLowerCase())
      : true
  );

  const { start, end } = listingEffectiveRange;
  if (!start || !end) return [];

  return synthesizeRecordsForDateRange(
    filtered,
    start,
    end,
    listingReport.policies,
    employeeIdLookup,
    employeeNoLookup
  ).sort((left, right) => {
    if (right.workDate !== left.workDate) return right.workDate.localeCompare(left.workDate);
    return (left.employeeNo || '').localeCompare(right.employeeNo || '');
  });
}, [
  appliedListingEmployeeNo,
  employeeIdLookup,
  employeeNoLookup,
  listingEffectiveRange,
  listingReport.detailItems,
  listingReport.policies,
]);

  const summaryRecords = useMemo(
    () =>
      summaryReport.detailItems.flatMap((item) =>
        (item.punch_items || []).map((punchItem) =>
          normalizeAttendanceRecord(
            item,
            punchItem,
            employeeIdLookup,
            employeeNoLookup
          )
        )
      ),
    [employeeIdLookup, employeeNoLookup, summaryReport.detailItems]
  );

  const listingEmployees = useMemo(
    () =>
      listingReport.detailItems
        .filter((item) =>
          appliedListingEmployeeNo
            ? (item.employee_no || '')
              .toLowerCase()
              .includes(appliedListingEmployeeNo.toLowerCase())
            : true
        )
        .map((item) => {
          const records = (item.punch_items || [])
            .map((punchItem) =>
              normalizeAttendanceRecord(
                item,
                punchItem,
                employeeIdLookup,
                employeeNoLookup
              )
            )
            .sort((left, right) => left.workDate.localeCompare(right.workDate));

          const presentCount = records.filter(
            (record) => record.status === 'On Time'
          ).length;
          const lateCount = records.filter(
            (record) => record.status === 'Late'
          ).length;
          const absentCount = records.filter(
            (record) => record.status === 'Absent'
          ).length;
          const onLeaveCount = records.filter(
            (record) => record.status === 'On Leave'
          ).length;
          const averageWorkMinutes =
            records.length === 0
              ? 0
              : Math.round(
                records.reduce((total, record) => total + record.workMinutes, 0) /
                records.length
              );

          return {
            key: `${item.employee_id}-${item.employee_no}`,
            employeeId: item.employee_id,
            employeeNo: records[0]?.employeeNo || item.employee_no,
            employeeName: records[0]?.employeeName || item.employee_name,
            initials:
              records[0]?.initials ||
              item.employee_name
                .split(' ')
                .filter(Boolean)
                .map((part) => part[0]?.toUpperCase() || '')
                .join('')
                .slice(0, 2),
            branchName: records[0]?.branchName || item.branch_name || 'Unassigned',
            divisionName:
              records[0]?.divisionName || item.division_name || 'Unassigned',
            departmentName:
              records[0]?.departmentName || item.department_name || 'Unassigned',
            appliedPolicyId: item.applied_policy_id || 'default',
            totalDays: records.length,
            presentCount,
            lateCount,
            absentCount,
            onLeaveCount,
            averageWorkMinutes,
            records,
          } satisfies ListingEmployeeGroup;
        })
        .sort((left, right) => left.employeeName.localeCompare(right.employeeName)),
    [
      appliedListingEmployeeNo,
      employeeIdLookup,
      employeeNoLookup,
      listingReport.detailItems,
    ]
  );

  const summaryMetrics = useMemo(() => {
    const cards = summaryReport.summaryCards;
    const total = summaryRecords.length || cards?.total_records || 1;
    const present = summaryRecords.filter((record) => record.status === 'On Time').length;
    const absent = summaryRecords.filter((record) => record.status === 'Absent').length;
    const late = summaryRecords.filter((record) => record.status === 'Late').length;
    const onLeave = summaryRecords.filter(
      (record) => record.status === 'On Leave'
    ).length;

    const presentPctFromCards =
      cards?.punctuality_rate !== undefined
        ? Math.round(cards.punctuality_rate)
        : Math.round((present / total) * 100);
    const absentPctFromCards =
      cards?.attendance_rate !== undefined
        ? Math.max(0, Math.round(100 - cards.attendance_rate))
        : Math.round((absent / total) * 100);
    const latePctFromCards =
      cards?.late_arrivals !== undefined
        ? Math.round((cards.late_arrivals / total) * 100)
        : Math.round((late / total) * 100);

    return {
      presentPct: presentPctFromCards,
      absentPct: absentPctFromCards,
      latePct: latePctFromCards,
      onLeavePct: Math.round((onLeave / total) * 100),
      present: present || Math.max((cards?.total_records || 0) - (cards?.late_arrivals || 0), 0),
      absent: absent || Math.max(
        (cards?.total_records || 0) -
        Math.round(((cards?.attendance_rate || 0) / 100) * (cards?.total_records || 0)),
        0
      ),
      late: late || cards?.late_arrivals || 0,
      onLeave,
      total: summaryRecords.length || cards?.total_records || 0,
    };
  }, [summaryRecords, summaryReport.summaryCards]);

  const summaryTree = useMemo(() => {
    const branchNames = Array.from(
      new Set(summaryRecords.map((record) => record.branchName))
    ).sort();

    return branchNames.map((branchName) => {
      const branchRecords = summaryRecords.filter(
        (record) => record.branchName === branchName
      );
      const divisionNames = Array.from(
        new Set(branchRecords.map((record) => record.divisionName))
      ).sort();

      const children = divisionNames.map((divisionName) => {
        const divisionRecords = branchRecords.filter(
          (record) => record.divisionName === divisionName
        );
        const departmentNames = Array.from(
          new Set(divisionRecords.map((record) => record.departmentName))
        ).sort();

        const departmentChildren = departmentNames.map((departmentName) => {
          const departmentRecords = divisionRecords.filter(
            (record) => record.departmentName === departmentName
          );
          return {
            key: `${branchName}-${divisionName}-${departmentName}`,
            label: departmentName,
            level: 2 as const,
            ...buildNodeStats(
              departmentRecords,
              summaryDates,
              summaryReport.policies
            ),
          };
        });

        return {
          key: `${branchName}-${divisionName}`,
          label: divisionName,
          level: 1 as const,
          ...buildNodeStats(divisionRecords, summaryDates, summaryReport.policies),
          children: departmentChildren,
        };
      });

      return {
        key: branchName,
        label: branchName,
        level: 0 as const,
        ...buildNodeStats(branchRecords, summaryDates, summaryReport.policies),
        children,
      };
    });
  }, [summaryDates, summaryRecords, summaryReport.policies]);

  // useEffect(() => {
  //   setExpandedBranches(summaryTree.map((node) => node.key));
  //   setExpandedDivisions(
  //     summaryTree.flatMap((node) => node.children?.map((child) => child.key) || [])
  //   );
  // }, [summaryTree]);

  useEffect(() => {
    setExpandedEmployees((current) => {
      const availableKeys = new Set(listingEmployees.map((employee) => employee.key));
      const preserved = current.filter((key) => availableKeys.has(key));
      if (preserved.length > 0) {
        return preserved;
      }
      return listingEmployees.slice(0, 3).map((employee) => employee.key);
    });
  }, [listingEmployees]);

  const summaryRows = useMemo(() => {
    const rows: SummaryNode[] = [];

    summaryTree.forEach((branch) => {
      rows.push(branch);
      if (expandedBranches.includes(branch.key)) {
        branch.children?.forEach((division) => {
          rows.push(division);
          if (expandedDivisions.includes(division.key)) {
            division.children?.forEach((department) => {
              rows.push(department);
            });
          }
        });
      }
    });

    return rows;
  }, [expandedBranches, expandedDivisions, summaryTree]);

  const handleSummarySearch = () => {
    setAppliedSummaryMonth(summaryMonth);
    setAppliedSummaryBranchId(summaryBranchId);
    setAppliedSummaryDivisionId(summaryDivisionId);
    setAppliedSummaryDepartmentId(summaryDepartmentId);
  };

  const handleListingSearch = () => {
    setAppliedListingEmployeeNo(listingEmployeeNo.trim());
    setAppliedListingDateFilter(listingDateFilter);
    setAppliedListingSpecificMonth(listingSpecificMonth);
    setAppliedListingCustomRange(listingCustomRange);
    setAppliedListingPage(1);
    setAppliedListingBranchId(listingBranchId);
    setAppliedListingDivisionId(listingDivisionId);
    setAppliedListingDepartmentId(listingDepartmentId);
  };

  const handleListingPageChange = (page: number) => {
    const nextPage = Math.max(1, page);
    setAppliedListingPage(nextPage);
  };

  const handleExportListing = () => {
    if (listingEmployees.length === 0) {
      toast.error('No attendance records available to export');
      return;
    }

    const workbook = XLSX.utils.book_new();
    const rows = listingEmployees.flatMap((employee) => {
      const employeeRows = employee.records.map((record) => ({
        'Employee No': employee.employeeNo,
        Date: formatDisplayDate(record.workDate),
        Day: formatDayName(record.workDate),
        Status: record.status,
        'First In': record.firstPunch || '-',
        'Last Out': record.lastPunch || '-',
        Hours:
          record.status === 'Absent' || record.status === 'On Leave'
            ? '-'
            : formatDuration(record.workMinutes),
        'Hours Short':
          record.status === 'On Leave'
            ? '-'
            : formatDuration(record.hoursShortMinutes),
        OT:
          record.status === 'Absent' || record.status === 'On Leave'
            ? '-'
            : formatDuration(record.otMinutes),
        'Suggest Action': record.suggestAction,
      }));

      return [
        ...employeeRows,
        {
          'Employee No': '',
          Date: '',
          Day: '',
          Status: '',
          'First In': '',
          'Last Out': '',
          Hours: '',
          'Hours Short': '',
          OT: '',
          'Suggest Action': '',
        },
      ];
    });

    const worksheet = XLSX.utils.json_to_sheet(rows);
    worksheet['!cols'] = buildWorksheetColumnWidths(rows);
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance Listing');
    XLSX.writeFile(
      workbook,
      `attendance-listing-${appliedListingSpecificMonth}.xlsx`,
      { compression: true }
    );
    toast.success('Attendance listing exported successfully');
  };

  const handleListingPopoverChange = (open: boolean) => {
    if (!open && listingCustomRange?.from && !listingCustomRange?.to) {
      return;
    }
    setListingRangePopoverOpen(open);
  };

  const listingRangeLabel = useMemo(() => {
    if (appliedListingDateFilter === 'custom_range') {
      if (appliedListingCustomRange?.from && appliedListingCustomRange?.to) {
        return `${formatPickerDate(appliedListingCustomRange.from)} - ${formatPickerDate(
          appliedListingCustomRange.to
        )}`;
      }
      return 'Select date range';
    }

    if (appliedListingDateFilter === 'specific_month') {
      const [year, month] = appliedListingSpecificMonth.split('-').map(Number);
      return new Date(year, month - 1, 1).toLocaleDateString('en-MY', {
        month: 'long',
        year: 'numeric',
      });
    }

    return `${formatDisplayDate(listingRange.start)} - ${formatDisplayDate(
      listingRange.end
    )}`;
  }, [
    appliedListingCustomRange,
    appliedListingDateFilter,
    appliedListingSpecificMonth,
    listingRange.end,
    listingRange.start,
  ]);

  const listingPagination = listingReport.pagination;
  const listingPageNumbers = useMemo(() => {
    const totalPages = listingPagination?.total_pages || 1;
    const currentPage = listingPagination?.page || 1;
    const visibleCount = Math.min(totalPages, 5);

    return Array.from({ length: visibleCount }, (_, index) => {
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
  }, [listingPagination?.page, listingPagination?.total_pages]);

  const listingPaginationLabel = useMemo(() => {
    if (!listingPagination || listingPagination.total === 0) {
      return '0 items';
    }

    const start = (listingPagination.page - 1) * listingPagination.per_page + 1;
    const end = Math.min(
      listingPagination.page * listingPagination.per_page,
      listingPagination.total
    );

    return `${start}–${end} of ${listingPagination.total}`;
  }, [listingPagination]);

  const toggleBranch = (key: string) => {
    setExpandedBranches((current) =>
      current.includes(key)
        ? current.filter((item) => item !== key)
        : [...current, key]
    );
  };

  const toggleDivision = (key: string) => {
    setExpandedDivisions((current) =>
      current.includes(key)
        ? current.filter((item) => item !== key)
        : [...current, key]
    );
  };

  const toggleEmployee = (key: string) => {
    setExpandedEmployees((current) =>
      current.includes(key)
        ? current.filter((item) => item !== key)
        : [...current, key]
    );
  };
console.log('listingRange', listingRange);
console.log('listingReport.detailItems', listingReport.detailItems);
console.log('listingRecords', listingRecords);
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Attendance Management</h1>
        <p className="mt-1 text-sm text-slate-600">
          Summary and listing based on the Malaysia office memo schedule
        </p>
      </div>

      <div className="space-y-6">
        <div className={REPORT_TABS_SHELL_CLASS}>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="sticky top-14 z-20 bg-white">
              <TabsList className={REPORT_TABS_LIST_CLASS}>
                <TabsTrigger
                  value="summary"
                  className={cn('min-w-[140px]', REPORT_TABS_TRIGGER_CLASS)}
                >
                  Summary
                </TabsTrigger>
                <TabsTrigger
                  value="listing"
                  className={cn('min-w-[140px]', REPORT_TABS_TRIGGER_CLASS)}
                >
                  Listing
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="summary" className="m-0">
              <Card className={REPORT_INNER_CARD_CLASS}>
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-semibold text-slate-900">
                    Summary Section
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-8">
                  <div className="grid gap-4 xl:grid-cols-[1.1fr_1fr_1fr_1fr_auto]">
                    <div className="space-y-2">
                      <Label>Month Year</Label>
                      <Input
                        type="month"
                        value={summaryMonth}
                        onChange={(event) => setSummaryMonth(event.target.value)}
                        className="h-11"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Branch</Label>
                      <Select
                        value={summaryBranchId || 'all'}
                        onValueChange={(value) =>
                          setSummaryBranchId(value === 'all' ? '' : value)
                        }
                      >
                        <SelectTrigger className="h-11">
                          <SelectValue placeholder="All Branch" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Branch</SelectItem>
                          {branches.map((branch) => (
                            <SelectItem key={branch.id} value={branch.id.toString()}>
                              {branch.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Division</Label>
                      <Select
                        value={summaryDivisionId || 'all'}
                        onValueChange={(value) =>
                          setSummaryDivisionId(value === 'all' ? '' : value)
                        }
                      >
                        <SelectTrigger className="h-11">
                          <SelectValue placeholder="All Division" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Division</SelectItem>
                          {divisions.map((division) => (
                            <SelectItem key={division.id} value={division.id.toString()}>
                              {division.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Department</Label>
                      <Select
                        value={summaryDepartmentId || 'all'}
                        onValueChange={(value) =>
                          setSummaryDepartmentId(value === 'all' ? '' : value)
                        }
                      >
                        <SelectTrigger className="h-11">
                          <SelectValue placeholder="All Department" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Department</SelectItem>
                          {departments.map((department) => (
                            <SelectItem
                              key={department.id}
                              value={department.id.toString()}
                            >
                              {department.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-end">
                      <Button
                        onClick={handleSummarySearch}
                        disabled={summaryLoading}
                        className="h-11 min-w-[120px] bg-slate-950 text-white hover:bg-slate-800"
                      >
                        {summaryLoading ? 'Loading...' : 'Search'}
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <SummaryMetricCard
                      label="Present %"
                      value={`${summaryMetrics.presentPct}%`}
                      helper={`${summaryMetrics.present} on-time records`}
                    />
                    <SummaryMetricCard
                      label="Absent %"
                      value={`${summaryMetrics.absentPct}%`}
                      helper={`${summaryMetrics.absent} absent records`}
                    />
                    <SummaryMetricCard
                      label="Late %"
                      value={`${summaryMetrics.latePct}%`}
                      helper={`${summaryMetrics.late} late records`}
                    />
                    <SummaryMetricCard
                      label="On Leave %"
                      value={`${summaryMetrics.onLeavePct}%`}
                      helper={`${summaryMetrics.onLeave} leave records`}
                    />
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h2 className="text-xl font-semibold tracking-tight text-slate-950">
                        Monthly Attendance Breakdown
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Daily view: green = normal, red = high absence, yellow = high late,
                        blue = non-working day by policy
                      </p>
                    </div>

                    <div className={REPORT_TABLE_WRAPPER_CLASS}>
                      <div className="min-w-[1100px]">
                        <div className="grid grid-cols-[320px_90px_90px_90px_90px_minmax(0,1fr)] border-b bg-slate-50 text-sm font-semibold text-slate-700">
                          <div className="p-4">Branch / Division / Department</div>
                          <div className="p-4 text-center">Present</div>
                          <div className="p-4 text-center">Absent</div>
                          <div className="p-4 text-center">Late</div>
                          <div className="p-4 text-center">%</div>
                          <div className="p-4">Daily View</div>
                        </div>

                        {summaryRows.length === 0 ? (
                          <div className="p-10 text-center text-sm text-slate-500">
                            No summary records available for the selected filters.
                          </div>
                        ) : (
                          summaryRows.map((row) => {
                            const isBranch = row.level === 0;
                            const isDivision = row.level === 1;
                            const canExpand = Boolean(row.children?.length);
                            const expanded = isBranch
                              ? expandedBranches.includes(row.key)
                              : expandedDivisions.includes(row.key);
                            const presentRate =
                              row.total === 0 ? 0 : Math.round((row.present / row.total) * 100);

                            return (
                              <div
                                key={row.key}
                                className={cn(
                                  'grid grid-cols-[320px_90px_90px_90px_90px_minmax(0,1fr)] items-center border-b last:border-b-0',
                                  isBranch
                                    ? 'bg-white'
                                    : isDivision
                                      ? 'bg-slate-50/60'
                                      : 'bg-white'
                                )}
                              >
                                <div className="p-4">
                                  <div
                                    className="flex items-center gap-2"
                                    style={{ paddingLeft: `${row.level * 24}px` }}
                                  >
                                    {canExpand ? (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          isBranch
                                            ? toggleBranch(row.key)
                                            : toggleDivision(row.key)
                                        }
                                        className="rounded p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                                      >
                                        <ChevronRight
                                          className={cn(
                                            'h-4 w-4 transition-transform',
                                            expanded && 'rotate-90'
                                          )}
                                        />
                                      </button>
                                    ) : (
                                      <span className="w-6 text-center text-slate-300">-</span>
                                    )}
                                    <span
                                      className={cn(
                                        'truncate',
                                        row.level === 0
                                          ? 'font-semibold text-slate-950'
                                          : row.level === 1
                                            ? 'font-medium text-slate-800'
                                            : 'text-slate-700'
                                      )}
                                    >
                                      {row.label}
                                    </span>
                                  </div>
                                </div>
                                <div className="p-4 text-center font-medium">{row.present}</div>
                                <div className="p-4 text-center font-medium">{row.absent}</div>
                                <div className="p-4 text-center font-medium">{row.late}</div>
                                <div className="p-4 text-center font-medium">{presentRate}</div>
                                <div className="p-4">
                                  <div className="flex gap-1">
                                    {row.daily.map((day) => (
                                      <HoverCard
                                        key={`${row.key}-${day.date}`}
                                        openDelay={120}
                                        closeDelay={80}
                                      >
                                        <HoverCardTrigger asChild>
                                          <button
                                            type="button"
                                            className={cn(
                                              'h-7 w-2.5 rounded-full transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-slate-400',
                                              getDailyTone(day)
                                            )}
                                            aria-label={`Attendance details for ${formatDayName(day.date)}, ${formatDisplayDate(day.date)}`}
                                          />
                                        </HoverCardTrigger>
                                        <HoverCardContent
                                          align="center"
                                          side="top"
                                          className="w-56 border-slate-200 p-3"
                                        >
                                          <div className="space-y-2">
                                            <div>
                                              <p className="text-sm font-semibold text-slate-950">
                                                Attendance Details
                                              </p>
                                              <p className="text-xs text-slate-500">
                                                {formatDayName(day.date)}
                                              </p>
                                              <p className="text-xs text-slate-500">
                                                {formatDisplayDate(day.date)}
                                              </p>
                                            </div>
                                            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                                              <span className="text-slate-500">Present</span>
                                              <span className="text-right font-medium text-slate-900">
                                                {day.present}
                                              </span>
                                              <span className="text-slate-500">Absent</span>
                                              <span className="text-right font-medium text-slate-900">
                                                {day.absent}
                                              </span>
                                              <span className="text-slate-500">Late</span>
                                              <span className="text-right font-medium text-slate-900">
                                                {day.late}
                                              </span>
                                              <span className="text-slate-500">Day Type</span>
                                              <span className="text-right font-medium text-slate-900">
                                                {day.isNonWorkingDay ? 'Non-working' : 'Working'}
                                              </span>
                                              <span className="text-slate-500">%</span>
                                              <span className="text-right font-medium text-slate-900">
                                                {getPresentPercentage(day)}%
                                              </span>
                                            </div>
                                          </div>
                                        </HoverCardContent>
                                      </HoverCard>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="listing" className="m-0">
              <Card className={cn('min-w-0', REPORT_INNER_CARD_CLASS)}>
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-semibold text-slate-900">
                    Listing Section
                  </CardTitle>
                </CardHeader>

                {/* ── Sticky filter bar ───────────────────────────────────────── */}
                <div className="sticky top-14 z-30 bg-white shadow-sm">
                  <div className="space-y-4 border-b border-slate-200 px-6 py-6">
                    <div className="grid gap-4 xl:grid-cols-[1.1fr_1fr_1fr_auto]">
                      <div className="space-y-2">
                        <Label>Employee No</Label>
                        <Input
                          value={listingEmployeeNo}
                          onChange={(event) => setListingEmployeeNo(event.target.value)}
                          placeholder="Employee No"
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Date Filter</Label>
                        <Select
                          value={listingDateFilter}
                          onValueChange={(value) =>
                            setListingDateFilter(value as DateFilterType)
                          }
                        >
                          <SelectTrigger className="h-11">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="today">Today</SelectItem>
                            <SelectItem value="seven_days">7 Days Ago</SelectItem>
                            <SelectItem value="month_to_date">Month to Date</SelectItem>
                            <SelectItem value="specific_month">Specific Month</SelectItem>
                            <SelectItem value="custom_range">Custom Range</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {listingDateFilter === 'specific_month' ? (
                        <div className="space-y-2">
                          <Label>Month</Label>
                          <Input
                            type="month"
                            value={listingSpecificMonth}
                            onChange={(event) => setListingSpecificMonth(event.target.value)}
                            className="h-11"
                          />
                        </div>
                      ) : listingDateFilter === 'custom_range' ? (
                        <div className="space-y-2">
                          <Label>Select Date Range</Label>
                          <Popover
                            open={listingRangePopoverOpen}
                            onOpenChange={handleListingPopoverChange}
                          >
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  'h-11 w-full justify-start text-left font-normal',
                                  !listingCustomRange?.from && 'text-muted-foreground'
                                )}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {listingCustomRange?.from
                                  ? listingCustomRange.to
                                    ? `${formatPickerDate(listingCustomRange.from)} - ${formatPickerDate(listingCustomRange.to)}`
                                    : `${formatPickerDate(listingCustomRange.from)} - Select end date`
                                  : 'Select Date Range'}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <div className="flex items-start justify-between gap-3 border-b px-4 py-3">
                                <div>
                                  <p className="text-sm font-medium">Select custom date range</p>
                                  <p className="mt-1 text-xs text-muted-foreground">
                                    {listingCustomRange?.from
                                      ? listingCustomRange?.to
                                        ? `${formatPickerDate(listingCustomRange.from)} - ${formatPickerDate(listingCustomRange.to)}`
                                        : `${formatPickerDate(listingCustomRange.from)} - Select end date`
                                      : 'Choose start and end dates'}
                                  </p>
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 px-2"
                                  onClick={() => setListingRangePopoverOpen(false)}
                                >
                                  Close
                                </Button>
                              </div>
                              <CalendarComponent
                                mode="range"
                                selected={listingCustomRange}
                                onSelect={setListingCustomRange}
                                numberOfMonths={2}
                                initialFocus
                                className="w-[640px] max-w-full"
                              />
                            </PopoverContent>
                          </Popover>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <Label>Selected Range</Label>
                          <div className="flex h-11 items-center rounded-md border bg-slate-50 px-3 text-sm text-slate-600">
                            {listingRangeLabel}
                          </div>
                        </div>
                      )}

                      <div className="flex items-end gap-2">
                        <Button
                          onClick={handleListingSearch}
                          disabled={listingLoading}
                          className="h-11 min-w-[120px] bg-slate-950 text-white hover:bg-slate-800"
                        >
                          <Search className="mr-2 h-4 w-4" />
                          {listingLoading ? 'Loading...' : 'Search'}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={handleExportListing}
                          disabled={listingLoading || listingRecords.length === 0}
                          className="h-11 min-w-[170px]"
                        >
                          <Download className="mr-2 h-4 w-4" />
                          Download to Excel
                        </Button>
                      </div>
                    </div>

                    <div className="grid gap-4 xl:grid-cols-3">
                      <div className="space-y-2">
                        <Label>Branch</Label>
                        <Select
                          value={listingBranchId || 'all'}
                          onValueChange={(value) =>
                            setListingBranchId(value === 'all' ? '' : value)
                          }
                        >
                          <SelectTrigger className="h-11">
                            <SelectValue placeholder="All Branch" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Branch</SelectItem>
                            {branches.map((branch) => (
                              <SelectItem key={branch.id} value={branch.id.toString()}>
                                {branch.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Division</Label>
                        <Select
                          value={listingDivisionId || 'all'}
                          onValueChange={(value) =>
                            setListingDivisionId(value === 'all' ? '' : value)
                          }
                        >
                          <SelectTrigger className="h-11">
                            <SelectValue placeholder="All Division" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Division</SelectItem>
                            {divisions.map((division) => (
                              <SelectItem key={division.id} value={division.id.toString()}>
                                {division.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Department</Label>
                        <Select
                          value={listingDepartmentId || 'all'}
                          onValueChange={(value) =>
                            setListingDepartmentId(value === 'all' ? '' : value)
                          }
                        >
                          <SelectTrigger className="h-11">
                            <SelectValue placeholder="All Department" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Department</SelectItem>
                            {departments.map((department) => (
                              <SelectItem key={department.id} value={department.id.toString()}>
                                {department.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Pagination bar */}
                  <div className="flex items-center justify-between border-b border-slate-200 px-6 py-3">
                    <div className="text-xs font-medium text-slate-600">
                      {listingPaginationLabel}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          listingPagination &&
                          handleListingPageChange(listingPagination.page - 1)
                        }
                        disabled={listingLoading || !listingPagination || listingPagination.page <= 1}
                        className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <ChevronLeft className="h-3 w-3" />
                      </button>
                      <div className="flex items-center gap-1">
                        {listingPageNumbers.map((pageNumber) => (
                          <button
                            key={pageNumber}
                            type="button"
                            onClick={() => handleListingPageChange(pageNumber)}
                            disabled={listingLoading}
                            className={cn(
                              'h-8 rounded border px-2 py-1 text-xs font-medium transition-colors',
                              listingPagination?.page === pageNumber
                                ? 'border-blue-600 bg-blue-600 text-white'
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                            )}
                          >
                            {pageNumber}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          listingPagination &&
                          handleListingPageChange(listingPagination.page + 1)
                        }
                        disabled={
                          listingLoading ||
                          !listingPagination ||
                          listingPagination.page >= listingPagination.total_pages
                        }
                        className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* ── Main content ─────────────────────────────────────────────── */}
                <CardContent className="space-y-6 pt-6">
                  <div className="space-y-2">
                    <h2 className="text-xl font-semibold tracking-tight text-slate-950">
                      List of Records
                    </h2>
                    <p className="text-sm text-slate-500">Range: {listingRangeLabel}</p>
                  </div>

                  {/* ── Flat punch-slot table ──────────────────────────────────── */}
                  <div
                    ref={listingTableRef}
                    className={cn(
                      'overflow-x-auto rounded-lg border border-slate-200 bg-white touch-pan-y',
                      isDraggingState ? 'cursor-grabbing select-none' : 'cursor-grab'
                    )}
                    onDragStart={(e) => e.preventDefault()}
                    onMouseDown={handleTableMouseDown}
                    onTouchStart={handleTableTouchStart}
                    onTouchEnd={endTableDrag}
                    onTouchCancel={endTableDrag}
                  >
                    <table className="w-full min-w-[1800px] border-collapse text-xs">
                      {/* thead */}
                      <thead>
                        <tr className="bg-slate-100 text-left text-slate-700">
                          <th className="sticky left-0 z-10 border-b border-r border-slate-200 bg-slate-100 px-3 py-3 font-semibold">
                            Date
                          </th>
                          <th className="border-b border-r border-slate-200 px-3 py-3 font-semibold whitespace-nowrap">
                            Emp Id / Initial
                          </th>
                          <th className="border-b border-r border-slate-200 px-3 py-3 font-semibold">
                            Branch
                          </th>
                          <th className="border-b border-r border-slate-200 px-3 py-3 font-semibold">
                            Division
                          </th>
                          <th className="border-b border-r border-slate-200 px-3 py-3 font-semibold">
                            Department
                          </th>
                          {/* Time-slot columns */}
                          {SLOT_DEFINITIONS.map((slot) => (
                            <th
                              key={slot.key}
                              className="border-b border-r border-slate-200 bg-blue-50 px-3 py-3 text-center font-semibold text-blue-800 whitespace-nowrap"
                            >
                              {slot.label}
                            </th>
                          ))}
                          <th className="border-b border-r border-slate-200 px-3 py-3 text-center font-semibold whitespace-nowrap">
                            Hours
                          </th>
                          <th className="border-b border-r border-slate-200 px-3 py-3 text-center font-semibold whitespace-nowrap">
                            Hours Short
                          </th>
                          <th className="border-b border-r border-slate-200 px-3 py-3 text-center font-semibold whitespace-nowrap">
                            Total Punches
                          </th>
                          <th className="border-b border-slate-200 px-3 py-3 font-semibold whitespace-nowrap">
                            Suggest Action
                          </th>
                        </tr>
                      </thead>

                      {/* tbody */}
                      <tbody>
                        {listingLoading ? (
                          <tr>
                            <td
                              colSpan={5 + SLOT_DEFINITIONS.length + 4}
                              className="p-10 text-center text-slate-500"
                            >
                              Loading attendance records…
                            </td>
                          </tr>
                        ) : listingRecords.length === 0 ? (
                          <tr>
                            <td
                              colSpan={5 + SLOT_DEFINITIONS.length + 4}
                              className="p-10 text-center text-slate-500"
                            >
                              No attendance records found for the selected filters.
                            </td>
                          </tr>
                        ) : (
                          listingRecords.map((record, index) => {
                            /*
                             * Count total punches for this record:
                             * each slot that has an "In …" or "Out …" value counts as one punch.
                             */
                            const totalPunches = SLOT_DEFINITIONS.reduce((count, slot) => {
                              const text = getSlotPunchText(record, slot.key);
                              if (text === '-') return count;
                              // "In X / Out Y" counts as 2, "In X" or "Out Y" counts as 1
                              return count + (text.includes('/') ? 2 : 1);
                            }, 0);

                            const isAbsentOrLeave =
                              record.status === 'Absent' || record.status === 'On Leave';

                            return (
                              <tr
                                key={`${record.employeeId}-${record.workDate}-${index}`}
                                className={cn(
                                  'border-b border-slate-100 transition-colors hover:bg-slate-50/60',
                                  index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'
                                )}
                              >
                                {/* Date */}
                                <td className="sticky left-0 z-10 border-r border-slate-200 bg-inherit px-3 py-2.5 whitespace-nowrap">
                                  <div className="font-medium text-slate-900">
                                    {formatDisplayDate(record.workDate)}
                                  </div>
                                  <div className="text-slate-400">{formatDayName(record.workDate)}</div>
                                </td>

                                {/* Emp Id / Initial */}
                                <td className="border-r border-slate-200 px-3 py-2.5 whitespace-nowrap">
                                  <div className="flex items-center gap-2">
                                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[10px] font-semibold text-white">
                                      {record.initials}
                                    </div>
                                    <div>
                                      <div className="font-medium text-slate-900">
                                        {record.employeeNo}
                                      </div>
                                      <div className="text-slate-400 truncate max-w-[100px]">
                                        {record.employeeName}
                                      </div>
                                    </div>
                                  </div>
                                </td>

                                {/* Branch */}
                                <td className="border-r border-slate-200 px-3 py-2.5 whitespace-nowrap text-slate-700">
                                  {record.branchName}
                                </td>

                                {/* Division */}
                                <td className="border-r border-slate-200 px-3 py-2.5 whitespace-nowrap text-slate-700">
                                  {record.divisionName}
                                </td>

                                {/* Department */}
                                <td className="border-r border-slate-200 px-3 py-2.5 whitespace-nowrap">
                                  <div className="flex items-center gap-1.5">
                                    {/* <Badge
                                      variant="outline"
                                      className={cn('text-[10px] font-medium', getStatusClasses(record.status))}
                                    >
                                      {record.status}
                                    </Badge> */}
                                    <span className="text-slate-700">{record.departmentName}</span>
                                  </div>
                                </td>

                                {/* Time-slot columns */}
                                {SLOT_DEFINITIONS.map((slot) => {
                                  const punchText = getSlotPunchText(record, slot.key);
                                  const hasPunch = punchText !== '-';
                                  return (
                                    <td
                                      key={slot.key}
                                      className={cn(
                                        'border-r border-slate-200 px-2 py-2.5 text-center align-middle whitespace-nowrap',
                                        hasPunch
                                          ? 'bg-blue-50 font-medium text-blue-800'
                                          : 'text-slate-300'
                                      )}
                                    >
                                      {hasPunch ? (
                                        <div className="space-y-0.5">
                                          {punchText.split(' / ').map((part, partIndex) => (
                                            <div key={partIndex} className="text-[10px] leading-tight">
                                              {part}
                                            </div>
                                          ))}
                                        </div>
                                      ) : (
                                        <span className="text-[10px]">-</span>
                                      )}
                                    </td>
                                  );
                                })}

                                {/* Hours */}
                                <td className="border-r border-slate-200 px-3 py-2.5 text-center whitespace-nowrap">
                                  {isAbsentOrLeave ? (
                                    <span className="text-slate-300">-</span>
                                  ) : (
                                    <span className="font-medium text-slate-800">
                                      {formatDuration(record.workMinutes)}
                                    </span>
                                  )}
                                </td>

                                {/* Hours Short */}
                                <td className="border-r border-slate-200 px-3 py-2.5 text-center whitespace-nowrap">
                                  {record.status === 'On Leave' ? (
                                    <span className="text-slate-300">-</span>
                                  ) : record.hoursShortMinutes > 0 ? (
                                    <span className="font-medium text-rose-700">
                                      {formatDuration(record.hoursShortMinutes)}
                                    </span>
                                  ) : (
                                    <span className="font-medium text-emerald-700">
                                      {formatDuration(0)}
                                    </span>
                                  )}
                                </td>

                                {/* Total Punches */}
                                <td className="border-r border-slate-200 px-3 py-2.5 text-center whitespace-nowrap">
                                  {isAbsentOrLeave ? (
                                    <span className="text-slate-300">-</span>
                                  ) : (
                                    <span
                                      className={cn(
                                        'font-semibold',
                                        totalPunches >= 2 ? 'text-emerald-700' : 'text-amber-700'
                                      )}
                                    >
                                      {totalPunches}
                                    </span>
                                  )}
                                </td>

                                {/* Suggest Action */}
                                <td className="px-3 py-2.5 whitespace-nowrap">
                                  <span
                                    className={cn(
                                      'inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium',
                                      record.suggestAction === 'No Action'
                                        ? 'bg-slate-100 text-slate-600'
                                        : record.suggestAction === 'On Approved Leave'
                                          ? 'bg-violet-50 text-violet-700'
                                          : record.suggestAction === 'Absent / Verify with OIC'
                                            ? 'bg-rose-50 text-rose-700'
                                            : record.suggestAction === 'Review late arrival'
                                              ? 'bg-amber-50 text-amber-700'
                                              : 'bg-orange-50 text-orange-700'
                                    )}
                                  >
                                    {record.suggestAction}
                                  </span>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* ── Confirmation notice ───────────────────────────────────── */}
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-5">
                    <h3 className="text-base font-semibold text-slate-950">Confirmation</h3>
                    <div className="mt-3 space-y-3 text-sm leading-6 text-slate-700">
                      <p>
                        <span className="font-medium">Standard:</span> Office hours 8:30 AM -
                        5:30 PM, lunch 12:30 PM - 1:30 PM, Friday prayer 12:30 PM - 2:30 PM for
                        Muslim male employees.
                      </p>
                      <p>
                        <span className="font-medium">Working days:</span> Monday to Friday based
                        on the attendance memo.
                      </p>
                      <p>
                        <span className="font-medium">Action guide:</span> Hours short of 2 hours
                        suggests half-day review, more than 5 hours suggests time off, and improper
                        in/out should be referred to OIC for SOP confirmation.
                      </p>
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

