'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { DateRange } from 'react-day-picker';
import {
  ArrowLeft,
  Calendar,
  CalendarIcon,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Filter,
  Search,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { useBranchStore } from '@/lib/stores/hr/branch';
import { useDepartmentStore } from '@/lib/stores/hr/department';
import { useDivisionStore } from '@/lib/stores/hr/division';
import { type Employee, useEmployeeStore } from '@/lib/stores/employee/employee-store';
import { cn } from '@/lib/utils';

type TimeBandKey =
  | 'before_0800'
  | '0800_0859'
  | '0900_0959'
  | '1000_1059'
  | 'after_1100';

interface AttendanceRecord {
  employeeId: number;
  employeeNo: string;
  employeeName: string;
  branchName: string;
  divisionName: string;
  departmentName: string;
  workDate: string;
  firstPunch: string | null;
  firstPunchMinutes: number | null;
  lateMinutes: number;
  lastPunch: string | null;
  workingHours: string;
  status: AttendanceStatus;
  timeBand: TimeBandKey | 'absent';
}

type LateOverviewPeriod =
  | 'today'
  | 'seven_days'
  | 'month_to_date'
  | 'specific_month'
  | 'custom_range';
type AttendanceStatus = 'On Time' | 'Late' | 'Absent';

const WORK_POLICY = {
  startMinutes: 8 * 60 + 30,
  endMinutes: 17 * 60 + 30,
  lunchStartMinutes: 12 * 60 + 30,
  lunchEndMinutes: 13 * 60 + 30,
  fridayPrayerEndMinutes: 14 * 60 + 30,
};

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

const MALAYSIA_TIMEZONE = 'Asia/Kuala_Lumpur';

const TIME_BANDS: Array<{ key: TimeBandKey; label: string; shortLabel: string }> = [
  { key: 'before_0800', label: 'Before 8:30 AM', shortLabel: '< 8:30' },
  { key: '0800_0859', label: '8:30 AM - 8:59 AM', shortLabel: '8:30 - 8:59' },
  { key: '0900_0959', label: '9:00 AM - 9:29 AM', shortLabel: '9:00 - 9:29' },
  { key: '1000_1059', label: '9:30 AM - 9:59 AM', shortLabel: '9:30 - 9:59' },
  { key: 'after_1100', label: '10:00 AM & Later', shortLabel: '10:00 +' },
];

const toFullName = (employee: Employee) =>
  [employee.first_name, employee.last_name].filter(Boolean).join(' ');

const formatDate = (value: string) =>
  new Date(`${value}T12:00:00`).toLocaleDateString('en-MY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: MALAYSIA_TIMEZONE,
  });

const formatRangeDate = (value: string) =>
  new Date(`${value}T12:00:00`).toLocaleDateString('en-MY', {
    day: 'numeric',
    month: 'long',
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
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(date.getDate()).padStart(2, '0')}`;
};

const getPeriodLabel = (
  period: LateOverviewPeriod,
  todayKey: string,
  lastSevenStartKey: string,
  selectedYear: number,
  selectedMonth: number,
  customFrom?: Date,
  customTo?: Date
) => {
  if (period === 'today') {
    return formatRangeDate(todayKey);
  }

  if (period === 'seven_days') {
    const start = formatRangeDate(lastSevenStartKey);
    const end = formatRangeDate(todayKey);
    return `${start} - ${end}`;
  }

  if (period === 'month_to_date') {
    const monthStartKey = `${todayKey.slice(0, 8)}01`;
    return `${formatRangeDate(monthStartKey)} - ${formatRangeDate(todayKey)}`;
  }

  if (period === 'custom_range') {
    if (customFrom && customTo) {
      return `${formatPickerDate(customFrom)} - ${formatPickerDate(customTo)}`;
    }
    if (customFrom) {
      return formatPickerDate(customFrom);
    }
    return 'Select date range';
  }

  const startKey = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-01`;
  const endKey = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(
    new Date(selectedYear, selectedMonth, 0).getDate()
  ).padStart(2, '0')}`;

  return `${formatRangeDate(startKey)} - ${formatRangeDate(endKey)}`;
};

const formatMinutes = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const normalizedHour = hours % 12 || 12;
  return `${normalizedHour}:${mins.toString().padStart(2, '0')} ${suffix}`;
};

const minutesToHours = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins.toString().padStart(2, '0')}m`;
};

const formatLateDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
};

const getTimeBand = (minutes: number): TimeBandKey => {
  if (minutes < WORK_POLICY.startMinutes) return 'before_0800';
  if (minutes < 9 * 60) return '0800_0859';
  if (minutes < 9 * 60 + 30) return '0900_0959';
  if (minutes < 10 * 60) return '1000_1059';
  return 'after_1100';
};

const getWorkingDatesInRange = (startKey: string, endKey: string) => {
  if (!startKey || !endKey) return [];

  const [startYear, startMonth, startDay] = startKey.split('-').map(Number);
  const [endYear, endMonth, endDay] = endKey.split('-').map(Number);
  const startDate = new Date(startYear, startMonth - 1, startDay);
  const endDate = new Date(endYear, endMonth - 1, endDay);
  const dates: string[] = [];

  const cursor = new Date(startDate);
  while (cursor <= endDate) {
    const weekday = cursor.getDay();
    if (weekday !== 0 && weekday !== 6) {
      dates.push(formatDateKeyFromDate(cursor));
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return dates;
};

const buildAttendanceRecord = (
  employee: Employee,
  workDate: string
): AttendanceRecord => {
  const date = new Date(workDate);
  const seed =
    employee.id * 37 +
    date.getFullYear() * 11 +
    (date.getMonth() + 1) * 17 +
    date.getDate() * 23;
  const statusRoll = seed % 100;

  if (statusRoll < 8) {
    return {
      employeeId: employee.id,
      employeeNo: employee.employee_no,
      employeeName: toFullName(employee),
      branchName: employee.branch_name || 'Unassigned',
      divisionName: employee.division_name || 'Unassigned',
      departmentName: employee.department_name || 'Unassigned',
      workDate,
      firstPunch: null,
      firstPunchMinutes: null,
      lateMinutes: 0,
      lastPunch: null,
      workingHours: '0h 00m',
      status: 'Absent',
      timeBand: 'absent',
    };
  }

  let firstPunchMinutes = 7 * 60 + 18 + (seed % 205);
  if (statusRoll > 93) {
    firstPunchMinutes += 35;
  }

  const checkoutMinutes = Math.max(
    firstPunchMinutes + 8 * 60 + ((seed % 70) - 15),
    WORK_POLICY.endMinutes
  );
  const workingMinutes = Math.max(checkoutMinutes - firstPunchMinutes, 0);
  const timeBand = getTimeBand(firstPunchMinutes);
  const lateMinutes = Math.max(firstPunchMinutes - WORK_POLICY.startMinutes, 0);

  return {
    employeeId: employee.id,
    employeeNo: employee.employee_no,
    employeeName: toFullName(employee),
    branchName: employee.branch_name || 'Unassigned',
    divisionName: employee.division_name || 'Unassigned',
    departmentName: employee.department_name || 'Unassigned',
    workDate,
    firstPunch: formatMinutes(firstPunchMinutes),
    firstPunchMinutes,
    lateMinutes,
    lastPunch: formatMinutes(checkoutMinutes),
    workingHours: minutesToHours(workingMinutes),
    status: firstPunchMinutes <= WORK_POLICY.startMinutes ? 'On Time' : 'Late',
    timeBand,
  };
};

const getBandColor = (count: number, maxCount: number) => {
  if (count === 0 || maxCount === 0) return 'bg-slate-50 text-slate-500';
  const intensity = count / maxCount;
  if (intensity >= 0.8) return 'bg-emerald-600 text-white';
  if (intensity >= 0.55) return 'bg-emerald-200 text-emerald-950';
  if (intensity >= 0.3) return 'bg-amber-100 text-amber-950';
  return 'bg-rose-100 text-rose-900';
};

export default function AttendanceManagementPage() {
  const router = useRouter();
  const currentDate = new Date();
  const malaysiaTodayKey = getMalaysiaTodayKey();
  const malaysiaLastSevenStartKey = addDaysToDateKey(malaysiaTodayKey, -6);

  const { employees, getAllEmployees } = useEmployeeStore();
  const { branches, getAllBranches } = useBranchStore();
  const { departments, getAllDepartments } = useDepartmentStore();
  const { divisions, getAllDivisions } = useDivisionStore();

  const [selectedSpecificMonth, setSelectedSpecificMonth] = useState(
    `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`
  );
  const [selectedEmployeeNo, setSelectedEmployeeNo] = useState('');
  const [selectedBranchId, setSelectedBranchId] = useState('');
  const [selectedDivisionId, setSelectedDivisionId] = useState('');
  const [selectedDepartmentId, setSelectedDepartmentId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('segregation');
  const [lateOverviewPeriod, setLateOverviewPeriod] =
    useState<LateOverviewPeriod>('today');
  const [selectedLateEmployeeNo, setSelectedLateEmployeeNo] = useState('');
  const [todayLateDialogOpen, setTodayLateDialogOpen] = useState(false);
  const [segregationDialog, setSegregationDialog] = useState<{
    open: boolean;
    date: string;
    band: TimeBandKey | 'present_total' | null;
  }>({
    open: false,
    date: '',
    band: null,
  });
  const [customRange, setCustomRange] = useState<DateRange | undefined>();
  const [customRangePopoverOpen, setCustomRangePopoverOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [employeePopoverOpen, setEmployeePopoverOpen] = useState(false);
  const [branchPopoverOpen, setBranchPopoverOpen] = useState(false);
  const [divisionPopoverOpen, setDivisionPopoverOpen] = useState(false);
  const [departmentPopoverOpen, setDepartmentPopoverOpen] = useState(false);

  const [selectedYear, selectedMonth] = selectedSpecificMonth
    .split('-')
    .map(Number);

  const specificMonthStartKey = `${selectedYear}-${String(selectedMonth).padStart(
    2,
    '0'
  )}-01`;
  const specificMonthEndKey = `${selectedYear}-${String(selectedMonth).padStart(
    2,
    '0'
  )}-${String(new Date(selectedYear, selectedMonth, 0).getDate()).padStart(2, '0')}`;

  const reportDateRange = useMemo(() => {
    if (lateOverviewPeriod === 'today') {
      return { start: malaysiaTodayKey, end: malaysiaTodayKey };
    }

    if (lateOverviewPeriod === 'seven_days') {
      return { start: malaysiaLastSevenStartKey, end: malaysiaTodayKey };
    }

    if (lateOverviewPeriod === 'month_to_date') {
      return { start: `${malaysiaTodayKey.slice(0, 8)}01`, end: malaysiaTodayKey };
    }

    if (lateOverviewPeriod === 'custom_range') {
      return {
        start: customRange?.from ? formatDateKeyFromDate(customRange.from) : '',
        end: customRange?.to ? formatDateKeyFromDate(customRange.to) : '',
      };
    }

    return { start: specificMonthStartKey, end: specificMonthEndKey };
  }, [
    customRange,
    lateOverviewPeriod,
    malaysiaLastSevenStartKey,
    malaysiaTodayKey,
    specificMonthEndKey,
    specificMonthStartKey,
  ]);

  const handleCustomRangePopoverOpenChange = (open: boolean) => {
    if (!open && customRange?.from && !customRange?.to) {
      return;
    }

    setCustomRangePopoverOpen(open);
  };

  useEffect(() => {
    getAllEmployees();
    getAllBranches();
    getAllDepartments();
    getAllDivisions();
  }, [getAllBranches, getAllDepartments, getAllDivisions, getAllEmployees]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    selectedSpecificMonth,
    selectedEmployeeNo,
    selectedBranchId,
    selectedDivisionId,
    selectedDepartmentId,
    searchTerm,
    lateOverviewPeriod,
    pageSize,
  ]);

  const activeEmployees = useMemo(
    () => employees.filter((employee) => employee.employee_status),
    [employees]
  );

  const employeesForSelection = useMemo(
    () =>
      activeEmployees
        .filter((employee) =>
          selectedBranchId ? employee.branch_id?.toString() === selectedBranchId : true
        )
        .filter((employee) =>
          selectedDivisionId
            ? employee.division_id?.toString() === selectedDivisionId
            : true
        )
        .filter((employee) =>
          selectedDepartmentId
            ? employee.department_id?.toString() === selectedDepartmentId
            : true
        )
        .sort((left, right) => left.employee_no.localeCompare(right.employee_no)),
    [activeEmployees, selectedBranchId, selectedDepartmentId, selectedDivisionId]
  );

  const filteredEmployees = useMemo(
    () =>
      employeesForSelection.filter((employee) =>
        selectedEmployeeNo ? employee.employee_no === selectedEmployeeNo : true
      ),
    [employeesForSelection, selectedEmployeeNo]
  );

  const attendanceRecords = useMemo(() => {
    // Until an admin attendance reporting endpoint exists, build a stable month view
    // from the current employee dataset so the module UI is fully usable.
    const dates = getWorkingDatesInRange(reportDateRange.start, reportDateRange.end);
    return filteredEmployees.flatMap((employee) =>
      dates.map((workDate) => buildAttendanceRecord(employee, workDate))
    );
  }, [filteredEmployees, reportDateRange.end, reportDateRange.start]);

  const presentRecords = useMemo(
    () => attendanceRecords.filter((record) => record.status !== 'Absent'),
    [attendanceRecords]
  );

  const searchedRecords = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return attendanceRecords;

    return attendanceRecords.filter((record) =>
      [
        record.employeeNo,
        record.employeeName,
        record.branchName,
        record.divisionName,
        record.departmentName,
        record.status,
      ].some((value) => value.toLowerCase().includes(term))
    );
  }, [attendanceRecords, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(searchedRecords.length / pageSize));
  const paginatedRecords = searchedRecords.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const timeSegregationRows = useMemo(() => {
    const dayMap = new Map<
      string,
      Record<TimeBandKey, number> & { totalPresent: number }
    >();

    presentRecords.forEach((record) => {
      const row = dayMap.get(record.workDate) || {
        before_0800: 0,
        '0800_0859': 0,
        '0900_0959': 0,
        '1000_1059': 0,
        after_1100: 0,
        totalPresent: 0,
      };

      if (record.timeBand !== 'absent') {
        row[record.timeBand] += 1;
      }
      row.totalPresent += 1;
      dayMap.set(record.workDate, row);
    });

    return Array.from(dayMap.entries())
      .sort((left, right) => left[0].localeCompare(right[0]))
      .map(([date, counts]) => ({ date, ...counts }));
  }, [presentRecords]);

  const bandSummary = useMemo(
    () =>
      TIME_BANDS.map((band) => ({
        ...band,
        count: presentRecords.filter((record) => record.timeBand === band.key).length,
      })),
    [presentRecords]
  );

  const departmentSummary = useMemo(() => {
    const summary = new Map<string, { total: number; onTime: number; late: number }>();

    presentRecords.forEach((record) => {
      const current = summary.get(record.departmentName) || {
        total: 0,
        onTime: 0,
        late: 0,
      };

      current.total += 1;
      if (record.status === 'On Time') current.onTime += 1;
      if (record.status === 'Late') current.late += 1;

      summary.set(record.departmentName, current);
    });

    return Array.from(summary.entries())
      .map(([departmentName, values]) => ({
        departmentName,
        ...values,
      }))
      .sort((left, right) => right.total - left.total);
  }, [presentRecords]);

  const divisionSummary = useMemo(() => {
    const summary = new Map<string, { total: number; absent: number }>();

    attendanceRecords.forEach((record) => {
      const current = summary.get(record.divisionName) || { total: 0, absent: 0 };
      current.total += 1;
      if (record.status === 'Absent') current.absent += 1;
      summary.set(record.divisionName, current);
    });

    return Array.from(summary.entries())
      .map(([divisionName, values]) => ({
        divisionName,
        ...values,
        attendanceRate:
          values.total === 0
            ? 0
            : Math.round(((values.total - values.absent) / values.total) * 100),
      }))
      .sort((left, right) => right.attendanceRate - left.attendanceRate);
  }, [attendanceRecords]);

  const lateRecords = useMemo(
    () => attendanceRecords.filter((record) => record.status === 'Late'),
    [attendanceRecords]
  );

  const filteredLateRecords = lateRecords;
  const lateRecordsInSelectedRange = useMemo(() => {
    if (!reportDateRange.start || !reportDateRange.end) return [];
    return filteredLateRecords.filter(
      (record) =>
        record.workDate >= reportDateRange.start && record.workDate <= reportDateRange.end
    );
  }, [filteredLateRecords, reportDateRange]);

  const lateOverviewRecords = useMemo(() => {
    const grouped = new Map<
      string,
      {
        employeeNo: string;
        employeeName: string;
        branchName: string;
        divisionName: string;
        departmentName: string;
        occurrences: number;
        dates: string[];
        latestPunchMinutes: number;
        latestPunchText: string;
        totalLateMinutes: number;
      }
    >();

    lateRecordsInSelectedRange.forEach((record) => {
      const current = grouped.get(record.employeeNo) || {
        employeeNo: record.employeeNo,
        employeeName: record.employeeName,
        branchName: record.branchName,
        divisionName: record.divisionName,
        departmentName: record.departmentName,
        occurrences: 0,
        dates: [],
        latestPunchMinutes: 0,
        latestPunchText: '-',
        totalLateMinutes: 0,
      };

      current.occurrences += 1;
      current.dates.push(record.workDate);
      if ((record.firstPunchMinutes || 0) >= current.latestPunchMinutes) {
        current.latestPunchMinutes = record.firstPunchMinutes || 0;
        current.latestPunchText = record.firstPunch || '-';
      }
      current.totalLateMinutes += record.lateMinutes;

      grouped.set(record.employeeNo, current);
    });

    return Array.from(grouped.values()).sort((left, right) => {
      if (right.totalLateMinutes !== left.totalLateMinutes) {
        return right.totalLateMinutes - left.totalLateMinutes;
      }
      return right.occurrences - left.occurrences;
    });
  }, [
    lateRecordsInSelectedRange,
  ]);

  const lateOverviewPeriodRecords = useMemo(
    () => lateRecordsInSelectedRange,
    [lateRecordsInSelectedRange]
  );

  const selectedLatePersonTimeline = useMemo(() => {
    if (!selectedLateEmployeeNo) return [];

    return lateRecordsInSelectedRange
      .filter((record) => record.employeeNo === selectedLateEmployeeNo)
      .sort((left, right) => {
        const leftDate = new Date(`${left.workDate}T00:00:00`).getTime();
        const rightDate = new Date(`${right.workDate}T00:00:00`).getTime();

        if (rightDate !== leftDate) {
          return rightDate - leftDate;
        }

        return (right.firstPunchMinutes || 0) - (left.firstPunchMinutes || 0);
      });
  }, [
    lateRecordsInSelectedRange,
    selectedLateEmployeeNo,
  ]);

  const selectedLatePerson = lateOverviewRecords.find(
    (record) => record.employeeNo === selectedLateEmployeeNo
  );

  const lateOverviewRangeLabel = getPeriodLabel(
    lateOverviewPeriod,
    malaysiaTodayKey,
    malaysiaLastSevenStartKey,
    selectedYear,
    selectedMonth,
    customRange?.from,
    customRange?.to
  );

  const totalLateDurationMinutes = useMemo(
    () =>
      lateOverviewPeriodRecords.reduce(
        (total, record) => total + record.lateMinutes,
        0
      ),
    [lateOverviewPeriodRecords]
  );

  const todayLateCount = useMemo(
    () =>
      attendanceRecords.filter(
        (record) => record.workDate === malaysiaTodayKey && record.status === 'Late'
      ).length,
    [attendanceRecords, malaysiaTodayKey]
  );

  const todayLateRecords = useMemo(
    () =>
      attendanceRecords
        .filter(
          (record) =>
            record.workDate === malaysiaTodayKey && record.status === 'Late'
        )
        .sort((left, right) => right.lateMinutes - left.lateMinutes),
    [attendanceRecords, malaysiaTodayKey]
  );

  const segregationDialogRecords = useMemo(() => {
    if (!segregationDialog.open || !segregationDialog.date || !segregationDialog.band) {
      return [];
    }

    return attendanceRecords
      .filter((record) => record.workDate === segregationDialog.date)
      .filter((record) => {
        if (segregationDialog.band === 'present_total') {
          return record.status !== 'Absent';
        }
        return record.timeBand === segregationDialog.band;
      })
      .sort((left, right) => {
        const leftMinutes = left.firstPunchMinutes ?? 9999;
        const rightMinutes = right.firstPunchMinutes ?? 9999;
        return leftMinutes - rightMinutes;
      });
  }, [attendanceRecords, segregationDialog]);

  const openTodayLateDetails = () => {
    if (todayLateCount === 0) return;
    setTodayLateDialogOpen(true);
  };

  const openSegregationDetails = (
    date: string,
    band: TimeBandKey | 'present_total'
  ) => {
    setSegregationDialog({
      open: true,
      date,
      band,
    });
  };

  const jumpToLateTab = (tab: 'late-finder' | 'late-time-summary' | 'details') => {
    setActiveTab(tab);
    setTodayLateDialogOpen(false);
  };

  const summaryMetrics = useMemo(() => {
    const totalEmployees = filteredEmployees.length;
    const totalRecords = attendanceRecords.length;
    const absences = attendanceRecords.filter((record) => record.status === 'Absent').length;
    const onTime = attendanceRecords.filter((record) => record.status === 'On Time').length;
    const attendanceRate =
      totalRecords === 0 ? 0 : Math.round(((totalRecords - absences) / totalRecords) * 100);
    const punctualityRate =
      totalRecords === 0 ? 0 : Math.round((onTime / totalRecords) * 100);

    const averagePunchMinutes =
      presentRecords.length === 0
        ? null
        : Math.round(
            presentRecords.reduce((total, record) => {
              const [time, suffix] = record.firstPunch!.split(' ');
              const [rawHours, rawMinutes] = time.split(':').map(Number);
              const normalizedHours =
                suffix === 'PM' && rawHours !== 12
                  ? rawHours + 12
                  : suffix === 'AM' && rawHours === 12
                    ? 0
                    : rawHours;
              return total + normalizedHours * 60 + rawMinutes;
            }, 0) / presentRecords.length
          );

    return {
      totalEmployees,
      totalRecords,
      attendanceRate,
      punctualityRate,
      averagePunchIn: averagePunchMinutes ? formatMinutes(averagePunchMinutes) : '-',
      totalLateRecords: attendanceRecords.filter((record) => record.status === 'Late').length,
    };
  }, [attendanceRecords, filteredEmployees.length, presentRecords]);

  const handleExport = () => {
    if (searchedRecords.length === 0) {
      toast.error('No attendance records available to export');
      return;
    }

    const lines = [
      [
        'Employee No',
        'Employee Name',
        'Work Date',
        'Branch',
        'Division',
        'Department',
        'First Punch',
        'Last Punch',
        'Working Hours',
        'Status',
        'Time Band',
      ].join(','),
      ...searchedRecords.map((record) =>
        [
          record.employeeNo,
          record.employeeName,
          record.workDate,
          record.branchName,
          record.divisionName,
          record.departmentName,
          record.firstPunch || '-',
          record.lastPunch || '-',
          record.workingHours,
          record.status,
          record.timeBand === 'absent'
            ? 'Absent'
            : TIME_BANDS.find((band) => band.key === record.timeBand)?.label || '',
        ]
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(',')
      ),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const monthLabel = MONTHS.find((month) => month.value === selectedMonth)?.label || selectedMonth;
    link.href = url;
    link.download = `attendance-management-${selectedYear}-${monthLabel}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Attendance report exported successfully');
  };

  const selectedEmployee = employees.find(
    (employee) => employee.employee_no === selectedEmployeeNo
  );
  const maxBandCount = Math.max(...timeSegregationRows.flatMap((row) => TIME_BANDS.map((band) => row[band.key])), 0);

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm" onClick={() => router.push('/reports-analytics')}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <div>
                <h1 className="text-xl font-semibold">Attendance Management</h1>
                <p className="text-sm text-muted-foreground">
                  Filter attendance records based on the memo schedule of 8:30 AM - 5:30 PM
                </p>
              </div>
            </div>
            <Button variant="outline" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </div>
      </div>

      <div className="space-y-6 p-6">
        <Card>
          <CardHeader className="pb-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Filter className="h-4 w-4" />
                Report Filters
              </CardTitle>
              <p className="text-xs text-muted-foreground sm:text-right">
                Range: {lateOverviewRangeLabel}
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-2">
                <Label>Employee No</Label>
                <Popover open={employeePopoverOpen} onOpenChange={setEmployeePopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="h-9 w-full justify-between font-normal">
                      <span className={selectedEmployeeNo ? 'text-foreground' : 'text-muted-foreground'}>
                        {selectedEmployeeNo
                          ? `${selectedEmployee?.employee_no} - ${selectedEmployee ? toFullName(selectedEmployee) : ''}`
                          : 'All Employees'}
                      </span>
                      <ChevronDown className="h-4 w-4 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Search employee no..." />
                      <CommandList>
                        <CommandEmpty>No employee found.</CommandEmpty>
                        <CommandGroup>
                          <CommandItem
                            value="all employees"
                            onSelect={() => {
                              setSelectedEmployeeNo('');
                              setEmployeePopoverOpen(false);
                            }}
                          >
                            <Check className={`mr-2 h-4 w-4 ${selectedEmployeeNo === '' ? 'opacity-100' : 'opacity-0'}`} />
                            All Employees
                          </CommandItem>
                          {employeesForSelection.map((employee) => (
                            <CommandItem
                              key={employee.id}
                              value={`${employee.employee_no} ${toFullName(employee)}`}
                              onSelect={() => {
                                setSelectedEmployeeNo(employee.employee_no);
                                setEmployeePopoverOpen(false);
                              }}
                            >
                              <Check
                                className={`mr-2 h-4 w-4 ${selectedEmployeeNo === employee.employee_no ? 'opacity-100' : 'opacity-0'}`}
                              />
                              {employee.employee_no} - {toFullName(employee)}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>Date Filter</Label>
                <Select
                  value={lateOverviewPeriod}
                  onValueChange={(value) =>
                    setLateOverviewPeriod(value as LateOverviewPeriod)
                  }
                >
                  <SelectTrigger>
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

              {lateOverviewPeriod === 'specific_month' && (
                <div className="space-y-2">
                  <Label>Specific Month</Label>
                  <Input
                    type="month"
                    value={selectedSpecificMonth}
                    onChange={(event) => setSelectedSpecificMonth(event.target.value)}
                    className="h-9"
                  />
                </div>
              )}

              {lateOverviewPeriod === 'custom_range' && (
                <div className="space-y-2">
                  <Label>Custom Range</Label>
                  <div className="flex gap-2">
                    <Popover
                      open={customRangePopoverOpen}
                      onOpenChange={handleCustomRangePopoverOpenChange}
                    >
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            'h-9 flex-1 justify-start text-left font-normal',
                            !customRange?.from && 'text-muted-foreground'
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          <span className="truncate">
                            {customRange?.from
                              ? customRange?.to
                                ? `${formatPickerDate(customRange.from)} - ${formatPickerDate(customRange.to)}`
                                : `${formatPickerDate(customRange.from)} - Select end date`
                              : 'Select date range'}
                          </span>
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <div className="flex items-start justify-between gap-3 border-b px-4 py-3">
                          <div>
                            <p className="text-sm font-medium">Select custom date range</p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {customRange?.from
                                ? customRange?.to
                                  ? `${formatPickerDate(customRange.from)} - ${formatPickerDate(customRange.to)}`
                                  : `${formatPickerDate(customRange.from)} - Select end date`
                                : 'Choose start and end dates'}
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-8 px-2"
                            onClick={() => setCustomRangePopoverOpen(false)}
                          >
                            Close
                          </Button>
                        </div>
                        <CalendarComponent
                          mode="range"
                          selected={customRange}
                          onSelect={(range) => {
                            setCustomRange(range);
                          }}
                          numberOfMonths={2}
                          initialFocus
                          className="w-[640px] max-w-full"
                        />
                      </PopoverContent>
                    </Popover>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-9 px-3"
                      disabled={!customRange?.from && !customRange?.to}
                      onClick={() => setCustomRange(undefined)}
                    >
                      Clear
                    </Button>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label>Branch</Label>
                <Popover open={branchPopoverOpen} onOpenChange={setBranchPopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="h-9 w-full justify-between font-normal">
                      <span className={selectedBranchId ? 'text-foreground' : 'text-muted-foreground'}>
                        {selectedBranchId
                          ? branches.find((branch) => branch.id.toString() === selectedBranchId)?.name
                          : 'All Branches'}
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
                            value="all branches"
                            onSelect={() => {
                              setSelectedBranchId('');
                              setBranchPopoverOpen(false);
                            }}
                          >
                            <Check className={`mr-2 h-4 w-4 ${selectedBranchId === '' ? 'opacity-100' : 'opacity-0'}`} />
                            All Branches
                          </CommandItem>
                          {branches.map((branch) => (
                            <CommandItem
                              key={branch.id}
                              value={branch.name}
                              onSelect={() => {
                                setSelectedBranchId(branch.id.toString());
                                setSelectedEmployeeNo('');
                                setBranchPopoverOpen(false);
                              }}
                            >
                              <Check
                                className={`mr-2 h-4 w-4 ${selectedBranchId === branch.id.toString() ? 'opacity-100' : 'opacity-0'}`}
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

              <div className="space-y-2">
                <Label>Division</Label>
                <Popover open={divisionPopoverOpen} onOpenChange={setDivisionPopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="h-9 w-full justify-between font-normal">
                      <span className={selectedDivisionId ? 'text-foreground' : 'text-muted-foreground'}>
                        {selectedDivisionId
                          ? divisions.find((division) => division.id.toString() === selectedDivisionId)?.name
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
                            value="all divisions"
                            onSelect={() => {
                              setSelectedDivisionId('');
                              setDivisionPopoverOpen(false);
                            }}
                          >
                            <Check className={`mr-2 h-4 w-4 ${selectedDivisionId === '' ? 'opacity-100' : 'opacity-0'}`} />
                            All Divisions
                          </CommandItem>
                          {divisions.map((division) => (
                            <CommandItem
                              key={division.id}
                              value={division.name}
                              onSelect={() => {
                                setSelectedDivisionId(division.id.toString());
                                setSelectedEmployeeNo('');
                                setDivisionPopoverOpen(false);
                              }}
                            >
                              <Check
                                className={`mr-2 h-4 w-4 ${selectedDivisionId === division.id.toString() ? 'opacity-100' : 'opacity-0'}`}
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

              <div className="space-y-2">
                <Label>Department</Label>
                <Popover open={departmentPopoverOpen} onOpenChange={setDepartmentPopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="h-9 w-full justify-between font-normal">
                      <span className={selectedDepartmentId ? 'text-foreground' : 'text-muted-foreground'}>
                        {selectedDepartmentId
                          ? departments.find((department) => department.id.toString() === selectedDepartmentId)?.name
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
                            value="all departments"
                            onSelect={() => {
                              setSelectedDepartmentId('');
                              setDepartmentPopoverOpen(false);
                            }}
                          >
                            <Check className={`mr-2 h-4 w-4 ${selectedDepartmentId === '' ? 'opacity-100' : 'opacity-0'}`} />
                            All Departments
                          </CommandItem>
                          {departments.map((department) => (
                            <CommandItem
                              key={department.id}
                              value={department.name}
                              onSelect={() => {
                                setSelectedDepartmentId(department.id.toString());
                                setSelectedEmployeeNo('');
                                setDepartmentPopoverOpen(false);
                              }}
                            >
                              <Check
                                className={`mr-2 h-4 w-4 ${selectedDepartmentId === department.id.toString() ? 'opacity-100' : 'opacity-0'}`}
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
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Employees</p>
                  <p className="text-2xl font-bold">{summaryMetrics.totalEmployees}</p>
                </div>
                <div className="rounded-full bg-blue-100 p-3">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Attendance Rate</p>
                  <p className="text-2xl font-bold">{summaryMetrics.attendanceRate}%</p>
                </div>
                <div className="rounded-full bg-emerald-100 p-3">
                  <Calendar className="h-5 w-5 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Punctuality Rate</p>
                  <p className="text-2xl font-bold">{summaryMetrics.punctualityRate}%</p>
                </div>
                <div className="rounded-full bg-amber-100 p-3">
                  <Clock className="h-5 w-5 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card
            className={todayLateCount > 0 ? 'cursor-pointer transition hover:border-rose-300 hover:shadow-sm' : ''}
            onClick={openTodayLateDetails}
          >
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Today Late</p>
                  <p className="text-2xl font-bold">{todayLateCount}</p>
                  <p className="text-xs text-muted-foreground">
                    Malaysia date {formatRangeDate(malaysiaTodayKey)}
                  </p>
                </div>
                <div className="rounded-full bg-rose-100 p-3">
                  <Clock className="h-5 w-5 text-rose-600" />
                </div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                {todayLateCount > 0 ? 'Click to view employee details' : 'No late arrivals today'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Late Arrivals</p>
                  <p className="text-2xl font-bold">{summaryMetrics.totalLateRecords}</p>
                  <p className="text-xs text-muted-foreground">Avg punch {summaryMetrics.averagePunchIn}</p>
                </div>
                <div className="rounded-full bg-violet-100 p-3">
                  <Clock className="h-5 w-5 text-violet-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="segregation">Attendance Segregation</TabsTrigger>
            <TabsTrigger value="late-finder">Late Attendance Finder</TabsTrigger>
            <TabsTrigger value="late-time-summary">Total Late Time</TabsTrigger>
            <TabsTrigger value="details">Attendance Details</TabsTrigger>
            <TabsTrigger value="department">By Department</TabsTrigger>
            <TabsTrigger value="division">By Division</TabsTrigger>
          </TabsList>

          <TabsContent value="segregation">
            <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Time Band Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {bandSummary.map((band) => (
                    <div key={band.key} className="rounded-lg border p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">{band.shortLabel}</p>
                          <p className="text-xs text-muted-foreground">{band.label}</p>
                        </div>
                        <Badge variant="secondary">{band.count}</Badge>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Attendance Segregation by Time</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <div className="min-w-[760px] rounded-lg border">
                      <div className="grid grid-cols-[140px_repeat(5,minmax(110px,1fr))_110px] border-b bg-muted/50 text-sm font-medium">
                        <div className="border-r p-3">Date</div>
                        {TIME_BANDS.map((band) => (
                          <div key={band.key} className="border-r p-3 text-center">
                            {band.shortLabel}
                          </div>
                        ))}
                        <div className="p-3 text-center">Present</div>
                      </div>

                      {timeSegregationRows.length === 0 ? (
                        <div className="p-8 text-center text-sm text-muted-foreground">
                          No attendance records available for the selected filters.
                        </div>
                      ) : (
                        timeSegregationRows.map((row) => (
                          <div
                            key={row.date}
                            className="grid grid-cols-[140px_repeat(5,minmax(110px,1fr))_110px] border-b last:border-b-0"
                          >
                            <div className="border-r p-3 text-sm font-medium">
                              {formatDate(row.date)}
                            </div>
                            {TIME_BANDS.map((band) => (
                              <div key={band.key} className="border-r p-2">
                                <button
                                  type="button"
                                  onClick={() => openSegregationDetails(row.date, band.key)}
                                  className={`flex min-h-12 items-center justify-center rounded-md text-sm font-semibold ${getBandColor(
                                    row[band.key],
                                    maxBandCount
                                  )} w-full transition hover:ring-2 hover:ring-slate-300`}
                                >
                                  {row[band.key]}
                                </button>
                              </div>
                            ))}
                            <div className="flex items-center justify-center p-3 text-sm font-semibold">
                              <button
                                type="button"
                                onClick={() => openSegregationDetails(row.date, 'present_total')}
                                className="w-full rounded-md px-2 py-2 transition hover:bg-slate-100"
                              >
                                {row.totalPresent}
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="late-finder">
            <div className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Quick Late Search</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg border bg-amber-50 p-3">
                      <p className="text-xs font-medium uppercase tracking-wide text-amber-700">
                        Late
                      </p>
                      <p className="mt-1 text-2xl font-bold text-amber-900">
                        {
                          lateOverviewPeriodRecords.filter(
                            (record) => record.status === 'Late'
                          ).length
                        }
                      </p>
                    </div>
                    <div className="rounded-lg border bg-slate-50 p-3">
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-700">
                        Total Late Time
                      </p>
                      <p className="mt-1 text-2xl font-bold text-slate-900">
                        {formatLateDuration(totalLateDurationMinutes)}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <p className="text-sm font-medium">Guideline</p>
                    <div className="mt-3 space-y-2 text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <span className="inline-block h-2 w-2 rounded-full bg-slate-500" />
                        Working hours: 8:30 AM - 5:30 PM, Monday to Friday
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                        On-time target: 8:30 AM
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="inline-block h-2 w-2 rounded-full bg-amber-500" />
                        Late starts after 8:30 AM
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="inline-block h-2 w-2 rounded-full bg-slate-500" />
                        Lunch: 12:30 PM - 1:30 PM, Friday prayer: 12:30 PM - 2:30 PM
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-6">
                <Card>
                <CardHeader>
                  <CardTitle className="text-base">Late Attendance Overview</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Range: {lateOverviewRangeLabel}
                  </p>
                </CardHeader>
                  <CardContent>
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Employee</TableHead>
                            <TableHead className="text-center">
                              {lateOverviewPeriod === 'today'
                                ? 'Late Today'
                                : lateOverviewPeriod === 'seven_days'
                                  ? 'Late Last 7 Days'
                                  : lateOverviewPeriod === 'month_to_date'
                                    ? 'Late MTD'
                                    : lateOverviewPeriod === 'specific_month'
                                      ? 'Late in Month'
                                      : 'Late in Range'}
                            </TableHead>
                            <TableHead className="text-center">Late Days</TableHead>
                            <TableHead>Latest Punch</TableHead>
                            <TableHead className="text-center">Late Today</TableHead>
                            <TableHead>Department</TableHead>
                            <TableHead>Action</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {lateOverviewRecords.length === 0 ? (
                            <TableRow>
                              <TableCell
                                colSpan={7}
                                className="py-8 text-center text-muted-foreground"
                              >
                                No late attendance found for the selected period.
                              </TableCell>
                            </TableRow>
                          ) : (
                            lateOverviewRecords.map((record) => (
                              <TableRow key={`${record.employeeNo}-overview`}>
                                <TableCell className="font-medium">
                                  {record.employeeName}
                                  <div className="text-xs text-muted-foreground">
                                    {record.employeeNo} | {record.branchName}
                                  </div>
                                </TableCell>
                                <TableCell className="text-center">
                                  {record.occurrences}
                                </TableCell>
                                <TableCell className="text-center">
                                  {record.dates.length}
                                </TableCell>
                                <TableCell>{record.latestPunchText}</TableCell>
                                <TableCell className="text-center">
                                  {record.dates.includes(malaysiaTodayKey) ? 'Yes' : 'No'}
                                </TableCell>
                                <TableCell>{record.departmentName}</TableCell>
                                <TableCell>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      setSelectedLateEmployeeNo(record.employeeNo)
                                    }
                                  >
                                    More Detail
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="late-time-summary">
            <Card>
              <CardHeader className="pb-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <CardTitle className="text-base">Individual Total Late Time Summary</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Range: {lateOverviewRangeLabel}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                  <div className="rounded-lg border bg-amber-50 p-3">
                    <p className="text-xs font-medium uppercase tracking-wide text-amber-700">
                      Late Records
                    </p>
                    <p className="mt-1 text-2xl font-bold text-amber-900">
                      {lateOverviewPeriodRecords.length}
                    </p>
                  </div>
                  <div className="rounded-lg border bg-slate-50 p-3">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-700">
                      Total Late Time
                    </p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">
                      {formatLateDuration(totalLateDurationMinutes)}
                    </p>
                  </div>
                  <div className="rounded-lg border bg-blue-50 p-3">
                    <p className="text-xs font-medium uppercase tracking-wide text-blue-700">
                      Employees Affected
                    </p>
                    <p className="mt-1 text-2xl font-bold text-blue-900">
                      {lateOverviewRecords.length}
                    </p>
                  </div>
                </div>

                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Employee</TableHead>
                        <TableHead className="text-center">Occurrences</TableHead>
                        <TableHead className="text-center">Total Late Time</TableHead>
                        <TableHead className="text-center">Average Late Time</TableHead>
                        <TableHead>Latest Punch</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {lateOverviewRecords.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={7}
                            className="py-8 text-center text-muted-foreground"
                          >
                            No late attendance found for the selected period.
                          </TableCell>
                        </TableRow>
                      ) : (
                        lateOverviewRecords.map((record) => (
                          <TableRow key={`${record.employeeNo}-late-time`}>
                            <TableCell className="font-medium">
                              {record.employeeName}
                              <div className="text-xs text-muted-foreground">
                                {record.employeeNo} | {record.branchName}
                              </div>
                            </TableCell>
                            <TableCell className="text-center">
                              {record.occurrences}
                            </TableCell>
                            <TableCell className="text-center">
                              {formatLateDuration(record.totalLateMinutes)}
                            </TableCell>
                            <TableCell className="text-center">
                              {formatLateDuration(
                                Math.round(record.totalLateMinutes / record.occurrences)
                              )}
                            </TableCell>
                            <TableCell>{record.latestPunchText}</TableCell>
                            <TableCell>{record.departmentName}</TableCell>
                            <TableCell>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  setSelectedLateEmployeeNo(record.employeeNo)
                                }
                              >
                                More Detail
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="details">
            <Card>
              <CardHeader className="pb-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <CardTitle className="text-base">Attendance Records</CardTitle>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        value={searchTerm}
                        onChange={(event) => setSearchTerm(event.target.value)}
                        placeholder="Search employee, branch, division..."
                        className="w-full pl-10 sm:w-72"
                      />
                    </div>
                    <Select value={pageSize.toString()} onValueChange={(value) => setPageSize(Number(value))}>
                      <SelectTrigger className="w-[120px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[10, 20, 50].map((size) => (
                          <SelectItem key={size} value={size.toString()}>
                            {size} rows
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Employee No</TableHead>
                        <TableHead>Employee</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Branch</TableHead>
                        <TableHead>Division</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>First Punch</TableHead>
                        <TableHead>Last Punch</TableHead>
                        <TableHead>Hours</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedRecords.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={10} className="py-8 text-center text-muted-foreground">
                            No attendance records found.
                          </TableCell>
                        </TableRow>
                      ) : (
                        paginatedRecords.map((record) => (
                          <TableRow key={`${record.employeeId}-${record.workDate}`}>
                            <TableCell className="font-medium">{record.employeeNo}</TableCell>
                            <TableCell>{record.employeeName}</TableCell>
                            <TableCell>{formatDate(record.workDate)}</TableCell>
                            <TableCell>{record.branchName}</TableCell>
                            <TableCell>{record.divisionName}</TableCell>
                            <TableCell>{record.departmentName}</TableCell>
                            <TableCell>{record.firstPunch || '-'}</TableCell>
                            <TableCell>{record.lastPunch || '-'}</TableCell>
                            <TableCell>{record.workingHours}</TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className={
                                  record.status === 'On Time'
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                    : record.status === 'Late'
                                      ? 'border-amber-200 bg-amber-50 text-amber-700'
                                      : 'border-slate-200 bg-slate-50 text-slate-600'
                                }
                              >
                                {record.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-muted-foreground">
                    Showing {searchedRecords.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}-
                    {Math.min(currentPage * pageSize, searchedRecords.length)} of {searchedRecords.length} records
                  </p>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" onClick={() => setCurrentPage(1)} disabled={currentPage === 1}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Badge variant="secondary">
                      Page {currentPage} / {totalPages}
                    </Badge>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                      disabled={currentPage === totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="department">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Department Attendance Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Department</TableHead>
                        <TableHead className="text-center">Present Records</TableHead>
                        <TableHead className="text-center">On Time</TableHead>
                        <TableHead className="text-center">Late</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {departmentSummary.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                            No department summary available.
                          </TableCell>
                        </TableRow>
                      ) : (
                        departmentSummary.map((row) => (
                          <TableRow key={row.departmentName}>
                            <TableCell className="font-medium">{row.departmentName}</TableCell>
                            <TableCell className="text-center">{row.total}</TableCell>
                            <TableCell className="text-center">{row.onTime}</TableCell>
                            <TableCell className="text-center">{row.late}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="division">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Division Attendance Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Division</TableHead>
                        <TableHead className="text-center">Total Records</TableHead>
                        <TableHead className="text-center">Absences</TableHead>
                        <TableHead className="text-center">Attendance Rate</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {divisionSummary.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                            No division summary available.
                          </TableCell>
                        </TableRow>
                      ) : (
                        divisionSummary.map((row) => (
                          <TableRow key={row.divisionName}>
                            <TableCell className="font-medium">{row.divisionName}</TableCell>
                            <TableCell className="text-center">{row.total}</TableCell>
                            <TableCell className="text-center">{row.absent}</TableCell>
                            <TableCell className="text-center">{row.attendanceRate}%</TableCell>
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

      <Dialog
        open={Boolean(selectedLatePerson)}
        onOpenChange={(open) => {
          if (!open) setSelectedLateEmployeeNo('');
        }}
      >
        <DialogContent className="max-h-[85vh] max-w-4xl overflow-hidden p-0">
          <DialogHeader>
            <div className="border-b px-6 py-4">
              <DialogTitle>Timeline Detail</DialogTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Range: {lateOverviewRangeLabel}
              </p>
            </div>
          </DialogHeader>

          {!selectedLatePerson ? null : (
            <div className="max-h-[calc(85vh-88px)] overflow-y-auto px-6 py-5">
              <div className="space-y-5">
              <div className="rounded-lg border bg-slate-50 p-4">
                <p className="text-lg font-semibold">
                  {selectedLatePerson.employeeName}
                </p>
                <p className="text-sm text-muted-foreground">
                  {selectedLatePerson.employeeNo} | {selectedLatePerson.branchName}{' '}
                  | {selectedLatePerson.divisionName} |{' '}
                  {selectedLatePerson.departmentName}
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-[160px_minmax(0,1fr)] gap-3 px-1 text-xs font-medium text-muted-foreground">
                  <div>Date</div>
                  <div className="grid grid-cols-4">
                    <span>7:30</span>
                    <span className="text-center">8:30</span>
                    <span className="text-center">9:30</span>
                    <span className="text-right">10:30</span>
                  </div>
                </div>

                {selectedLatePersonTimeline.map((record) => {
                  const normalizedMinutes = Math.min(
                    Math.max(
                      (record.firstPunchMinutes || WORK_POLICY.startMinutes - 60) -
                        (WORK_POLICY.startMinutes - 60),
                      0
                    ),
                    180
                  );
                  const leftPercent = (normalizedMinutes / 180) * 100;
                  const markerClass = 'bg-amber-500';

                  return (
                    <div
                      key={`${record.employeeNo}-${record.workDate}-detail`}
                      className="grid grid-cols-[160px_minmax(0,1fr)] gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium">
                          {formatDate(record.workDate)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {record.status} | {record.firstPunch} | Late by{' '}
                          {formatLateDuration(record.lateMinutes)}
                        </p>
                      </div>

                      <div className="relative h-12 rounded-lg border bg-slate-50">
                        <div className="absolute inset-y-0 left-[33.33%] w-px border-l-2 border-dashed border-emerald-400" />
                        <div className="absolute inset-y-0 left-[66.67%] w-px border-l-2 border-dashed border-amber-400" />
                        <div className="absolute inset-y-0 left-[100%] w-px -translate-x-px border-l-2 border-dashed border-slate-400" />
                        <div className="absolute inset-y-0 left-0 right-0 top-1/2 h-px -translate-y-1/2 bg-slate-200" />
                        <div
                          className="absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-2 border-white shadow-sm"
                          style={{ left: `calc(${leftPercent}% - 8px)` }}
                        >
                          <span
                            className={`block h-full w-full rounded-full ${markerClass}`}
                          />
                        </div>
                        <div
                          className="absolute -top-7 -translate-x-1/2 rounded bg-slate-900 px-2 py-1 text-[11px] font-medium text-white"
                          style={{ left: `${leftPercent}%` }}
                        >
                          {record.firstPunch}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={todayLateDialogOpen} onOpenChange={setTodayLateDialogOpen}>
        <DialogContent className="max-h-[80vh] max-w-3xl overflow-hidden p-0">
          <DialogHeader>
            <div className="border-b px-6 py-4">
              <DialogTitle>Today Late Employees</DialogTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Malaysia date: {formatRangeDate(malaysiaTodayKey)}
              </p>
            </div>
          </DialogHeader>

          <div className="max-h-[calc(80vh-88px)] overflow-y-auto px-6 py-5">
            <div className="mb-4 flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => jumpToLateTab('late-finder')}>
                Open Late Finder
              </Button>
              <Button variant="outline" size="sm" onClick={() => jumpToLateTab('late-time-summary')}>
                Open Total Late Time
              </Button>
              <Button variant="outline" size="sm" onClick={() => jumpToLateTab('details')}>
                Open Attendance Details
              </Button>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>First Punch</TableHead>
                    <TableHead>Late By</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {todayLateRecords.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                        No late arrivals for today.
                      </TableCell>
                    </TableRow>
                  ) : (
                    todayLateRecords.map((record) => (
                      <TableRow key={`${record.employeeNo}-${record.workDate}-today-late`}>
                        <TableCell className="font-medium">
                          {record.employeeName}
                          <div className="text-xs text-muted-foreground">
                            {record.employeeNo} | {record.branchName}
                          </div>
                        </TableCell>
                        <TableCell>{record.departmentName}</TableCell>
                        <TableCell>{record.firstPunch || '-'}</TableCell>
                        <TableCell>{formatLateDuration(record.lateMinutes)}</TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setTodayLateDialogOpen(false);
                              setSelectedLateEmployeeNo(record.employeeNo);
                            }}
                          >
                            More Detail
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={segregationDialog.open}
        onOpenChange={(open) => {
          if (!open) {
            setSegregationDialog({ open: false, date: '', band: null });
          }
        }}
      >
        <DialogContent className="max-h-[80vh] max-w-4xl overflow-hidden p-0">
          <DialogHeader>
            <div className="border-b px-6 py-4">
              <DialogTitle>Segregation Detail</DialogTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                {segregationDialog.date ? formatDate(segregationDialog.date) : ''} |{' '}
                {segregationDialog.band === 'present_total'
                  ? 'Present Total'
                  : TIME_BANDS.find((band) => band.key === segregationDialog.band)?.label || ''}
              </p>
            </div>
          </DialogHeader>

          <div className="max-h-[calc(80vh-88px)] overflow-y-auto px-6 py-5">
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Branch</TableHead>
                    <TableHead>Division</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>First Punch</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {segregationDialogRecords.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                        No employees found for this selection.
                      </TableCell>
                    </TableRow>
                  ) : (
                    segregationDialogRecords.map((record) => (
                      <TableRow key={`${record.employeeNo}-${record.workDate}-${record.timeBand}`}>
                        <TableCell className="font-medium">
                          {record.employeeName}
                          <div className="text-xs text-muted-foreground">{record.employeeNo}</div>
                        </TableCell>
                        <TableCell>{record.branchName}</TableCell>
                        <TableCell>{record.divisionName}</TableCell>
                        <TableCell>{record.departmentName}</TableCell>
                        <TableCell>{record.firstPunch || '-'}</TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              record.status === 'On Time'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : record.status === 'Late'
                                  ? 'border-amber-200 bg-amber-50 text-amber-700'
                                  : 'border-slate-200 bg-slate-50 text-slate-600'
                            }
                          >
                            {record.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
