'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarIcon,
  ChevronRight,
  Download,
  FileSpreadsheet,
  Loader2,
  RefreshCw,
  Search,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';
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
  syncAttendanceManagementReport,
} from '@/services/api/attendance-management-report';
import {
  type Employee,
  useEmployeeStore,
} from '@/lib/stores/employee/employee-store';
import { cn } from '@/lib/utils';

type AttendanceStatus = 'On Time' | 'Late' | 'Absent' | 'On Leave';
type PunchStateCode = 'CI' | 'CO';

interface AttendancePunchEntry {
  time: string;
  stateCode: PunchStateCode | null;
}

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
  leaveType: string | null;
  suggestAction: string;
  allPunches: AttendancePunchEntry[];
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
    per_page?: number;
    employee_id?: number;
    department_id?: number;
    branch_id?: number;
    division_id?: number;
  }
  | {
    start_date: string;
    end_date: string;
    page?: number;
    per_page?: number;
    employee_id?: number;
    department_id?: number;
    branch_id?: number;
    division_id?: number;
  };

const MALAYSIA_TIMEZONE = 'Asia/Kuala_Lumpur';
const LISTING_FETCH_PAGE_SIZE = 100;
const REQUIRED_WORK_MINUTES = 8 * 60;
const WORK_START_MINUTES = 8 * 60 + 30;
const WORK_END_MINUTES = 17 * 60 + 30;
const HALF_DAY_MIN_SHORT_MINUTES = 4 * 60;
const HALF_DAY_MAX_SHORT_MINUTES = 5 * 60;
const MORNING_END_MINUTES = 12 * 60 + 29;
const MIDDAY_START_MINUTES = 12 * 60 + 30;
const MIDDAY_END_MINUTES = 13 * 60 + 30;
const AFTERNOON_START_MINUTES = 13 * 60 + 31;
const SLOT_DEFINITIONS = [
  { key: 'before0830', label: '<= 8:30', start: 0, end: WORK_START_MINUTES },
  {
    key: '0831to1229',
    label: '8:31 - 12:29',
    start: WORK_START_MINUTES + 1,
    end: MORNING_END_MINUTES,
  },
  {
    key: '1230to1330',
    label: '12:30 - 1:30',
    start: MIDDAY_START_MINUTES,
    end: MIDDAY_END_MINUTES,
  },
  {
    key: '1331to1730',
    label: '1:31 - 5:30',
    start: AFTERNOON_START_MINUTES,
    end: WORK_END_MINUTES,
  },
  {
    key: 'after1731',
    label: '>= 5:31',
    start: WORK_END_MINUTES + 1,
    end: 24 * 60,
  },
] as const;
const REPORT_TABS_LIST_CLASS =
  'h-auto w-full justify-start rounded-none border-b border-slate-200 bg-white p-0';
const REPORT_TABS_TRIGGER_CLASS =
  'rounded-none border-b-2 border-transparent px-6 py-4 text-sm font-medium text-slate-600 shadow-none data-[state=active]:border-blue-600 data-[state=active]:bg-white data-[state=active]:text-blue-600';
const REPORT_TABS_SHELL_CLASS = 'rounded-lg border border-slate-200 bg-white';
const REPORT_INNER_CARD_CLASS = 'rounded-none border-0 bg-transparent shadow-none';
const REPORT_TABLE_WRAPPER_CLASS =
  'overflow-x-auto rounded-lg border border-slate-200 bg-white';
const LISTING_TABLE_WIDTH_CLASS = 'w-max min-w-max';
type SlotKey = (typeof SLOT_DEFINITIONS)[number]['key'];
const LISTING_STATIC_COLUMN_WIDTHS = [
  120, 180, 180, 180, 200,
  ...Array(SLOT_DEFINITIONS.length).fill(120),
  110, 150, 110, 210,
] as const;

const attendanceReportRequestCache = new Map<
  string,
  Promise<AttendanceManagementReportData>
>();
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

const getSlotPunchesForRecord = (
  record: AttendanceRecord,
  slotKey: string
) =>
  record.allPunches.filter(
    (punch) => getSlotKeyForMinutes(parseTimeStringToMinutes(punch.time)) === slotKey
  );

const groupPunchesByDisplayMinute = (punches: AttendancePunchEntry[]) => {
  const grouped = new Map<
    string,
    { timeLabel: string; stateCode: PunchStateCode | null; count: number }
  >();

  punches.forEach((punch) => {
    const timeLabel = formatPunchDisplay(punch.time);
    const key = `${timeLabel}|${punch.stateCode ?? ''}`;
    const existing = grouped.get(key);

    if (existing) {
      existing.count += 1;
      return;
    }

    grouped.set(key, {
      timeLabel,
      stateCode: punch.stateCode,
      count: 1,
    });
  });

  return Array.from(grouped.entries()).map(([key, value]) => ({
    key,
    ...value,
  }));
};

const getPunchCountForRecord = (record: AttendanceRecord) => {
  return record.allPunches.length;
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

const formatDateKeyInTimeZone = (value: Date, timeZone: string) => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(value);

  const year = parts.find((part) => part.type === 'year')?.value;
  const month = parts.find((part) => part.type === 'month')?.value;
  const day = parts.find((part) => part.type === 'day')?.value;

  return `${year}-${month}-${day}`;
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

const formatDurationWithMinutes = (minutes: number) =>
  // `${formatDuration(minutes)} (${Math.max(0, minutes)} min)`;
  `${formatDuration(minutes)}`;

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

const getListingRange = (startDate?: Date, endDate?: Date) => ({
  start: startDate ? formatDateKeyFromDate(startDate) : '',
  end: startDate ? formatDateKeyFromDate(endDate ?? new Date()) : '',
});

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

const getLeaveDurationIndicator = (leaveType?: string | null) => {
  if (leaveType === 'full_day') return 'On Leave - Full Day';
  if (leaveType === 'half_day_am') return 'On Leave - Half Day AM';
  if (leaveType === 'half_day_pm') return 'On Leave - Half Day PM';
  return 'On Leave';
};

const IMPROPER_TIME_PUNCHED_MESSAGE =
  'Abnormal time punched:';

const getDistinctPunchSlotKeys = (allPunches: AttendancePunchEntry[]): SlotKey[] =>
  Array.from(
    new Set(
      allPunches
        .map((punch) => getSlotKeyForMinutes(parseTimeStringToMinutes(punch.time)))
        .filter((slotKey): slotKey is SlotKey => slotKey !== null)
    )
  );

const hasEnoughSlotsForHalfDay = (slotKeys: SlotKey[]) => slotKeys.length >= 2;

const isMorningHalfDayPattern = (slotKeys: SlotKey[]) =>
  slotKeys.some((slotKey) => slotKey === 'before0830' || slotKey === '0831to1229') &&
  slotKeys.some((slotKey) => slotKey === '1230to1330') &&
  !slotKeys.some((slotKey) => slotKey === '1331to1730' || slotKey === 'after1731');

const isAfternoonHalfDayPattern = (slotKeys: SlotKey[]) =>
  !slotKeys.some((slotKey) => slotKey === 'before0830' || slotKey === '0831to1229') &&
  slotKeys.some((slotKey) => slotKey === '1230to1330') &&
  slotKeys.some((slotKey) => slotKey === '1331to1730' || slotKey === 'after1731');

const deriveSuggestAction = (
  status: AttendanceStatus,
  hoursShortMinutes: number,
  firstPunchMinutes: number | null,
  lastPunchMinutes: number | null,
  leaveType?: string | null,
  allPunches: AttendancePunchEntry[] = []
) => {
  if (leaveType === 'full_day') return getLeaveDurationIndicator(leaveType);

  if (status === 'On Leave' && leaveType) {
    return getLeaveDurationIndicator(leaveType);
  }

  if (status === 'Absent') return 'Absent / Verify with OIC';

  const occupiedSlotKeys = getDistinctPunchSlotKeys(allPunches);

  if (occupiedSlotKeys.length === 1) {
    return IMPROPER_TIME_PUNCHED_MESSAGE;
  }

  if (
    hoursShortMinutes >= HALF_DAY_MIN_SHORT_MINUTES &&
    hoursShortMinutes <= HALF_DAY_MAX_SHORT_MINUTES
  ) {
    if (leaveType === 'half_day_am' || leaveType === 'half_day_pm') {
      return getLeaveDurationIndicator(leaveType);
    }

    if (!hasEnoughSlotsForHalfDay(occupiedSlotKeys)) {
      return IMPROPER_TIME_PUNCHED_MESSAGE;
    }

    if (isAfternoonHalfDayPattern(occupiedSlotKeys)) {
      return 'Take Half Day AM';
    }

    if (isMorningHalfDayPattern(occupiedSlotKeys)) {
      return 'Take Half Day PM';
    }

    return IMPROPER_TIME_PUNCHED_MESSAGE;
  }

  if (
    status === 'Late' ||
    (hoursShortMinutes > 0 && hoursShortMinutes < HALF_DAY_MIN_SHORT_MINUTES)
  ) {
    return 'Ask OIC to inform SOP';
  }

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

const getPunchStateCode = (
  value?: string | null
): PunchStateCode | null => {
  const normalized = value?.trim().toLowerCase().replace(/\s+/g, '_');

  if (normalized === 'check_in') return 'CI';
  if (normalized === 'check_out') return 'CO';
  return null;
};

const normalizePunchEntries = (
  punches?: AttendanceManagementPunchItem['all_punches']
): AttendancePunchEntry[] =>
  (punches || []).flatMap((punch) => {
    if (typeof punch === 'string') {
      const time = sanitizePunchValue(punch);
      return time ? [{ time, stateCode: null }] : [];
    }

    const time = sanitizePunchValue(punch?.punch_time);
    if (!time) {
      return [];
    }

    return [
      {
        time,
        stateCode: getPunchStateCode(punch?.punch_state_display),
      },
    ];
  });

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
  const leaveType = punchItem.leave_info?.leaveType || null;
  const allPunches = normalizePunchEntries(punchItem.all_punches);
  const workMinutes = Math.max(punchItem.working_minutes || 0, 0);
  const hoursShortMinutes =
    leaveType === 'full_day'
      ? 0
      : status === 'Absent'
        ? REQUIRED_WORK_MINUTES
        : Math.max(REQUIRED_WORK_MINUTES - workMinutes, 0);
  const otMinutes =
    status === 'Absent' || leaveType === 'full_day'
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
    leaveType,
    suggestAction: deriveSuggestAction(
      status,
      hoursShortMinutes,
      firstPunchMinutes,
      lastPunchMinutes,
      leaveType,
      allPunches
    ),
    allPunches,
  };
};

const formatPunchDisplay = (value: string | null) => {
  if (!value) return '';
  const parts = value.split(':');
  if (parts.length >= 2) {
    return `${parts[0]}:${parts[1]}`;
  }
  return value;
};

const formatPunchEntryLabel = (
  punch: AttendancePunchEntry,
  options?: { includeState?: boolean }
) => {
  const includeState = options?.includeState ?? true;
  const timeLabel = formatPunchDisplay(punch.time);

  if (!includeState || !punch.stateCode) {
    return timeLabel;
  }

  return `${timeLabel} (${punch.stateCode})`;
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
  const today = new Date();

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
  const [listingStartDate, setListingStartDate] = useState<Date | undefined>(today);
  const [listingEndDate, setListingEndDate] = useState<Date | undefined>();
  const [listingPage, setListingPage] = useState(1);
  const [listingPageSize, setListingPageSize] = useState(10);
  const [listingBranchId, setListingBranchId] = useState('');
  const [listingDivisionId, setListingDivisionId] = useState('');
  const [listingDepartmentId, setListingDepartmentId] = useState('');

  const [appliedListingEmployeeNo, setAppliedListingEmployeeNo] = useState('');
  const [appliedListingStartDate, setAppliedListingStartDate] = useState<Date | undefined>(
    today
  );
  const [appliedListingEndDate, setAppliedListingEndDate] = useState<Date | undefined>();
  const [appliedListingBranchId, setAppliedListingBranchId] = useState('');
  const [appliedListingDivisionId, setAppliedListingDivisionId] = useState('');
  const [appliedListingDepartmentId, setAppliedListingDepartmentId] = useState('');
  const [summaryReport, setSummaryReport] = useState<AttendanceReportState>({
    detailItems: [],
  });
  const [listingReport, setListingReport] = useState<AttendanceReportState>({
    detailItems: [],
  });
  const [hasSummarySearched, setHasSummarySearched] = useState(true);
  const [hasListingSearched, setHasListingSearched] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [listingLoading, setListingLoading] = useState(false);
  const [listingExporting, setListingExporting] = useState(false);
  const [syncingAttendance, setSyncingAttendance] = useState(false);
  const [reportRefreshNonce, setReportRefreshNonce] = useState(0);

  const [expandedBranches, setExpandedBranches] = useState<string[]>([]);
  const [expandedDivisions, setExpandedDivisions] = useState<string[]>([]);
  // refs
  const listingHeaderScrollRef = useRef<HTMLDivElement>(null);
  const listingTableRef = useRef<HTMLDivElement>(null);
  const listingStickyControlsRef = useRef<HTMLDivElement>(null);
  const tableDragStateRef = useRef({ isDragging: false, startX: 0, scrollLeft: 0 });
  const [isDraggingState, setIsDraggingState] = useState(false);

  const syncListingHorizontalScroll = (scrollLeft: number) => {
    if (listingTableRef.current) {
      listingTableRef.current.scrollLeft = scrollLeft;
    }

    if (listingHeaderScrollRef.current) {
      listingHeaderScrollRef.current.scrollLeft = scrollLeft;
    }
  };

  // useEffect for window listeners (add after your other useEffects)
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!tableDragStateRef.current.isDragging || !listingTableRef.current) return;
      const delta = e.clientX - tableDragStateRef.current.startX;
      syncListingHorizontalScroll(
        tableDragStateRef.current.scrollLeft - delta
      );
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!tableDragStateRef.current.isDragging || !listingTableRef.current || e.touches.length !== 1) return;
      const delta = e.touches[0].clientX - tableDragStateRef.current.startX;
      syncListingHorizontalScroll(
        tableDragStateRef.current.scrollLeft - delta
      );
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

  const handleListingTableScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (listingHeaderScrollRef.current) {
      listingHeaderScrollRef.current.scrollLeft = e.currentTarget.scrollLeft;
    }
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
    if (activeTab !== 'summary' || !hasSummarySearched) {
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
    hasSummarySearched,
    reportRefreshNonce,
  ]);

  const listingRange = useMemo(
    () => getListingRange(appliedListingStartDate, appliedListingEndDate),
    [appliedListingEndDate, appliedListingStartDate]
  );

  useEffect(() => {
    if (!hasListingSearched) {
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
        const data = await fetchAllSummaryPages({
          start_date: listingRange.start,
          end_date: listingRange.end,
          per_page: LISTING_FETCH_PAGE_SIZE,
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
        });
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

    if (!listingRange.start || !listingRange.end) {
      setListingReport({ detailItems: [] });
      return;
    }

    run();

    return () => {
      ignore = true;
    };
  }, [
    activeEmployees,
    appliedListingBranchId,
    appliedListingDepartmentId,
    appliedListingDivisionId,
    appliedListingEmployeeNo,
    fetchAllSummaryPages,
    fetchAttendanceReport,
    hasListingSearched,
    listingRange.end,
    listingRange.start,
    reportRefreshNonce,
  ]);

  const summaryRange = useMemo(
    () => getMonthRange(appliedSummaryMonth),
    [appliedSummaryMonth]
  );

  const summaryDates = useMemo(
    () => getDatesInRange(summaryRange.start, summaryRange.end),
    [summaryRange.end, summaryRange.start]
  );

  const listingRecords = useMemo(() => {
    const filtered = listingReport.detailItems.filter((item) =>
      appliedListingEmployeeNo
        ? (item.employee_no || '').toLowerCase().includes(appliedListingEmployeeNo.toLowerCase())
        : true
    );

    const { start, end } = listingRange;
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
    listingRange,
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
        ? cards.punctuality_rate
        : (present / total) * 100;
    const absentPctFromCards =
      cards?.attendance_rate !== undefined
        ? Math.max(0, 100 - cards.attendance_rate)
        : (absent / total) * 100;
    const latePctFromCards =
      cards?.late_arrivals !== undefined
        ? (cards.late_arrivals / total) * 100
        : (late / total) * 100;

    return {
      presentPct: presentPctFromCards,
      absentPct: absentPctFromCards,
      latePct: latePctFromCards,
      onLeavePct: (onLeave / total) * 100,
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
    setHasSummarySearched(true);
    setAppliedSummaryMonth(summaryMonth);
    setAppliedSummaryBranchId(summaryBranchId);
    setAppliedSummaryDivisionId(summaryDivisionId);
    setAppliedSummaryDepartmentId(summaryDepartmentId);
  };

  const handleListingSearch = () => {
    if (
      listingStartDate &&
      listingEndDate &&
      formatDateKeyFromDate(listingStartDate) > formatDateKeyFromDate(listingEndDate)
    ) {
      toast.error('End date cannot be earlier than start date');
      return;
    }

    setHasListingSearched(true);
    setAppliedListingEmployeeNo(listingEmployeeNo.trim());
    setAppliedListingStartDate(listingStartDate);
    setAppliedListingEndDate(listingEndDate);
    setListingPage(1);
    setAppliedListingBranchId(listingBranchId);
    setAppliedListingDivisionId(listingDivisionId);
    setAppliedListingDepartmentId(listingDepartmentId);
  };

  const handleListingPageChange = (page: number) => {
    const nextPage = Math.max(1, page);
    setListingPage(nextPage);
  };

  const handleExportListing = async () => {
    if (listingRecords.length === 0) {
      toast.error('No attendance records available to export');
      return;
    }

    setListingExporting(true);

    try {
      const workbook = XLSX.utils.book_new();
      const rows = listingRecords.map((record) => {
        const row: Record<string, string | number> = {
          'Employee No': record.employeeNo,
          Date: formatDisplayDate(record.workDate),
          Day: formatDayName(record.workDate),
          Branch: record.branchName,
          Division: record.divisionName,
          Department: record.departmentName,
        };

        SLOT_DEFINITIONS.forEach((slot) => {
          const slotPunches = getSlotPunchesForRecord(record, slot.key);
          row[slot.label] =
            slotPunches.length > 0
              ? slotPunches.map((punch) => formatPunchEntryLabel(punch)).join(', ')
              : '-';
        });

        row.Hours =
          record.status === 'Absent' || record.leaveType === 'full_day'
            ? '-'
            : formatDuration(record.workMinutes);
        row['Hours Short'] =
          record.leaveType === 'full_day'
            ? '-'
            : formatDurationWithMinutes(record.hoursShortMinutes);
        row['Total Punches'] = getPunchCountForRecord(record);
        row['Suggest Action'] = record.suggestAction;

        return row;
      });

      const worksheet = XLSX.utils.json_to_sheet(rows);
      worksheet['!cols'] = buildWorksheetColumnWidths(rows);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance Listing');
      XLSX.writeFile(
        workbook,
        `attendance-listing-${listingRange.start || 'start'}-to-${listingRange.end || 'end'}.xlsx`,
        { compression: true }
      );
      toast.success('Attendance listing exported successfully');
    } finally {
      setListingExporting(false);
    }
  };

  const handleSyncAttendance = async () => {
    setSyncingAttendance(true);

    try {
      const todayDateKey = formatDateKeyInTimeZone(new Date(), MALAYSIA_TIMEZONE);
      const response = await syncAttendanceManagementReport({
        mode: 'all',
        startTime: `${todayDateKey} 00:00:00`,
        endTime: `${todayDateKey} 23:59:59`,
      });

      if (!response.ok || !response.data?.success) {
        throw new Error(response.data?.message || 'Failed to sync attendance');
      }

      attendanceReportRequestCache.clear();
      setReportRefreshNonce((current) => current + 1);
      toast.success(response.data.message || 'Attendance synced successfully');
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to sync attendance'
      );
    } finally {
      setSyncingAttendance(false);
    }
  };

  const totalListingPages = Math.ceil(listingRecords.length / listingPageSize);
  const paginatedListingRecords = useMemo(
    () =>
      listingRecords.slice(
        (listingPage - 1) * listingPageSize,
        listingPage * listingPageSize
      ),
    [listingPage, listingPageSize, listingRecords]
  );

  useEffect(() => {
    if (listingRecords.length === 0) {
      if (listingPage !== 1) {
        setListingPage(1);
      }
      return;
    }

    if (listingPage > totalListingPages) {
      setListingPage(totalListingPages);
    }
  }, [listingPage, listingRecords.length, totalListingPages]);

  const listingPageNumbers = useMemo(() => {
    const totalPages = totalListingPages || 1;
    const currentPage = listingPage;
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
  }, [listingPage, totalListingPages]);

  const listingPaginationLabel = useMemo(() => {
    if (listingRecords.length === 0) {
      return '0 items';
    }

    const start = (listingPage - 1) * listingPageSize + 1;
    const end = Math.min(
      listingPage * listingPageSize,
      listingRecords.length
    );

    return `${start}–${end} of ${listingRecords.length}`;
  }, [listingPage, listingPageSize, listingRecords.length]);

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
            <div className="sticky top-14 z-30 bg-white shadow-sm">
              <TabsList className={REPORT_TABS_LIST_CLASS}>
                <TabsTrigger value="summary" className={REPORT_TABS_TRIGGER_CLASS}>
                  Summary
                </TabsTrigger>
                <TabsTrigger value="listing" className={REPORT_TABS_TRIGGER_CLASS}>
                  Listing
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="summary" className="m-0">
              <Card className={cn('min-w-0', REPORT_INNER_CARD_CLASS)}>
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-semibold text-slate-900">
                    Summary Section
                  </CardTitle>
                </CardHeader>
                <div
                  ref={listingStickyControlsRef}
                  className="sticky top-14 z-30 bg-white shadow-sm"
                >
                  <div className="border-b border-slate-200 px-6 py-6">
                    <div className="grid gap-4 xl:grid-cols-[1.1fr_1fr_1fr_1fr_auto]">
                      <div className="space-y-2">
                        <Label>Month Year</Label>
                        <Input
                          type="month"
                          value={summaryMonth}
                          onChange={(event) => setSummaryMonth(event.target.value)}
                          className="h-10"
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
                          <SelectTrigger className="h-10">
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
                          <SelectTrigger className="h-10">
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
                          <SelectTrigger className="h-10">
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
                      <div className="flex items-end gap-2">
                        <Button
                          onClick={handleSummarySearch}
                          disabled={summaryLoading || syncingAttendance}
                          className="h-10 min-w-[110px] bg-slate-950 text-white hover:bg-slate-800"
                        >
                          {summaryLoading ? 'Loading...' : 'Search'}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={handleSyncAttendance}
                          disabled={syncingAttendance}
                          className="h-10 min-w-[140px]"
                        >
                          <RefreshCw
                            className={cn('mr-2 h-4 w-4', syncingAttendance && 'animate-spin')}
                          />
                          {syncingAttendance ? 'Syncing...' : 'Sync Attendance'}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                <CardContent className="space-y-8 pt-6">
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <SummaryMetricCard
                      label="Present %"
                      value={`${summaryMetrics.presentPct.toFixed(2)}%`}
                      helper={`${summaryMetrics.present} on-time records`}
                    />
                    <SummaryMetricCard
                      label="Absent %"
                      value={`${summaryMetrics.absentPct.toFixed(2)}%`}
                      helper={`${summaryMetrics.absent} absent records`}
                    />
                    <SummaryMetricCard
                      label="Late %"
                      value={`${summaryMetrics.latePct.toFixed(2)}%`}
                      helper={`${summaryMetrics.late} late records`}
                    />
                    <SummaryMetricCard
                      label="On Leave %"
                      value={`${summaryMetrics.onLeavePct.toFixed(2)}%`}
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
                          className="h-10"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Start Date</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              type="button"
                              variant="outline"
                              className={cn(
                                'h-10 w-full justify-start text-left font-normal',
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
                      <div className="space-y-2">
                        <Label>End Date (Optional)</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              type="button"
                              variant="outline"
                              className={cn(
                                'h-10 w-full justify-start text-left font-normal',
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

                      <div className="flex items-end gap-2">
                        <Button
                          onClick={handleListingSearch}
                          disabled={listingLoading || syncingAttendance}
                          className="h-10 min-w-[110px] bg-slate-950 text-white hover:bg-slate-800"
                        >
                          <Search className="mr-2 h-4 w-4" />
                          {listingLoading ? 'Loading...' : 'Search'}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={handleSyncAttendance}
                          disabled={syncingAttendance}
                          className="h-10 min-w-[140px]"
                        >
                          <RefreshCw
                            className={cn('mr-2 h-4 w-4', syncingAttendance && 'animate-spin')}
                          />
                          {syncingAttendance ? 'Syncing...' : 'Sync Attendance'}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={handleExportListing}
                          disabled={
                            syncingAttendance ||
                            listingLoading ||
                            listingExporting ||
                            listingRecords.length === 0
                          }
                          className="h-10 min-w-[150px]"
                        >
                          {listingExporting ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <Download className="mr-2 h-4 w-4" />
                          )}
                          {listingExporting ? 'Exporting...' : 'Download to Excel'}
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
                          <SelectTrigger className="h-10">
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
                          <SelectTrigger className="h-10">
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
                          <SelectTrigger className="h-10">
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
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-slate-600">
                        {listingPaginationLabel}
                      </span>
                      <select
                        value={listingPageSize}
                        onChange={(e) => {
                          const nextPageSize = Number(e.target.value);
                          setListingPageSize(nextPageSize);
                          setListingPage(1);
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
                        onClick={handleExportListing}
                        disabled={
                          syncingAttendance ||
                          listingLoading ||
                          listingExporting ||
                          listingRecords.length === 0
                        }
                        className="h-8 w-8 border-slate-200 text-slate-600 hover:bg-slate-50"
                        title="Export to Excel"
                        aria-label="Export to Excel"
                      >
                        {listingExporting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <FileSpreadsheet className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleListingPageChange(listingPage - 1)
                        }
                        disabled={listingLoading || listingPage <= 1}
                        className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Previous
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
                              listingPage === pageNumber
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
                          handleListingPageChange(listingPage + 1)
                        }
                        disabled={
                          listingLoading ||
                          listingPage >= totalListingPages
                        }
                        className="h-8 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Next
                      </button>
                    </div>
                  </div>

                  <div className="border-x border-slate-200">
                    <div
                      ref={listingHeaderScrollRef}
                      className="overflow-hidden rounded-t-lg"
                    >
                      <table
                        className={`${LISTING_TABLE_WIDTH_CLASS} table-fixed border-collapse text-xs`}
                      >
                        <colgroup>
                          {LISTING_STATIC_COLUMN_WIDTHS.map((width, index) => (
                            <col
                              key={`listing-header-col-${index}`}
                              style={{
                                width: `${width}px`,
                                minWidth: `${width}px`,
                                maxWidth: `${width}px`,
                              }}
                            />
                          ))}
                        </colgroup>
                        <thead>
                          <tr className="bg-slate-100 text-left text-slate-700">
                            <th className="sticky left-0 z-30 w-[120px] min-w-[120px] border-b border-r border-slate-200 bg-slate-100 px-3 py-3 font-semibold">
                              Date
                            </th>
                            <th className="sticky left-[120px] z-30 w-[180px] min-w-[180px] border-b border-r border-slate-200 bg-slate-100 px-3 py-3 font-semibold whitespace-nowrap">
                              Emp Id / Initial
                            </th>
                            <th className="w-[180px] min-w-[180px] border-b border-r border-slate-200 bg-slate-100 px-3 py-3 font-semibold">
                              Branch
                            </th>
                            <th className="w-[180px] min-w-[180px] border-b border-r border-slate-200 bg-slate-100 px-3 py-3 font-semibold">
                              Division
                            </th>
                            <th className="w-[200px] min-w-[200px] border-b border-r border-slate-200 bg-slate-100 px-3 py-3 font-semibold">
                              Department
                            </th>
                            {SLOT_DEFINITIONS.map((slot) => (
                              <th
                                key={slot.key}
                                className="w-[120px] min-w-[120px] border-b border-r border-slate-200 bg-slate-100 px-3 py-3 text-center font-semibold whitespace-nowrap"
                              >
                                {slot.label}
                              </th>
                            ))}
                            <th className="w-[110px] min-w-[110px] border-b border-r border-slate-200 bg-slate-100 px-3 py-3 text-center font-semibold whitespace-nowrap">
                              Hours
                            </th>
                            <th className="w-[150px] min-w-[150px] border-b border-r border-slate-200 bg-slate-100 px-3 py-3 text-center font-semibold whitespace-nowrap">
                              Hours Short
                            </th>
                            <th className="w-[110px] min-w-[110px] border-b border-r border-slate-200 bg-slate-100 px-3 py-3 text-center font-semibold whitespace-nowrap">
                              Total Punches
                            </th>
                            <th className="w-[210px] min-w-[210px] border-b border-slate-200 bg-slate-100 px-3 py-3 font-semibold whitespace-nowrap">
                              Suggest Action
                            </th>
                          </tr>
                        </thead>
                      </table>
                    </div>
                  </div>
                </div>

                {/* ── Main content ─────────────────────────────────────────────── */}
                <CardContent className="space-y-6 px-0 pb-6 pt-0">

                  {/* ── Flat punch-slot table ──────────────────────────────────── */}
                  <div
                    ref={listingTableRef}
                    className={cn(
                      'overflow-x-auto overflow-y-hidden rounded-b-lg border border-slate-200 border-t-0 bg-white touch-pan-y [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden',
                      isDraggingState ? 'cursor-grabbing select-none' : 'cursor-grab'
                    )}
                    onDragStart={(e) => e.preventDefault()}
                    onScroll={handleListingTableScroll}
                    onMouseDown={handleTableMouseDown}
                    onTouchStart={handleTableTouchStart}
                    onTouchEnd={endTableDrag}
                    onTouchCancel={endTableDrag}
                  >
                    <table
                      className={`${LISTING_TABLE_WIDTH_CLASS} table-fixed border-collapse text-xs`}
                    >
                      <colgroup>
                        {LISTING_STATIC_COLUMN_WIDTHS.map((width, index) => (
                          <col
                            key={`listing-body-col-${index}`}
                            style={{
                              width: `${width}px`,
                              minWidth: `${width}px`,
                              maxWidth: `${width}px`,
                            }}
                          />
                        ))}
                      </colgroup>
                      {/* thead */}
                      <thead className="hidden">
                        <tr className="bg-slate-100 text-left text-slate-700">
                          <th
                            className="w-[120px] min-w-[120px] border-b border-r border-slate-200 bg-slate-100 px-3 py-3 font-semibold"
                          >
                            Date
                          </th>
                          <th
                            className="w-[180px] min-w-[180px] border-b border-r border-slate-200 bg-slate-100 px-3 py-3 font-semibold whitespace-nowrap"
                          >
                            Emp Id / Initial
                          </th>
                          <th
                            className="w-[180px] min-w-[180px] border-b border-r border-slate-200 bg-slate-100 px-3 py-3 font-semibold"
                          >
                            Branch
                          </th>
                          <th
                            className="w-[180px] min-w-[180px] border-b border-r border-slate-200 bg-slate-100 px-3 py-3 font-semibold"
                          >
                            Division
                          </th>
                          <th
                            className="w-[200px] min-w-[200px] border-b border-r border-slate-200 bg-slate-100 px-3 py-3 font-semibold"
                          >
                            Department
                          </th>
                        
                          {/* Time-slot columns */}
                          {SLOT_DEFINITIONS.map((slot) => (
                            <th
                              key={slot.key}
                              className="w-[120px] min-w-[120px] border-b border-r border-slate-200 bg-slate-100 px-3 py-3 text-center font-semibold whitespace-nowrap"
                            >
                              {slot.label}
                            </th>
                          ))}
                          <th
                            className="w-[110px] min-w-[110px] border-b border-r border-slate-200 bg-slate-100 px-3 py-3 text-center font-semibold whitespace-nowrap"
                          >
                            Hours
                          </th>
                          <th
                            className="w-[150px] min-w-[150px] border-b border-r border-slate-200 bg-slate-100 px-3 py-3 text-center font-semibold whitespace-nowrap"
                          >
                            Hours Short
                          </th>
                          <th
                            className="w-[110px] min-w-[110px] border-b border-r border-slate-200 bg-slate-100 px-3 py-3 text-center font-semibold whitespace-nowrap"
                          >
                            Total Punches
                          </th>
                          <th
                            className="w-[210px] min-w-[210px] border-b border-slate-200 bg-slate-100 px-3 py-3 font-semibold whitespace-nowrap"
                          >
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
                        ) : paginatedListingRecords.length === 0 ? (
                          <tr>
                            <td
                              colSpan={5 + SLOT_DEFINITIONS.length + 4}
                              className="p-10 text-center text-slate-500"
                            >
                              No attendance records found for the selected filters.
                            </td>
                          </tr>
                        ) : (
                          paginatedListingRecords.map((record, index) => {
                            const totalPunches = getPunchCountForRecord(record);
                            const stickyCellBgClass =
                              index % 2 === 0 ? 'bg-white' : 'bg-slate-50';

                            return (
                              <tr
                                key={[
                                  record.employeeId ?? 'no-id',
                                  record.employeeNo || 'no-employee-no',
                                  record.workDate,
                                  record.branchName || 'no-branch',
                                  record.divisionName || 'no-division',
                                  record.departmentName || 'no-department',
                                  record.firstPunch || 'no-first-punch',
                                  record.lastPunch || 'no-last-punch',
                                  index,
                                ].join('-')}
                                className={cn(
                                  'border-b border-slate-100 transition-colors hover:bg-slate-50/60',
                                  index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'
                                )}
                              >
                                {/* Date */}
                                <td
                                  className={cn(
                                    'sticky left-0 z-10 w-[120px] min-w-[120px] border-b border-r border-slate-200 px-3 py-2.5 whitespace-nowrap',
                                    stickyCellBgClass
                                  )}
                                >
                                  <div className="font-medium text-slate-900">
                                    {formatDisplayDate(record.workDate)}
                                  </div>
                                  <div className="text-slate-400">{formatDayName(record.workDate)}</div>
                                </td>

                                {/* Emp Id / Initial */}
                                <td
                                  className={cn(
                                    'sticky left-[120px] z-10 w-[180px] min-w-[180px] border-b border-r border-slate-200 px-3 py-2.5 whitespace-nowrap',
                                    stickyCellBgClass
                                  )}
                                >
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
                                <td className="w-[180px] min-w-[180px] border-b border-r border-slate-200 px-3 py-2.5 whitespace-nowrap text-slate-700">
                                  {record.branchName}
                                </td>

                                {/* Division */}
                                <td className="w-[180px] min-w-[180px] border-b border-r border-slate-200 px-3 py-2.5 whitespace-nowrap text-slate-700">
                                  {record.divisionName}
                                </td>

                                {/* Department */}
                                <td className="w-[200px] min-w-[200px] border-b border-r border-slate-200 px-3 py-2.5 whitespace-nowrap">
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
                                  const slotPunches = getSlotPunchesForRecord(record, slot.key);
                                  const hasPunch = slotPunches.length > 0;
                                  const groupedPunches = groupPunchesByDisplayMinute(slotPunches);

                                  return (
                                    <td
                                      key={slot.key}
                                      className={cn(
                                        'w-[120px] min-w-[120px] border-r border-slate-200 px-2 py-2.5 text-center align-middle whitespace-nowrap',
                                        'border-b border-slate-200',
                                        hasPunch
                                          ? 'bg-blue-50 font-medium text-blue-800'
                                          : 'text-slate-300'
                                      )}
                                    >
                                      {hasPunch ? (
                                        <div className="space-y-1 text-[10px] leading-tight">
                                          {groupedPunches.map(
                                            ({ key, timeLabel, stateCode, count }) => (
                                            <div key={`${slot.key}-${key}`}>
                                              <span>{timeLabel}</span>
                                              {stateCode ? (
                                                <span
                                                  className={cn(
                                                    'ml-1 font-semibold',
                                                    stateCode === 'CI'
                                                      ? 'text-emerald-700'
                                                      : 'text-rose-700'
                                                  )}
                                                >
                                                  ({stateCode})
                                                </span>
                                              ) : null}
                                              {count > 1 ? ` (${count})` : ''}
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
                                <td className="w-[110px] min-w-[110px] border-b border-r border-slate-200 px-3 py-2.5 text-center whitespace-nowrap">
                                  {record.status === 'Absent' || record.leaveType === 'full_day' ? (
                                    <span className="text-slate-300">-</span>
                                  ) : (
                                    <span className="font-medium text-slate-800">
                                      {formatDuration(record.workMinutes)}
                                    </span>
                                  )}
                                </td>

                                {/* Hours Short */}
                                <td className="w-[150px] min-w-[150px] border-b border-r border-slate-200 px-3 py-2.5 text-center whitespace-nowrap">
                                  {record.leaveType === 'full_day' ? (
                                    <span className="text-slate-300">-</span>
                                  ) : record.hoursShortMinutes > 0 ? (
                                    <span className="font-medium text-rose-700">
                                      {formatDurationWithMinutes(record.hoursShortMinutes)}
                                    </span>
                                  ) : (
                                    <span className="font-medium text-emerald-700">
                                      {formatDurationWithMinutes(0)}
                                    </span>
                                  )}
                                </td>

                                {/* Total Punches */}
                                <td className="w-[110px] min-w-[110px] border-b border-r border-slate-200 px-3 py-2.5 text-center whitespace-nowrap">
                                  <span
                                    className={cn(
                                      'font-semibold',
                                      totalPunches >= 2
                                        ? 'text-emerald-700'
                                        : totalPunches === 1
                                          ? 'text-amber-700'
                                          : 'text-slate-500'
                                    )}
                                  >
                                    {totalPunches}
                                  </span>
                                </td>

                                {/* Suggest Action */}
                                <td className="w-[210px] min-w-[210px] border-b border-slate-200 px-3 py-2.5 whitespace-nowrap">
                                  <span
                                    className={cn(
                                      'inline-flex items-start rounded-full px-2 py-0.5 text-left text-[10px] font-medium whitespace-pre-line',
                                      record.suggestAction === 'No Action'
                                        ? 'bg-slate-100 text-slate-600'
                                        : record.suggestAction.startsWith('On Leave')
                                          ? 'bg-violet-50 text-violet-700'
                                          : record.suggestAction === 'Absent / Verify with OIC'
                                            ? 'bg-rose-50 text-rose-700'
                                            : record.suggestAction.startsWith('Take Half Day')
                                              ? 'bg-orange-50 text-orange-700'
                                              : record.suggestAction.startsWith('Improper time punched')
                                                ? 'bg-orange-50 text-orange-700'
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

                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
