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
  Phone,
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

export default function DirectoryPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState<'card' | 'table'>('card');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const ITEMS_PER_PAGE_CARD = 9;
  const ITEMS_PER_PAGE_TABLE = 10;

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

  const handleViewProfile = (employee: any) => {
    setSelectedEmployee(employee);
    setIsDialogOpen(true);
  };

  const employees = [
    {
      id: 1,
      name: 'Alex Johnson',
      position: 'Senior Software Engineer',
      department: 'Engineering',
      email: 'alex.johnson@company.com',
      phone: '+1 (555) 123-4567',
      location: 'New York, NY',
      avatar: '/placeholder.svg?height=40&width=40',
      initials: 'AJ',
      employeeId: 'EMP001',
      joinDate: '2020-03-15',
      employmentType: 'Full-time',
      manager: 'John Smith',
    },
    {
      id: 2,
      name: 'Sarah Williams',
      position: 'Product Manager',
      department: 'Product',
      email: 'sarah.williams@company.com',
      phone: '+1 (555) 234-5678',
      location: 'San Francisco, CA',
      avatar: '/placeholder.svg?height=40&width=40',
      initials: 'SW',
      employeeId: 'EMP002',
      joinDate: '2019-07-22',
      employmentType: 'Full-time',
      manager: 'Jane Doe',
    },
    {
      id: 3,
      name: 'Michael Chen',
      position: 'UX Designer',
      department: 'Design',
      email: 'michael.chen@company.com',
      phone: '+1 (555) 345-6789',
      location: 'Austin, TX',
      avatar: '/placeholder.svg?height=40&width=40',
      initials: 'MC',
      employeeId: 'EMP003',
      joinDate: '2021-01-10',
      employmentType: 'Full-time',
      manager: 'Sarah Williams',
    },
    {
      id: 4,
      name: 'Emily Davis',
      position: 'HR Manager',
      department: 'Human Resources',
      email: 'emily.davis@company.com',
      phone: '+1 (555) 456-7890',
      location: 'Boston, MA',
      avatar: '/placeholder.svg?height=40&width=40',
      initials: 'ED',
      employeeId: 'EMP004',
      joinDate: '2018-11-05',
      employmentType: 'Full-time',
      manager: 'John Smith',
    },
    {
      id: 5,
      name: 'David Martinez',
      position: 'DevOps Engineer',
      department: 'Engineering',
      email: 'david.martinez@company.com',
      phone: '+1 (555) 567-8901',
      location: 'Seattle, WA',
      avatar: '/placeholder.svg?height=40&width=40',
      initials: 'DM',
      employeeId: 'EMP005',
      joinDate: '2020-09-18',
      employmentType: 'Full-time',
      manager: 'Alex Johnson',
    },
    {
      id: 6,
      name: 'Jessica Brown',
      position: 'Marketing Director',
      department: 'Marketing',
      email: 'jessica.brown@company.com',
      phone: '+1 (555) 678-9012',
      location: 'Chicago, IL',
      avatar: '/placeholder.svg?height=40&width=40',
      initials: 'JB',
      employeeId: 'EMP006',
      joinDate: '2019-04-30',
      employmentType: 'Full-time',
      manager: 'Jane Doe',
    },
    {
      id: 7,
      name: 'Robert Taylor',
      position: 'Data Analyst',
      department: 'Analytics',
      email: 'robert.taylor@company.com',
      phone: '+1 (555) 789-0123',
      location: 'Denver, CO',
      avatar: '/placeholder.svg?height=40&width=40',
      initials: 'RT',
      employeeId: 'EMP007',
      joinDate: '2021-06-12',
      employmentType: 'Full-time',
      manager: 'Sarah Williams',
    },
    {
      id: 8,
      name: 'Amanda Wilson',
      position: 'Sales Manager',
      department: 'Sales',
      email: 'amanda.wilson@company.com',
      phone: '+1 (555) 890-1234',
      location: 'Miami, FL',
      avatar: '/placeholder.svg?height=40&width=40',
      initials: 'AW',
      employeeId: 'EMP008',
      joinDate: '2020-02-28',
      employmentType: 'Full-time',
      manager: 'Jane Doe',
    },
    {
      id: 9,
      name: 'Christopher Lee',
      position: 'QA Engineer',
      department: 'Engineering',
      email: 'christopher.lee@company.com',
      phone: '+1 (555) 901-2345',
      location: 'Portland, OR',
      avatar: '/placeholder.svg?height=40&width=40',
      initials: 'CL',
      employeeId: 'EMP009',
      joinDate: '2021-08-20',
      employmentType: 'Full-time',
      manager: 'Alex Johnson',
    },
    {
      id: 10,
      name: 'Jennifer Garcia',
      position: 'Financial Analyst',
      department: 'Finance',
      email: 'jennifer.garcia@company.com',
      phone: '+1 (555) 012-3456',
      location: 'Dallas, TX',
      avatar: '/placeholder.svg?height=40&width=40',
      initials: 'JG',
      employeeId: 'EMP010',
      joinDate: '2019-12-15',
      employmentType: 'Full-time',
      manager: 'John Smith',
    },
    {
      id: 11,
      name: 'Daniel Anderson',
      position: 'Backend Developer',
      department: 'Engineering',
      email: 'daniel.anderson@company.com',
      phone: '+1 (555) 123-4568',
      location: 'San Diego, CA',
      avatar: '/placeholder.svg?height=40&width=40',
      initials: 'DA',
      employeeId: 'EMP011',
      joinDate: '2022-01-05',
      employmentType: 'Full-time',
      manager: 'Alex Johnson',
    },
    {
      id: 12,
      name: 'Lisa Thompson',
      position: 'Content Strategist',
      department: 'Marketing',
      email: 'lisa.thompson@company.com',
      phone: '+1 (555) 234-5679',
      location: 'Atlanta, GA',
      avatar: '/placeholder.svg?height=40&width=40',
      initials: 'LT',
      employeeId: 'EMP012',
      joinDate: '2020-11-10',
      employmentType: 'Full-time',
      manager: 'Jessica Brown',
    },
    {
      id: 13,
      name: 'Kevin White',
      position: 'Operations Manager',
      department: 'Operations',
      email: 'kevin.white@company.com',
      phone: '+1 (555) 345-6780',
      location: 'Phoenix, AZ',
      avatar: '/placeholder.svg?height=40&width=40',
      initials: 'KW',
      employeeId: 'EMP013',
      joinDate: '2018-05-22',
      employmentType: 'Full-time',
      manager: 'John Smith',
    },
    {
      id: 14,
      name: 'Rachel Harris',
      position: 'UI Designer',
      department: 'Design',
      email: 'rachel.harris@company.com',
      phone: '+1 (555) 456-7891',
      location: 'Los Angeles, CA',
      avatar: '/placeholder.svg?height=40&width=40',
      initials: 'RH',
      employeeId: 'EMP014',
      joinDate: '2021-03-18',
      employmentType: 'Full-time',
      manager: 'Michael Chen',
    },
    {
      id: 15,
      name: 'Thomas Clark',
      position: 'Customer Success Manager',
      department: 'Customer Success',
      email: 'thomas.clark@company.com',
      phone: '+1 (555) 567-8902',
      location: 'Philadelphia, PA',
      avatar: '/placeholder.svg?height=40&width=40',
      initials: 'TC',
      employeeId: 'EMP015',
      joinDate: '2020-07-08',
      employmentType: 'Full-time',
      manager: 'Jane Doe',
    },
  ];

  const filteredEmployees = employees.filter(
    (employee) =>
      employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      employee.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
      employee.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const itemsPerPage =
    view === 'card' ? ITEMS_PER_PAGE_CARD : ITEMS_PER_PAGE_TABLE;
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
        pages.push(-1); // ellipsis
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push(-1); // ellipsis
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push(-1); // ellipsis
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push(-1); // ellipsis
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
                        <AvatarFallback className="bg-primary text-primary-foreground">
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
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <a
                      href={`tel:${employee.phone}`}
                      className="text-sm text-primary hover:underline"
                    >
                      {employee.phone}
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
                      onClick={() => handleViewProfile(employee)}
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
                      <TableHead>Phone</TableHead>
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
                              <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                                {employee.initials}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{employee.name}</span>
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
                        <TableCell>
                          <a
                            href={`tel:${employee.phone}`}
                            className="text-primary hover:underline"
                          >
                            {employee.phone}
                          </a>
                        </TableCell>
                        <TableCell>{employee.location}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewProfile(employee)}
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

          {selectedEmployee && (
            <div className="space-y-6 py-4">
              {/* Profile Header */}
              <div className="flex items-center gap-4 pb-4 border-b">
                <Avatar className="h-16 w-16">
                  <AvatarImage
                    src={selectedEmployee.avatar || '/placeholder.svg'}
                    alt={selectedEmployee.name}
                  />
                  <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                    {selectedEmployee.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold">
                    {selectedEmployee.name}
                  </h3>
                  <p className="text-muted-foreground">
                    {selectedEmployee.position}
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
                        href={`mailto:${selectedEmployee.email}`}
                        className="text-sm text-primary hover:underline"
                      >
                        {selectedEmployee.email}
                      </a>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Phone
                    </label>
                    <div className="flex items-center gap-2 mt-1">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <a
                        href={`tel:${selectedEmployee.phone}`}
                        className="text-sm text-primary hover:underline"
                      >
                        {selectedEmployee.phone}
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
                        {selectedEmployee.location}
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
                      {selectedEmployee.employeeId}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Department
                    </label>
                    <div className="flex items-center gap-2 mt-1">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">
                        {selectedEmployee.department}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Join Date
                    </label>
                    <p className="text-sm mt-1">
                      {new Date(selectedEmployee.joinDate).toLocaleDateString(
                        'en-US',
                        {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        }
                      )}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Employment Type
                    </label>
                    <p className="text-sm mt-1">
                      {selectedEmployee.employmentType}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-muted-foreground">
                      Manager
                    </label>
                    <p className="text-sm mt-1">{selectedEmployee.manager}</p>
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
