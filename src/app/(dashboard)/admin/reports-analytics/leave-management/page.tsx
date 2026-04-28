'use client';

import type React from 'react';
import { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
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
  Building2,
  Layers,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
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

export default function LeaveManagementReportPage() {
  const router = useRouter();

  // Stores
  const {
    reportData,
    loading,
    error,
    exporting,
    fetchMonthlyLeaveReport,
    exportReport,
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
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [selectedLeaveTypeId, setSelectedLeaveTypeId] = useState<string>('');
  const [selectedStatusId, setSelectedStatusId] = useState<string>('');

  // Search and pagination
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Popover states
  const [branchPopoverOpen, setBranchPopoverOpen] = useState(false);
  const [departmentPopoverOpen, setDepartmentPopoverOpen] = useState(false);
  const [divisionPopoverOpen, setDivisionPopoverOpen] = useState(false);
  const [employeePopoverOpen, setEmployeePopoverOpen] = useState(false);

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
      employee_id: selectedEmployeeId ? parseInt(selectedEmployeeId) : undefined,
      leave_type_id: selectedLeaveTypeId ? parseInt(selectedLeaveTypeId) : undefined,
      status_id: selectedStatusId ? parseInt(selectedStatusId) : undefined,
    });

    setCurrentPage(1);
  };

  // Handle export
  // FIX: Same fix applied here for department_id and division_id
  const handleExport = async () => {
    if (!selectedBranchId) {
      toast.error('Please select a branch');
      return;
    }

    await exportReport({
      year: selectedYear,
      month: selectedMonth,
      branch_id: parseInt(selectedBranchId),
      department_id: selectedDepartmentId ? parseInt(selectedDepartmentId) : undefined,
      division_id: selectedDivisionId ? parseInt(selectedDivisionId) : undefined,
      employee_id: selectedEmployeeId ? parseInt(selectedEmployeeId) : undefined,
      leave_type_id: selectedLeaveTypeId ? parseInt(selectedLeaveTypeId) : undefined,
      status_id: selectedStatusId ? parseInt(selectedStatusId) : undefined,
    });

    toast.success('Report exported successfully');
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

  // Get unique leave types from report data for filter
  const leaveTypes = useMemo(() => {
    if (!reportData?.summary?.by_leave_type) return [];
    return reportData.summary.by_leave_type.map((lt) => ({
      id: lt.leave_type_id,
      description: lt.leave_type,
    }));
  }, [reportData?.summary?.by_leave_type]);

  // Get unique employees from report data for filter
  const employees = useMemo(() => {
    if (!reportData?.summary?.by_employee) return [];
    return reportData.summary.by_employee.map((emp) => ({
      id: emp.employee_id,
      employee_no: emp.employee_no,
      name: emp.employee_name,
    }));
  }, [reportData?.summary?.by_employee]);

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

  const handleBack = () => {
    router.push('/reports-analytics');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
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
                disabled={!reportData || exporting}
              >
                <Download className="h-4 w-4 mr-2" />
                {exporting ? 'Exporting...' : 'Export Excel'}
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
            <Tabs defaultValue="details" className="w-full">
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
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-center">Applications</TableHead>
                            <TableHead className="text-center">Total Days</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {reportData.summary.by_status.map((item) => (
                            <TableRow key={item.status_id}>
                              <TableCell>
                                {getStatusBadge(item.status_code, item.status)}
                              </TableCell>
                              <TableCell className="text-center font-medium">
                                {item.count}
                              </TableCell>
                              <TableCell className="text-center">{item.total_days}</TableCell>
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
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Summary by Leave Type</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Leave Type</TableHead>
                            <TableHead className="text-center">Applications</TableHead>
                            <TableHead className="text-center">Total Days</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {reportData.summary.by_leave_type.map((item) => (
                            <TableRow key={item.leave_type_id}>
                              <TableCell className="font-medium">{item.leave_type}</TableCell>
                              <TableCell className="text-center">{item.count}</TableCell>
                              <TableCell className="text-center">{item.total_days}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* By Department Tab */}
              <TabsContent value="by-department">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Summary by Department</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Department</TableHead>
                            <TableHead className="text-center">Applications</TableHead>
                            <TableHead className="text-center">Total Days</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {reportData.summary.by_department?.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                                No department data available
                              </TableCell>
                            </TableRow>
                          ) : (
                            reportData.summary.by_department?.map((item, index) => (
                              <TableRow key={item.department_id || `dept-${index}`}>
                                <TableCell className="font-medium">
                                  {item.department_name || 'Unassigned'}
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

              {/* By Division Tab */}
              <TabsContent value="by-division">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Summary by Division</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Division</TableHead>
                            <TableHead className="text-center">Applications</TableHead>
                            <TableHead className="text-center">Total Days</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {reportData.summary.by_division?.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                                No division data available
                              </TableCell>
                            </TableRow>
                          ) : (
                            reportData.summary.by_division?.map((item, index) => (
                              <TableRow key={item.division_id || `div-${index}`}>
                                <TableCell className="font-medium">
                                  {item.division_name || 'Unassigned'}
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

              {/* By Employee Tab */}
              <TabsContent value="by-employee">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Summary by Employee</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Employee No</TableHead>
                            <TableHead>Employee Name</TableHead>
                            <TableHead>Department</TableHead>
                            <TableHead>Division</TableHead>
                            <TableHead className="text-center">Applications</TableHead>
                            <TableHead className="text-center">Total Days</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {reportData.summary.by_employee.map((item) => (
                            <TableRow key={item.employee_id}>
                              <TableCell className="font-medium">{item.employee_no}</TableCell>
                              <TableCell>{item.employee_name}</TableCell>
                              <TableCell>{item.department_name || '-'}</TableCell>
                              <TableCell>{item.division_name || '-'}</TableCell>
                              <TableCell className="text-center">{item.total_applications}</TableCell>
                              <TableCell className="text-center">{item.total_days}</TableCell>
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
                          {reportData.summary.by_branch?.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                                No division data available
                              </TableCell>
                            </TableRow>
                          ) : (
                            reportData.summary.by_branch?.map((item, index) => (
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