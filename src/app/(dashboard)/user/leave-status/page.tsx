'use client';
import { useState, useMemo, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  Download,
  Trash2,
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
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
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import useAuthStore from '@/lib/stores/global/user';
import { useLeaveApplicationStore } from '@/lib/stores/hr/leave-applications';
import type { LeaveApplication } from '@/lib/stores/hr/leave-applications';
import { useSubordinateLeaveApplicationsStore } from '@/lib/stores/leave-approval/subordinate-leave-applications-store';
import type { LeaveApplicationDay } from '@/services/api/leave-applications';
import { formatDateTime } from '@/components/utils/formatDateTime';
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

export default function LeaveStatusPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedRequest, setSelectedRequest] =
    useState<LeaveApplication | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [rowsPerPage, setRowsPerPage] = useState(30);
  const [submittedDate, setSubmittedDate] = useState<Date | undefined>(
    undefined
  );
  const [submittedSortOrder, setSubmittedSortOrder] = useState<'asc' | 'desc'>(
    'desc'
  );

  const [activeTab, setActiveTab] = useState('status');
  const [showColumnPanel, setShowColumnPanel] = useState(false);
  const columnRef = useRef<HTMLDivElement>(null);
  const [visibleColumns, setVisibleColumns] = useState({
    leaveType: true,
    duration: true,
    startDate: true,
    endDate: true,
    submitted: true,
  });
  const { getEmployeeCompleteProfile, completeProfile } = useEmployeeStore();
  const { userDetails } = useAuthStore();
  const { leaveApplications, getEmployeeLeaveApplications } =
    useLeaveApplicationStore();
  const { withdrawLeaveApplication } = useSubordinateLeaveApplicationsStore();

  const handleBack = () => {
    router.back();
  };

  const handleViewDetails = (request: LeaveApplication) => {
    setSelectedRequest(request);
    setIsDialogOpen(true);
    router.push(`/user/leave-status?id=${request.id}`, { scroll: false });
  };

  const scrollToTab = (tab: string) => {
    setActiveTab(tab);
  };

  useEffect(() => {
    if (userDetails?.employee_id) {
      getEmployeeCompleteProfile(Number(userDetails.employee_id));
      getEmployeeLeaveApplications(Number(userDetails.employee_id));
    }
  }, [
    userDetails?.employee_id,
    getEmployeeCompleteProfile,
    getEmployeeLeaveApplications,
  ]);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) {
      const tabMap: Record<string, string> = {
        status: 'status',
        'leave-status': 'status',
        entitlement: 'entitlement',
        'leave-entitlement': 'entitlement',
        balance: 'balance',
        'leave-balance': 'balance',
      };
      const mappedTab = tabMap[tabParam];
      if (mappedTab) {
        setActiveTab(mappedTab);
      }
    }

    const idParam = searchParams.get('id');
    if (idParam && leaveApplications.length > 0) {
      const requestId = parseInt(idParam);
      const foundRequest = leaveApplications.find(
        (app) => app.id === requestId
      );
      if (foundRequest) {
        setSelectedRequest(foundRequest);
        setIsDialogOpen(true);
      }
    }
  }, [searchParams, leaveApplications]);

  const filteredRequests = useMemo(() => {
    return leaveApplications.filter((request) => {
      if (statusFilter !== 'all') {
        const statusCode = request.status_code?.toLowerCase();
        const filterLower = statusFilter.toLowerCase();

        if (filterLower === 'pending') {
          if (statusCode !== 'pending_supervisor' && statusCode !== 'pending_hr') {
            return false;
          }
        }
        else if (filterLower === 'approved') {
          if (statusCode !== 'fully_approved') {
            return false;
          }
        }
        else if (filterLower === 'rejected') {
          if (statusCode !== 'rejected') {
            return false;
          }
        }
        else if (statusCode !== filterLower) {
          return false;
        }
      }

      if (submittedDate) {
        const requestDate = new Date(request.created_at);
        const filterDate = new Date(submittedDate);

        const requestLocal = requestDate.toLocaleDateString('en-CA');
        const filterLocal = filterDate.toLocaleDateString('en-CA');

        if (requestLocal !== filterLocal) {
          return false;
        }
      }

      return true;
    });
  }, [statusFilter, submittedDate, leaveApplications]);

  const sortedRequests = useMemo(() => {
    return [...filteredRequests].sort((a, b) => {
      const dateA = new Date(a.applied_at).getTime();
      const dateB = new Date(b.applied_at).getTime();
      return submittedSortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });
  }, [filteredRequests, submittedSortOrder]);

  const totalPages = Math.ceil(sortedRequests.length / rowsPerPage);
  const paginatedRequests = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return sortedRequests.slice(startIndex, startIndex + rowsPerPage);
  }, [sortedRequests, currentPage, rowsPerPage]);

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  const getStatusBadge = (status: string, statusCode?: string) => {
    const statusLower = status.toLowerCase();
    const codeLower = statusCode?.toLowerCase() || '';

    if (codeLower === 'fully_approved') {
      return (
        <Badge className="bg-green-100 text-green-800 hover:bg-green-100 flex items-center gap-1 w-fit">
          <CheckCircle2 className="h-3 w-3" />
          Fully Approved
        </Badge>
      );
    }

    if (
      statusLower.toLowerCase() === 'approved' ||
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

    if (codeLower === 'pending_hr') {
      return (
        <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 flex items-center gap-1 w-fit">
          <Clock className="h-3 w-3" />
          Pending HR Approval
        </Badge>
      );
    }

    if (codeLower === 'pending_supervisor') {
      return (
        <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 flex items-center gap-1 w-fit">
          <Clock className="h-3 w-3" />
          Pending Supervisor Approval
        </Badge>
      );
    }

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

  const handleCancelLeave = async () => {
    if (!selectedRequest) {
      return;
    }

    setIsCancelling(true);
    try {
      const response = await withdrawLeaveApplication(selectedRequest.id, 'Withdrawn by employee');

      if (response.ok) {
        toast.success('Success', {
          description: 'Leave application withdrawn successfully',
        });
        if (userDetails?.employee_id) {
          await getEmployeeLeaveApplications(Number(userDetails.employee_id));
        }
        setIsCancelDialogOpen(false);
        setIsDialogOpen(false);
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
      setIsCancelling(false);
    }
  };

  const handleOpenCancelDialog = () => {
    setIsCancelDialogOpen(true);
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Leave Status</h1>
        <p className="text-sm text-slate-600 mt-1">
          Track your leave applications and view details
        </p>
      </div>

      {/* Main Content with Sticky Tabs */}
      <div className="border border-slate-200 bg-white rounded-lg overflow-clip">
        {/* Sticky Tabs Navigation */}
        <div className="sticky top-14 z-20 flex border-b border-slate-200 bg-white">
          {['status', 'entitlement', 'balance'].map((tab) => (
            <button
              key={tab}
              onClick={() => scrollToTab(tab)}
              className={cn(
                'px-6 py-4 text-sm font-medium transition-colors border-b-2',
                activeTab === tab
                  ? 'text-blue-600 border-blue-600'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              )}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Leave Status Section */}
        {activeTab === 'status' && (
          <div className="space-y-0" style={{ overflow: 'clip' }}>
            {/* Sticky Header Container */}
            <div className="sticky top-14 z-20 bg-white">
              {/* Status Filter Bar */}
              <div className="flex items-center gap-6 border-b border-slate-200 px-6 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-600">
                    Filter by status:
                  </span>
                  <Select
                    value={statusFilter}
                    onValueChange={handleStatusFilterChange}
                  >
                    <SelectTrigger className="w-[140px] h-8 text-xs">
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                      <SelectItem value="withdrawn">Withdrawn</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-600">
                    Submitted on:
                  </span>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          'h-8 text-xs justify-start',
                          !submittedDate && 'text-muted-foreground'
                        )}
                      >
                        <CalendarIcon className="mr-2 h-3 w-3" />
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

                {submittedDate && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 px-2 text-xs"
                    onClick={() => setSubmittedDate(undefined)}
                  >
                    Clear
                  </Button>
                )}
              </div>

              {/* Pagination and Controls Bar */}
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-3">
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
            <div className="border-b border-slate-200 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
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
                      <TableHead>Start Date</TableHead>
                    )}
                    {visibleColumns.endDate && (
                      <TableHead>End Date</TableHead>
                    )}
                    {visibleColumns.submitted && (
                      <TableHead>
                        <button
                          onClick={() =>
                            setSubmittedSortOrder(
                              submittedSortOrder === 'asc' ? 'desc' : 'asc'
                            )
                          }
                          className="flex items-center gap-1 hover:text-slate-900"
                        >
                          Submitted
                          <ArrowUpDown className="h-3 w-3" />
                        </button>
                      </TableHead>
                    )}
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedRequests.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={
                          Object.values(visibleColumns).filter(v => v)
                            .length + 2
                        }
                        className="text-center py-12"
                      >
                        <FileText className="h-12 w-12 mx-auto mb-4 opacity-50 text-muted-foreground" />
                        <p className="text-muted-foreground">
                          No leave requests found
                        </p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedRequests.map((request) => (
                      <TableRow key={request.id}>
                        <TableCell>
                          {getStatusBadge(
                            request.status_name,
                            request.status_code
                          )}
                        </TableCell>
                        {visibleColumns.leaveType && (
                          <TableCell className="font-medium">
                            {request.leave_type_name}
                          </TableCell>
                        )}
                        {visibleColumns.duration && (
                          <TableCell className="font-medium">
                            {request.total_days} Days 
                          </TableCell>
                        )}
                        {visibleColumns.duration && (
                          <TableCell className="font-medium">
                            {formatDayType(request.days?.[0]?.day_type)}
                          </TableCell>
                        )}
                        {visibleColumns.startDate && (
                          <TableCell>
                            {formatDate(request.start_date)}
                          </TableCell>
                        )}
                        {visibleColumns.endDate && (
                          <TableCell>
                            {formatDate(request.end_date)}
                          </TableCell>
                        )}
                        {visibleColumns.submitted && (
                          <TableCell>
                            {formatDateTime(request.applied_at)}
                          </TableCell>
                        )}
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewDetails(request)}
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            More
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* Leave Entitlement Section */}
        {activeTab === 'entitlement' && (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Leave Entitlement</h2>
                {completeProfile?.leaveEntitlements &&
                  completeProfile.leaveEntitlements.length > 0 &&
                  completeProfile.leaveEntitlements[0]?.year && (
                    <p className="text-sm font-semibold mt-1">
                      Year: {completeProfile.leaveEntitlements[0].year}
                    </p>
                  )}
              </div>
            </div>

            {completeProfile?.leaveEntitlements &&
              completeProfile.leaveEntitlements.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(
                  completeProfile.leaveEntitlements[0].entitlements
                )
                  .map(([code, entitlement]) => (
                    <Card key={code} className="border">
                      <CardContent className="pt-4 pb-4 space-y-2">
                        <div className="flex items-start justify-between">
                          <h4 className="font-semibold text-sm">
                            {entitlement.leave_type_name}
                          </h4>
                          {entitlement.is_paid && (
                            <Badge variant="secondary" className="text-xs">
                              Paid
                            </Badge>
                          )}
                        </div>
                        <div className="space-y-1 text-sm">
                          <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">
                              Total Entitlement:
                            </span>
                            <span className="font-semibold">
                              {entitlement.entitled_days} days
                            </span>
                          </div>
                          {entitlement.max_consecutive_days > 0 && (
                            <div className="flex justify-between items-center">
                              <span className="text-muted-foreground">
                                Max Consecutive:
                              </span>
                              <span className="font-medium">
                                {entitlement.max_consecutive_days} days
                              </span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <CalendarIcon className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">
                  No leave entitlement data available
                </p>
              </div>
            )}
          </div>
        )}

        {/* Leave Balance Section */}
        {activeTab === 'balance' && (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Leave Balance</h2>
                {completeProfile?.leaveBalances &&
                  completeProfile.leaveBalances.length > 0 &&
                  completeProfile.leaveBalances[0]?.year && (
                    <p className="text-xs font-medium text-slate-600 mt-1">
                      Year: {completeProfile.leaveBalances[0].year}
                    </p>
                  )}
              </div>
            </div>

            {completeProfile?.leaveBalances &&
              completeProfile.leaveBalances.length > 0 &&
              completeProfile.leaveBalances[0]?.balances_array ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {completeProfile.leaveBalances[0].balances_array
                  .filter((balance) => balance.leave_type_id !== 3 && balance.leave_type_id !== 7)
                  .map((balance) => {
                    const remaining = balance.entitled_days - balance.used_days;
                    return (
                      <Card key={balance.leave_type_id} className="border border-slate-200">
                        <CardContent className="pt-6 space-y-3">
                          <div>
                            <h4 className="font-semibold text-sm text-slate-900">
                              {balance.leave_type_name}
                            </h4>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-medium text-slate-600">
                              Used:
                            </span>
                            <span className="text-sm font-semibold text-slate-900">
                              {balance.used_days} days
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
              </div>
            ) : (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  No leave balance data available
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Leave Details Dialog */}
      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            const idParam = searchParams.get('id');
            if (idParam) {
              router.replace('/user/leave-status');
            }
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

          {selectedRequest && (
            <div className="space-y-6 py-4">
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

              {/* Attachment */}
              {selectedRequest.attachment_url && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">
                    Attachment
                  </label>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="bg-blue-100 p-2 rounded-lg">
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

              {/* Approver Information */}
              <div>
                <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                  <User className="h-4 w-4" />
                  Designated Approver
                </label>
                <p className="text-base mt-1">
                  {selectedRequest.approver_name || 'Not assigned'}
                </p>
              </div>

              {selectedRequest.status_name.toLowerCase() !== 'pending' &&
                selectedRequest.approved_by_name && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                      <User className="h-4 w-4" />
                      Approved/Rejected By
                    </label>
                    <p className="text-base mt-1">
                      {selectedRequest.approved_by_name}
                    </p>
                  </div>
                )}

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
                        {formatDateTime(selectedRequest.applied_at)}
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
                                  className={`p-2 rounded-full ${isApproved ? 'bg-green-100' : 'bg-red-100'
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
                                    {formatDateTime(history.action_at)}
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

                  {/* Next Approvers */}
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

              {/* Withdraw button */}
              {(selectedRequest.status_code === 'PENDING' ||
                selectedRequest.status_code === 'PENDING_SUPERVISOR') && (
                  <div className="border-t pt-4">
                    <Button
                      variant="destructive"
                      onClick={handleOpenCancelDialog}
                      className="w-full"
                      disabled={isCancelling}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Withdraw Leave Application
                    </Button>
                  </div>
                )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <AlertDialog
        open={isCancelDialogOpen}
        onOpenChange={setIsCancelDialogOpen}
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
            </div>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isCancelling}>
              Keep Leave
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCancelLeave}
              disabled={isCancelling}
              className="bg-red-600 hover:bg-red-700"
            >
              {isCancelling ? 'Withdrawing...' : 'Withdraw Leave'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
