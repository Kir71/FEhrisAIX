export type AttendanceView = 'today' | 'weekly' | 'monthly';
export type AttendanceStatus = 'On Time' | 'Late' | 'Absent';
export type TimeBand =
  | 'before_0830'
  | 'from_0830_to_0859'
  | 'from_0900_to_0929'
  | 'from_0930_to_0959'
  | 'after_1000'
  | 'absent';

export interface AttendanceManagementReportParams {
  year: number;
  month: number;
  view?: AttendanceView;
  employee_no?: string;
  branch_id?: number;
  division_id?: number;
  department_id?: number;
  search?: string;
  page?: number;
  per_page?: number;
  sort_by?:
    | 'work_date'
    | 'employee_no'
    | 'employee_name'
    | 'first_punch'
    | 'late_minutes';
  sort_order?: 'asc' | 'desc';
}

export interface AttendancePolicy {
  work_days: string[];
  work_start: string;
  work_end: string;
  lunch_start: string;
  lunch_end: string;
  friday_prayer_start: string;
  friday_prayer_end: string;
}

export interface AttendanceReportPeriod {
  year: number;
  month: number;
  view: AttendanceView;
  start_date: string;
  end_date: string;
  timezone: string;
}

export interface AttendanceSummaryCards {
  total_employees: number;
  total_records: number;
  attendance_rate: number;
  punctuality_rate: number;
  late_arrivals: number;
  average_first_punch: string;
}

export interface TimeSegregationRow {
  date: string;
  before_0830: number;
  from_0830_to_0859: number;
  from_0900_to_0929: number;
  from_0930_to_0959: number;
  after_1000: number;
  present_total: number;
}

export interface LateAttendanceOverviewItem {
  employee_id: number;
  employee_no: string;
  employee_name: string;
  branch_name: string;
  division_name: string;
  department_name: string;
  late_occurrences: number;
  late_days: number;
  latest_punch: string;
  late_today: boolean;
}

export interface LateTimeSummaryItem {
  employee_id: number;
  employee_no: string;
  employee_name: string;
  branch_name: string;
  division_name: string;
  department_name: string;
  occurrences: number;
  total_late_minutes: number;
  average_late_minutes: number;
  latest_punch: string;
}

export interface AttendanceDetailItem {
  employee_id: number;
  employee_no: string;
  employee_name: string;
  branch_id: number;
  branch_name: string;
  division_id: number;
  division_name: string;
  department_id: number;
  department_name: string;
  work_date: string;
  first_punch: string | null;
  last_punch: string | null;
  working_minutes: number;
  late_minutes: number;
  status: AttendanceStatus;
  time_band: TimeBand;
}

export interface DepartmentSummaryItem {
  department_id: number;
  department_name: string;
  present_records: number;
  on_time: number;
  late: number;
}

export interface DivisionSummaryItem {
  division_id: number;
  division_name: string;
  total_records: number;
  absent: number;
  attendance_rate: number;
}

export interface PaginationMeta {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

export interface AttendanceManagementReportData {
  report_period: AttendanceReportPeriod;
  policy: AttendancePolicy;
  summary_cards: AttendanceSummaryCards;
  time_segregation_table: TimeSegregationRow[];
  late_attendance_overview_table: {
    items: LateAttendanceOverviewItem[];
    pagination: PaginationMeta;
  };
  late_time_summary_table: {
    items: LateTimeSummaryItem[];
    totals: {
      late_records: number;
      total_late_minutes: number;
      employees_affected: number;
    };
    pagination: PaginationMeta;
  };
  attendance_details_table: {
    items: AttendanceDetailItem[];
    pagination: PaginationMeta;
  };
  department_summary_table: DepartmentSummaryItem[];
  division_summary_table: DivisionSummaryItem[];
}

export interface AttendanceManagementReportResponse {
  success: true;
  data: AttendanceManagementReportData;
}

export interface AttendanceTimelineEmployee {
  employee_id: number;
  employee_no: string;
  employee_name: string;
  branch_name: string;
  division_name: string;
  department_name: string;
}

export interface AttendanceTimelineItem {
  work_date: string;
  first_punch: string | null;
  first_punch_minutes: number | null;
  late_minutes: number;
  status: AttendanceStatus;
}

export interface AttendanceEmployeeTimelineResponse {
  success: true;
  data: {
    employee: AttendanceTimelineEmployee;
    report_period: {
      view: AttendanceView;
      start_date: string;
      end_date: string;
      timezone: string;
    };
    policy: {
      work_start: string;
      work_end: string;
    };
    timeline_items: AttendanceTimelineItem[];
  };
}

interface MockEmployee {
  employee_id: number;
  employee_no: string;
  employee_name: string;
  branch_id: number;
  branch_name: string;
  division_id: number;
  division_name: string;
  department_id: number;
  department_name: string;
}

const TIMEZONE = 'Asia/Kuala_Lumpur';

const POLICY: AttendancePolicy = {
  work_days: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
  work_start: '08:30',
  work_end: '17:30',
  lunch_start: '12:30',
  lunch_end: '13:30',
  friday_prayer_start: '12:30',
  friday_prayer_end: '14:30',
};

const WORK_START_MINUTES = 8 * 60 + 30;
const WORK_END_MINUTES = 17 * 60 + 30;

const EMPLOYEES: MockEmployee[] = [
  {
    employee_id: 101,
    employee_no: 'EMP001',
    employee_name: 'John Doe',
    branch_id: 1,
    branch_name: 'Kuala Lumpur HQ',
    division_id: 11,
    division_name: 'Corporate Services',
    department_id: 111,
    department_name: 'Human Resource',
  },
  {
    employee_id: 102,
    employee_no: 'EMP002',
    employee_name: 'Aisyah Rahman',
    branch_id: 1,
    branch_name: 'Kuala Lumpur HQ',
    division_id: 12,
    division_name: 'Operations',
    department_id: 121,
    department_name: 'Administration',
  },
  {
    employee_id: 103,
    employee_no: 'EMP003',
    employee_name: 'Daniel Wong',
    branch_id: 2,
    branch_name: 'Shah Alam Branch',
    division_id: 12,
    division_name: 'Operations',
    department_id: 122,
    department_name: 'Finance',
  },
  {
    employee_id: 104,
    employee_no: 'EMP004',
    employee_name: 'Nurul Izzah',
    branch_id: 2,
    branch_name: 'Shah Alam Branch',
    division_id: 13,
    division_name: 'Business Development',
    department_id: 131,
    department_name: 'Sales',
  },
  {
    employee_id: 105,
    employee_no: 'EMP005',
    employee_name: 'Farid Hamzah',
    branch_id: 3,
    branch_name: 'Johor Branch',
    division_id: 14,
    division_name: 'Technology',
    department_id: 141,
    department_name: 'IT Support',
  },
  {
    employee_id: 106,
    employee_no: 'EMP006',
    employee_name: 'Melissa Tan',
    branch_id: 3,
    branch_name: 'Johor Branch',
    division_id: 11,
    division_name: 'Corporate Services',
    department_id: 112,
    department_name: 'Procurement',
  },
];

const toDateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;

const parseTimeString = (value: string | null) => {
  if (!value) return null;
  const [time, suffix] = value.split(' ');
  const [hours, minutes] = time.split(':').map(Number);
  const normalizedHours =
    suffix === 'PM' && hours !== 12
      ? hours + 12
      : suffix === 'AM' && hours === 12
        ? 0
        : hours;
  return normalizedHours * 60 + minutes;
};

const formatTime = (minutes: number | null) => {
  if (minutes === null) return null;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const normalizedHour = hours % 12 || 12;
  return `${normalizedHour}:${String(mins).padStart(2, '0')} ${suffix}`;
};

const getTimeBand = (minutes: number | null): TimeBand => {
  if (minutes === null) return 'absent';
  if (minutes < WORK_START_MINUTES) return 'before_0830';
  if (minutes < 9 * 60) return 'from_0830_to_0859';
  if (minutes < 9 * 60 + 30) return 'from_0900_to_0929';
  if (minutes < 10 * 60) return 'from_0930_to_0959';
  return 'after_1000';
};

const getMalaysiaToday = () => {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date());
};

const getStartOfWeek = (dateKey: string) => {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const dayOfWeek = date.getDay();
  const offset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  date.setDate(date.getDate() + offset);
  return toDateKey(date);
};

const getWorkingDates = (year: number, month: number) => {
  const items: string[] = [];
  const totalDays = new Date(year, month, 0).getDate();
  for (let day = 1; day <= totalDays; day += 1) {
    const date = new Date(year, month - 1, day);
    const weekday = date.getDay();
    if (weekday !== 0 && weekday !== 6) {
      items.push(toDateKey(date));
    }
  }
  return items;
};

const buildRecord = (
  employee: MockEmployee,
  workDate: string
): AttendanceDetailItem => {
  const date = new Date(`${workDate}T00:00:00`);
  const seed =
    employee.employee_id * 29 +
    date.getFullYear() * 7 +
    (date.getMonth() + 1) * 17 +
    date.getDate() * 23;
  const roll = seed % 100;

  if (roll < 7) {
    return {
      ...employee,
      work_date: workDate,
      first_punch: null,
      last_punch: null,
      working_minutes: 0,
      late_minutes: 0,
      status: 'Absent',
      time_band: 'absent',
    };
  }

  const firstPunchMinutes = 8 * 60 + 2 + (seed % 140);
  const adjustedFirstPunch =
    roll > 88 ? firstPunchMinutes + 25 : firstPunchMinutes;
  const lastPunchMinutes = Math.max(
    adjustedFirstPunch + 8 * 60 + ((seed % 60) - 15),
    WORK_END_MINUTES
  );

  return {
    ...employee,
    work_date: workDate,
    first_punch: formatTime(adjustedFirstPunch),
    last_punch: formatTime(lastPunchMinutes),
    working_minutes: Math.max(lastPunchMinutes - adjustedFirstPunch, 0),
    late_minutes: Math.max(adjustedFirstPunch - WORK_START_MINUTES, 0),
    status: adjustedFirstPunch <= WORK_START_MINUTES ? 'On Time' : 'Late',
    time_band: getTimeBand(adjustedFirstPunch),
  };
};

const paginate = <T,>(items: T[], page = 1, perPage = 20) => {
  const safePage = Math.max(page, 1);
  const safePerPage = Math.max(perPage, 1);
  const total = items.length;
  const totalPages = Math.max(Math.ceil(total / safePerPage), 1);
  const start = (safePage - 1) * safePerPage;
  return {
    items: items.slice(start, start + safePerPage),
    pagination: {
      page: safePage,
      per_page: safePerPage,
      total,
      total_pages: totalPages,
    },
  };
};

const sortItems = (
  items: AttendanceDetailItem[],
  sortBy: AttendanceManagementReportParams['sort_by'],
  sortOrder: AttendanceManagementReportParams['sort_order']
) => {
  if (!sortBy) return items;
  const direction = sortOrder === 'asc' ? 1 : -1;

  return [...items].sort((left, right) => {
    const leftValue =
      sortBy === 'first_punch'
        ? parseTimeString(left.first_punch) || 0
        : left[sortBy];
    const rightValue =
      sortBy === 'first_punch'
        ? parseTimeString(right.first_punch) || 0
        : right[sortBy];

    if (leftValue < rightValue) return -1 * direction;
    if (leftValue > rightValue) return 1 * direction;
    return 0;
  });
};

const filterByView = (
  items: AttendanceDetailItem[],
  view: AttendanceView
) => {
  if (view === 'monthly') return items;

  const todayKey = getMalaysiaToday();
  if (view === 'today') {
    return items.filter((item) => item.work_date === todayKey);
  }

  const weekStartKey = getStartOfWeek(todayKey);
  return items.filter(
    (item) => item.work_date >= weekStartKey && item.work_date <= todayKey
  );
};

const aggregateLateOverview = (
  records: AttendanceDetailItem[]
): LateAttendanceOverviewItem[] => {
  const todayKey = getMalaysiaToday();
  const grouped = new Map<string, LateAttendanceOverviewItem>();

  records
    .filter((record) => record.status === 'Late')
    .forEach((record) => {
      const current = grouped.get(record.employee_no) || {
        employee_id: record.employee_id,
        employee_no: record.employee_no,
        employee_name: record.employee_name,
        branch_name: record.branch_name,
        division_name: record.division_name,
        department_name: record.department_name,
        late_occurrences: 0,
        late_days: 0,
        latest_punch: '-',
        late_today: false,
      };

      current.late_occurrences += 1;
      current.late_days += 1;
      current.late_today = current.late_today || record.work_date === todayKey;
      if (
        (parseTimeString(record.first_punch) || 0) >=
        (parseTimeString(current.latest_punch) || 0)
      ) {
        current.latest_punch = record.first_punch || '-';
      }
      grouped.set(record.employee_no, current);
    });

  return Array.from(grouped.values()).sort(
    (left, right) => right.late_occurrences - left.late_occurrences
  );
};

const aggregateLateTimeSummary = (
  records: AttendanceDetailItem[]
): LateTimeSummaryItem[] => {
  const grouped = new Map<string, LateTimeSummaryItem>();

  records
    .filter((record) => record.status === 'Late')
    .forEach((record) => {
      const current = grouped.get(record.employee_no) || {
        employee_id: record.employee_id,
        employee_no: record.employee_no,
        employee_name: record.employee_name,
        branch_name: record.branch_name,
        division_name: record.division_name,
        department_name: record.department_name,
        occurrences: 0,
        total_late_minutes: 0,
        average_late_minutes: 0,
        latest_punch: '-',
      };

      current.occurrences += 1;
      current.total_late_minutes += record.late_minutes;
      current.average_late_minutes = Math.round(
        current.total_late_minutes / current.occurrences
      );
      if (
        (parseTimeString(record.first_punch) || 0) >=
        (parseTimeString(current.latest_punch) || 0)
      ) {
        current.latest_punch = record.first_punch || '-';
      }

      grouped.set(record.employee_no, current);
    });

  return Array.from(grouped.values()).sort(
    (left, right) => right.total_late_minutes - left.total_late_minutes
  );
};

const aggregateTimeSegregation = (
  records: AttendanceDetailItem[]
): TimeSegregationRow[] => {
  const grouped = new Map<string, TimeSegregationRow>();

  records
    .filter((record) => record.status !== 'Absent')
    .forEach((record) => {
      const current = grouped.get(record.work_date) || {
        date: record.work_date,
        before_0830: 0,
        from_0830_to_0859: 0,
        from_0900_to_0929: 0,
        from_0930_to_0959: 0,
        after_1000: 0,
        present_total: 0,
      };

      if (record.time_band !== 'absent') {
        current[record.time_band] += 1;
      }
      current.present_total += 1;
      grouped.set(record.work_date, current);
    });

  return Array.from(grouped.values()).sort((left, right) =>
    left.date.localeCompare(right.date)
  );
};

const aggregateDepartmentSummary = (
  records: AttendanceDetailItem[]
): DepartmentSummaryItem[] => {
  const grouped = new Map<number, DepartmentSummaryItem>();

  records
    .filter((record) => record.status !== 'Absent')
    .forEach((record) => {
      const current = grouped.get(record.department_id) || {
        department_id: record.department_id,
        department_name: record.department_name,
        present_records: 0,
        on_time: 0,
        late: 0,
      };

      current.present_records += 1;
      if (record.status === 'On Time') current.on_time += 1;
      if (record.status === 'Late') current.late += 1;
      grouped.set(record.department_id, current);
    });

  return Array.from(grouped.values()).sort(
    (left, right) => right.present_records - left.present_records
  );
};

const aggregateDivisionSummary = (
  records: AttendanceDetailItem[]
): DivisionSummaryItem[] => {
  const grouped = new Map<
    number,
    { division_id: number; division_name: string; total_records: number; absent: number }
  >();

  records.forEach((record) => {
    const current = grouped.get(record.division_id) || {
      division_id: record.division_id,
      division_name: record.division_name,
      total_records: 0,
      absent: 0,
    };

    current.total_records += 1;
    if (record.status === 'Absent') current.absent += 1;
    grouped.set(record.division_id, current);
  });

  return Array.from(grouped.values()).map((item) => ({
    ...item,
    attendance_rate:
      item.total_records === 0
        ? 0
        : Number(
            (
              ((item.total_records - item.absent) / item.total_records) *
              100
            ).toFixed(1)
          ),
  }));
};

const averageFirstPunch = (records: AttendanceDetailItem[]) => {
  const punches = records
    .map((record) => parseTimeString(record.first_punch))
    .filter((value): value is number => value !== null);

  if (punches.length === 0) return '-';
  const average = Math.round(
    punches.reduce((total, value) => total + value, 0) / punches.length
  );
  return formatTime(average) || '-';
};

export const getAttendanceManagementMockReport = async (
  params: AttendanceManagementReportParams
): Promise<AttendanceManagementReportResponse> => {
  const {
    year,
    month,
    view = 'monthly',
    employee_no,
    branch_id,
    division_id,
    department_id,
    search,
    page = 1,
    per_page = 20,
    sort_by,
    sort_order = 'desc',
  } = params;

  const scopedEmployees = EMPLOYEES.filter((employee) =>
    employee_no ? employee.employee_no === employee_no : true
  )
    .filter((employee) => (branch_id ? employee.branch_id === branch_id : true))
    .filter((employee) =>
      division_id ? employee.division_id === division_id : true
    )
    .filter((employee) =>
      department_id ? employee.department_id === department_id : true
    );

  const allRecords = scopedEmployees.flatMap((employee) =>
    getWorkingDates(year, month).map((workDate) => buildRecord(employee, workDate))
  );

  const searchedRecords = allRecords.filter((record) => {
    if (!search) return true;
    const term = search.toLowerCase();
    return [
      record.employee_no,
      record.employee_name,
      record.branch_name,
      record.division_name,
      record.department_name,
      record.status,
    ].some((value) => value.toLowerCase().includes(term));
  });

  const viewRecords = filterByView(searchedRecords, view);
  const sortedDetailRecords = sortItems(viewRecords, sort_by, sort_order);

  const lateOverviewItems = aggregateLateOverview(viewRecords);
  const lateTimeSummaryItems = aggregateLateTimeSummary(viewRecords);
  const detailTable = paginate(sortedDetailRecords, page, per_page);
  const lateOverviewTable = paginate(lateOverviewItems, page, per_page);
  const lateTimeSummaryTable = paginate(lateTimeSummaryItems, page, per_page);

  const presentCount = viewRecords.filter(
    (record) => record.status !== 'Absent'
  ).length;
  const lateCount = viewRecords.filter((record) => record.status === 'Late').length;
  const absentCount = viewRecords.filter(
    (record) => record.status === 'Absent'
  ).length;
  const totalRecords = viewRecords.length;

  const todayKey = getMalaysiaToday();
  const weekStartKey = getStartOfWeek(todayKey);
  const reportPeriodStart =
    view === 'today'
      ? todayKey
      : view === 'weekly'
        ? weekStartKey
        : `${year}-${String(month).padStart(2, '0')}-01`;
  const reportPeriodEnd =
    view === 'monthly'
      ? `${year}-${String(month).padStart(2, '0')}-${String(
          new Date(year, month, 0).getDate()
        ).padStart(2, '0')}`
      : todayKey;

  return {
    success: true,
    data: {
      report_period: {
        year,
        month,
        view,
        start_date: reportPeriodStart,
        end_date: reportPeriodEnd,
        timezone: TIMEZONE,
      },
      policy: POLICY,
      summary_cards: {
        total_employees: scopedEmployees.length,
        total_records: totalRecords,
        attendance_rate:
          totalRecords === 0
            ? 0
            : Number((((totalRecords - absentCount) / totalRecords) * 100).toFixed(1)),
        punctuality_rate:
          totalRecords === 0
            ? 0
            : Number((((presentCount - lateCount) / totalRecords) * 100).toFixed(1)),
        late_arrivals: lateCount,
        average_first_punch: averageFirstPunch(
          viewRecords.filter((record) => record.status !== 'Absent')
        ),
      },
      time_segregation_table: aggregateTimeSegregation(viewRecords),
      late_attendance_overview_table: lateOverviewTable,
      late_time_summary_table: {
        ...lateTimeSummaryTable,
        totals: {
          late_records: lateCount,
          total_late_minutes: lateTimeSummaryItems.reduce(
            (total, item) => total + item.total_late_minutes,
            0
          ),
          employees_affected: lateTimeSummaryItems.length,
        },
      },
      attendance_details_table: detailTable,
      department_summary_table: aggregateDepartmentSummary(viewRecords),
      division_summary_table: aggregateDivisionSummary(viewRecords),
    },
  };
};

export const getAttendanceManagementMockEmployeeTimeline = async (
  employeeId: number,
  params: Pick<AttendanceManagementReportParams, 'year' | 'month' | 'view'>
): Promise<AttendanceEmployeeTimelineResponse> => {
  const employee = EMPLOYEES.find((item) => item.employee_id === employeeId);
  if (!employee) {
    throw new Error(`Employee ${employeeId} not found in attendance mock data`);
  }

  const report = await getAttendanceManagementMockReport({
    year: params.year,
    month: params.month,
    view: params.view || 'monthly',
    employee_no: employee.employee_no,
    per_page: 999,
  });

  const timelineItems = report.data.attendance_details_table.items
    .filter((item) => item.status === 'Late')
    .map((item) => ({
      work_date: item.work_date,
      first_punch: item.first_punch,
      first_punch_minutes: parseTimeString(item.first_punch),
      late_minutes: item.late_minutes,
      status: item.status,
    }));

  return {
    success: true,
    data: {
      employee: {
        employee_id: employee.employee_id,
        employee_no: employee.employee_no,
        employee_name: employee.employee_name,
        branch_name: employee.branch_name,
        division_name: employee.division_name,
        department_name: employee.department_name,
      },
      report_period: {
        view: params.view || 'monthly',
        start_date: report.data.report_period.start_date,
        end_date: report.data.report_period.end_date,
        timezone: TIMEZONE,
      },
      policy: {
        work_start: POLICY.work_start,
        work_end: POLICY.work_end,
      },
      timeline_items: timelineItems,
    },
  };
};
