'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Users,
  AlertCircle,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useCompanyStore } from '@/lib/stores/hr/company';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import { useLeaveEntitlementStore } from '@/lib/stores/hr/leave-entitlements';
import { toast } from 'sonner';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

export default function LeaveEntitlementPage() {
  const router = useRouter();

  const { companies, getAllCompanies } = useCompanyStore();
  const { employees, getAllEmployees } = useEmployeeStore();
  const {
    bulkCreateLeaveEntitlements,
    batchCreateLeaveEntitlements,
    batchCreateResult,
    loading,
  } = useLeaveEntitlementStore();

  const [mode, setMode] = useState<'bulk' | 'batch'>('bulk');
  const [year, setYear] = useState(new Date().getFullYear());
  const [bulkYear, setBulkYear] = useState(new Date().getFullYear());
  const [overwrite, setOverwrite] = useState(false);
  const [selectedCompanyIds, setSelectedCompanyIds] = useState<number[]>([]);
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<number[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [selectedCompanyForBatch, setSelectedCompanyForBatch] = useState<
    number | null
  >(null);
  const [showFailedDialog, setShowFailedDialog] = useState(false);

  useEffect(() => {
    getAllCompanies();
    getAllEmployees();
  }, [getAllCompanies, getAllEmployees]);

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch =
      emp.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.employee_no?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCompany = selectedCompanyForBatch
      ? emp.company_id === selectedCompanyForBatch
      : true;

    return matchesSearch && matchesCompany;
  });

  const handleCompanyToggle = (companyId: number) => {
    setSelectedCompanyIds((prev) =>
      prev.includes(companyId)
        ? prev.filter((id) => id !== companyId)
        : [...prev, companyId]
    );
  };

  const handleEmployeeToggle = (employeeId: number) => {
    setSelectedEmployeeIds((prev) =>
      prev.includes(employeeId)
        ? prev.filter((id) => id !== employeeId)
        : [...prev, employeeId]
    );
  };

  const handleSubmit = async () => {
    console.log('Submitting with mode:', mode);
    if (mode === 'bulk') {
      if (selectedCompanyIds.length === 0) {
        toast.error('Validation Error', {
          description: 'Please select at least one company.',
        });
        return;
      }

      if (!bulkYear) {
        toast.error('Validation Error', {
          description: 'Please select a year.',
        });
        return;
      }

      setIsExecuting(true);
      try {
        for (const companyId of selectedCompanyIds) {
          const response = await bulkCreateLeaveEntitlements({
            year: bulkYear,
            company_id: companyId,
            overwrite,
          });

          if (!response.ok) {
            throw new Error('Failed to create entitlements');
          }
        }

        setIsExecuting(false);
        setShowResults(true);
        toast.success('Success', {
          description: `Entitlements created for selected companies.`,
        });
      } catch {
        setIsExecuting(false);
        toast.error('Error', {
          description: 'Failed to create entitlements. Please try again.',
        });
      }
    } else {
      if (selectedEmployeeIds.length === 0) {
        toast.error('Validation Error', {
          description: 'Please select at least one employee.',
        });
        return;
      }

      if (!year) {
        toast.error('Validation Error', {
          description: 'Please select a year.',
        });
        return;
      }

      setIsExecuting(true);
      try {
        const response = await batchCreateLeaveEntitlements({
          year,
          employee_ids: selectedEmployeeIds,
          overwrite,
        });

        setIsExecuting(false);

        if (response.ok) {
          setShowResults(true);
          toast.success('Success', {
            description: `Entitlements created successfully.`,
          });
        } else {
          toast.error('Error', {
            description: 'Failed to create entitlements. Please try again.',
          });
        }
      } catch {
        setIsExecuting(false);
        toast.error('Error', {
          description: 'Failed to create entitlements. Please try again.',
        });
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push('/admin')}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="w-full mx-auto space-y-6">
          {/* Info Alert */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900">
                  <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100">
                  Leave Entitlement
                </h3>
                <p className="text-sm text-blue-800 dark:text-blue-200 leading-relaxed">
                  Choose between Bulk Mode to create entitlements for all
                  employees in selected companies, or Batch Mode to create
                  entitlements for specific employees.
                </p>
              </div>
            </div>
          </div>

          {/* Mode Selection */}
          <Tabs
            value={mode}
            onValueChange={(value) => setMode(value as 'bulk' | 'batch')}
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="bulk">Bulk Mode (By Company)</TabsTrigger>
              <TabsTrigger value="batch">Batch Mode (By Employee)</TabsTrigger>
            </TabsList>

            {/* Bulk Mode - Company Selection */}
            <TabsContent value="bulk" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Bulk Create Leave Entitlements</CardTitle>
                  <CardDescription>
                    Select companies to create leave entitlements for all
                    employees in those companies
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Configuration */}
                  <div className="grid gap-4">
                    <div className="space-y-2">
                      <Label>Year</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="w-full justify-start text-left font-normal bg-transparent"
                          >
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            {bulkYear}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[200px] p-2" align="start">
                          <div className="max-h-[300px] overflow-y-auto space-y-1">
                            {Array.from(
                              { length: 11 },
                              (_, i) => new Date().getFullYear() + i
                            ).map((y) => (
                              <Button
                                key={y}
                                variant={bulkYear === y ? 'default' : 'ghost'}
                                className="w-full justify-start"
                                onClick={() => setBulkYear(y)}
                              >
                                {y}
                              </Button>
                            ))}
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="overwrite-bulk"
                        checked={overwrite}
                        onCheckedChange={setOverwrite}
                      />
                      <Label htmlFor="overwrite-bulk">
                        Overwrite existing entitlements
                      </Label>
                    </div>
                  </div>

                  {/* Company Selection */}
                  <div className="space-y-4">
                    <Label>Select Companies</Label>
                    <div className="border rounded-lg p-4 max-h-96 overflow-y-auto space-y-2">
                      {companies.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-8">
                          No companies available
                        </p>
                      ) : (
                        companies.map((company) => {
                          const employeeCount = employees.filter(
                            (emp) => emp.company_id === company.id
                          ).length;
                          return (
                            <div
                              key={company.id}
                              className="flex items-center space-x-2 p-3 hover:bg-muted rounded-md"
                            >
                              <Checkbox
                                id={`company-${company.id}`}
                                checked={selectedCompanyIds.includes(
                                  company.id
                                )}
                                onCheckedChange={() =>
                                  handleCompanyToggle(company.id)
                                }
                              />
                              <Label
                                htmlFor={`company-${company.id}`}
                                className="flex-1 cursor-pointer"
                              >
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="font-medium">
                                      {company.name}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                      {company.code}
                                    </p>
                                  </div>
                                  <div className="text-sm text-muted-foreground">
                                    {employeeCount}{' '}
                                    {employeeCount === 1
                                      ? 'employee'
                                      : 'employees'}
                                  </div>
                                </div>
                              </Label>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Summary */}
                  {selectedCompanyIds.length > 0 && (
                    <Alert>
                      <Users className="h-4 w-4" />
                      <AlertTitle>Summary</AlertTitle>
                      <AlertDescription>
                        This will create leave entitlements for{' '}
                        <strong>
                          {
                            employees.filter((emp) =>
                              selectedCompanyIds.includes(emp.company_id)
                            ).length
                          }{' '}
                          employees
                        </strong>{' '}
                        across <strong>{selectedCompanyIds.length}</strong>{' '}
                        selected{' '}
                        {selectedCompanyIds.length === 1
                          ? 'company'
                          : 'companies'}
                        .
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Action Button */}
                  <Button
                    onClick={handleSubmit}
                    disabled={
                      loading || isExecuting || selectedCompanyIds.length === 0
                    }
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {loading || isExecuting
                      ? 'Creating...'
                      : 'Create Leave Entitlements'}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Batch Mode - Employee Selection */}
            <TabsContent value="batch" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Batch Create Leave Entitlements</CardTitle>
                  <CardDescription>
                    Select specific employees to create leave entitlements for
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Configuration */}
                  <div className="grid gap-4">
                    <div className="space-y-2">
                      <Label>Year</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="w-full justify-start text-left font-normal bg-transparent"
                          >
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            {year}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[200px] p-2" align="start">
                          <div className="max-h-[300px] overflow-y-auto space-y-1">
                            {Array.from(
                              { length: 11 },
                              (_, i) => new Date().getFullYear() + i
                            ).map((y) => (
                              <Button
                                key={y}
                                variant={year === y ? 'default' : 'ghost'}
                                className="w-full justify-start"
                                onClick={() => setYear(y)}
                              >
                                {y}
                              </Button>
                            ))}
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="company-filter">Filter by Company</Label>
                      <Select
                        value={selectedCompanyForBatch?.toString() || 'all'}
                        onValueChange={(value) => {
                          setSelectedCompanyForBatch(
                            value === 'all' ? null : Number.parseInt(value)
                          );
                          setSelectedEmployeeIds([]); // Reset selected employees when company changes
                        }}
                      >
                        <SelectTrigger id="company-filter">
                          <SelectValue placeholder="All Companies" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Companies</SelectItem>
                          {companies.map((company) => (
                            <SelectItem
                              key={company.id}
                              value={company.id.toString()}
                            >
                              {company.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="overwrite-batch"
                        checked={overwrite}
                        onCheckedChange={setOverwrite}
                      />
                      <Label htmlFor="overwrite-batch">
                        Overwrite existing entitlements
                      </Label>
                    </div>
                  </div>

                  {/* Search */}
                  <div className="space-y-2">
                    <Label>Search Employees</Label>
                    <Input
                      placeholder="Search by name or employee number..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  {/* Employee Selection */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <Label>Select Employees</Label>
                      <Button
                        variant="ghost"
                        className="border-2 mb-2"
                        size="sm"
                        onClick={() => {
                          if (
                            selectedEmployeeIds.length ===
                            filteredEmployees.length
                          ) {
                            setSelectedEmployeeIds([]);
                          } else {
                            setSelectedEmployeeIds(
                              filteredEmployees.map((emp) => emp.id)
                            );
                          }
                        }}
                      >
                        {selectedEmployeeIds.length === filteredEmployees.length
                          ? 'Deselect All'
                          : 'Select All'}
                      </Button>
                    </div>
                    <div className="border rounded-lg p-2 max-h-96 overflow-y-auto space-y-2">
                      {filteredEmployees.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-8">
                          No employees found
                        </p>
                      ) : (
                        filteredEmployees.map((employee) => (
                          <div
                            key={employee.id}
                            className="flex items-center space-x-2 p-3 hover:bg-muted rounded-md"
                          >
                            <Checkbox
                              id={`employee-${employee.id}`}
                              checked={selectedEmployeeIds.includes(
                                employee.id
                              )}
                              onCheckedChange={() =>
                                handleEmployeeToggle(employee.id)
                              }
                            />
                            <Label
                              htmlFor={`employee-${employee.id}`}
                              className="flex-1 cursor-pointer"
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="font-medium">
                                    {employee.first_name} {employee.last_name}
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    {employee.employee_no} •{' '}
                                    {employee.company_name}
                                  </p>
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {employee.department_name || 'N/A'}
                                </div>
                              </div>
                            </Label>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Summary */}
                  {selectedEmployeeIds.length > 0 && (
                    <Alert>
                      <Users className="h-4 w-4" />
                      <AlertTitle>Summary</AlertTitle>
                      <AlertDescription>
                        This will create leave entitlements for{' '}
                        <strong>{selectedEmployeeIds.length}</strong> selected{' '}
                        {selectedEmployeeIds.length === 1
                          ? 'employee'
                          : 'employees'}{' '}
                        for year <strong>{year}</strong>.
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Action Button */}
                  <Button
                    onClick={handleSubmit}
                    disabled={
                      loading || isExecuting || selectedEmployeeIds.length === 0
                    }
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {loading || isExecuting
                      ? 'Creating...'
                      : 'Create Leave Entitlements'}
                  </Button>
                </CardContent>
              </Card>

              {/* Results Display for Batch Mode */}
              {showResults && batchCreateResult && (
                <Card>
                  <CardHeader>
                    <CardTitle>Batch Creation Results</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-3 gap-4">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                          <div>
                            <p className="text-sm text-muted-foreground">
                              Success
                            </p>
                            <p className="text-2xl font-bold">
                              {batchCreateResult.successful}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <XCircle className="h-5 w-5 text-red-600" />
                          <div>
                            <p className="text-sm text-muted-foreground">
                              Failed
                            </p>
                            <p className="text-2xl font-bold">
                              {batchCreateResult.failed}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-5 w-5 text-blue-600" />
                          <div>
                            <p className="text-sm text-muted-foreground">
                              Total
                            </p>
                            <p className="text-2xl font-bold">
                              {batchCreateResult.total_employees}
                            </p>
                          </div>
                        </div>
                      </div>

                      {batchCreateResult.results?.failed &&
                        batchCreateResult.results.failed.length > 0 && (
                          <Dialog
                            open={showFailedDialog}
                            onOpenChange={setShowFailedDialog}
                          >
                            <DialogTrigger asChild>
                              <Button variant="outline" className="w-full">
                                <AlertTriangle className="h-4 w-4 mr-2" />
                                View {
                                  batchCreateResult.results.failed.length
                                }{' '}
                                Failed Employee
                                {batchCreateResult.results.failed.length > 1
                                  ? 's'
                                  : ''}
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle>Failed Employees</DialogTitle>
                                <DialogDescription>
                                  The following employees could not have their
                                  entitlements created
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-2 mt-4">
                                {batchCreateResult.results.failed.map(
                                  (
                                    failedItem: {
                                      employee_id: number;
                                      reason: string;
                                    },
                                    index: number
                                  ) => (
                                    <div
                                      key={index}
                                      className="p-4 border border-red-200 rounded-lg bg-red-50 dark:bg-red-950/20"
                                    >
                                      <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                          <p className="font-medium text-red-900 dark:text-red-100">
                                            Employee ID:{' '}
                                            {failedItem.employee_id}
                                          </p>
                                          <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                                            {failedItem.reason ||
                                              'Unknown error'}
                                          </p>
                                        </div>
                                      </div>
                                    </div>
                                  )
                                )}
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
