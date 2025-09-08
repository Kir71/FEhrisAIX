'use client';

import { useState, useMemo, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Search,
  Filter,
  ChevronDown,
  Users,
  UserPlus,
  TrendingDown,
  UserMinus,
  ArrowUpDown,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
} from '@tanstack/react-table';

type Employee = {
  id: string;
  name: string;
  avatar: string;
  jobTitle: string;
  department: string;
  employmentType: string;
  workModel: string;
  joinDate: string;
  status: string;
};

const employees: Employee[] = [
  {
    id: 'EMP-0234',
    name: 'Olivia Mason',
    avatar: '/professional-woman-brown-hair.png',
    jobTitle: 'Marketing',
    department: 'Executive Marketing',
    employmentType: 'Full-Time',
    workModel: 'Hybrid',
    joinDate: '12 Jan 2034',
    status: 'Active',
  },
  {
    id: 'EMP-0178',
    name: 'Ethan Ray',
    avatar: '/professional-dark-haired-man.png',
    jobTitle: 'UI Designer',
    department: 'Product Design',
    employmentType: 'Full-Time',
    workModel: 'Remote',
    joinDate: '03 Mar 2033',
    status: 'Active',
  },
  {
    id: 'EMP-0312',
    name: 'Lina Armand',
    avatar: '/woman-scientist-with-blonde-hair.png',
    jobTitle: 'Lab Analyst',
    department: 'R&D',
    employmentType: 'Part-Time',
    workModel: 'On-Site',
    joinDate: '22 Jul 2034',
    status: 'On Leave',
  },
  {
    id: 'EMP-0115',
    name: 'Jacob Yuen',
    avatar: '/man-supervisor-with-glasses.png',
    jobTitle: 'Site Supervisor',
    department: 'Operations',
    employmentType: 'Full-Time',
    workModel: 'On-Site',
    joinDate: '05 Sep 2032',
    status: 'Absent',
  },
  {
    id: 'EMP-0289',
    name: 'Mia Torres',
    avatar: '/woman-hr-officer-with-curly-hair.png',
    jobTitle: 'HR Officer',
    department: 'Human Resources',
    employmentType: 'Full-Time',
    workModel: 'Hybrid',
    joinDate: '14 Feb 2033',
    status: 'Active',
  },
  {
    id: 'EMP-0356',
    name: 'Sara Kim',
    avatar: '/woman-customer-support-representative.png',
    jobTitle: 'Customer Support',
    department: 'Customer Service',
    employmentType: 'Internship',
    workModel: 'On-Site',
    joinDate: '10 May 2035',
    status: 'Active',
  },
  {
    id: 'EMP-0291',
    name: 'Daniel Cheung',
    avatar: '/man-compliance-specialist.png',
    jobTitle: 'Compliance Specialist',
    department: 'Operations',
    employmentType: 'Full-Time',
    workModel: 'Remote',
    joinDate: '19 Nov 2033',
    status: 'Active',
  },
  {
    id: 'EMP-0275',
    name: 'Anya Rodriguez',
    avatar: '/woman-graphic-designer-with-red-hair.png',
    jobTitle: 'Graphic Designer',
    department: 'Marketing',
    employmentType: 'Freelance',
    workModel: 'Remote',
    joinDate: '06 Apr 2035',
    status: 'Active',
  },
  {
    id: 'EMP-0159',
    name: 'Kelvin Yu',
    avatar: '/man-training-coordinator.png',
    jobTitle: 'Training Coordinator',
    department: 'HR',
    employmentType: 'Part-Time',
    workModel: 'On-Site',
    joinDate: '27 Jun 2032',
    status: 'Active',
  },
  {
    id: 'EMP-0320',
    name: 'Farah Nabila',
    avatar: '/woman-customer-experience-lead.png',
    jobTitle: 'Customer Experience Lead',
    department: 'Customer Service',
    employmentType: 'Full-Time',
    workModel: 'Hybrid',
    joinDate: '08 Aug 2034',
    status: 'Active',
  },
];

const HomePage = () => {
  const router = useRouter();
  const pathName = usePathname();
  const [urlPath, setUrlPath] = useState('');
  const [urlPrefix, setUrlPrefix] = useState('');
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');

  useEffect(() => {
    const prefix = pathName.split('/')[1];
    const path = pathName.replace(`/${prefix}`, '') || '/';
    setUrlPath(path);
    setUrlPrefix(prefix);
  }, [pathName, urlPrefix]);

  const handleAddEmployee = () => {
    router.push(`${urlPrefix}/add-employee`);
  };

  const handleGoEmployeeDetailPage = () => {
    router.push(`admin/employee/1`);
  };

  const departments = useMemo(() => {
    const uniqueDepts = Array.from(
      new Set(employees.map((emp) => emp.department))
    );
    return uniqueDepts.sort();
  }, []);

  const columns = useMemo<ColumnDef<Employee>[]>(
    () => [
      {
        accessorKey: 'id',
        header: 'Employee ID',
        cell: ({ row }) => (
          <span
            className="font-medium text-gray-900 cursor-pointer hover:text-blue-600"
            onClick={handleGoEmployeeDetailPage}
          >
            {row.getValue('id')}
          </span>
        ),
      },
      {
        accessorKey: 'name',
        header: ({ column }) => (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="h-auto p-0 font-medium hover:bg-transparent text-gray-700"
          >
            Name
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }) => {
          const employee = row.original;
          return (
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage
                  src={employee.avatar || '/placeholder.svg'}
                  alt={employee.name}
                />
                <AvatarFallback className="bg-green-100 text-green-700 text-xs font-medium">
                  {employee.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </AvatarFallback>
              </Avatar>
              <span className="font-medium text-gray-900">{employee.name}</span>
            </div>
          );
        },
      },
      {
        accessorKey: 'jobTitle',
        header: 'Job Title',
        cell: ({ row }) => (
          <span className="text-gray-700">{row.getValue('jobTitle')}</span>
        ),
      },
      {
        accessorKey: 'department',
        header: 'Department',
        cell: ({ row }) => (
          <span className="text-gray-700">{row.getValue('department')}</span>
        ),
      },
      {
        accessorKey: 'employmentType',
        header: 'Employment Type',
        cell: ({ row }) =>
          getEmploymentTypeBadge(row.getValue('employmentType')),
      },
      {
        accessorKey: 'workModel',
        header: 'Work Model',
        cell: ({ row }) => getWorkModelIndicator(row.getValue('workModel')),
      },
      {
        accessorKey: 'joinDate',
        header: 'Join Date',
        cell: ({ row }) => (
          <span className="text-gray-700">{row.getValue('joinDate')}</span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => getStatusBadge(row.getValue('status')),
      },
    ],
    []
  );

  const filteredData = useMemo(() => {
    if (departmentFilter === 'all') return employees;
    return employees.filter((emp) => emp.department === departmentFilter);
  }, [departmentFilter]);

  const table = useReactTable({
    data: filteredData,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
    globalFilterFn: (row, columnId, value) => {
      const name = row.getValue('name') as string;
      return name.toLowerCase().includes(value.toLowerCase());
    },
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Active':
        return (
          <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0 font-medium">
            Active
          </Badge>
        );
      case 'On Leave':
        return (
          <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 border-0 font-medium">
            On Leave
          </Badge>
        );
      case 'Absent':
        return (
          <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 border-0 font-medium">
            Absent
          </Badge>
        );
      default:
        return (
          <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 border-0 font-medium">
            {status}
          </Badge>
        );
    }
  };

  const getEmploymentTypeBadge = (type: string) => {
    return (
      <Badge
        variant="outline"
        className="border-gray-300 text-gray-700 bg-white font-medium"
      >
        {type}
      </Badge>
    );
  };

  const getWorkModelIndicator = (model: string) => {
    const color =
      model === 'Remote'
        ? 'bg-green-500'
        : model === 'Hybrid'
        ? 'bg-gray-500'
        : 'bg-green-500';
    return (
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${color}`} />
        <span className="text-sm text-gray-700">{model}</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="p-6">
        <div className="flex flex-1 flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-blue-50 border-blue-100">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total Employees
                </CardTitle>
                <Users className="h-5 w-5 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900 mb-2">128</div>
                <div className="flex items-center gap-1 text-xs">
                  <Badge className="bg-green-600 text-white hover:bg-green-600 px-2 py-0.5">
                    +16%
                  </Badge>
                  <span className="text-gray-500">from last month</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border-gray-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  New Employees (This Month)
                </CardTitle>
                <UserPlus className="h-5 w-5 text-gray-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900 mb-2">7</div>
                <div className="flex items-center gap-1 text-xs">
                  <Badge className="bg-green-600 text-white hover:bg-green-600 px-2 py-0.5">
                    +5.8%
                  </Badge>
                  <span className="text-gray-500">from last month</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border-gray-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Turnover Rate
                </CardTitle>
                <TrendingDown className="h-5 w-5 text-gray-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  3.1%
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <Badge className="bg-red-100 text-red-700 hover:bg-red-100 px-2 py-0.5">
                    -2.4%
                  </Badge>
                  <span className="text-gray-500">from last month</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border-gray-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Resigned Employees (This Month)
                </CardTitle>
                <UserMinus className="h-5 w-5 text-gray-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900 mb-2">4</div>
                <div className="flex items-center gap-1 text-xs">
                  <Badge className="bg-green-600 text-white hover:bg-green-600 px-2 py-0.5">
                    +21%
                  </Badge>
                  <span className="text-gray-500">from last month</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Employee List */}
          <Card className="bg-white border-gray-200">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-semibold text-gray-900">
                  Employee List
                </CardTitle>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search employee"
                      className="pl-10 w-64 border-gray-300"
                      value={globalFilter ?? ''}
                      onChange={(e) => setGlobalFilter(e.target.value)}
                    />
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="flex items-center gap-2 border-gray-300 bg-transparent"
                      >
                        <Filter className="h-4 w-4" />
                        Filter
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem
                        onClick={() => setDepartmentFilter('all')}
                        className="flex items-center justify-between"
                      >
                        All Departments
                        {departmentFilter === 'all' && (
                          <Check className="h-4 w-4" />
                        )}
                      </DropdownMenuItem>
                      {departments.map((dept) => (
                        <DropdownMenuItem
                          key={dept}
                          onClick={() => setDepartmentFilter(dept)}
                          className="flex items-center justify-between"
                        >
                          {dept}
                          {departmentFilter === dept && (
                            <Check className="h-4 w-4" />
                          )}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span>Sort by:</span>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="outline"
                          className="flex items-center gap-1 border-gray-300 bg-transparent"
                        >
                          Name
                          <ChevronDown className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem
                          onClick={() =>
                            setSorting([{ id: 'name', desc: false }])
                          }
                        >
                          Name (A-Z)
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() =>
                            setSorting([{ id: 'name', desc: true }])
                          }
                        >
                          Name (Z-A)
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() =>
                            setSorting([{ id: 'joinDate', desc: false }])
                          }
                        >
                          Join Date
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() =>
                            setSorting([{ id: 'department', desc: false }])
                          }
                        >
                          Department
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <Button
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                    onClick={handleAddEmployee}
                  >
                    New Employee
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-gray-200">
                <Table>
                  <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow
                        key={headerGroup.id}
                        className="border-b border-gray-200 bg-gray-50"
                      >
                        {headerGroup.headers.map((header) => (
                          <TableHead
                            key={header.id}
                            className="h-12 text-gray-700 font-medium"
                          >
                            {header.isPlaceholder
                              ? null
                              : flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                )}
                          </TableHead>
                        ))}
                      </TableRow>
                    ))}
                  </TableHeader>
                  <TableBody>
                    {table.getRowModel().rows?.length ? (
                      table.getRowModel().rows.map((row) => (
                        <TableRow
                          key={row.id}
                          className="hover:bg-gray-50 border-b border-gray-100"
                        >
                          {row.getVisibleCells().map((cell) => (
                            <TableCell key={cell.id} className="py-4">
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                              )}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={columns.length}
                          className="h-24 text-center"
                        >
                          No results.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              <div className="flex items-center justify-between mt-6">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>Show</span>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 border-gray-300 bg-transparent"
                      >
                        {table.getState().pagination.pageSize}{' '}
                        <ChevronDown className="h-3 w-3 ml-1" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      {[10, 25, 50].map((pageSize) => (
                        <DropdownMenuItem
                          key={pageSize}
                          onClick={() => table.setPageSize(pageSize)}
                        >
                          {pageSize}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <span>
                    of {table.getFilteredRowModel().rows.length} results
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            table.previousPage();
                          }}
                          className={
                            !table.getCanPreviousPage()
                              ? 'pointer-events-none opacity-50'
                              : 'cursor-pointer'
                          }
                        />
                      </PaginationItem>
                      {Array.from(
                        { length: Math.min(table.getPageCount(), 5) },
                        (_, i) => {
                          const currentPage =
                            table.getState().pagination.pageIndex + 1;
                          let pageNumber = i + 1;

                          if (table.getPageCount() > 5) {
                            if (currentPage <= 3) {
                              pageNumber = i + 1;
                            } else if (
                              currentPage >=
                              table.getPageCount() - 2
                            ) {
                              pageNumber = table.getPageCount() - 4 + i;
                            } else {
                              pageNumber = currentPage - 2 + i;
                            }
                          }

                          return (
                            <PaginationItem key={pageNumber}>
                              <PaginationLink
                                href="#"
                                isActive={pageNumber === currentPage}
                                onClick={(e) => {
                                  e.preventDefault();
                                  table.setPageIndex(pageNumber - 1);
                                }}
                                className="cursor-pointer"
                              >
                                {pageNumber}
                              </PaginationLink>
                            </PaginationItem>
                          );
                        }
                      )}
                      {table.getPageCount() > 5 && (
                        <PaginationItem>
                          <PaginationEllipsis />
                        </PaginationItem>
                      )}
                      <PaginationItem>
                        <PaginationNext
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            table.nextPage();
                          }}
                          className={
                            !table.getCanNextPage()
                              ? 'pointer-events-none opacity-50'
                              : 'cursor-pointer'
                          }
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
