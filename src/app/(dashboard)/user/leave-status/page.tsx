'use client';
import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  User,
  FileText,
  Eye,
  ChevronLeft,
  ChevronRight,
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
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const itemsPerPage = 5;

  const handleBack = () => {
    router.push('/user');
  };

  const handleViewDetails = (request: any) => {
    setSelectedRequest(request);
    setIsDialogOpen(true);
  };

  const leaveRequests = [
    {
      id: 1,
      type: 'Annual Leave',
      startDate: '2025-01-15',
      endDate: '2025-01-17',
      days: 3,
      reason: 'Family vacation',
      status: 'Approved',
      approver: 'John Smith',
      submittedDate: '2025-01-05',
      approvedDate: '2025-01-06',
      comments: 'Approved. Enjoy your vacation!',
    },
    {
      id: 2,
      type: 'Sick Leave',
      startDate: '2025-01-10',
      endDate: '2025-01-11',
      days: 2,
      reason: 'Medical appointment',
      status: 'Pending',
      approver: 'John Smith',
      submittedDate: '2025-01-08',
      approvedDate: null,
      comments: null,
    },
    {
      id: 3,
      type: 'Emergency',
      startDate: '2024-12-20',
      endDate: '2024-12-20',
      days: 1,
      reason: 'Family emergency',
      status: 'Approved',
      approver: 'John Smith',
      submittedDate: '2024-12-19',
      approvedDate: '2024-12-19',
      comments: 'Emergency leave approved.',
    },
    {
      id: 4,
      type: 'Annual Leave',
      startDate: '2024-12-01',
      endDate: '2024-12-05',
      days: 5,
      reason: 'Year-end holiday',
      status: 'Rejected',
      approver: 'John Smith',
      submittedDate: '2024-11-20',
      approvedDate: '2024-11-22',
      comments: 'Insufficient leave balance. Please check your available days.',
    },
    {
      id: 5,
      type: 'Sick Leave',
      startDate: '2024-11-15',
      endDate: '2024-11-16',
      days: 2,
      reason: 'Flu symptoms',
      status: 'Approved',
      approver: 'John Smith',
      submittedDate: '2024-11-14',
      approvedDate: '2024-11-14',
      comments: 'Get well soon!',
    },
    {
      id: 6,
      type: 'Annual Leave',
      startDate: '2024-10-10',
      endDate: '2024-10-12',
      days: 3,
      reason: 'Personal matters',
      status: 'Pending',
      approver: 'John Smith',
      submittedDate: '2024-10-01',
      approvedDate: null,
      comments: null,
    },
    {
      id: 7,
      type: 'Sick Leave',
      startDate: '2024-09-05',
      endDate: '2024-09-06',
      days: 2,
      reason: 'Doctor appointment',
      status: 'Rejected',
      approver: 'John Smith',
      submittedDate: '2024-09-01',
      approvedDate: '2024-09-02',
      comments: 'Please provide medical certificate.',
    },
  ];

  const filteredRequests = useMemo(() => {
    if (statusFilter === 'all') return leaveRequests;
    return leaveRequests.filter((request) => request.status === statusFilter);
  }, [statusFilter]);

  const totalPages = Math.ceil(filteredRequests.length / itemsPerPage);
  const paginatedRequests = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredRequests.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredRequests, currentPage]);

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Approved':
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100 flex items-center gap-1 w-fit">
            <CheckCircle2 className="h-3 w-3" />
            Approved
          </Badge>
        );
      case 'Pending':
        return (
          <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100 flex items-center gap-1 w-fit">
            <Clock className="h-3 w-3" />
            Pending
          </Badge>
        );
      case 'Rejected':
        return (
          <Badge className="bg-red-100 text-red-800 hover:bg-red-100 flex items-center gap-1 w-fit">
            <XCircle className="h-3 w-3" />
            Rejected
          </Badge>
        );
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 py-8 sm:px-6 lg:px-8 mx-auto">
        <Card>
          <div className="p-6">
            {/* Filter Section */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  Filter by status:
                </span>
                <Select
                  value={statusFilter}
                  onValueChange={handleStatusFilterChange}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="Approved">Approved</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Status</TableHead>
                    <TableHead>Leave Type</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>End Date</TableHead>
                    <TableHead>Days</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Approver</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedRequests.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-12">
                        <FileText className="h-12 w-12 mx-auto mb-4 opacity-50 text-muted-foreground" />
                        <p className="text-muted-foreground">
                          No leave requests found
                        </p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedRequests.map((request) => (
                      <TableRow key={request.id}>
                        <TableCell>{getStatusBadge(request.status)}</TableCell>
                        <TableCell className="font-medium">
                          {request.type}
                        </TableCell>
                        <TableCell>{formatDate(request.startDate)}</TableCell>
                        <TableCell>{formatDate(request.endDate)}</TableCell>
                        <TableCell>{request.days}</TableCell>
                        <TableCell className="max-w-xs truncate">
                          {request.reason}
                        </TableCell>
                        <TableCell>{request.approver}</TableCell>
                        <TableCell>
                          {formatDate(request.submittedDate)}
                        </TableCell>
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

            {/* Pagination Controls */}
            {filteredRequests.length > 0 && (
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground">
                  Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
                  {Math.min(
                    currentPage * itemsPerPage,
                    filteredRequests.length
                  )}{' '}
                  of {filteredRequests.length} results
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(1, prev - 1))
                    }
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (page) => (
                        <Button
                          key={page}
                          variant={currentPage === page ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setCurrentPage(page)}
                          className="w-8 h-8 p-0"
                        >
                          {page}
                        </Button>
                      )
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                    }
                    disabled={currentPage === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Leave Request Details
              {selectedRequest && getStatusBadge(selectedRequest.status)}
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
                    {selectedRequest.type}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Duration
                  </label>
                  <p className="text-base font-semibold mt-1">
                    {selectedRequest.days}{' '}
                    {selectedRequest.days === 1 ? 'day' : 'days'}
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
                    {formatDateLong(selectedRequest.startDate)}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    End Date
                  </label>
                  <p className="text-base mt-1">
                    {formatDateLong(selectedRequest.endDate)}
                  </p>
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Reason
                </label>
                <p className="text-base mt-1 bg-gray-50 p-3 rounded-md border">
                  {selectedRequest.reason}
                </p>
              </div>

              {/* Approver Information */}
              <div>
                <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                  <User className="h-4 w-4" />
                  Approver
                </label>
                <p className="text-base mt-1">{selectedRequest.approver}</p>
              </div>

              {/* Timeline */}
              <div className="border-t pt-4">
                <h3 className="text-sm font-semibold mb-3">Timeline</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="bg-blue-100 p-2 rounded-full">
                      <FileText className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Request Submitted</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDateLong(selectedRequest.submittedDate)}
                      </p>
                    </div>
                  </div>

                  {selectedRequest.approvedDate && (
                    <div className="flex items-start gap-3">
                      <div
                        className={`p-2 rounded-full ${
                          selectedRequest.status === 'Approved'
                            ? 'bg-green-100'
                            : selectedRequest.status === 'Rejected'
                            ? 'bg-red-100'
                            : 'bg-yellow-100'
                        }`}
                      >
                        {selectedRequest.status === 'Approved' ? (
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                        ) : selectedRequest.status === 'Rejected' ? (
                          <XCircle className="h-4 w-4 text-red-600" />
                        ) : (
                          <Clock className="h-4 w-4 text-yellow-600" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          Request {selectedRequest.status}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {formatDateLong(selectedRequest.approvedDate)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Comments */}
              {selectedRequest.comments && (
                <div className="border-t pt-4">
                  <label className="text-sm font-medium text-muted-foreground">
                    Approver Comments
                  </label>
                  <div
                    className={`mt-2 p-4 rounded-md border-l-4 ${
                      selectedRequest.status === 'Approved'
                        ? 'bg-green-50 border-green-500'
                        : selectedRequest.status === 'Rejected'
                        ? 'bg-red-50 border-red-500'
                        : 'bg-yellow-50 border-yellow-500'
                    }`}
                  >
                    <p className="text-sm">{selectedRequest.comments}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
