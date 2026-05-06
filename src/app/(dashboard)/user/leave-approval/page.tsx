'use client';
import { useState, useMemo, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  User,
  FileText,
  Eye,
  ChevronRight,
  ArrowUpDown,
  CalendarIcon,
  Check,
  X,
  Download,
  Trash2,
  PencilIcon,
  Filter,
  RotateCcw,
  ChevronsUpDown,
  Search,
  Columns3,
  ChevronLeft,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useSubordinateLeaveApplicationsStore } from '@/lib/stores/leave-approval/subordinate-leave-applications-store';
import useAuthStore from '@/lib/stores/global/user';
import { useLeaveTypeStore } from '@/lib/stores/hr/leave-types';
import type {
  LeaveApplication,
  LeaveApplicationDay,
} from '@/services/api/leave-applications';
import { formatDayType } from '@/components/utils/dayTypeFormat';

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const formatDateLong = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};
//
export default function LeaveApprovalPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedRequest, setSelectedRequest] =
    useState<LeaveApplication | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false);
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [isWithdrawDialogOpen, setIsWithdrawDialogOpen] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [withdrawRemark, setWithdrawRemark] = useState('');
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedLeaveTypeId, setSelectedLeaveTypeId] = useState<number | null>(
    null
  );
  const [hrEditRemarks, setHrEditRemarks] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [approvalComments, setApprovalComments] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('pending');
  const [employeeFilter, setEmployeeFilter] = useState<string>('all');
  const [employeeFilterOpen, setEmployeeFilterOpen] = useState(false);
  const [leaveTypeFilter, setLeaveTypeFilter] = useState<string>('all');
  const [rowsPerPage, setRowsPerPage] = useState(30);
  const [submittedDate, setSubmittedDate] = useState<Date | undefined>(
    undefined
  );
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showColumnPanel, setShowColumnPanel] = useState(false);
  const columnRef = useRef<HTMLDivElement>(null);
  const [visibleColumns, setVisibleColumns] = useState({
    leaveType: true,
    duration: true,
    startDate: true,
    endDate: true,
    submitted: true,
  });

  const { userDetails } = useAuthStore();
  const { leaveTypes, getAllLeaveTypes } = useLeaveTypeStore();
  const {
    leaveApplications,
    loading,
    getSubordinateLeaveApplications,
    isHrOfficer,
    approveLeaveApplication: approveLeave,
    rejectLeaveApplication: rejectLeave,
    withdrawLeaveApplication,
  } = useSubordinateLeaveApplicationsStore();

  // Get unique employees from leave applications for filter dropdown
  const uniqueEmployees = useMemo(() => {
    const employeeMap = new Map<string, { id: string; name: string }>();
    leaveApplications.forEach((app) => {
      if (!employeeMap.has(app.employee_no)) {
        employeeMap.set(app.employee_no, {
          id: app.employee_no,
          name: app.employee_name,
        });
      }
    });
    return Array.from(employeeMap.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [leaveApplications]);

  // Get unique leave types from leave applications for filter dropdown
  const uniqueLeaveTypes = useMemo(() => {
    const leaveTypeMap = new Map<
      number,
      { id: number; name: string; code?: string }
    >();
    leaveApplications.forEach((app) => {
      if (!leaveTypeMap.has(app.leave_type_id)) {
        leaveTypeMap.set(app.leave_type_id, {
          id: app.leave_type_id,
          name: app.leave_type_name,
          code: app.leave_type_code,
        });
      }
    });
    return Array.from(leaveTypeMap.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [leaveApplications]);

  // Check if any filter is active (for showing reset button)
  const hasActiveFilters = useMemo(() => {
    return (
      statusFilter !== 'pending' ||
      employeeFilter !== 'all' ||
      leaveTypeFilter !== 'all' ||
      submittedDate !== undefined
    );
  }, [statusFilter, employeeFilter, leaveTypeFilter, submittedDate]);

  // Reset all filters to default
  const resetFilters = () => {
    setStatusFilter('pending');
    setEmployeeFilter('all');
    setLeaveTypeFilter('all');
    setSubmittedDate(undefined);
    setCurrentPage(1);
  };

  // Get selected employee name for display
  const selectedEmployeeName = useMemo(() => {
    if (employeeFilter === 'all') return 'All Employees';
    const employee = uniqueEmployees.find((e) => e.id === employeeFilter);
    return employee?.name || 'All Employees';
  }, [employeeFilter, uniqueEmployees]);

  const handleBack = () => {
    router.back();
  };

  const handleViewDetails = (request: LeaveApplication) => {
    setSelectedRequest(request);
    setIsDialogOpen(true);
    router.push(`/user/leave-approval?id=${request.id}`, { scroll: false });
  };

  const handleApproveClick = (request: LeaveApplication) => {
    setSelectedRequest(request);
    setIsApproveDialogOpen(true);
  };

  const handleRejectClick = (request: LeaveApplication) => {
    setSelectedRequest(request);
    setRejectionReason('');
    setIsRejectDialogOpen(true);
  };

  const handleEditClick = (request: LeaveApplication) => {
    setSelectedRequest(request);
    setSelectedLeaveTypeId(request.leave_type_id);
    setHrEditRemarks('');
    setIsEditDialogOpen(true);
  };

  const handleEditApprove = async () => {
    if (!selectedRequest || !selectedLeaveTypeId || !hrEditRemarks.trim()) {
      toast.error('Please select a leave type and provide remarks');
      return;
    }

    try {
      const response = await approveLeave(
        selectedRequest.id,
        approvalComments || 'Approved with HR edit',
        {
          leave_type_id: selectedLeaveTypeId,
          hr_edit_remarks: hrEditRemarks,
        }
      );

      if (response.ok) {
        toast.success('Success', {
          description: 'Leave request approved with changes',
        });
        setIsEditDialogOpen(false);
        setIsDialogOpen(false);
        setSelectedRequest(null);
        setSelectedLeaveTypeId(null);
        setHrEditRemarks('');
        setApprovalComments('');

        setTimeout(() => {
          setStatusFilter('all');
        }, 500);
      } else {
        toast.error(
          response.data?.message || 'Failed to approve leave application'
        );
      }
    } catch (error) {
      console.error('Error approving leave with edit:', error);
      toast.error('Failed to approve leave application');
    }
  };

  const handleApprove = async () => {
    if (!selectedRequest) return;

    try {
      const response = await approveLeave(selectedRequest.id, approvalComments);

      if (response.ok) {
        const approvalResult = response.data?.data?.approval_result;
        const message = response.data?.message;

        // Check if it's a tier approval (forwarded to next tier)
        if (
          approvalResult?.action === 'TIER_APPROVED' &&
          !approvalResult?.is_final
        ) {
          toast.success('Success', {
            description: message,
            duration: 5000,
          });
        } else {
          // Final approval or single-tier approval
          toast.success('Success', {
            description: message || 'Leave application approved successfully',
          });
        }

        setIsApproveDialogOpen(false);
        setSelectedRequest(null);
        setApprovalComments('');

        setTimeout(() => {
          setStatusFilter('all');
        }, 500);
      } else {
        toast.error(
          response.data?.message || 'Failed to approve leave application'
        );
      }
    } catch (error) {
      console.error('Error approving leave:', error);
      toast.error('Failed to approve leave application');
    }
  };

  const handleReject = async () => {
    if (!selectedRequest || !rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    try {
      const response = await rejectLeave(selectedRequest.id, rejectionReason);

      if (response.ok) {
        toast.success('Leave application rejected');
        setIsRejectDialogOpen(false);
        setSelectedRequest(null);
        setRejectionReason('');

        setTimeout(() => {
          setStatusFilter('all');
        }, 500);
      } else {
        toast.error(
          response.data?.message || 'Failed to reject leave application'
        );
      }
    } catch (error) {
      console.error('Error rejecting leave:', error);
      toast.error('Failed to reject leave application');
    }
  };

  const handleWithdrawLeave = async () => {
    if (!selectedRequest) {
      return;
    }

    if (!withdrawRemark.trim()) {
      toast.error('Please provide a remark for withdrawal');
      return;
    }

    setIsWithdrawing(true);
    try {
      const response = await withdrawLeaveApplication(
        selectedRequest.id,
        withdrawRemark
      );

      if (response.ok) {
        toast.success('Success', {
          description: 'Leave application withdrawn successfully',
        });
        // Refresh the leave applications
        if (userDetails?.employee_id) {
          await getSubordinateLeaveApplications(
            Number(userDetails.employee_id)
          );
        }
        setIsWithdrawDialogOpen(false);
        setIsDialogOpen(false);
        setWithdrawRemark('');
      } else {
        toast.error('Error', {
          description:
            response.data?.message || 'Failed to withdraw leave application',
        });
      }
    } catch {
      toast.error('Error', {
        description: 'An unexpected error occurred',
      });
    } finally {
      setIsWithdrawing(false);
    }
  };

  const handleOpenWithdrawDialog = () => {
    setIsWithdrawDialogOpen(true);
  };

  useEffect(() => {
    if (userDetails?.employee_id) {
      getSubordinateLeaveApplications(Number(userDetails.employee_id));
    }
  }, [userDetails?.employee_id, getSubordinateLeaveApplications]);

  useEffect(() => {
    getAllLeaveTypes();
  }, [getAllLeaveTypes]);

  useEffect(() => {
    const idParam = searchParams.get('id');
    if (idParam && leaveApplications.length > 0) {
      const applicationId = Number(idParam);
      const application = leaveApplications.find(
        (app) => app.id === applicationId
      );

      if (application) {
        setSelectedRequest(application);
        setIsDialogOpen(true);
      }
    }
  }, [searchParams, leaveApplications]);

  const filteredRequests = useMemo(() => {
    return leaveApplications.filter((request) => {
      // Status filter
      if (statusFilter !== 'all') {
        const statusCode = request.status_code?.toLowerCase();
        const filterLower = statusFilter.toLowerCase();

        // Treat PENDING_HR and PENDING_SUPERVISOR as 'pending' for filtering purposes
        if (filterLower === 'pending') {
          if (
            statusCode !== 'pending' &&
            statusCode !== 'pending_hr' &&
            statusCode !== 'pending_supervisor'
          ) {
            return false;
          }
        } else if (!request.status_name.toLowerCase().includes(filterLower)) {
          return false;
        }
      }

      // Employee filter
      if (employeeFilter !== 'all') {
        if (request.employee_no !== employeeFilter) {
          return false;
        }
      }

      // Leave type filter
      if (leaveTypeFilter !== 'all') {
        if (request.leave_type_id.toString() !== leaveTypeFilter) {
          return false;
        }
      }

      // Submitted date filter
      if (submittedDate) {
        const requestSubmittedDate = new Date(request.applied_at);
        requestSubmittedDate.setHours(0, 0, 0, 0);

        const filterDate = new Date(submittedDate);
        filterDate.setHours(0, 0, 0, 0);

        if (requestSubmittedDate.getTime() !== filterDate.getTime()) {
          return false;
        }
      }

      return true;
    });
  }, [statusFilter, employeeFilter, leaveTypeFilter, submittedDate, leaveApplications]);

  const sortedRequests = useMemo(() => {
    return [...filteredRequests].sort((a, b) => {
      const dateA = new Date(a.start_date).getTime();
      const dateB = new Date(b.start_date).getTime();
      return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });
  }, [filteredRequests, sortOrder]);

  const totalPages = Math.ceil(sortedRequests.length / rowsPerPage);
  const paginatedRequests = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return sortedRequests.slice(startIndex, startIndex + rowsPerPage);
  }, [sortedRequests, currentPage, rowsPerPage]);

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  const handleEmployeeFilterChange = (value: string) => {
    setEmployeeFilter(value);
    setEmployeeFilterOpen(false);
    setCurrentPage(1);
  };

  const handleLeaveTypeFilterChange = (value: string) => {
    setLeaveTypeFilter(value);
    setCurrentPage(1);
  };

  const getStatusBadge = (status: string, statusCode?: string) => {
    const statusLower = status.toLowerCase();
    const codeLower = statusCode?.toLowerCase() || '';

    // Handle Fully Approved (All Tiers)
    if (codeLower === 'fully_approved') {
      return (
        <Badge className="bg-green-100 text-green-800 hover:bg-green-100 flex items-center gap-1 w-fit">
          <CheckCircle2 className="h-3 w-3" />
          Fully Approved
        </Badge>
      );
    }

    // Handle other approved statuses
    if (
      statusLower === 'approved' ||
      statusLower.includes('fully approved') ||
      codeLower === 'approved'
    ) {
      return (
        <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 flex items-center gap-1 w-fit">
          <CheckCircle2 className="h-3 w-3" />
          Approved
        </Badge>
      );
    }

    // Handle PENDING_HR specifically
    if (codeLower === 'pending_hr') {
      return (
        <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 flex items-center gap-1 w-fit">
          <Clock className="h-3 w-3" />
          Pending HR Approval
        </Badge>
      );
    }

    // Handle PENDING_SUPERVISOR specifically
    if (codeLower === 'pending_supervisor') {
      return (
        <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 flex items-center gap-1 w-fit">
          <Clock className="h-3 w-3" />
          Pending Supervisor Approval
        </Badge>
      );
    }

    // Show other pending statuses as "Pending Approval"
    if (
      statusLower === 'pending' ||
      statusLower === 'pending approval' ||
      codeLower === 'pending' ||
      statusLower.includes('pending')
    ) {
      return (
        <Badge className="bg-slate-100 text-slate-800 hover:bg-slate-100 flex items-center gap-1 w-fit">
          <Clock className="h-3 w-3" />
          Pending Approval
        </Badge>
      );
    }

    if (statusLower === 'rejected') {
      return (
        <Badge className="bg-red-100 text-red-800 hover:bg-red-100 flex items-center gap-1 w-fit">
          <XCircle className="h-3 w-3" />
          Rejected
        </Badge>
      );
    }

    if (statusLower === 'withdrawn') {
      return (
        <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 flex items-center gap-1 w-fit">
          <XCircle className="h-3 w-3" />
          Withdrawn
        </Badge>
      );
    }

    return <Badge className="bg-gray-100 text-gray-700">{status}</Badge>;
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Leave Approvals</h1>
        <p className="text-sm text-slate-600 mt-1">
          Review and manage leave requests
        </p>
      </div>

      {/* Main Content */}
      <div>
        <div className="space-y-4">
          {/* Filter Section - Enhanced UI */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-4">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Filters</span>
                {hasActiveFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={resetFilters}
                    className="ml-auto text-muted-foreground hover:text-foreground"
                  >
                    <RotateCcw className="h-4 w-4 mr-1" />
                    Reset Filters
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Status Filter */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">
                    Status
                  </Label>
                  <Select
                    value={statusFilter}
                    onValueChange={handleStatusFilterChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                      <SelectItem value="withdrawn">Withdrawn</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Employee Filter - Searchable Combobox */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">
                    Employee
                  </Label>
                  <Popover open={employeeFilterOpen} onOpenChange={setEmployeeFilterOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={employeeFilterOpen}
                        className="w-full justify-between font-normal"
                      >
                        <span className="truncate">{selectedEmployeeName}</span>
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[280px] p-0" align="start">
                      <Command>
                        <CommandInput placeholder="Search employee..." />
                        <CommandList>
                          <CommandEmpty>No employee found.</CommandEmpty>
                          <CommandGroup>
                            <CommandItem
                              value="all"
                              onSelect={() => handleEmployeeFilterChange('all')}
                            >
                              <Check
                                className={cn(
                                  'mr-2 h-4 w-4',
                                  employeeFilter === 'all' ? 'opacity-100' : 'opacity-0'
                                )}
                              />
                              All Employees
                            </CommandItem>
                            {uniqueEmployees.map((employee) => (
                              <CommandItem
                                key={employee.id}
                                value={employee.name}
                                onSelect={() => handleEmployeeFilterChange(employee.id)}
                              >
                                <Check
                                  className={cn(
                                    'mr-2 h-4 w-4',
                                    employeeFilter === employee.id ? 'opacity-100' : 'opacity-0'
                                  )}
                                />
                                <div className="flex flex-col">
                                  <span>{employee.name}</span>
                                  <span className="text-xs text-muted-foreground">
                                    {employee.id}
                                  </span>
                                </div>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Leave Type Filter */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">
                    Leave Type
                  </Label>
                  <Select
                    value={leaveTypeFilter}
                    onValueChange={handleLeaveTypeFilterChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All Leave Types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Leave Types</SelectItem>
                      {uniqueLeaveTypes.map((leaveType) => (
                        <SelectItem
                          key={leaveType.id}
                          value={leaveType.id.toString()}
                        >
                          {leaveType.name}
                          {leaveType.code && (
                            <span className="text-muted-foreground ml-1">
                              ({leaveType.code})
                            </span>
                          )}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Submitted Date Filter */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">
                    Submitted On
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          'w-full justify-start text-left font-normal',
                          !submittedDate && 'text-muted-foreground'
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {submittedDate
                          ? format(submittedDate, 'dd MMM yyyy')
                          : 'Select date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-auto p-0"
                      align="start"
                      side="top"
                      sideOffset={4}
                    >
                      <CalendarComponent
                        mode="single"
                        selected={submittedDate}
                        onSelect={setSubmittedDate}
                        initialFocus
                        className="w-[320px]"
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              {/* Active Filters Summary */}
              {hasActiveFilters && (
                <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t">
                  <span className="text-xs text-muted-foreground">
                    Active filters:
                  </span>
                  {statusFilter !== 'pending' && (
                    <Badge variant="secondary" className="text-xs">
                      Status: {statusFilter === 'all' ? 'All' : statusFilter}
                      <button
                        onClick={() => setStatusFilter('pending')}
                        className="ml-1 hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {employeeFilter !== 'all' && (
                    <Badge variant="secondary" className="text-xs">
                      Employee:{' '}
                      {uniqueEmployees.find((e) => e.id === employeeFilter)
                        ?.name || employeeFilter}
                      <button
                        onClick={() => setEmployeeFilter('all')}
                        className="ml-1 hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {leaveTypeFilter !== 'all' && (
                    <Badge variant="secondary" className="text-xs">
                      Leave Type:{' '}
                      {uniqueLeaveTypes.find(
                        (lt) => lt.id.toString() === leaveTypeFilter
                      )?.name || leaveTypeFilter}
                      <button
                        onClick={() => setLeaveTypeFilter('all')}
                        className="ml-1 hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {submittedDate && (
                    <Badge variant="secondary" className="text-xs">
                      Date: {format(submittedDate, 'dd MMM yyyy')}
                      <button
                        onClick={() => setSubmittedDate(undefined)}
                        className="ml-1 hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Table Section with Sticky Header */}
          <div className="border rounded-lg overflow-hidden space-y-0" style={{ overflow: 'clip' }}>
            {/* Sticky Pagination & Column Settings Header */}
            <div className="sticky top-14 z-20 bg-white border-b border-slate-200">
              <div className="flex items-center justify-between px-6 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-600 font-medium">
                    {sortedRequests.length === 0
                      ? '0 items'
                      : `${(currentPage - 1) * rowsPerPage + 1}–${Math.min(
                          currentPage * rowsPerPage,
                          sortedRequests.length
                        )} of ${sortedRequests.length}`}
                  </span>
                  <select
                    value={rowsPerPage}
                    onChange={(e) => {
                      setRowsPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="px-2 py-1 h-8 text-xs font-medium border border-slate-200 rounded text-slate-600 bg-white hover:bg-slate-50 transition-colors"
                  >
                    <option value={10}>10 per page</option>
                    <option value={30}>30 per page</option>
                    <option value={50}>50 per page</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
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
                      <div className="absolute right-0 top-full mt-2 w-48 rounded-lg border border-slate-200 bg-white shadow-lg z-50">
                        <div className="border-b border-slate-200 px-4 py-3">
                          <p className="text-xs font-semibold text-slate-700">Visible Columns</p>
                        </div>
                        <div className="space-y-2 px-4 py-3">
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
                                {column
                                  .replace(/([A-Z])/g, ' $1')
                                  .trim()}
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
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Status</TableHead>
                  {visibleColumns.leaveType && (
                    <TableHead>Leave Type</TableHead>
                  )}
                  {visibleColumns.duration && (
                    <TableHead>Total Days</TableHead>
                  )}
                  {visibleColumns.duration && (
                    <TableHead>Duration</TableHead>
                  )}
                  {visibleColumns.startDate && (
                    <TableHead>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2 hover:bg-transparent"
                        onClick={() =>
                          setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
                        }
                      >
                        Start Date
                        <ArrowUpDown className="ml-2 h-3 w-3" />
                      </Button>
                    </TableHead>
                  )}
                  {visibleColumns.endDate && (
                    <TableHead>End Date</TableHead>
                  )}
                  {visibleColumns.submitted && (
                    <TableHead>Submitted</TableHead>
                  )}
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell
                      colSpan={
                        Object.values(visibleColumns).filter(v => v).length + 3
                      }
                      className="text-center py-12"
                    >
                      <p className="text-muted-foreground">
                        Loading leave applications...
                      </p>
                    </TableCell>
                  </TableRow>
                ) : paginatedRequests.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={
                        Object.values(visibleColumns).filter(v => v).length + 3
                      }
                      className="text-center py-12"
                    >
                      <FileText className="h-12 w-12 mx-auto mb-4 opacity-50 text-muted-foreground" />
                      <p className="text-muted-foreground">
                        No leave applications found
                      </p>
                      <p className="text-sm text-muted-foreground mt-2">
                        {hasActiveFilters
                          ? 'Try adjusting your filters to see more results'
                          : 'Leave requests requiring your approval will appear here'}
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">
                        {request.employee_name}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(
                          request.status_name,
                          request.status_code
                        )}
                      </TableCell>
                      {visibleColumns.leaveType && (
                        <TableCell>{request.leave_type_name}</TableCell>
                      )}
                      {visibleColumns.duration && (
                        <TableCell>{request.total_days} Days </TableCell>
                      )}
                      {visibleColumns.duration && (
                        <TableCell>{formatDayType(request.days[0]?.day_type)}</TableCell>
                      )}
                      {visibleColumns.startDate && (
                        <TableCell>{formatDate(request.start_date)}</TableCell>
                      )}
                      {visibleColumns.endDate && (
                        <TableCell>{formatDate(request.end_date)}</TableCell>
                      )}
                      {visibleColumns.submitted && (
                        <TableCell>{formatDate(request.applied_at)}</TableCell>
                      )}
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewDetails(request)}
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                          {/* Withdraw button for HR on fully approved leaves */}
                          {isHrOfficer &&
                            request.status_code?.toLowerCase() ===
                              'fully_approved' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedRequest(request);
                                  setWithdrawRemark('');
                                  setIsWithdrawDialogOpen(true);
                                }}
                                className="text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                              >
                                <Trash2 className="h-4 w-4 mr-1" />
                                Withdraw
                              </Button>
                            )}
                          {(() => {
                            const isPending =
                              request.status_code?.toLowerCase() ===
                                'pending' ||
                              request.status_code?.toLowerCase() ===
                                'pending_hr' ||
                              request.status_code?.toLowerCase() ===
                                'pending_supervisor';

                            const isUserNextApprover =
                              request.approval_details?.next_approvers?.some(
                                (approver) =>
                                  approver.approver_id ===
                                  Number(userDetails?.employee_id)
                              );

                            return isPending && isUserNextApprover ? (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleApproveClick(request)}
                                  className="text-green-600 hover:text-green-700 hover:bg-green-50"
                                >
                                  <Check className="h-4 w-4 mr-1" />
                                  Approve
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRejectClick(request)}
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                >
                                  <X className="h-4 w-4 mr-1" />
                                  Reject
                                </Button>
                              </>
                            ) : null;
                          })()}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      {/* View Details Dialog */}
      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            router.push('/user/leave-approval', { scroll: false });
          }
        }}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Leave Request Details
              {selectedRequest &&
                getStatusBadge(
                  selectedRequest.status_name,
                  selectedRequest.status_code
                )}
            </DialogTitle>
            <DialogDescription>
              Complete information about this leave request
            </DialogDescription>
          </DialogHeader>
          {isHrOfficer &&
            selectedRequest &&
            !selectedRequest.status_code?.toLowerCase().includes('approved') &&
            selectedRequest.status_code?.toLowerCase() !==
              'pending_supervisor' && (
              <div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    selectedRequest && handleEditClick(selectedRequest)
                  }
                >
                  <PencilIcon className="h-4 w-4 mr-2" />
                  Edit Leave Request
                </Button>
              </div>
            )}
          {selectedRequest && (
            <div className="space-y-6 py-4">
              {/* Employee Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Employee
                  </label>
                  <p className="text-base font-semibold mt-1">
                    {selectedRequest.employee_name}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Employee No
                  </label>
                  <p className="text-base mt-1">
                    {selectedRequest.employee_no}
                  </p>
                </div>
              </div>

              {/* Leave Type and Duration */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Leave Type
                  </label>
                  <p className="text-base font-semibold mt-1">
                    {selectedRequest.leave_type_name}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Duration
                  </label>
                  <p className="text-base font-semibold mt-1">
                    {selectedRequest.total_days}{' '}
                    {Number(selectedRequest.total_days) === 1 ? 'day' : 'days'}
                  </p>
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Start Date
                  </label>
                  <p className="text-base mt-1">
                    {formatDateLong(selectedRequest.start_date)}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    End Date
                  </label>
                  <p className="text-base mt-1">
                    {formatDateLong(selectedRequest.end_date)}
                  </p>
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Reason
                </label>
                <p className="text-base mt-1 bg-gray-50 p-3 rounded-md border">
                  {selectedRequest.leave_reason}
                </p>
              </div>

              {/* Attachment */}
              {selectedRequest.attachment_url && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-1 mb-2">
                    <FileText className="h-4 w-4" />
                    Attachment
                  </label>
                  <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="bg-blue-100 p-2 rounded">
                          <FileText className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-blue-900">
                            Supporting Document
                          </p>
                          <p className="text-xs text-blue-700">
                            Click to view or download
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          selectedRequest.attachment_url &&
                          window.open(selectedRequest.attachment_url, '_blank')
                        }
                        className="bg-white hover:bg-blue-50 border-blue-200"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        View/Download
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Leave Address */}
              {selectedRequest.leave_address && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Leave Address
                  </label>
                  <p className="text-base mt-1 bg-gray-50 p-3 rounded-md border">
                    {selectedRequest.leave_address}
                  </p>
                </div>
              )}

              {/* Backup Person */}
              {selectedRequest.backup_person_name && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <User className="h-4 w-4" />
                    Backup Person
                  </label>
                  <p className="text-base mt-1">
                    {selectedRequest.backup_person_name}
                  </p>
                </div>
              )}

              {/* Timeline & Approval Progress */}
              <div className="border-t pt-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold">Approval Timeline</h3>
                </div>

                <div className="space-y-4">
                  {/* Request Submitted */}
                  <div className="flex items-start gap-3">
                    <div className="bg-blue-100 p-2 rounded-full">
                      <FileText className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Request Submitted</p>
                      <p className="text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">
                          Date:
                        </span>{' '}
                        {formatDateLong(selectedRequest.applied_at)}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        <span className="font-medium text-foreground">
                          Submitted by:
                        </span>{' '}
                        {selectedRequest.employee_name}
                      </p>
                    </div>
                  </div>

                  {/* Approval History */}
                  {selectedRequest.approval_details?.approval_history &&
                    selectedRequest.approval_details.approval_history.length >
                      0 && (
                      <>
                        {selectedRequest.approval_details.approval_history.map(
                          (history, index: number) => {
                            const tierLevel = history.tier_level;
                            const isApproved = history.action === 'APPROVED';
                            const levelLabel =
                              tierLevel === 1
                                ? 'First-Level'
                                : tierLevel === 2
                                ? 'Second-Level'
                                : tierLevel === 3
                                ? 'Third-Level'
                                : `${tierLevel}th-Level`;
                            const ordinal =
                              tierLevel === 1
                                ? '1st'
                                : tierLevel === 2
                                ? '2nd'
                                : tierLevel === 3
                                ? '3rd'
                                : `${tierLevel}th`;

                            return (
                              <div
                                key={index}
                                className="flex items-start gap-3"
                              >
                                <div
                                  className={`p-2 rounded-full ${
                                    isApproved ? 'bg-green-100' : 'bg-red-100'
                                  }`}
                                >
                                  {isApproved ? (
                                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                                  ) : (
                                    <XCircle className="h-4 w-4 text-red-600" />
                                  )}
                                </div>
                                <div className="flex-1">
                                  <p className="text-sm font-medium">
                                    {levelLabel} Approval ({ordinal} Approver)
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    <span className="font-medium text-foreground">
                                      Status:
                                    </span>{' '}
                                    <span
                                      className={
                                        isApproved
                                          ? 'text-green-600 font-medium'
                                          : 'text-red-600 font-medium'
                                      }
                                    >
                                      {isApproved ? 'Approved' : 'Rejected'}
                                    </span>
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    <span className="font-medium text-foreground">
                                      {isApproved
                                        ? 'Approved by:'
                                        : 'Rejected by:'}
                                    </span>{' '}
                                    {history.approver_name}
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    <span className="font-medium text-foreground">
                                      Date:
                                    </span>{' '}
                                    {formatDateLong(history.action_at)}
                                  </p>
                                  {history.comments && (
                                    <div className="mt-2 p-2 bg-gray-50 rounded text-xs border">
                                      <p className="font-medium text-gray-700">
                                        Comments:
                                      </p>
                                      <p className="text-gray-600">
                                        {history.comments}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          }
                        )}
                      </>
                    )}

                  {/* Next Approvers - Only show for pending statuses */}
                  {selectedRequest.approval_details?.next_approvers &&
                    selectedRequest.approval_details.next_approvers.length >
                      0 &&
                    !selectedRequest.approval_details.is_rejected &&
                    !selectedRequest.approval_details.is_fully_approved &&
                    selectedRequest.status_code !== 'WITHDRAWN' && (
                      <>
                        {selectedRequest.approval_details.next_approvers.map(
                          (approver, index: number) => {
                            const tierLevel = approver.tier_level;
                            const levelLabel =
                              tierLevel === 1
                                ? 'First-Level'
                                : tierLevel === 2
                                ? 'Second-Level'
                                : tierLevel === 3
                                ? 'Third-Level'
                                : `${tierLevel}th-Level`;
                            const ordinal =
                              tierLevel === 1
                                ? '1st'
                                : tierLevel === 2
                                ? '2nd'
                                : tierLevel === 3
                                ? '3rd'
                                : `${tierLevel}th`;

                            return (
                              <div
                                key={index}
                                className="flex items-start gap-3"
                              >
                                <div className="bg-amber-100 p-2 rounded-full">
                                  <Clock className="h-4 w-4 text-amber-600" />
                                </div>
                                <div className="flex-1">
                                  <p className="text-sm font-medium">
                                    {levelLabel} Approval ({ordinal} Approver)
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    <span className="font-medium text-foreground">
                                      Status:
                                    </span>{' '}
                                    <span className="text-amber-600 font-medium">
                                      Pending
                                    </span>
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    <span className="font-medium text-foreground">
                                      Awaiting approval from:
                                    </span>{' '}
                                    {approver.approver_name}
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    <span className="font-medium text-foreground">
                                      Email:
                                    </span>{' '}
                                    {approver.approver_email}
                                  </p>
                                </div>
                              </div>
                            );
                          }
                        )}
                      </>
                    )}
                </div>
              </div>

              {/* Rejection Reason */}
              {selectedRequest.rejection_reason && (
                <div className="border-t pt-4">
                  <label className="text-sm font-medium text-muted-foreground">
                    Rejection Reason
                  </label>
                  <div className="mt-2 p-4 rounded-md border-l-4 bg-red-50 border-red-500">
                    <p className="text-sm">
                      {selectedRequest.rejection_reason}
                    </p>
                  </div>
                </div>
              )}

              {/* Leave Days Breakdown */}
              {selectedRequest.days && selectedRequest.days.length > 0 && (
                <div className="border-t pt-4">
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">
                    Leave Days Breakdown
                  </label>
                  <div className="space-y-2">
                    {selectedRequest.days.map(
                      (day: LeaveApplicationDay, index: number) => (
                        <div
                          key={`${day.id}-${index}`}
                          className="flex items-center justify-between text-sm p-2 bg-gray-50 rounded"
                        >
                          <span>{formatDate(day.leave_date)}</span>
                          <Badge variant="outline" className="text-xs">
                            {day.day_type === 'full_day'
                              ? 'Full Day'
                              : day.day_type === 'half_day_am'
                              ? 'Half Day A.M.'
                              : 'Half Day P.M.'}
                          </Badge>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              {(() => {
                // Check if user can approve/reject
                const isPending =
                  selectedRequest.status_code?.toLowerCase() === 'pending' ||
                  selectedRequest.status_code?.toLowerCase() === 'pending_hr' ||
                  selectedRequest.status_code?.toLowerCase() ===
                    'pending_supervisor';

                const hasNextApprovers =
                  selectedRequest.approval_details?.next_approvers &&
                  selectedRequest.approval_details.next_approvers.length > 0;

                // Check if current user is one of the next approvers
                const isCurrentUserNextApprover =
                  hasNextApprovers &&
                  selectedRequest.approval_details.next_approvers.some(
                    (approver) =>
                      approver.approver_id === Number(userDetails?.employee_id)
                  );

                const canApprove =
                  isPending && hasNextApprovers && isCurrentUserNextApprover;

                // Check if HR can withdraw fully approved leave
                const canWithdraw =
                  isHrOfficer &&
                  selectedRequest.status_code?.toLowerCase() ===
                    'fully_approved';

                return canApprove ? (
                  <div className="flex items-center justify-end gap-2 border-t pt-4">
                    <Button
                      variant="outline"
                      onClick={() => setIsDialogOpen(false)}
                    >
                      Close
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsDialogOpen(false);
                        handleRejectClick(selectedRequest);
                      }}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Reject
                    </Button>
                    <Button
                      onClick={() => {
                        setIsDialogOpen(false);
                        handleApproveClick(selectedRequest);
                      }}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Approve
                    </Button>
                  </div>
                ) : canWithdraw ? (
                  <div className="flex items-center justify-end gap-2 border-t pt-4">
                    <Button
                      variant="outline"
                      onClick={() => setIsDialogOpen(false)}
                    >
                      Close
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setWithdrawRemark('');
                        setIsWithdrawDialogOpen(true);
                      }}
                      className="text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Withdraw
                    </Button>
                  </div>
                ) : null;
              })()}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Approve Confirmation Dialog */}
      <Dialog open={isApproveDialogOpen} onOpenChange={setIsApproveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Leave Request</DialogTitle>
            <DialogDescription>
              Are you sure you want to approve this leave request for{' '}
              {selectedRequest?.employee_name}?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Card>
              <CardContent className="pt-6 space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Leave Type:
                  </span>
                  <span className="font-medium">
                    {selectedRequest?.leave_type_name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Duration:
                  </span>
                  <span className="font-medium">
                    {selectedRequest?.total_days} days
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Period:</span>
                  <span className="font-medium">
                    {selectedRequest && formatDate(selectedRequest.start_date)}{' '}
                    - {selectedRequest && formatDate(selectedRequest.end_date)}
                  </span>
                </div>
              </CardContent>
            </Card>
            <div className="space-y-2">
              <Label htmlFor="approval-comments">Comments (Optional)</Label>
              <Textarea
                id="approval-comments"
                placeholder="Add any comments for the approval..."
                value={approvalComments}
                onChange={(e) => setApprovalComments(e.target.value)}
                rows={3}
                className="resize-none"
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsApproveDialogOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleApprove}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? 'Approving...' : 'Confirm Approval'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Leave Request</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this leave request from{' '}
              {selectedRequest?.employee_name}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Card>
              <CardContent className="pt-6 space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Leave Type:
                  </span>
                  <span className="font-medium">
                    {selectedRequest?.leave_type_name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Duration:
                  </span>
                  <span className="font-medium">
                    {selectedRequest?.total_days} days
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Period:</span>
                  <span className="font-medium">
                    {selectedRequest && formatDate(selectedRequest.start_date)}{' '}
                    - {selectedRequest && formatDate(selectedRequest.end_date)}
                  </span>
                </div>
              </CardContent>
            </Card>
            <div className="space-y-2">
              <Label htmlFor="rejection-reason">Rejection Reason *</Label>
              <Textarea
                id="rejection-reason"
                placeholder="Please explain why this leave request is being rejected..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={4}
                className="resize-none"
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsRejectDialogOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleReject}
              disabled={loading || !rejectionReason.trim()}
              className="bg-red-600 hover:bg-red-700"
            >
              {loading ? 'Rejecting...' : 'Confirm Rejection'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Leave Request Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Leave Request</DialogTitle>
            <DialogDescription>
              Change the leave type and provide remarks for{' '}
              {selectedRequest?.employee_name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Card>
              <CardContent className="pt-6 space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Current Leave Type:
                  </span>
                  <span className="font-medium">
                    {selectedRequest?.leave_type_name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Duration:
                  </span>
                  <span className="font-medium">
                    {selectedRequest?.total_days} days
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Period:</span>
                  <span className="font-medium">
                    {selectedRequest && formatDate(selectedRequest.start_date)}{' '}
                    - {selectedRequest && formatDate(selectedRequest.end_date)}
                  </span>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-2">
              <Label htmlFor="leave-type-select">New Leave Type *</Label>
              <Select
                value={selectedLeaveTypeId?.toString()}
                onValueChange={(value) => setSelectedLeaveTypeId(Number(value))}
              >
                <SelectTrigger id="leave-type-select">
                  <SelectValue placeholder="Select leave type" />
                </SelectTrigger>
                <SelectContent>
                  {leaveTypes
                    .filter((lt) => lt.is_active)
                    .map((leaveType) => (
                      <SelectItem
                        key={leaveType.id}
                        value={leaveType.id.toString()}
                      >
                        {leaveType.description}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="hr-edit-remarks">HR Edit Remarks *</Label>
              <Textarea
                id="hr-edit-remarks"
                placeholder="Explain why the leave type is being changed..."
                value={hrEditRemarks}
                onChange={(e) => setHrEditRemarks(e.target.value)}
                rows={4}
                className="resize-none"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-approval-comments">
                Approval Comments (Optional)
              </Label>
              <Textarea
                id="edit-approval-comments"
                placeholder="Add any additional comments..."
                value={approvalComments}
                onChange={(e) => setApprovalComments(e.target.value)}
                rows={2}
                className="resize-none"
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleEditApprove}
              disabled={
                loading || !selectedLeaveTypeId || !hrEditRemarks.trim()
              }
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? 'Approving...' : 'Approve with Changes'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Withdraw Confirmation Dialog */}
      <AlertDialog
        open={isWithdrawDialogOpen}
        onOpenChange={(open) => {
          setIsWithdrawDialogOpen(open);
          if (!open) {
            setWithdrawRemark('');
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Withdraw Leave Application</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to withdraw this leave application? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {selectedRequest && (
            <div className="space-y-4 py-4">
              <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Employee:
                  </span>
                  <span className="text-sm font-medium">
                    {selectedRequest.employee_name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Leave Type:
                  </span>
                  <span className="text-sm font-medium">
                    {selectedRequest.leave_type_name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Duration:
                  </span>
                  <span className="text-sm font-medium">
                    {selectedRequest.total_days}{' '}
                    {Number(selectedRequest.total_days) === 1 ? 'day' : 'days'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Period:</span>
                  <span className="text-sm font-medium">
                    {formatDate(selectedRequest.start_date)} -{' '}
                    {formatDate(selectedRequest.end_date)}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="withdraw-remark">Withdrawal Remark *</Label>
                <Textarea
                  id="withdraw-remark"
                  placeholder="Please provide a reason for withdrawing this leave application..."
                  value={withdrawRemark}
                  onChange={(e) => setWithdrawRemark(e.target.value)}
                  rows={4}
                  className="resize-none"
                />
              </div>
            </div>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isWithdrawing}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleWithdrawLeave}
              disabled={isWithdrawing || !withdrawRemark.trim()}
              className="bg-orange-600 hover:bg-orange-700"
            >
              {isWithdrawing ? 'Withdrawing...' : 'Withdraw Leave'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}