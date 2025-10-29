'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  ArrowLeft,
  Search,
  Mail,
  MapPin,
  Building2,
  LayoutGrid,
  TableIcon,
  User,
  Briefcase,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';

type Employee = {
  id: number;
  employee_no: string;
  first_name: string;
  last_name: string;
  email: string;
  job_title: string | null;
  department_name: string | null;
  branch_name: string | null;
  img_url: string | null;
  joined_date: string;
  employee_status: boolean;
  manager_name: string | null;
};

export default function DirectoryPage() {
  const router = useRouter();
  const { employees, loading, getAllEmployees } = useEmployeeStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState<'card' | 'table'>('card');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedEmployeeData, setSelectedEmployeeData] =
    useState<Employee | null>(null);

  useEffect(() => {
    getAllEmployees();
  }, []);

  useEffect(() => {
    const savedView = document.cookie
      .split('; ')
      .find((row) => row.startsWith('directory-view='))
      ?.split('=')[1] as 'card' | 'table' | undefined;

    if (savedView) {
      setView(savedView);
    }
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, view]);

  const handleViewChange = (newView: 'card' | 'table') => {
    setView(newView);
    document.cookie = `directory-view=${newView}; path=/; max-age=31536000`; // 1 year
  };

  const handleViewProfile = (employeeId: number) => {
    const employee = employees.find((emp) => emp.id === employeeId);
    if (employee) {
      setSelectedEmployeeData(employee);
      setIsDialogOpen(true);
    }
  };

  const mappedEmployees = employees.map((emp) => ({
    id: emp.id,
    name: `${emp.first_name} ${emp.last_name}`,
    position: emp.job_title || 'N/A',
    department: emp.department_name || 'N/A',
    email: emp.email,
    phone: 'N/A', // Not available in basic employee data
    location: emp.branch_name || 'N/A',
    avatar: emp.img_url,
    initials: `${emp.first_name.charAt(0)}${emp.last_name.charAt(0)}`,
    employeeId: emp.employee_no,
    joinDate: emp.joined_date,
    employmentType: 'Full-time', // Not available in basic employee data
    manager: emp.manager_name || 'N/A',
  }));

  const filteredEmployees = mappedEmployees.filter(
    (employee) =>
      employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      employee.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
      employee.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const itemsPerPage = view === 'card' ? 9 : 10;
  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedEmployees = filteredEmployees.slice(startIndex, endIndex);

  const handlePreviousPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  };

  const handlePageClick = (page: number) => {
    setCurrentPage(page);
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5;

    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push(-1);
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push(-1);
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push(-1);
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push(-1);
        pages.push(totalPages);
      }
    }

    return pages;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header with Back Button */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
        <div className="px-6 py-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push('/user')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 py-8 sm:px-6 lg:px-8">
        {/* Search Bar and View Toggle in Same Row */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by name, position, or department..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={view === 'card' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleViewChange('card')}
            >
              <LayoutGrid className="h-4 w-4 mr-2" />
              Card
            </Button>
            <Button
              variant={view === 'table' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleViewChange('table')}
            >
              <TableIcon className="h-4 w-4 mr-2" />
              Table
            </Button>
          </div>
        </div>

        {loading && (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">Loading employees...</p>
            </CardContent>
          </Card>
        )}

        {!loading && (
          <>
            {view === 'card' ? (
              /* Employee Grid - Card View */
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {paginatedEmployees.map((employee) => (
                  <Card
                    key={employee.id}
                    className="hover:shadow-lg transition-shadow"
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-12 w-12">
                            <AvatarImage
                              src={employee.avatar || '/placeholder.svg'}
                              alt={employee.name}
                            />
                            <AvatarFallback className="flex h-full w-full items-center justify-center rounded-full bg-green-100 text-green-700 text-xs font-medium">
                              {employee.initials}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <CardTitle className="text-base">
                              {employee.name}
                            </CardTitle>
                            <p className="text-sm text-muted-foreground">
                              {employee.position}
                            </p>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{employee.department}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <a
                          href={`mailto:${employee.email}`}
                          className="text-sm text-primary hover:underline truncate"
                        >
                          {employee.email}
                        </a>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{employee.location}</span>
                      </div>
                      <div className="pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full bg-transparent"
                          onClick={() => handleViewProfile(employee.id)}
                        >
                          View Profile
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              /* Employee Table - Table View */
              <Card>
                <CardContent className="pt-6">
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Employee</TableHead>
                          <TableHead>Position</TableHead>
                          <TableHead>Department</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Location</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {paginatedEmployees.map((employee) => (
                          <TableRow key={employee.id}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <Avatar className="h-8 w-8">
                                  <AvatarImage
                                    src={employee.avatar || '/placeholder.svg'}
                                    alt={employee.name}
                                  />
                                  <AvatarFallback className="flex h-full w-full items-center justify-center rounded-full bg-green-100 text-green-700 text-xs font-medium">
                                    {employee.initials}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="font-medium">
                                  {employee.name}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>{employee.position}</TableCell>
                            <TableCell>{employee.department}</TableCell>
                            <TableCell>
                              <a
                                href={`mailto:${employee.email}`}
                                className="text-primary hover:underline"
                              >
                                {employee.email}
                              </a>
                            </TableCell>
                            <TableCell>{employee.location}</TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleViewProfile(employee.id)}
                              >
                                View Profile
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}

            {filteredEmployees.length > itemsPerPage && (
              <div className="flex items-center justify-between mt-6">
                <div className="text-sm text-muted-foreground">
                  Showing {startIndex + 1} to{' '}
                  {Math.min(endIndex, filteredEmployees.length)} of{' '}
                  {filteredEmployees.length} employees
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePreviousPage}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>

                  <div className="flex items-center gap-1">
                    {getPageNumbers().map((page, index) =>
                      page === -1 ? (
                        <span
                          key={`ellipsis-${index}`}
                          className="px-2 text-muted-foreground"
                        >
                          ...
                        </span>
                      ) : (
                        <Button
                          key={page}
                          variant={currentPage === page ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => handlePageClick(page)}
                          className="min-w-[2.5rem]"
                        >
                          {page}
                        </Button>
                      )
                    )}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {filteredEmployees.length === 0 && (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">
                    No employees found matching your search.
                  </p>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>

      {/* Dialog for employee profile details */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Employee Profile</DialogTitle>
            <DialogDescription>
              Basic information and employment details
            </DialogDescription>
          </DialogHeader>

          {selectedEmployeeData && (
            <div className="space-y-6 py-4">
              {/* Profile Header */}
              <div className="flex items-center gap-4 pb-4 border-b">
                <Avatar className="h-16 w-16">
                  <AvatarImage
                    src={selectedEmployeeData.img_url || '/placeholder.svg'}
                    alt={`${selectedEmployeeData.first_name} ${selectedEmployeeData.last_name}`}
                  />
                  <AvatarFallback className="flex h-full w-full items-center justify-center rounded-full bg-green-100 text-green-700 text-lg font-medium">
                    {selectedEmployeeData.first_name.charAt(0)}
                    {selectedEmployeeData.last_name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold">
                    {selectedEmployeeData.first_name}{' '}
                    {selectedEmployeeData.last_name}
                  </h3>
                  <p className="text-muted-foreground">
                    {selectedEmployeeData.job_title || 'N/A'}
                  </p>
                </div>
              </div>

              {/* Basic Information */}
              <div>
                <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Basic Information
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Email
                    </label>
                    <div className="flex items-center gap-2 mt-1">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <a
                        href={`mailto:${selectedEmployeeData.email}`}
                        className="text-sm text-primary hover:underline"
                      >
                        {selectedEmployeeData.email}
                      </a>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-muted-foreground">
                      Location
                    </label>
                    <div className="flex items-center gap-2 mt-1">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">
                        {selectedEmployeeData.branch_name || 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Employment Details */}
              <div className="border-t pt-4">
                <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <Briefcase className="h-4 w-4" />
                  Employment Details
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Employee ID
                    </label>
                    <p className="text-sm mt-1">
                      {selectedEmployeeData.employee_no}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Department
                    </label>
                    <div className="flex items-center gap-2 mt-1">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">
                        {selectedEmployeeData.department_name || 'N/A'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Join Date
                    </label>
                    <p className="text-sm mt-1">
                      {new Date(
                        selectedEmployeeData.joined_date
                      ).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Status
                    </label>
                    <p className="text-sm mt-1">
                      {selectedEmployeeData.employee_status
                        ? 'Active'
                        : 'Inactive'}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-muted-foreground">
                      Manager
                    </label>
                    <p className="text-sm mt-1">
                      {selectedEmployeeData.manager_name || 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
