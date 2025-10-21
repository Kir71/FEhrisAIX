'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Search, Users, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

interface StaffLeave {
  id: number;
  name: string;
  department: string;
  position: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  days: number;
  status: 'On Leave' | 'Upcoming' | 'Returned';
}

const staffLeaves: StaffLeave[] = [
  {
    id: 1,
    name: 'Sarah Johnson',
    department: 'Engineering',
    position: 'Senior Developer',
    leaveType: 'Annual Leave',
    startDate: '2025-10-14',
    endDate: '2025-10-18',
    days: 5,
    status: 'On Leave',
  },
  {
    id: 2,
    name: 'Michael Chen',
    department: 'Engineering',
    position: 'Frontend Developer',
    leaveType: 'Sick Leave',
    startDate: '2025-10-15',
    endDate: '2025-10-16',
    days: 2,
    status: 'On Leave',
  },
  {
    id: 3,
    name: 'Emily Rodriguez',
    department: 'Engineering',
    position: 'Backend Developer',
    leaveType: 'Annual Leave',
    startDate: '2025-10-25',
    endDate: '2025-10-30',
    days: 6,
    status: 'Upcoming',
  },
  {
    id: 4,
    name: 'David Kim',
    department: 'Engineering',
    position: 'DevOps Engineer',
    leaveType: 'Emergency',
    startDate: '2025-10-10',
    endDate: '2025-10-11',
    days: 2,
    status: 'Returned',
  },
  {
    id: 5,
    name: 'Jessica Taylor',
    department: 'Engineering',
    position: 'QA Engineer',
    leaveType: 'Annual Leave',
    startDate: '2025-10-22',
    endDate: '2025-10-24',
    days: 3,
    status: 'Upcoming',
  },
  {
    id: 6,
    name: 'Robert Martinez',
    department: 'Engineering',
    position: 'Tech Lead',
    leaveType: 'Sick Leave',
    startDate: '2025-10-08',
    endDate: '2025-10-09',
    days: 2,
    status: 'Returned',
  },
];

export default function StaffStatusPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const handleBack = () => {
    router.push('/user');
  };

  const filteredStaff = staffLeaves.filter(
    (staff) =>
      staff.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.leaveType.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'On Leave':
        return 'bg-red-100 text-red-800';
      case 'Upcoming':
        return 'bg-blue-100 text-blue-800';
      case 'Returned':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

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

  const onLeaveCount = staffLeaves.filter(
    (s) => s.status === 'On Leave'
  ).length;
  const upcomingCount = staffLeaves.filter(
    (s) => s.status === 'Upcoming'
  ).length;

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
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

      <div className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold">Department Staff Status</h1>
            <p className="text-sm text-muted-foreground">
              Engineering Department
            </p>
          </div>

          {/* Stats Cards */}
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-sm font-medium">
                  <Users className="h-4 w-4" />
                  Total Staff
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{staffLeaves.length}</div>
              </CardContent>
            </Card>

            <Card className="border-red-200 bg-red-50">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-sm font-medium text-red-900">
                  <Users className="h-4 w-4" />
                  Currently On Leave
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-900">
                  {onLeaveCount}
                </div>
              </CardContent>
            </Card>

            <Card className="border-blue-200 bg-blue-50">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-sm font-medium text-blue-900">
                  <Users className="h-4 w-4" />
                  Upcoming Leaves
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-900">
                  {upcomingCount}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search and Table */}
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <CardTitle>Staff Leave Status</CardTitle>
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search staff..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Staff Member</TableHead>
                      <TableHead>Position</TableHead>
                      <TableHead>Leave Type</TableHead>
                      <TableHead>Start Date</TableHead>
                      <TableHead>End Date</TableHead>
                      <TableHead className="text-center">Days</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStaff.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={7}
                          className="text-center text-muted-foreground"
                        >
                          No staff members found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredStaff.map((staff) => (
                        <TableRow key={staff.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-10 w-10">
                                <AvatarFallback className="bg-primary text-primary-foreground">
                                  {staff.name
                                    .split(' ')
                                    .map((n) => n[0])
                                    .join('')}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium">{staff.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  {staff.department}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{staff.position}</TableCell>
                          <TableCell>
                            <Badge
                              variant="secondary"
                              className={getLeaveTypeColor(staff.leaveType)}
                            >
                              {staff.leaveType}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatDate(staff.startDate)}</TableCell>
                          <TableCell>{formatDate(staff.endDate)}</TableCell>
                          <TableCell className="text-center font-medium">
                            {staff.days}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="secondary"
                              className={getStatusColor(staff.status)}
                            >
                              {staff.status}
                            </Badge>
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
    </div>
  );
}
