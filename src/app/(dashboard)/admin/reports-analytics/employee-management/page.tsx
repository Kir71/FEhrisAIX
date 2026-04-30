'use client';

import { Fragment, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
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

const PAGE_SIZE = 20;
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

const getDisciplineSummary = (monthlyData?: DisciplineMonthlyData | null) =>
  MONTH_KEYS.map((month) => {
    const total = (monthlyData?.[month] || []).reduce(
      (sum, value) => sum + Number(value || 0),
      0
    );
    return `${month.slice(0, 3).toUpperCase()}:${total}`;
  }).join(' | ');

export default function EmployeeManagementReportPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<MainTab>('summary');
  const [subTab, setSubTab] = useState<SubTab>('details');
  const [report, setReport] = useState<EmployeeManagementReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [draftSearch, setDraftSearch] = useState('');
  const [search, setSearch] = useState('');
  const [branchId, setBranchId] = useState<string>('all');
  const [departmentId, setDepartmentId] = useState<string>('all');
  const [divisionId, setDivisionId] = useState<string>('all');
  const [employeeStatus, setEmployeeStatus] =
    useState<EmployeeStatusFilter>('all');
  const [page, setPage] = useState(1);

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
        limit: PAGE_SIZE,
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
  }, [branchId, departmentId, divisionId, employeeStatus, search, page]);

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

  const getListingColumnCount = () => {
    switch (subTab) {
      case 'details':
        return 28;
      case 'leave':
        return 25;
      case 'tax':
        return 16;
      case 'discipline':
        return 52;
      default:
        return 1;
    }
  };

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
        <TableRow>
          <TableHead className="font-bold text-black">Emp Id/Initial</TableHead>
          <TableHead className="font-bold text-black">First Name</TableHead>
          <TableHead className="font-bold text-black">Last Name</TableHead>
          <TableHead className="font-bold text-black">NRIC</TableHead>
          <TableHead className="font-bold text-black">Religion</TableHead>
          <TableHead className="font-bold text-black">DOB</TableHead>
          <TableHead className="font-bold text-black">Job Title</TableHead>
          <TableHead className="font-bold text-black">Branch</TableHead>
          <TableHead className="font-bold text-black">Department</TableHead>
          <TableHead className="font-bold text-black">Division</TableHead>
          <TableHead className="font-bold text-black">Joined Date</TableHead>
          <TableHead className="font-bold text-black">Resigned Date</TableHead>
          <TableHead className="font-bold text-black">Marital Status</TableHead>
          <TableHead className="font-bold text-black">Spouse Name</TableHead>
          <TableHead className="font-bold text-black">Spouse NRIC / Passport No</TableHead>
          <TableHead className="font-bold text-black">Spouse Working Status</TableHead>
          <TableHead className="font-bold text-black">Spouse Company</TableHead>
          <TableHead className="font-bold text-black">Spouse Income Tax</TableHead>
          <TableHead className="font-bold text-black">No of Children below 18</TableHead>
          <TableHead className="font-bold text-black">No of Children above and 18 (SPM)</TableHead>
          <TableHead className="font-bold text-black">No of Children above and 18 (Cert)</TableHead>
          <TableHead className="font-bold text-black">No of Children above and 18 (Diploma/Degree)</TableHead>
          <TableHead className="font-bold text-black">No of Graduated Children</TableHead>
          <TableHead className="font-bold text-black">No of Children - Dependent</TableHead>
          <TableHead className="font-bold text-black">No of Children more or equal to 18 (SPM) - Dependent</TableHead>
          <TableHead className="font-bold text-black">No of Children more or equal 18 (Cert) - Dependant</TableHead>
          <TableHead className="font-bold text-black">No of Children more or equal 18 (Diploma/Degree) - Dependant</TableHead>
          <TableHead className="font-bold text-black">No of Graduated Children - Dependant</TableHead>
        </TableRow>
      );
    }

    if (subTab === 'leave') {
      return (
        <TableRow>
          <TableHead className="font-bold text-black">Emp Id/Initial</TableHead>
          <TableHead className="font-bold text-black">First Name</TableHead>
          <TableHead className="font-bold text-black">Last Name</TableHead>
          <TableHead className="font-bold text-black">NRIC</TableHead>
          <TableHead className="font-bold text-black">Religion</TableHead>
          <TableHead className="font-bold text-black">DOB</TableHead>
          <TableHead className="font-bold text-black">Job Title</TableHead>
          <TableHead className="font-bold text-black">Branch</TableHead>
          <TableHead className="font-bold text-black">Department</TableHead>
          <TableHead className="font-bold text-black">Division</TableHead>
          <TableHead className="font-bold text-black">Joined Date</TableHead>
          <TableHead className="font-bold text-black">Confirmed Date</TableHead>
          <TableHead className="font-bold text-black">Resigned Date</TableHead>
          <TableHead className="font-bold text-black">Marital Status</TableHead>
          <TableHead className="font-bold text-black">Year of Service</TableHead>
          <TableHead className="font-bold text-black">Ranking</TableHead>
          <TableHead className="font-bold text-black">Annual (used / entitlement)</TableHead>
          <TableHead className="font-bold text-black">Medical (used / entitlement)</TableHead>
          <TableHead className="font-bold text-black">Hospitalization (used / entitlement)</TableHead>
          <TableHead className="font-bold text-black">Compassionate (used / entitlement)</TableHead>
          <TableHead className="font-bold text-black">Marriage (used / entitlement)</TableHead>
          <TableHead className="font-bold text-black">Hajj (used / entitlement)</TableHead>
          <TableHead className="font-bold text-black">Paternity (used / entitlement)</TableHead>
          <TableHead className="font-bold text-black">Maternity (used / entitlement)</TableHead>
          <TableHead className="font-bold text-black">Meeting/Seminar (used / entitlement)</TableHead>
        </TableRow>
      );
    }

    if (subTab === 'tax') {
      return (
        <>
          <TableRow>
            <TableHead rowSpan={2} className="font-bold text-black">No</TableHead>
            <TableHead rowSpan={2} className="font-bold text-black">Nama Pekerja</TableHead>
            <TableHead rowSpan={2} className="font-bold text-black">Status Perkahwinan</TableHead>
            <TableHead rowSpan={2} className="font-bold text-black">Bilangan Anak</TableHead>
            <TableHead rowSpan={2} className="font-bold text-black">Bil. Anak Bawah 18</TableHead>
            <TableHead rowSpan={2} className="font-bold text-black">Bil. Anak 18+ SPM</TableHead>
            <TableHead rowSpan={2} className="font-bold text-black">Bil. Anak 18+ Cert</TableHead>
            <TableHead rowSpan={2} className="font-bold text-black">Bil. Anak 18+ Diploma / Degree</TableHead>
            <TableHead rowSpan={2} className="font-bold text-black">Bil. Anak Graduated</TableHead>
            <TableHead colSpan={2} className="text-center font-bold text-black">Anak 1</TableHead>
            <TableHead colSpan={2} className="text-center font-bold text-black">Anak 2</TableHead>
            <TableHead colSpan={2} className="text-center font-bold text-black">Anak 3</TableHead>
            <TableHead colSpan={2} className="text-center font-bold text-black">Anak 4</TableHead>
          </TableRow>
          <TableRow>
            <TableHead className="font-bold text-black">Nama</TableHead>
            <TableHead className="font-bold text-black">No. KP</TableHead>
            <TableHead className="font-bold text-black">Nama</TableHead>
            <TableHead className="font-bold text-black">No. KP</TableHead>
            <TableHead className="font-bold text-black">Nama</TableHead>
            <TableHead className="font-bold text-black">No. KP</TableHead>
            <TableHead className="font-bold text-black">Nama</TableHead>
            <TableHead className="font-bold text-black">No. KP</TableHead>
          </TableRow>
        </>
      );
    }

    return (
      <>
        <TableRow>
          <TableHead rowSpan={2} className="font-bold text-black">Emp ID</TableHead>
          <TableHead rowSpan={2} className="font-bold text-black">Name</TableHead>
          {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((month) => (
            <TableHead
              key={month}
              colSpan={4}
              className="text-center font-bold text-black"
            >
              {month}
            </TableHead>
          ))}
          <TableHead rowSpan={2} className="font-bold text-black">Total</TableHead>
          <TableHead rowSpan={2} className="font-bold text-black">Summary</TableHead>
        </TableRow>
        <TableRow>
          {MONTH_KEYS.map((month) => (
            <Fragment key={month}>
              <TableHead className="font-bold text-black">W1</TableHead>
              <TableHead className="font-bold text-black">W2</TableHead>
              <TableHead className="font-bold text-black">W3</TableHead>
              <TableHead className="font-bold text-black">W4</TableHead>
            </Fragment>
          ))}
        </TableRow>
      </>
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
      return (
        <TableRow key={employee.id}>
          <TableCell className="font-medium">{employee.employee_no}</TableCell>
          <TableCell>{employee.first_name || '-'}</TableCell>
          <TableCell>{employee.last_name || '-'}</TableCell>
          <TableCell>{employee.nric_no || '-'}</TableCell>
          <TableCell>{employee.religion || '-'}</TableCell>
          <TableCell>{formatDate(employee.dob)}</TableCell>
          <TableCell>{employee.job_title || '-'}</TableCell>
          <TableCell>{employee.branch_name || '-'}</TableCell>
          <TableCell>{employee.department_name || '-'}</TableCell>
          <TableCell>{employee.division_name || '-'}</TableCell>
          <TableCell>{formatDate(employee.joined_date)}</TableCell>
          <TableCell>{formatDate(employee.resigned_date)}</TableCell>
          <TableCell>{employee.marital_status || '-'}</TableCell>
          <TableCell>{employee.spouse_name || '-'}</TableCell>
          <TableCell>{employee.spouse_nric || '-'}</TableCell>
          <TableCell>{employee.spouse_working_status || '-'}</TableCell>
          <TableCell>{employee.spouse_company || '-'}</TableCell>
          <TableCell>{employee.spouse_income_tax || employee.tax_no || '-'}</TableCell>
          <TableCell>{childBreakdown.below18}</TableCell>
          <TableCell>{childBreakdown.spm}</TableCell>
          <TableCell>{childBreakdown.cert}</TableCell>
          <TableCell>{childBreakdown.diploma_degree}</TableCell>
          <TableCell>{childBreakdown.graduated}</TableCell>
          <TableCell>{childBreakdown.dependent}</TableCell>
          <TableCell>{childBreakdown.dependent_spm}</TableCell>
          <TableCell>{childBreakdown.dependent_cert}</TableCell>
          <TableCell>{childBreakdown.dependent_diploma_degree}</TableCell>
          <TableCell>{childBreakdown.dependent_graduated}</TableCell>
        </TableRow>
      );
    }

    if (subTab === 'leave') {
      return (
        <TableRow key={employee.id}>
          <TableCell className="font-medium">{employee.employee_no}</TableCell>
          <TableCell>{employee.first_name || '-'}</TableCell>
          <TableCell>{employee.last_name || '-'}</TableCell>
          <TableCell>{employee.nric_no || '-'}</TableCell>
          <TableCell>{employee.religion || '-'}</TableCell>
          <TableCell>{formatDate(employee.dob)}</TableCell>
          <TableCell>{employee.job_title || '-'}</TableCell>
          <TableCell>{employee.branch_name || '-'}</TableCell>
          <TableCell>{employee.department_name || '-'}</TableCell>
          <TableCell>{employee.division_name || '-'}</TableCell>
          <TableCell>{formatDate(employee.joined_date)}</TableCell>
          <TableCell>{formatDate(employee.confirmed_date)}</TableCell>
          <TableCell>{formatDate(employee.resigned_date)}</TableCell>
          <TableCell>{employee.marital_status || '-'}</TableCell>
          <TableCell>{formatTenure(employee.tenure_years)}</TableCell>
          <TableCell>{employee.job_title_grade_level || '-'}</TableCell>
          <TableCell>{getLeaveDisplay(employee.leave_summary?.annual)}</TableCell>
          <TableCell>{getLeaveDisplay(employee.leave_summary?.medical)}</TableCell>
          <TableCell>{getLeaveDisplay(employee.leave_summary?.hospitalization)}</TableCell>
          <TableCell>{getLeaveDisplay(employee.leave_summary?.compassionate)}</TableCell>
          <TableCell>{getLeaveDisplay(employee.leave_summary?.marriage)}</TableCell>
          <TableCell>{getLeaveDisplay(employee.leave_summary?.hajj)}</TableCell>
          <TableCell>{getLeaveDisplay(employee.leave_summary?.paternity)}</TableCell>
          <TableCell>{getLeaveDisplay(employee.leave_summary?.maternity)}</TableCell>
          <TableCell>{getLeaveDisplay(employee.leave_summary?.meeting_seminar)}</TableCell>
        </TableRow>
      );
    }

    if (subTab === 'tax') {
      return (
        <TableRow key={employee.id}>
          <TableCell className="font-medium">{index + 1}</TableCell>
          <TableCell>{employee.employee_name}</TableCell>
          <TableCell>{employee.marital_status || '-'}</TableCell>
          <TableCell>{employee.no_of_children ?? 0}</TableCell>
          <TableCell>{childBreakdown.below18}</TableCell>
          <TableCell>{childBreakdown.spm}</TableCell>
          <TableCell>{childBreakdown.cert}</TableCell>
          <TableCell>{childBreakdown.diploma_degree}</TableCell>
          <TableCell>{childBreakdown.graduated}</TableCell>
          <TableCell>{children[0]?.full_name || '-'}</TableCell>
          <TableCell>{children[0]?.nric || '-'}</TableCell>
          <TableCell>{children[1]?.full_name || '-'}</TableCell>
          <TableCell>{children[1]?.nric || '-'}</TableCell>
          <TableCell>{children[2]?.full_name || '-'}</TableCell>
          <TableCell>{children[2]?.nric || '-'}</TableCell>
          <TableCell>{children[3]?.full_name || '-'}</TableCell>
          <TableCell>{children[3]?.nric || '-'}</TableCell>
        </TableRow>
      );
    }

    return (
      <TableRow key={employee.id}>
        <TableCell className="font-medium">{employee.employee_no}</TableCell>
        <TableCell>{employee.employee_name}</TableCell>
        {MONTH_KEYS.flatMap((month) =>
          [0, 1, 2, 3].map((weekIndex) => (
            <TableCell
              key={`${employee.id}-${month}-${weekIndex}`}
              className="text-center"
            >
              {discipline[month]?.[weekIndex] ?? 0}
            </TableCell>
          ))
        )}
        <TableCell className="text-center font-medium">
          {employee.discipline_summary?.total ?? 0}
        </TableCell>
        <TableCell className="text-center text-xs">
          {getDisciplineSummary(employee.discipline_summary?.monthly_data)}
        </TableCell>
      </TableRow>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="border-b bg-white">
        <div className="px-6 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>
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

        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as MainTab)}
          className="w-full"
        >
          <TabsList className="border bg-slate-100 p-1">
            <TabsTrigger
              value="summary"
              className="px-8 data-[state=active]:bg-[#006684] data-[state=active]:text-white"
            >
              Summary
            </TabsTrigger>
            <TabsTrigger
              value="listing"
              className="border-l px-8 data-[state=active]:bg-[#006684] data-[state=active]:text-white"
            >
              Listing
            </TabsTrigger>
          </TabsList>

          <TabsContent value="summary" className="mt-4 space-y-6">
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

          <TabsContent value="listing" className="mt-4 min-w-0">
            <Card className="min-w-0 border-slate-200 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-slate-700">
                  Employee Listing
                </CardTitle>
              </CardHeader>
              <CardContent className="min-w-0 space-y-6">
                <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-2 xl:grid-cols-5">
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
                          <SelectItem key={division.id} value={String(division.id)}>
                            {division.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={handleSearch}
                    className="bg-black text-white hover:bg-slate-800"
                  >
                    Search
                  </Button>
                  <Button
                    onClick={() => {
                      setDraftSearch('');
                      setSearch('');
                      setBranchId('all');
                      setDepartmentId('all');
                      setDivisionId('all');
                      setEmployeeStatus('all');
                      setPage(1);
                    }}
                    variant="outline"
                  >
                    Reset
                  </Button>
                  <Button
                    onClick={handleExport}
                    disabled={exporting}
                    className="bg-[#006684] text-white hover:bg-[#00506a]"
                  >
                    {exporting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="mr-2 h-4 w-4" />
                    )}
                    Download to Excel
                  </Button>
                </div>

                <div className="flex flex-wrap gap-3 border-t pt-4">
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

                <div className="rounded-md border border-orange-200 bg-[#FFF5F0]/30 p-1">
                  <div className="bg-white">
                    <div className="flex items-center justify-between border-b p-3">
                      <h3 className="font-bold text-slate-800">
                        List of Employees
                      </h3>
                      <p className="text-sm text-slate-500">
                        {pagination
                          ? `Showing ${pagination.returned_records} of ${pagination.total_records} employees`
                          : 'Loading records...'}
                      </p>
                    </div>

                    <table
                      className={cn(
                        'caption-bottom text-sm w-max whitespace-nowrap',
                        getListingTableWidth()
                      )}
                    >
                      <TableHeader className="bg-[#FDE2D4]">
                        {renderListingHeader()}
                      </TableHeader>
                      <TableBody>
                        {loading ? (
                          <TableRow>
                            <TableCell
                              colSpan={getListingColumnCount()}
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
                              colSpan={getListingColumnCount()}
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

                <div className="flex flex-col items-start justify-between gap-3 border-t pt-4 text-sm text-slate-500 md:flex-row md:items-center">
                  <p>
                    Page {pagination?.page || page} of{' '}
                    {pagination?.total_pages || 1}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setPage((current) => Math.max(1, current - 1))}
                      disabled={loading || page <= 1}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() =>
                        setPage((current) =>
                          pagination?.total_pages
                            ? Math.min(pagination.total_pages, current + 1)
                            : current + 1
                        )
                      }
                      disabled={
                        loading ||
                        !!pagination?.total_pages && page >= pagination.total_pages
                      }
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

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
