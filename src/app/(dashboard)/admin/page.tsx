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
  Plus,
  ChevronLeft,
  ChevronRight,
  Columns3,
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
  type VisibilityState,
} from '@tanstack/react-table';
import { useDashboardStore } from '@/lib/stores/hr/dashboard';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';

type TableEmployee = {
  id: string;
  id_employee_no: string;
  name: string;
  avatar: string;
  jobTitle: string;
  branch: string;
  department: string;
  employmentType: string;
  workModel: string;
  joinDate: string;
  status: string;
  confirmed_date: string;
  resigned_date: string;
  manager_name: string;

};

const HomePage = () => {
  const router = useRouter();
  const pathName = usePathname();
  const [urlPath, setUrlPath] = useState('');
  const [urlPrefix, setUrlPrefix] = useState('');
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [branchFilter, setBranchFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    confirmed_date: false,
    resigned_date: false,
    manager_name: false,
  });

  const { stats, getDashboardStats } = useDashboardStore();
  const { employees, getAllEmployees } = useEmployeeStore();

  useEffect(() => {
    const prefix = pathName.split('/')[1];
    const path = pathName.replace(`/${prefix}`, '') || '/';
    setUrlPath(path);
    setUrlPrefix(prefix);
  }, [pathName, urlPrefix]);

  useEffect(() => {
    getDashboardStats();
    getAllEmployees();
  }, [getDashboardStats, getAllEmployees]);

  const transformedEmployees = useMemo((): TableEmployee[] => {
    if (!employees || employees.length === 0) return [];

    return employees.map((employee) => {
      // Format employee name
      const fullName = `${employee.first_name} ${employee.last_name}`;

      // Format join date
      const joinDate = new Date(employee.joined_date).toLocaleDateString(
        'en-GB',
        {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }
      );

      // Format confirmed date
      const confirmedDate = employee.confirmed_date
        ? new Date(employee.confirmed_date).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
        : 'N/A';

      // Format resigned date
      const resignedDate = employee.resigned_date
        ? new Date(employee.resigned_date).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
        : 'N/A';

      // employment status
      let status = 'Inactive';
      if (employee.employee_status) {
        status = employee.employee_status ? 'Active' : 'Inactive';
      }

      // employment type
      const employmentType = employee.employee_status
        ? 'Full-Time'
        : 'Inactive';

      return {
        id: employee.id.toString(),
        id_employee_no: employee.employee_no,
        name: fullName,
        avatar: employee.img_url || '/placeholder.svg',
        jobTitle: employee.job_title || 'N/A',
        department: employee.department_name || 'N/A',
        branch: employee.branch_name || 'N/A',
        employmentType: employmentType,
        workModel: 'On-Site',
        joinDate: joinDate,
        confirmed_date: confirmedDate,
        resigned_date: resignedDate,
        manager_name: employee.manager_name || 'N/A',
        status: status,
      };
    });
  }, [employees]);

  const departments = useMemo(() => {
    const uniqueDepts = Array.from(
      new Set(
        transformedEmployees
          .map((emp) => emp.department)
          .filter((dept) => dept !== 'N/A')
      )
    );
    return uniqueDepts.sort();
  }, [transformedEmployees]);

  const branches = useMemo(() => {
    const uniqueBranches = Array.from(
      new Set(
        transformedEmployees
          .map((emp) => emp.branch)
          .filter((branch) => branch !== 'N/A')
      )
    );
    return uniqueBranches.sort();
  }, [transformedEmployees]);

  const statuses = useMemo(() => {
    const uniqueStatuses = Array.from(
      new Set(transformedEmployees.map((emp) => emp.status))
    );
    return uniqueStatuses.sort();
  }, [transformedEmployees]);

  const columns = useMemo<ColumnDef<TableEmployee>[]>(
    () => [
      {
        accessorKey: 'id_employee_no',
        header: 'Employee ID',
        cell: ({ row }) => (
          <span
            className="font-bold cursor-pointer underline text-blue-600 hover:text-blue-700"
            onClick={() => router.push(`admin/employee/${row.original.id}`)}
          >
            {row.getValue('id_employee_no')}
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
                  {row.getValue('id_employee_no')}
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
        accessorKey: 'branch',
        header: 'Branch',
        cell: ({ row }) => (
          <span className="text-gray-700">{row.getValue('branch')}</span>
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
        header: 'Joined Date',
        cell: ({ row }) => (
          <span className="text-gray-700">{row.getValue('joinDate')}</span>
        ),
      },
      {
        accessorKey: 'confirmed_date',
        header: 'Confirmed Date',
        cell: ({ row }) => (
          <span className="text-gray-700">{row.getValue('confirmed_date')}</span>
        ),
      },
      {
        accessorKey: 'resigned_date',
        header: 'Resigned Date',
        cell: ({ row }) => (
          <span className="text-gray-700">{row.getValue('resigned_date')}</span>
        ),
      },
      {
        accessorKey: 'manager_name',
        header: 'Manager Name',
        cell: ({ row }) => (
          <span className="text-gray-700">{row.getValue('manager_name')}</span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => getStatusBadge(row.getValue('status')),
      },
    ],
    [router]
  );

  const filteredData = useMemo(() => {
    let data = transformedEmployees;

    if (departmentFilter !== 'all') {
      data = data.filter((emp) => emp.department === departmentFilter);
    }

    if (branchFilter !== 'all') {
      data = data.filter((emp) => emp.branch === branchFilter);
    }

    if (statusFilter !== 'all') {
      data = data.filter((emp) => emp.status === statusFilter);
    }

    return data;
  }, [departmentFilter, branchFilter, statusFilter, transformedEmployees]);

  const table = useReactTable({
    data: filteredData,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      columnFilters,
      globalFilter,
      columnVisibility,
    },
    globalFilterFn: (row, columnId, value) => {
      const name = row.getValue('name') as string;
      const employeeId = row.getValue('id_employee_no') as string;
      const searchValue = value.toLowerCase();

      return (
        name.toLowerCase().includes(searchValue) ||
        employeeId.toLowerCase().includes(searchValue)
      );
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
      case 'Resigned':
        return (
          <Badge className="bg-red-100 text-red-700 hover:bg-red-100 border-0 font-medium">
            Resigned
          </Badge>
        );
      case 'Inactive':
        return (
          <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 border-0 font-medium">
            Inactive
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
          : 'bg-blue-500';
    return (
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${color}`} />
        <span className="text-sm text-gray-700">{model}</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen">
      <div className="p-6 space-y-6">
        {/* Header Section */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Employee Dashboard</h1>
            <p className="text-sm text-gray-600 mt-2">View and manage all employees in your organization</p>
          </div>
          <Button
            className="bg-blue-600 hover:bg-blue-700 text-white"
            onClick={() => router.push(`${urlPrefix}/add-employee`)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Employee
          </Button>
        </div>

        <div className="flex flex-1 flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-blue-50 border-blue-100">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total Active Employees
                </CardTitle>
                <Users className="h-5 w-5 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {stats?.empStatistics?.Total_Active_Employees || 0}
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <Badge className="bg-green-600 text-white hover:bg-green-600 px-2 py-0.5">
                    {stats?.empStatistics?.Active_Percentage + '%' || '0%'}
                  </Badge>
                  <span className="text-gray-500">of total employees</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border-gray-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Male Employees
                </CardTitle>
                <UserPlus className="h-5 w-5 text-gray-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {stats?.empStatistics?.Total_Male_Employees || 0}
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <Badge className="bg-blue-600 text-white hover:bg-blue-600 px-2 py-0.5">
                    {stats?.empStatistics?.Male_Percentage + '%' || '0%'}
                  </Badge>
                  <span className="text-gray-500">of total employees</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border-gray-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Female Employees
                </CardTitle>
                <TrendingDown className="h-5 w-5 text-gray-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {stats?.empStatistics?.Total_Female_Employees || 0}
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <Badge className="bg-pink-600 text-white hover:bg-pink-600 px-2 py-0.5">
                    {stats?.empStatistics?.Female_Percentage + '%' || '0%'}
                  </Badge>
                  <span className="text-gray-500">of total employees</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border-gray-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Resigned Employees
                </CardTitle>
                <UserMinus className="h-5 w-5 text-gray-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {stats?.empStatistics?.Total_Resigned_Employees || 0}
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <Badge className="bg-red-100 text-red-700 hover:bg-red-100 px-2 py-0.5">
                    {stats?.empStatistics?.Resigned_Percentage + '%' || '0%'}
                  </Badge>
                  <span className="text-gray-500">turnover rate</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="border border-slate-200 bg-white rounded-lg overflow-clip">
            {/* Sticky Header with Filters and Pagination */}
            <div className="sticky top-0 z-20 bg-white">
              <div className="pb-4 px-6 pt-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Employee List
                </h2>

                {/* Filters Row */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="relative flex-1 max-w-xs">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search by name or employee ID"
                      className="pl-10 border-gray-300"
                      value={globalFilter ?? ''}
                      onChange={(e) => setGlobalFilter(e.target.value)}
                    />
                  </div>

                  {/* Branch Filter */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="flex items-center gap-2 border-gray-300 bg-transparent"
                      >
                        <Filter className="h-4 w-4" />
                        Branch
                        {branchFilter !== 'all' && (
                          <Badge
                            variant="secondary"
                            className="ml-1 px-1.5 py-0.5 text-xs"
                          >
                            {branchFilter}
                          </Badge>
                        )}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem
                        onClick={() => setBranchFilter('all')}
                        className="flex items-center justify-between"
                      >
                        All Branches
                        {branchFilter === 'all' && (
                          <Check className="h-4 w-4" />
                        )}
                      </DropdownMenuItem>
                      {branches.map((branch) => (
                        <DropdownMenuItem
                          key={branch}
                          onClick={() => setBranchFilter(branch)}
                          className="flex items-center justify-between"
                        >
                          {branch}
                          {branchFilter === branch && (
                            <Check className="h-4 w-4" />
                          )}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* Department Filter */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="flex items-center gap-2 border-gray-300 bg-transparent"
                      >
                        <Filter className="h-4 w-4" />
                        Department
                        {departmentFilter !== 'all' && (
                          <Badge
                            variant="secondary"
                            className="ml-1 px-1.5 py-0.5 text-xs"
                          >
                            {departmentFilter}
                          </Badge>
                        )}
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

                  {/* Status Filter */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="flex items-center gap-2 border-gray-300 bg-transparent"
                      >
                        <Filter className="h-4 w-4" />
                        Status
                        {statusFilter !== 'all' && (
                          <Badge
                            variant="secondary"
                            className="ml-1 px-1.5 py-0.5 text-xs"
                          >
                            {statusFilter}
                          </Badge>
                        )}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem
                        onClick={() => setStatusFilter('all')}
                        className="flex items-center justify-between"
                      >
                        All Statuses
                        {statusFilter === 'all' && (
                          <Check className="h-4 w-4" />
                        )}
                      </DropdownMenuItem>
                      {statuses.map((status) => (
                        <DropdownMenuItem
                          key={status}
                          onClick={() => setStatusFilter(status)}
                          className="flex items-center justify-between"
                        >
                          {status}
                          {statusFilter === status && (
                            <Check className="h-4 w-4" />
                          )}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* Sort By */}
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
                          Joined Date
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
                </div>

                {/* Top Pagination Bar */}
                <div className="flex items-center justify-between border-t border-slate-200 px-0 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-600 font-medium">
                      {table.getFilteredRowModel().rows.length === 0
                        ? '0 items'
                        : `${table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}–${Math.min(
                          (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                          table.getFilteredRowModel().rows.length
                        )} of ${table.getFilteredRowModel().rows.length}`}
                    </span>
                    <select
                      value={table.getState().pagination.pageSize}
                      onChange={(e) => {
                        table.setPageSize(Number(e.target.value));
                      }}
                      className="px-2 py-1 h-8 text-xs font-medium border border-slate-200 rounded text-slate-600 bg-white hover:bg-slate-50 transition-colors"
                    >
                      <option value={10}>10 per page</option>
                      <option value={25}>25 per page</option>
                      <option value={50}>50 per page</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => table.previousPage()}
                      disabled={!table.getCanPreviousPage()}
                      className="px-2 py-1 h-8 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronLeft className="h-3 w-3" />
                    </button>
                    <div className="flex items-center gap-1">
                      {Array.from(
                        { length: Math.min(table.getPageCount(), 5) },
                        (_, i) => {
                          let pageNum;
                          const totalPages = table.getPageCount();
                          const currentPage = table.getState().pagination.pageIndex + 1;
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
                              onClick={() => table.setPageIndex(pageNum - 1)}
                              className={`px-2 py-1 h-8 text-xs font-medium border rounded transition-colors ${currentPage === pageNum
                                  ? 'bg-blue-600 text-white border-blue-600'
                                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                              {pageNum}
                            </button>
                          );
                        }
                      )}
                    </div>
                    <button
                      onClick={() => table.nextPage()}
                      disabled={!table.getCanNextPage()}
                      className="px-2 py-1 h-8 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronRight className="h-3 w-3" />
                    </button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="p-1.5 h-8 w-8 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors" title="Column settings">
                          <Columns3 className="h-4 w-4" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <div className="border-b border-slate-200 px-4 py-3">
                          <p className="text-xs font-semibold text-slate-700">Visible Columns</p>
                        </div>
                        <div className="space-y-2 px-4 py-3">
                          {table.getAllColumns().map((column) => (
                            <label key={column.id} className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={column.getIsVisible()}
                                onChange={(e) => column.toggleVisibility(e.target.checked)}
                                className="rounded"
                              />
                              <span className="text-xs text-slate-600">
                                {column.id.charAt(0).toUpperCase() + column.id.slice(1)}
                              </span>
                            </label>
                          ))}
                        </div>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="border-b border-slate-200 overflow-hidden">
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

            {/* Bottom Pagination Bar */}
            <div className="flex items-center justify-between border-t border-slate-200 px-6 py-3 bg-slate-50">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-600 font-medium">
                  {table.getFilteredRowModel().rows.length === 0
                    ? '0 items'
                    : `${table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}–${Math.min(
                      (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                      table.getFilteredRowModel().rows.length
                    )} of ${table.getFilteredRowModel().rows.length}`}
                </span>
                <select
                  value={table.getState().pagination.pageSize}
                  onChange={(e) => {
                    table.setPageSize(Number(e.target.value));
                  }}
                  className="px-2 py-1 h-8 text-xs font-medium border border-slate-200 rounded text-slate-600 bg-white hover:bg-slate-50 transition-colors"
                >
                  <option value={10}>10 per page</option>
                  <option value={25}>25 per page</option>
                  <option value={50}>50 per page</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  className="px-2 py-1 h-8 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="h-3 w-3" />
                </button>
                <div className="flex items-center gap-1">
                  {Array.from(
                    { length: Math.min(table.getPageCount(), 5) },
                    (_, i) => {
                      let pageNum;
                      const totalPages = table.getPageCount();
                      const currentPage = table.getState().pagination.pageIndex + 1;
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
                          onClick={() => table.setPageIndex(pageNum - 1)}
                          className={`px-2 py-1 h-8 text-xs font-medium border rounded transition-colors ${currentPage === pageNum
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                          {pageNum}
                        </button>
                      );
                    }
                  )}
                </div>
                <button
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  className="px-2 py-1 h-8 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="h-3 w-3" />
                </button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="p-1.5 h-8 w-8 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors" title="Column settings">
                      <Columns3 className="h-4 w-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <div className="border-b border-slate-200 px-4 py-3">
                      <p className="text-xs font-semibold text-slate-700">Visible Columns</p>
                    </div>
                    <div className="space-y-2 px-4 py-3">
                      {table.getAllColumns().map((column) => (
                        <label key={column.id} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={column.getIsVisible()}
                            onChange={(e) => column.toggleVisibility(e.target.checked)}
                            className="rounded"
                          />
                          <span className="text-xs text-slate-600">
                            {column.id.charAt(0).toUpperCase() + column.id.slice(1)}
                          </span>
                        </label>
                      ))}
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;