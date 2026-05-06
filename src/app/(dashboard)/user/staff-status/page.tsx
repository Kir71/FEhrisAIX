'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Search,
  Users,
  ArrowLeft,
  Filter,
  UserCheck,
  Calendar,
  Building2,
  ChevronLeft,
  ChevronRight,
  Columns3,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { useStaffStatusStore } from '@/lib/stores/hr/staff-status';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import { useDepartmentStore } from '@/lib/stores/hr/department';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import useAuthStore from '@/lib/stores/global/user';
import { formatDayType } from '@/components/utils/dayTypeFormat';

// Role IDs that can view all staff status
const ADMIN_ROLE_IDS = [1, 4];

export default function StaffStatusPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartmentId, setSelectedDepartmentId] =
    useState<string>('all');
  const [selectedBranchId, setSelectedBranchId] = useState<string>('all');
  const [departmentOptions, setDepartmentOptions] = useState<
    { id: number; name: string }[]
  >([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [showColumnPanel, setShowColumnPanel] = useState(false);
  const columnRef = useRef<HTMLDivElement>(null);
  const [visibleColumns, setVisibleColumns] = useState({
    branch: true,
    department: true,
    leaveType: true,
    leaveDurations: true,
    startDate: true,
    endDate: true,
  });

  const { staffStatus, loading, getStaffStatus, getAllStaffStatus } =
    useStaffStatusStore();
  const { completeProfile, getEmployeeCompleteProfile } = useEmployeeStore();
  const { getDepartmentById } = useDepartmentStore();
  const { userDetails } = useAuthStore();

  // Check if user has admin role (role_id 1 or 4)
  const isAdminRole = useMemo(() => {
    const roleId = completeProfile?.systemAccess?.role_id;
    return roleId !== undefined && ADMIN_ROLE_IDS.includes(roleId);
  }, [completeProfile?.systemAccess?.role_id]);

  // Get unique branches from leave records for admin filter
  const branchOptions = useMemo(() => {
    if (!isAdminRole || !staffStatus) return [];

    const allLeaves = [
      ...(staffStatus?.leave_breakdown?.on_leave_today?.records || []),
      ...(staffStatus?.leave_breakdown?.upcoming_leave?.records || []),
    ];

    const uniqueBranches = Array.from(
      new Map(
        allLeaves
          .filter((leave) => leave.branch_id && leave.branch)
          .map((leave) => [leave.branch_id, { id: leave.branch_id, name: leave.branch }])
      ).values()
    );

    return uniqueBranches;
  }, [isAdminRole, staffStatus]);

  useEffect(() => {
    if (userDetails?.employee_id) {
      getEmployeeCompleteProfile(Number(userDetails.employee_id));
    }
  }, [userDetails?.employee_id, getEmployeeCompleteProfile]);

  useEffect(() => {
    if (completeProfile?.systemAccess?.role_id !== undefined) {
      if (isAdminRole) {
        // For admin roles (1 or 4), fetch all staff status
        getAllStaffStatus();
      } else if (completeProfile?.employmentInfo?.branch_id) {
        // For other roles, fetch branch-specific staff status
        getStaffStatus(completeProfile.employmentInfo.branch_id);
      }
    }
  }, [
    completeProfile?.systemAccess?.role_id,
    completeProfile?.employmentInfo?.branch_id,
    isAdminRole,
    getStaffStatus,
    getAllStaffStatus,
  ]);

  useEffect(() => {
    const fetchDepartmentNames = async () => {
      const currentAndUpcomingLeaves = [
        ...(staffStatus?.leave_breakdown?.on_leave_today?.records || []),
        ...(staffStatus?.leave_breakdown?.upcoming_leave?.records || []),
      ];

      if (currentAndUpcomingLeaves.length > 0) {
        const uniqueDepartmentIds = Array.from(
          new Set(
            currentAndUpcomingLeaves
              .map((leave) => leave.department_id)
              .filter((id) => id != null)
          )
        );

        const departmentPromises = uniqueDepartmentIds.map(async (deptId) => {
          const response = await getDepartmentById(deptId);
          if (response.ok && response.data?.data?.department) {
            return {
              id: deptId,
              name: response.data.data.department.name,
            };
          }
          return null;
        });

        const departments = await Promise.all(departmentPromises);
        const validDepartments = departments.filter(
          (dept) => dept !== null
        ) as { id: number; name: string }[];
        setDepartmentOptions(validDepartments);
      }
    };

    fetchDepartmentNames();
  }, [staffStatus?.leave_breakdown, getDepartmentById]);

  const allLeaves = [
    ...(staffStatus?.leave_breakdown?.on_leave_today?.records || []),
    ...(staffStatus?.leave_breakdown?.upcoming_leave?.records || []),
  ];

  const filteredStaff = allLeaves.filter((staff) => {
    const matchesSearch =
      staff.employee_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.leave_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.branch.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDepartment =
      selectedDepartmentId === 'all' ||
      staff.department_id.toString() === selectedDepartmentId;

    const matchesBranch =
      selectedBranchId === 'all' ||
      staff.branch_id.toString() === selectedBranchId;

    return matchesSearch && matchesDepartment && matchesBranch;
  });

  const getLeaveTypeColor = (leaveType: string) => {
    switch (leaveType) {
      case 'Annual Leave':
        return 'bg-purple-100 text-purple-800';
      case 'Sick Leave':
        return 'bg-orange-100 text-orange-800';
      case 'Emergency':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const totalStaff = staffStatus?.summary?.total_staff || 0;
  const onLeaveCount = staffStatus?.summary?.staff_on_leave_today || 0;
  const upcomingCount = staffStatus?.summary?.staff_upcoming_leave || 0;
  const availableToday = staffStatus?.summary?.staff_available_today || 0;

  const totalPages = Math.ceil(filteredStaff.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedStaff = filteredStaff.slice(startIndex, endIndex);

  // Dynamic title and subtitle based on role
  const pageTitle = isAdminRole ? 'Organization Staff Status' : 'Branch Staff Status';
  const pageSubtitle = isAdminRole
    ? 'All Branches Overview'
    : completeProfile?.employmentInfo?.branch_name || 'Loading...';

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg font-medium">Loading staff status...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{pageTitle}</h1>
        <p className="text-sm text-slate-600 mt-1">{pageSubtitle}</p>
      </div>

      {/* Main Content */}
      <div>
        <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* Total Staff Card */}
          <Card className="relative overflow-hidden border-none shadow-md hover:shadow-lg transition-shadow">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/10 to-transparent rounded-full -mr-16 -mt-16" />
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Staff
                </CardTitle>
                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <div className="text-4xl font-bold tracking-tight">
                  {totalStaff}
                </div>
                <p className="text-xs text-muted-foreground">
                  {isAdminRole ? 'Across all branches' : 'In this branch'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Available Today Card */}
          <Card className="relative overflow-hidden border-none shadow-md hover:shadow-lg transition-shadow bg-gradient-to-br from-emerald-50 to-white">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-full -mr-16 -mt-16" />
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-emerald-900">
                  Available Today
                </CardTitle>
                <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                  <UserCheck className="h-5 w-5 text-emerald-600" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <div className="text-4xl font-bold tracking-tight text-emerald-900">
                  {availableToday}
                </div>
                <p className="text-xs text-emerald-700">
                  {totalStaff > 0
                    ? Math.round((availableToday / totalStaff) * 100)
                    : 0}
                  % of total staff
                </p>
              </div>
            </CardContent>
          </Card>

          {/* On Leave Card */}
          <Card className="relative overflow-hidden border-none shadow-md hover:shadow-lg transition-shadow bg-gradient-to-br from-red-50 to-white">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-red-500/10 to-transparent rounded-full -mr-16 -mt-16" />
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-red-900">
                  Currently On Leave
                </CardTitle>
                <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center">
                  <UserCheck className="h-5 w-5 text-red-600" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <div className="text-4xl font-bold tracking-tight text-red-900">
                  {onLeaveCount}
                </div>
                <p className="text-xs text-red-700">
                  {totalStaff > 0
                    ? Math.round((onLeaveCount / totalStaff) * 100)
                    : 0}
                  % of total staff
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Leaves Card */}
          <Card className="relative overflow-hidden border-none shadow-md hover:shadow-lg transition-shadow bg-gradient-to-br from-amber-50 to-white">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-amber-500/10 to-transparent rounded-full -mr-16 -mt-16" />
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-amber-900">
                  Upcoming Leaves
                </CardTitle>
                <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-amber-600" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <div className="text-4xl font-bold tracking-tight text-amber-900">
                  {upcomingCount}
                </div>
                <p className="text-xs text-amber-700">Scheduled in advance</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card style={{ overflow: 'clip' }}>
          {/* Sticky Header with Filters and Pagination */}
          <div className="sticky top-14 z-20 bg-white border-b border-slate-200">
              <div className="flex flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                {/* Left Side: Search and Filters */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center flex-1">
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search staff..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="pl-9"
                    />
                  </div>
                  {/* Branch filter - only visible for admin roles */}
                  {isAdminRole && branchOptions.length > 0 && (
                    <Select
                      value={selectedBranchId}
                      onValueChange={(value) => {
                        setSelectedBranchId(value);
                        setCurrentPage(1);
                      }}
                    >
                      <SelectTrigger className="w-full sm:w-48">
                        <Building2 className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="All Branches" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Branches</SelectItem>
                        {branchOptions.map((branch) => (
                          <SelectItem
                            key={branch.id}
                            value={branch.id.toString()}
                          >
                            {branch.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  <Select
                    value={selectedDepartmentId}
                    onValueChange={(value) => {
                      setSelectedDepartmentId(value);
                      setCurrentPage(1);
                    }}
                  >
                    <SelectTrigger className="w-full sm:w-48">
                      <Filter className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="All Departments" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Departments</SelectItem>
                      {departmentOptions.map((dept) => (
                        <SelectItem key={dept.id} value={dept.id.toString()}>
                          {dept.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Right Side: Pagination Controls */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-600 font-medium">
                    {filteredStaff.length === 0
                      ? '0 items'
                      : `${startIndex + 1}–${Math.min(
                          endIndex,
                          filteredStaff.length
                        )} of ${filteredStaff.length}`}
                  </span>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => {
                      setItemsPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="px-2 py-1 h-8 text-xs font-medium border border-slate-200 rounded text-slate-600 bg-white hover:bg-slate-50 transition-colors"
                  >
                    <option value={5}>5 per page</option>
                    <option value={10}>10 per page</option>
                    <option value={15}>15 per page</option>
                    <option value={20}>20 per page</option>
                    <option value={50}>50 per page</option>
                  </select>
                  <button
                    onClick={() =>
                      setCurrentPage(Math.max(1, currentPage - 1))
                    }
                    disabled={currentPage === 1}
                    className="px-2 py-1 h-8 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="h-3 w-3" />
                  </button>
                  <div className="flex items-center gap-1">
                    {Array.from(
                      { length: Math.min(totalPages, 5) },
                      (_, i) => {
                        let pageNum;
                        if (totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={cn(
                              'px-2 py-1 h-8 text-xs font-medium border rounded transition-colors',
                              currentPage === pageNum
                                ? 'bg-blue-600 text-white border-blue-600'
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
                      setCurrentPage(Math.min(totalPages, currentPage + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="px-2 py-1 h-8 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="h-3 w-3" />
                  </button>
                  <div className="relative" ref={columnRef}>
                    <button
                      onClick={() => setShowColumnPanel(!showColumnPanel)}
                      className="p-1.5 h-8 w-8 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
                      title="Column settings"
                    >
                      <Columns3 className="h-4 w-4" />
                    </button>

                    {showColumnPanel && (
                      <div className="fixed right-6 top-32 w-48 rounded-lg border border-slate-200 bg-white shadow-xl z-50">
                        <div className="border-b border-slate-200 px-4 py-3">
                          <p className="text-xs font-semibold text-slate-700">Visible Columns</p>
                        </div>
                        <div className="space-y-2 px-4 py-3 max-h-80 overflow-y-auto">
                          {Object.entries(visibleColumns).map(([column, visible]) => (
                            <label
                              key={column}
                              className="flex items-center gap-2 cursor-pointer"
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
                              <span className="text-xs text-slate-700 capitalize">
                                {column === 'leaveType'
                                  ? 'Leave Type'
                                  : column === 'leaveDurations'
                                  ? 'Leave Durations'
                                  : column === 'startDate'
                                  ? 'Start Date'
                                  : column === 'endDate'
                                  ? 'End Date'
                                  : column.charAt(0).toUpperCase() + column.slice(1)}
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

            {/* Table */}
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table className="border-t border-slate-200">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Staff Member</TableHead>
                      {isAdminRole && visibleColumns.branch && (
                        <TableHead>Branch</TableHead>
                      )}
                      {visibleColumns.department && (
                        <TableHead>Department</TableHead>
                      )}
                      {visibleColumns.leaveType && (
                        <TableHead>Leave Type</TableHead>
                      )}
                      {visibleColumns.leaveDurations && (
                        <TableHead>Total Days</TableHead>
                      )}
                      {visibleColumns.leaveDurations && (
                        <TableHead>Durations</TableHead>
                      )}
                      {visibleColumns.startDate && (
                        <TableHead>Start Date</TableHead>
                      )}
                      {visibleColumns.endDate && (
                        <TableHead>End Date</TableHead>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedStaff.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={7}
                          className="text-center text-muted-foreground py-8"
                        >
                          No staff members found
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedStaff.map((staff, index) => (
                        <TableRow key={`${staff.leave_application_id}-${index}`}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-10 w-10">
                                <AvatarImage
                                  src={staff.img_url || '/placeholder.svg'}
                                  alt={staff.employee_name}
                                />
                                <AvatarFallback className="bg-primary text-primary-foreground">
                                  {`${staff.employee_no}`.toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium">
                                  {staff.employee_name}
                                </p>
                                <Badge variant="secondary" className="mt-1 bg-blue-100 text-blue-900">
                                  {staff.employee_no}
                                </Badge>
                              </div>
                            </div>
                          </TableCell>
                          {isAdminRole && visibleColumns.branch && (
                            <TableCell>
                              <Badge variant="outline">{staff.branch}</Badge>
                            </TableCell>
                          )}
                          {visibleColumns.department && (
                            <TableCell>{staff.department}</TableCell>
                          )}
                          {visibleColumns.leaveType && (
                            <TableCell>
                              <Badge
                                variant="secondary"
                                className={getLeaveTypeColor(staff.leave_type)}
                              >
                                {staff.leave_type}
                              </Badge>
                            </TableCell>
                          )}
                          {visibleColumns.leaveDurations && (
                            <TableCell>{staff.total_leave_days} Days</TableCell>
                          )}
                          {visibleColumns.leaveDurations && (
                            <TableCell>{formatDayType(staff.day_types)}</TableCell>
                          )}
                          {visibleColumns.startDate && (
                            <TableCell>{formatDate(staff.start_date)}</TableCell>
                          )}
                          {visibleColumns.endDate && (
                            <TableCell>{formatDate(staff.end_date)}</TableCell>
                          )}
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
  );
}