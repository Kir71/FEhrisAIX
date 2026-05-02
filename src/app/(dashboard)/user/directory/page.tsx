'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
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
  Columns3,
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
import { cn } from '@/lib/utils';

type Employee = {
  id: number;
  employee_no: string;
  first_name: string;
  last_name: string;
  email: string;
  job_title: string | null;
  department_name: string | null;
  division_name: string | null;
  branch_name: string | null;
  img_url: string | null;
  joined_date: string;
  employee_status: boolean;
  manager_name: string | null;
};

export default function DirectoryPage() {
  const router = useRouter();
  const { employees, loading, getAllActiveEmployees } = useEmployeeStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState<'card' | 'table'>('card');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(9);
  const [selectedEmployeeData, setSelectedEmployeeData] =
    useState<Employee | null>(null);
  const [showColumnPanel, setShowColumnPanel] = useState(false);
  const columnRef = useRef<HTMLDivElement>(null);
  const [visibleColumns, setVisibleColumns] = useState({
    position: true,
    department: true,
    email: true,
    branch: true,
  });

  useEffect(() => {
    getAllActiveEmployees();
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
    setItemsPerPage(newView === 'card' ? 9 : 10);
    setCurrentPage(1);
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
      employee.department.toLowerCase().includes(searchQuery.toLowerCase()) || 
      employee.employeeId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedEmployees = filteredEmployees.slice(startIndex, endIndex);

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Directory</h1>
        <p className="text-sm text-slate-600 mt-1">
          Search and view employee directory
        </p>
      </div>

      {/* Main Content */}
      <div>
        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by name, position, or department..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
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
            {filteredEmployees.length > 0 ? (
              <Card style={{ overflow: 'clip' }}>
                {/* Pagination Header with View Toggle */}
                <div className="sticky top-14 z-20 bg-white flex items-center justify-between px-6 py-3 border-b border-slate-200">
                  <div className="flex items-center gap-4">
                    {/* View Toggle */}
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

                    {/* Item Count and Rows Dropdown */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-600 font-medium">
                        {filteredEmployees.length === 0
                          ? '0 items'
                          : `${startIndex + 1}–${Math.min(
                              endIndex,
                              filteredEmployees.length
                            )} of ${filteredEmployees.length}`}
                      </span>
                      <select
                        value={itemsPerPage}
                        onChange={(e) => {
                          setItemsPerPage(Number(e.target.value));
                          setCurrentPage(1);
                        }}
                        className="px-2 py-1 h-8 text-xs font-medium border border-slate-200 rounded text-slate-600 bg-white hover:bg-slate-50 transition-colors"
                      >
                        {view === 'card' ? (
                          <>
                            <option value={9}>9 per page</option>
                            <option value={18}>18 per page</option>
                            <option value={27}>27 per page</option>
                            <option value={36}>36 per page</option>
                            <option value={45}>45 per page</option>
                          </>
                        ) : (
                          <>
                            <option value={5}>5 per page</option>
                            <option value={10}>10 per page</option>
                            <option value={15}>15 per page</option>
                            <option value={20}>20 per page</option>
                            <option value={50}>50 per page</option>
                          </>
                        )}
                      </select>
                    </div>
                  </div>

                  {/* Pagination Controls */}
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
                    {view === 'table' && (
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
                    )}
                  </div>
                </div>

                {/* Content */}
                <CardContent className="pt-6">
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
                              {employee.employeeId}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <CardTitle className="text-base">
                              {employee.name}
                            </CardTitle>
                            <Badge variant="secondary" className="mt-1 bg-blue-100 text-blue-900">
                              {employee.employeeId}
                            </Badge>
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
                    <div className="-mx-6 -mb-6 -mt-6" style={{ overflow: 'clip' }}>
                      {/* Table */}
                      <Table className="border-t border-slate-200">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      {visibleColumns.position && (
                        <TableHead>Position</TableHead>
                      )}
                      {visibleColumns.department && (
                        <TableHead>Department</TableHead>
                      )}
                      {visibleColumns.email && (
                        <TableHead>Email</TableHead>
                      )}
                      {visibleColumns.branch && (
                        <TableHead>Branch</TableHead>
                      )}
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
                              {employee.name} <br />
                              <Badge variant="secondary" className="mt-1 bg-blue-100 text-blue-900">
                                {employee.employeeId}
                              </Badge>
                            </span>
                          </div>
                        </TableCell>
                        {visibleColumns.position && (
                          <TableCell>{employee.position}</TableCell>
                        )}
                        {visibleColumns.department && (
                          <TableCell>{employee.department}</TableCell>
                        )}
                        {visibleColumns.email && (
                          <TableCell>
                            <a
                              href={`mailto:${employee.email}`}
                              className="text-primary hover:underline"
                            >
                              {employee.email}
                            </a>
                          </TableCell>
                        )}
                        {visibleColumns.branch && (
                          <TableCell>{employee.location}</TableCell>
                        )}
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
                  )}
                </CardContent>
              </Card>
            ) : (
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
                    {selectedEmployeeData.employee_no}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold">
                    {selectedEmployeeData.first_name}{' '}
                    {selectedEmployeeData.last_name}
                  </h3>
                  <Badge variant="secondary" className="mt-1 bg-blue-100 text-blue-900">
                    {selectedEmployeeData.employee_no}
                  </Badge>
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
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Branch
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
                      Division
                    </label>
                    <p className="text-sm mt-1">
                      {selectedEmployeeData.division_name || 'N/A'}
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
