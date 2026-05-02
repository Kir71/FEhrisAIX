'use client';

import { useEffect, useState } from 'react';
import {
    Users,
    AlertCircle,
    CheckCircle2,
    XCircle,
    AlertTriangle,
    ChevronDown,
    Building2,
    UserCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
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

type EntitlementMode = 'bulk' | 'batch';

export function LeaveEntitlementContent() {
    const { companies, getAllCompanies } = useCompanyStore();
    const { employees, getAllEmployees } = useEmployeeStore();
    const {
        bulkCreateLeaveEntitlements,
        batchCreateLeaveEntitlements,
        batchCreateResult,
        loading,
    } = useLeaveEntitlementStore();

    const [mode, setMode] = useState<EntitlementMode>('bulk');
    const [year, setYear] = useState(new Date().getFullYear());
    const [bulkYear, setBulkYear] = useState(new Date().getFullYear());
    const [overwrite, setOverwrite] = useState(false);
    const [selectedCompanyIds, setSelectedCompanyIds] = useState<number[]>([]);
    const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<number[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isExecuting, setIsExecuting] = useState(false);
    const [showResults, setShowResults] = useState(false);
    const [selectedCompanyForBatch, setSelectedCompanyForBatch] = useState<number | null>(null);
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
            prev.includes(companyId) ? prev.filter((id) => id !== companyId) : [...prev, companyId]
        );
    };

    const handleEmployeeToggle = (employeeId: number) => {
        setSelectedEmployeeIds((prev) =>
            prev.includes(employeeId) ? prev.filter((id) => id !== employeeId) : [...prev, employeeId]
        );
    };

    const handleModeChange = (newMode: EntitlementMode) => {
        setMode(newMode);
        setShowResults(false);
    };

    const handleSubmit = async () => {
        if (mode === 'bulk') {
            if (selectedCompanyIds.length === 0) {
                toast.error('Validation Error', { description: 'Please select at least one company.' });
                return;
            }
            if (!bulkYear) {
                toast.error('Validation Error', { description: 'Please select a year.' });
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
                    if (!response.ok) throw new Error('Failed to create entitlements');
                }
                setIsExecuting(false);
                setShowResults(true);
                toast.success('Success', { description: 'Entitlements created for selected companies.' });
            } catch {
                setIsExecuting(false);
                toast.error('Error', { description: 'Failed to create entitlements. Please try again.' });
            }
        } else {
            if (selectedEmployeeIds.length === 0) {
                toast.error('Validation Error', { description: 'Please select at least one employee.' });
                return;
            }
            if (!year) {
                toast.error('Validation Error', { description: 'Please select a year.' });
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
                    toast.success('Success', { description: 'Entitlements created successfully.' });
                } else {
                    toast.error('Error', { description: 'Failed to create entitlements. Please try again.' });
                }
            } catch {
                setIsExecuting(false);
                toast.error('Error', { description: 'Failed to create entitlements. Please try again.' });
            }
        }
    };

    const modeConfig = [
        { id: 'bulk', label: 'Bulk Mode (By Company)', icon: Building2 },
        { id: 'batch', label: 'Batch Mode (By Employee)', icon: UserCheck },
    ];

    const bulkAffectedEmployees = employees.filter((emp) =>
        selectedCompanyIds.includes(emp.company_id)
    ).length;

    return (
        <div className="space-y-6">
            {/* Info Banner */}
            <div className="flex gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
                <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0 text-blue-600" />
                <div>
                    <p className="text-sm font-medium text-blue-900">About Leave Entitlements</p>
                    <p className="text-sm text-blue-700 mt-0.5">
                        Use <strong>Bulk Mode</strong> to create entitlements for all employees in selected
                        companies, or <strong>Batch Mode</strong> to target specific employees.
                    </p>
                </div>
            </div>

            {/* Mode Tabs + Content Card */}
            <div className="border border-slate-200 bg-white rounded-lg" style={{ overflow: 'clip' }}>
                {/* Mode Tab Bar */}
                <div className="border-b border-slate-200">
                    <div className="flex gap-0">
                        {modeConfig.map((tab) => {
                            const IconComponent = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => handleModeChange(tab.id as EntitlementMode)}
                                    className={`flex items-center gap-2 px-4 py-3 font-medium text-sm border-b-2 transition-colors ${mode === tab.id
                                        ? 'border-blue-600 text-blue-600'
                                        : 'border-transparent text-slate-600 hover:text-slate-900'
                                        }`}
                                >
                                    <IconComponent className="h-4 w-4" />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* ── BULK MODE ── */}
                {mode === 'bulk' && (
                    <div className="divide-y divide-slate-200">
                        {/* Year + Overwrite */}
                        <div className="p-6 space-y-3">
                            <h3 className="text-sm font-semibold text-slate-900">Configuration</h3>
                            <div className="flex flex-col gap-3 w-fit">
                                {/* Year */}
                                <div className="flex items-center gap-3">
                                    <Label className="text-sm text-slate-600 w-24 shrink-0">Year</Label>
                                    <Input
                                        type="number"
                                        min={new Date().getFullYear()}
                                        max={new Date().getFullYear() + 10}
                                        value={bulkYear}
                                        onChange={(e) => setBulkYear(Number(e.target.value))}
                                        className="h-8 w-24 text-sm border-slate-200 text-center"
                                    />
                                </div>

                                {/* Overwrite */}
                                <div className="flex items-center gap-3">
                                    <Label htmlFor="overwrite-bulk" className="text-sm text-slate-600 w-24 shrink-0cursor-pointer">
                                        Overwrite
                                    </Label>
                                    <Switch
                                        id="overwrite-bulk"
                                        checked={overwrite}
                                        onCheckedChange={setOverwrite}
                                        className="data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-200"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Company Selection */}
                        <div className="p-6 space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-semibold text-slate-900">Select Companies</h3>
                                {selectedCompanyIds.length > 0 && (
                                    <span className="text-xs text-blue-600 font-medium">
                                        {selectedCompanyIds.length} selected
                                    </span>
                                )}
                            </div>

                            <div className="border border-slate-200 rounded-lg overflow-hidden">
                                {companies.length === 0 ? (
                                    <div className="px-6 py-10 text-center">
                                        <Building2 className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                                        <p className="text-sm text-slate-500">No companies available</p>
                                    </div>
                                ) : (
                                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                                        {companies.map((company) => {
                                            const employeeCount = employees.filter(
                                                (emp) => emp.company_id === company.id
                                            ).length;
                                            const isChecked = selectedCompanyIds.includes(company.id);
                                            return (
                                                <label
                                                    key={company.id}
                                                    htmlFor={`company-${company.id}`}
                                                    className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${isChecked ? 'bg-blue-50' : 'hover:bg-slate-50'
                                                        }`}
                                                >
                                                    <Checkbox
                                                        id={`company-${company.id}`}
                                                        checked={isChecked}
                                                        onCheckedChange={() => handleCompanyToggle(company.id)}
                                                        className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                                                    />
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-medium text-slate-900">{company.name}</p>
                                                        <p className="text-xs text-slate-500">{company.code}</p>
                                                    </div>
                                                    <span className="text-xs text-slate-500 whitespace-nowrap">
                                                        {employeeCount} {employeeCount === 1 ? 'employee' : 'employees'}
                                                    </span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Summary + Action */}
                        <div className="px-6 py-4 bg-slate-50 space-y-4">
                            {selectedCompanyIds.length > 0 && (
                                <div className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg bg-white">
                                    <Users className="h-4 w-4 text-blue-600 flex-shrink-0" />
                                    <p className="text-sm text-slate-700">
                                        Will create entitlements for{' '}
                                        <strong className="text-slate-900">{bulkAffectedEmployees} employees</strong>{' '}
                                        across{' '}
                                        <strong className="text-slate-900">
                                            {selectedCompanyIds.length}{' '}
                                            {selectedCompanyIds.length === 1 ? 'company' : 'companies'}
                                        </strong>
                                        .
                                    </p>
                                </div>
                            )}
                            <Button
                                onClick={handleSubmit}
                                disabled={loading || isExecuting || selectedCompanyIds.length === 0}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white h-9 text-sm"
                            >
                                {loading || isExecuting ? 'Creating...' : 'Create Leave Entitlements'}
                            </Button>
                        </div>
                    </div>
                )}

                {/* ── BATCH MODE ── */}
                {mode === 'batch' && (
                    <div className="divide-y divide-slate-200">
                        {/* Year + Company Filter + Overwrite */}
                        <div className="p-6 space-y-3">
                            <h3 className="text-sm font-semibold text-slate-900">Configuration</h3>
                            <div className="flex flex-col gap-3 w-fit">
                                {/* Year */}
                                <div className="flex items-center gap-3">
                                    <Label className="text-sm text-slate-600 w-32 shrink-0">Year</Label>
                                    <Input
                                        type="number"
                                        min={new Date().getFullYear()}
                                        max={new Date().getFullYear() + 10}
                                        value={year}
                                        onChange={(e) => setYear(Number(e.target.value))}
                                        className="h-8 w-24 text-sm border-slate-200 text-center"
                                    />
                                </div>

                                {/* Filter by Company */}
                                <div className="flex items-center gap-3">
                                    <Label className="text-sm text-slate-600 w-32 shrink-0">Filter by Company</Label>
                                    <Select
                                        value={selectedCompanyForBatch?.toString() || 'all'}
                                        onValueChange={(value) => {
                                            setSelectedCompanyForBatch(value === 'all' ? null : Number.parseInt(value));
                                            setSelectedEmployeeIds([]);
                                        }}
                                    >
                                        <SelectTrigger className="h-8 w-48 text-sm border-slate-200">
                                            <SelectValue placeholder="All Companies" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Companies</SelectItem>
                                            {companies.map((company) => (
                                                <SelectItem key={company.id} value={company.id.toString()}>
                                                    {company.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Overwrite */}
                                <div className="flex items-center gap-3">
                                    <Label htmlFor="overwrite-batch" className="text-sm text-slate-600 w-32 shrink-0 cursor-pointer">
                                        Overwrite
                                    </Label>
                                    <Switch
                                        id="overwrite-batch"
                                        checked={overwrite}
                                        onCheckedChange={setOverwrite}
                                        className="data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-200"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Employee Selection */}
                        <div className="p-6 space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-semibold text-slate-900">Select Employees</h3>
                                <button
                                    onClick={() => {
                                        if (selectedEmployeeIds.length === filteredEmployees.length) {
                                            setSelectedEmployeeIds([]);
                                        } else {
                                            setSelectedEmployeeIds(filteredEmployees.map((emp) => emp.id));
                                        }
                                    }}
                                    className="text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors"
                                >
                                    {selectedEmployeeIds.length === filteredEmployees.length && filteredEmployees.length > 0
                                        ? 'Deselect All'
                                        : 'Select All'}
                                </button>
                            </div>

                            {/* Search */}
                            <Input
                                placeholder="Search by name or employee number..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="h-9 text-sm border-slate-200"
                            />

                            {/* Employee List */}
                            <div className="border border-slate-200 rounded-lg overflow-hidden">
                                {filteredEmployees.length === 0 ? (
                                    <div className="px-6 py-10 text-center">
                                        <Users className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                                        <p className="text-sm text-slate-500">No employees found</p>
                                    </div>
                                ) : (
                                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                                        {filteredEmployees.map((employee) => {
                                            const isChecked = selectedEmployeeIds.includes(employee.id);
                                            return (
                                                <label
                                                    key={employee.id}
                                                    htmlFor={`employee-${employee.id}`}
                                                    className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${isChecked ? 'bg-blue-50' : 'hover:bg-slate-50'
                                                        }`}
                                                >
                                                    <Checkbox
                                                        id={`employee-${employee.id}`}
                                                        checked={isChecked}
                                                        onCheckedChange={() => handleEmployeeToggle(employee.id)}
                                                        className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                                                    />
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-medium text-slate-900">
                                                            {employee.first_name} {employee.last_name}
                                                        </p>
                                                        <p className="text-xs text-slate-500">
                                                            {employee.employee_no} · {employee.company_name}
                                                        </p>
                                                    </div>
                                                    <span className="text-xs text-slate-500 whitespace-nowrap">
                                                        {employee.department_name || 'N/A'}
                                                    </span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Summary + Action */}
                        <div className="px-6 py-4 bg-slate-50 space-y-4">
                            {selectedEmployeeIds.length > 0 && (
                                <div className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg bg-white">
                                    <Users className="h-4 w-4 text-blue-600 flex-shrink-0" />
                                    <p className="text-sm text-slate-700">
                                        Will create entitlements for{' '}
                                        <strong className="text-slate-900">{selectedEmployeeIds.length}</strong>{' '}
                                        {selectedEmployeeIds.length === 1 ? 'employee' : 'employees'} for year{' '}
                                        <strong className="text-slate-900">{year}</strong>.
                                    </p>
                                </div>
                            )}
                            <Button
                                onClick={handleSubmit}
                                disabled={loading || isExecuting || selectedEmployeeIds.length === 0}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white h-9 text-sm"
                            >
                                {loading || isExecuting ? 'Creating...' : 'Create Leave Entitlements'}
                            </Button>
                        </div>

                        {/* Batch Results */}
                        {showResults && batchCreateResult && (
                            <div className="p-6 space-y-4">
                                <h3 className="text-sm font-semibold text-slate-900">Creation Results</h3>
                                <div className="grid grid-cols-3 gap-3">
                                    <div className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg bg-white">
                                        <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />
                                        <div>
                                            <p className="text-xs text-slate-500">Successful</p>
                                            <p className="text-xl font-bold text-slate-900">{batchCreateResult.successful}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg bg-white">
                                        <XCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                                        <div>
                                            <p className="text-xs text-slate-500">Failed</p>
                                            <p className="text-xl font-bold text-slate-900">{batchCreateResult.failed}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg bg-white">
                                        <Users className="h-5 w-5 text-blue-600 flex-shrink-0" />
                                        <div>
                                            <p className="text-xs text-slate-500">Total</p>
                                            <p className="text-xl font-bold text-slate-900">{batchCreateResult.total_employees}</p>
                                        </div>
                                    </div>
                                </div>

                                {batchCreateResult.results?.failed?.length > 0 && (
                                    <Dialog open={showFailedDialog} onOpenChange={setShowFailedDialog}>
                                        <DialogTrigger asChild>
                                            <button className="flex items-center gap-2 w-full px-4 py-2.5 text-sm font-medium text-red-600 border border-red-200 rounded-lg bg-red-50 hover:bg-red-100 transition-colors">
                                                <AlertTriangle className="h-4 w-4" />
                                                View {batchCreateResult.results.failed.length} Failed{' '}
                                                {batchCreateResult.results.failed.length === 1 ? 'Employee' : 'Employees'}
                                            </button>
                                        </DialogTrigger>
                                        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                                            <DialogHeader>
                                                <DialogTitle>Failed Employees</DialogTitle>
                                                <DialogDescription>
                                                    The following employees could not have their entitlements created.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <div className="space-y-2 mt-4">
                                                {batchCreateResult.results.failed.map(
                                                    (
                                                        failedItem: { employee_id: number; reason: string },
                                                        index: number
                                                    ) => (
                                                        <div
                                                            key={index}
                                                            className="p-4 border border-red-200 rounded-lg bg-red-50"
                                                        >
                                                            <p className="text-sm font-medium text-red-900">
                                                                Employee ID: {failedItem.employee_id}
                                                            </p>
                                                            <p className="text-sm text-red-700 mt-1">
                                                                {failedItem.reason || 'Unknown error'}
                                                            </p>
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        </DialogContent>
                                    </Dialog>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}