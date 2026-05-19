'use client';

import type React from 'react';
import { useState, useEffect } from 'react';
import {
    Plus, Search, Edit, Trash2,
    Building2, MapPin, GitBranch, Layers, Database, Flag,
    ChevronDown, Check, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { PhoneInput } from '@/components/custom/phone-input';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useCompanyStore } from '@/lib/stores/hr/company';
import { useRegionStore } from '@/lib/stores/hr/region';
import { useBranchStore } from '@/lib/stores/hr/branch';
import { useDepartmentStore } from '@/lib/stores/hr/department';
import { useDivisionStore } from '@/lib/stores/hr/division';
import { useHrStateStore } from '@/lib/stores/hr/state';
import { useRefStore } from '@/lib/stores/ref/index';

type TabType = 'company' | 'state' | 'region' | 'branch' | 'department' | 'division';

const DAYS = [
    { value: '0', label: 'Sunday' },
    { value: '1', label: 'Monday' },
    { value: '2', label: 'Tuesday' },
    { value: '3', label: 'Wednesday' },
    { value: '4', label: 'Thursday' },
    { value: '5', label: 'Friday' },
    { value: '6', label: 'Saturday' },
];

interface Company {
    id: number;
    code: string;
    name: string;
    description: string | null;
    address: string | null;
    contact_no: string | null;
    email: string | null;
    website: string | null;
    registration_no: string | null;
    tax_id: string | null;
    is_active: boolean;
}

interface Region {
    id: number;
    code: string;
    name: string;
    description: string | null;
    company_id: number;
    is_active: boolean;
}

interface Branch {
    id: number;
    code: string;
    name: string;
    description: string | null;
    company_id: number;
    region_id: number;
    state_id: number | null;
    address: string | null;
    contact_no: string | null;
    email: string | null;
    is_active: boolean;
    company_name?: string;
    region_name?: string;
    state_name?: string;
}

interface Department {
    id: number;
    code: string;
    name: string;
    description: string | null;
    company_id: number;
    is_active: boolean;
}

interface Division {
    id: number;
    code: string;
    name: string;
    description: string | null;
    company_id: number;
    is_active: boolean;
}

const emptyForm = {
    name: '',
    code: '',
    description: '',
    address: '',
    contact_no: '',
    email: '',
    website: '',
    registration_no: '',
    tax_id: '',
    company_id: '',
    region_id: '',
    state_id: '',
    country_id: '',
    weekend_day_1: '6',
    weekend_day_2: '0',
    is_active: true,
};

export default function OrganizationPage() {
    const [activeTab, setActiveTab] = useState<TabType>('company');
    const [searchTerm, setSearchTerm] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [statePopoverOpen, setStatePopoverOpen] = useState(false);
    const [formData, setFormData] = useState<any>({ ...emptyForm });
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    // Stores
    const { companies, loading: companiesLoading, getAllCompanies, createCompany, updateCompany, deleteCompany } = useCompanyStore();
    const { regions, loading: regionsLoading, getAllRegions, createRegion, updateRegion, deleteRegion } = useRegionStore();
    const { branches, loading: branchesLoading, getAllBranches, createBranch, updateBranch, deleteBranch } = useBranchStore();
    const { departments, loading: departmentsLoading, getAllDepartments, createDepartment, updateDepartment, deleteDepartment } = useDepartmentStore();
    const { divisions, loading: divisionsLoading, getAllDivisions, createDivision, updateDivision, deleteDivision } = useDivisionStore();
    const { states: hrStates, loading: statesLoading, getAllStates, createState, updateState, updateStateWeekend, deleteState } = useHrStateStore();
    const { states: refStates, countries, getFnStates, getFnCountries } = useRefStore();

    useEffect(() => {
        getAllCompanies();
        getAllRegions();
        getAllBranches();
        getAllDepartments();
        getAllDivisions();
        getAllStates();
        getFnStates();
        getFnCountries();
    }, [getAllCompanies, getAllRegions, getAllBranches, getAllDepartments, getAllDivisions, getAllStates, getFnStates, getFnCountries]);

    const filteredRegionsForForm = regions.filter(
        (r) => formData.company_id && r.company_id.toString() === formData.company_id
    );

    const getIsLoading = () => {
        switch (activeTab) {
            case 'company': return companiesLoading;
            case 'state': return statesLoading;
            case 'region': return regionsLoading;
            case 'branch': return branchesLoading;
            case 'department': return departmentsLoading;
            case 'division': return divisionsLoading;
            default: return false;
        }
    };

    const getFilteredData = () => {
        const term = searchTerm.toLowerCase();
        switch (activeTab) {
            case 'company': return companies.filter(i => i.name.toLowerCase().includes(term) || i.code.toLowerCase().includes(term));
            case 'state': return hrStates.filter(i => i.name.toLowerCase().includes(term) || i.code.toLowerCase().includes(term));
            case 'region': return regions.filter(i => i.name.toLowerCase().includes(term) || i.code.toLowerCase().includes(term));
            case 'branch': return branches.filter(i => i.name.toLowerCase().includes(term) || i.code.toLowerCase().includes(term));
            case 'department': return departments.filter(i => i.name.toLowerCase().includes(term) || i.code.toLowerCase().includes(term));
            case 'division': return divisions.filter(i => i.name.toLowerCase().includes(term) || i.code.toLowerCase().includes(term));
            default: return [];
        }
    };

    const resetForm = () => {
        setFormData({ ...emptyForm });
        setEditingId(null);
        setShowForm(false);
    };

    const handleAddNew = () => {
        setFormData({ ...emptyForm });
        setEditingId(null);
        setShowForm(true);
    };

    const handleEdit = (item: any) => {
        setEditingId(item.id);
        setFormData({
            ...emptyForm,
            name: item.name ?? '',
            code: item.code ?? '',
            description: item.description ?? '',
            address: item.address ?? '',
            contact_no: item.contact_no ?? '',
            email: item.email ?? '',
            website: item.website ?? '',
            registration_no: item.registration_no ?? '',
            tax_id: item.tax_id ?? '',
            company_id: item.company_id?.toString() ?? '',
            region_id: item.region_id?.toString() ?? '',
            state_id: item.state_id?.toString() ?? '',
            country_id: item.country_id?.toString() ?? '',
            weekend_day_1: item.weekend_day_1?.toString() ?? '6',
            weekend_day_2: item.weekend_day_2?.toString() ?? '0',
            is_active: item.is_active,
        });
        setShowForm(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const label = activeTab.charAt(0).toUpperCase() + activeTab.slice(1);

        try {
            const base = {
                name: formData.name,
                code: formData.code,
                description: formData.description,
                is_active: formData.is_active,
            };

            let payload: any = { ...base };

            if (activeTab === 'company') {
                payload = {
                    ...payload,
                    address: formData.address,
                    contact_no: formData.contact_no,
                    email: formData.email,
                    website: formData.website,
                    registration_no: formData.registration_no,
                    tax_id: formData.tax_id,
                };
            }

            if (['region', 'department', 'division'].includes(activeTab)) {
                payload.company_id = Number.parseInt(formData.company_id);
            }

            if (activeTab === 'branch') {
                payload = {
                    ...payload,
                    company_id: Number.parseInt(formData.company_id),
                    region_id: Number.parseInt(formData.region_id),
                    state_id: formData.state_id ? Number.parseInt(formData.state_id) : null,
                    address: formData.address,
                    contact_no: formData.contact_no,
                    email: formData.email,
                };
            }

            if (activeTab === 'state') {
                payload = {
                    code: formData.code.trim().toUpperCase(),
                    name: formData.name.trim(),
                    country_id: Number.parseInt(formData.country_id),
                    weekend_day_1: Number.parseInt(formData.weekend_day_1),
                    weekend_day_2: Number.parseInt(formData.weekend_day_2),
                    is_active: formData.is_active,
                };
            }

            let response: any;
            if (editingId) {
                const updatePayload = activeTab === 'branch'
                    ? (({ company_id, ...rest }) => rest)(payload)
                    : payload;

                switch (activeTab) {
                    case 'company': response = await updateCompany(editingId, updatePayload); break;
                    case 'state': response = await updateStateWeekend(editingId, {
                        weekend_day_1: Number.parseInt(formData.weekend_day_1),
                        weekend_day_2: Number.parseInt(formData.weekend_day_2),
                    }); break;
                    case 'region': response = await updateRegion(editingId, updatePayload); break;
                    case 'branch': response = await updateBranch(editingId, updatePayload); break;
                    case 'department': response = await updateDepartment(editingId, updatePayload); break;
                    case 'division': response = await updateDivision(editingId, updatePayload); break;
                }
                if (response?.ok) toast.success('Success', { description: `${label} updated successfully.` });
            } else {
                switch (activeTab) {
                    case 'company': response = await createCompany(payload); break;
                    case 'state': response = await createState(payload); break;
                    case 'region': response = await createRegion(payload); break;
                    case 'branch': response = await createBranch(payload); break;
                    case 'department': response = await createDepartment(payload); break;
                    case 'division': response = await createDivision(payload); break;
                }
                if (response?.ok) toast.success('Success', { description: `${label} created successfully.` });
            }

            if (!response?.ok) {
                toast.error('Error', { description: `Failed to save ${label.toLowerCase()}. Please try again.` });
                return;
            }

            resetForm();
        } catch (error) {
            console.error('Error:', error);
            toast.error('Error', { description: 'An error occurred. Please try again.' });
        }
    };

    const handleDelete = async (id: number) => {
        const label = activeTab.charAt(0).toUpperCase() + activeTab.slice(1);
        if (!confirm(`Are you sure you want to delete this ${label}?`)) return;
        try {
            let response: any;
            switch (activeTab) {
                case 'company': response = await deleteCompany(id); break;
                case 'state': response = await deleteState(id); break;
                case 'region': response = await deleteRegion(id); break;
                case 'branch': response = await deleteBranch(id); break;
                case 'department': response = await deleteDepartment(id); break;
                case 'division': response = await deleteDivision(id); break;
            }
            if (response?.ok) {
                toast.success('Success', { description: `${label} deleted successfully.` });
            } else {
                toast.error('Error', { description: `Failed to delete ${label.toLowerCase()}.` });
            }
        } catch {
            toast.error('Error', { description: 'Failed to delete. Please try again.' });
        }
    };

    const tabConfig = [
        { id: 'company', label: 'Company', icon: Building2 },
        { id: 'state', label: 'State', icon: Flag },
        { id: 'region', label: 'Region', icon: MapPin },
        { id: 'branch', label: 'Branch', icon: GitBranch },
        { id: 'division', label: 'Division', icon: Database },
        { id: 'department', label: 'Department', icon: Layers },
    ];

    const filteredData = getFilteredData();
    const isLoading = getIsLoading();
    const label = activeTab.charAt(0).toUpperCase() + activeTab.slice(1);

    // Pagination
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

    const CompanySelect = () => (
        <div className="space-y-2">
            <Label htmlFor="company_id">Company *</Label>
            <select
                id="company_id"
                required
                value={formData.company_id}
                onChange={(e) => setFormData({
                    ...formData,
                    company_id: e.target.value,
                    region_id: '',
                    state_id: '',
                })}
                className="w-full px-3 py-2 h-9 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
                <option value="">Select a company</option>
                {companies.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                ))}
            </select>
        </div>
    );

    return (
        <div className="space-y-6 p-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Organization</h1>
                    <p className="text-sm text-slate-600 mt-1">
                        Manage organizational structure including companies, states, regions, branches, departments, and divisions
                    </p>
                </div>
                {label !== 'State' &&
                    <Button onClick={handleAddNew} className="bg-blue-600 hover:bg-blue-700">
                        <Plus className="h-4 w-4 mr-2" />
                        Add {label}
                    </Button>
                }
            </div>

            {/* Content Card */}
            <div className="border border-slate-200 bg-white rounded-lg" style={{ overflow: 'clip' }}>
                {/* Sticky Header */}
                <div className="sticky top-14 z-40 bg-white">
                    {/* Tabs */}
                    <div className="border-b border-slate-200">
                        <div className="flex gap-0">
                            {tabConfig.map(tab => {
                                const Icon = tab.icon;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => {
                                            setActiveTab(tab.id as TabType);
                                            setSearchTerm('');
                                            setCurrentPage(1);
                                        }}
                                        className={`flex items-center gap-2 px-4 py-3 font-medium text-sm border-b-2 transition-colors ${activeTab === tab.id
                                            ? 'border-blue-600 text-blue-600'
                                            : 'border-transparent text-slate-600 hover:text-slate-900'
                                            }`}
                                    >
                                        <Icon className="h-4 w-4" />
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Search */}
                    <div className="p-6 border-b border-slate-200">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <Input
                                type="text"
                                placeholder={`Search ${activeTab}s...`}
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full pl-10 h-9 text-sm"
                            />
                        </div>
                    </div>

                    {/* Pagination info + controls */}
                    <div className="flex items-center justify-between border-b border-slate-200 px-6 py-3 gap-4">
                        <span className="text-xs text-slate-600">
                            {filteredData.length === 0
                                ? '0 items'
                                : `${startIndex + 1}–${Math.min(startIndex + itemsPerPage, filteredData.length)} of ${filteredData.length}`}
                        </span>
                        <div className="flex items-center gap-2 ml-auto">
                            <select
                                value={itemsPerPage}
                                onChange={(e) => {
                                    setItemsPerPage(Number(e.target.value));
                                    setCurrentPage(1);
                                }}
                                className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 bg-white hover:bg-slate-50 transition-colors"
                            >
                                <option value={5}>5 per page</option>
                                <option value={10}>10 per page</option>
                                <option value={15}>15 per page</option>
                                <option value={20}>20 per page</option>
                                <option value={50}>50 per page</option>
                            </select>
                            <button
                                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </button>
                            <div className="flex items-center gap-1">
                                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                                    let pageNum: number;
                                    if (totalPages <= 5) pageNum = i + 1;
                                    else if (currentPage <= 3) pageNum = i + 1;
                                    else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                                    else pageNum = currentPage - 2 + i;
                                    return (
                                        <button
                                            key={pageNum}
                                            onClick={() => setCurrentPage(pageNum)}
                                            className={`px-2 py-1 text-xs font-medium border rounded transition-colors ${pageNum === currentPage
                                                ? 'bg-slate-100 border-slate-300 text-slate-900'
                                                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                                }`}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                })}
                            </div>
                            <button
                                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                                disabled={currentPage === totalPages || totalPages === 0}
                                className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[800px]">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code</th>
                                {activeTab === 'state' ? (
                                    <>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Country</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Weekend Days</th>
                                    </>
                                ) : (
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                                )}
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {isLoading ? (
                                <tr><td colSpan={activeTab === 'state' ? 6 : 5} className="px-6 py-4 text-center text-gray-500">Loading...</td></tr>
                            ) : filteredData.length === 0 ? (
                                <tr><td colSpan={activeTab === 'state' ? 6 : 5} className="px-6 py-4 text-center text-gray-500">No {activeTab}s found</td></tr>
                            ) : (
                                paginatedData.map((item: any) => (
                                    <tr key={item.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{item.name}</div>
                                            {item.address && <div className="text-xs text-gray-500">{item.address}</div>}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.code}</td>
                                        {activeTab === 'state' ? (
                                            <>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {item.country_name || '-'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {DAYS.find(d => d.value === item.weekend_day_1?.toString())?.label ?? '-'}
                                                    {' & '}
                                                    {DAYS.find(d => d.value === item.weekend_day_2?.toString())?.label ?? '-'}
                                                </td>
                                            </>
                                        ) : (
                                            <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{item.description || '-'}</td>
                                        )}
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${item.is_active ? 'bg-blue-100 text-blue-600' : 'bg-red-100 text-red-800'
                                                }`}>
                                                {item.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => handleEdit(item)} className="text-blue-600 hover:text-blue-900">
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                {activeTab !== 'state' &&
                                                    <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-900">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                }
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Form Dialog */}
            <Dialog open={showForm} onOpenChange={(open) => { if (!open) resetForm(); }}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {editingId ? `Edit ${label}` : `Add ${label}`}
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} id="org-form" className="space-y-4">

                        {/* ── COMPANY FORM ── */}
                        {activeTab === 'company' && (
                            <>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Company Name *</Label>
                                        <Input id="name" type="text" required value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="h-9 text-sm" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="code">Company Code *</Label>
                                        <Input id="code" type="text" required value={formData.code}
                                            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                            className="h-9 text-sm" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea id="description" rows={2} value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="text-sm" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="address">Address</Label>
                                    <Textarea id="address" rows={2} value={formData.address}
                                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                        className="text-sm" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="contact_no">Phone</Label>
                                        <PhoneInput international defaultCountry="MY" placeholder="Enter phone number"
                                            value={formData.contact_no}
                                            onChange={(val) => setFormData({ ...formData, contact_no: val || '' })} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input id="email" type="email" value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="h-9 text-sm" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="website">Website</Label>
                                    <Input id="website" type="url" placeholder="https://example.com" value={formData.website}
                                        onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                                        className="h-9 text-sm" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="registration_no">Registration Number</Label>
                                        <Input id="registration_no" type="text" value={formData.registration_no}
                                            onChange={(e) => setFormData({ ...formData, registration_no: e.target.value })}
                                            className="h-9 text-sm" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="tax_id">Tax ID</Label>
                                        <Input id="tax_id" type="text" value={formData.tax_id}
                                            onChange={(e) => setFormData({ ...formData, tax_id: e.target.value })}
                                            className="h-9 text-sm" />
                                    </div>
                                </div>
                            </>
                        )}

                        {/* ── STATE FORM ── */}
                        {activeTab === 'state' && (
                            <>
                                <div className="space-y-2">
                                    <Label htmlFor="country_id">Country</Label>
                                    <select
                                        id="country_id"
                                        required
                                        disabled={!!editingId}
                                        value={formData.country_id}
                                        onChange={(e) => setFormData({ ...formData, country_id: e.target.value })}
                                        className="w-full px-3 py-2 h-9 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <option value="" disabled>Select country</option>
                                        {countries.map((c) => (
                                            <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="code">State Code</Label>
                                        <Input
                                            id="code"
                                            type="text"
                                            required
                                            disabled={!!editingId}
                                            placeholder="e.g. SEL"
                                            maxLength={10}
                                            value={formData.code}
                                            onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                                            className="h-9 text-sm font-mono"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="name">State Name</Label>
                                        <Input
                                            id="name"
                                            type="text"
                                            required
                                            disabled={!!editingId}
                                            placeholder="e.g. Selangor"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="h-9 text-sm"
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="weekend_day_1">Weekend Day 1</Label>
                                        <select
                                            id="weekend_day_1"
                                            value={formData.weekend_day_1}
                                            onChange={(e) => setFormData({ ...formData, weekend_day_1: e.target.value })}
                                            className="w-full px-3 py-2 h-9 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            {DAYS.map((d) => (
                                                <option key={d.value} value={d.value}>{d.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="weekend_day_2">Weekend Day 2</Label>
                                        <select
                                            id="weekend_day_2"
                                            value={formData.weekend_day_2}
                                            onChange={(e) => setFormData({ ...formData, weekend_day_2: e.target.value })}
                                            className="w-full px-3 py-2 h-9 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            {DAYS.map((d) => (
                                                <option key={d.value} value={d.value}>{d.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </>
                        )}

                        {/* ── REGION FORM ── */}
                        {activeTab === 'region' && (
                            <>
                                <CompanySelect />
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Region Name *</Label>
                                        <Input id="name" type="text" required value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="h-9 text-sm" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="code">Region Code *</Label>
                                        <Input id="code" type="text" required value={formData.code}
                                            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                            className="h-9 text-sm" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea id="description" rows={3} value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="text-sm" />
                                </div>
                            </>
                        )}

                        {/* ── BRANCH FORM ── */}
                        {activeTab === 'branch' && (
                            <>
                                <div className="grid grid-cols-2 gap-4">
                                    <CompanySelect />
                                    <div className="space-y-2">
                                        <Label htmlFor="region_id">Region *</Label>
                                        <select
                                            id="region_id"
                                            required
                                            value={formData.region_id}
                                            onChange={(e) => setFormData({ ...formData, region_id: e.target.value })}
                                            disabled={!formData.company_id}
                                            className="w-full px-3 py-2 h-9 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <option value="">Select a region</option>
                                            {filteredRegionsForForm.map((r) => (
                                                <option key={r.id} value={r.id}>{r.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>State</Label>
                                    <Popover open={statePopoverOpen} onOpenChange={setStatePopoverOpen}>
                                        <PopoverTrigger asChild>
                                            <Button variant="outline"
                                                className="w-full justify-between h-9 font-normal text-sm bg-white border-slate-200">
                                                <span className={formData.state_id ? 'text-slate-900' : 'text-slate-400'}>
                                                    {formData.state_id
                                                        ? refStates.find((s) => s.id.toString() === formData.state_id)?.name
                                                        : 'Select a state'}
                                                </span>
                                                <ChevronDown className="h-4 w-4 text-slate-400" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                                            <Command>
                                                <CommandInput placeholder="Search state..." />
                                                <CommandList>
                                                    <CommandEmpty>No state found.</CommandEmpty>
                                                    <CommandGroup>
                                                        <CommandItem value="no-state" onSelect={() => {
                                                            setFormData({ ...formData, state_id: '' });
                                                            setStatePopoverOpen(false);
                                                        }}>
                                                            <Check className={`mr-2 h-4 w-4 ${!formData.state_id ? 'opacity-100' : 'opacity-0'}`} />
                                                            No State
                                                        </CommandItem>
                                                        {refStates.map((state) => (
                                                            <CommandItem key={state.id} value={state.name} onSelect={() => {
                                                                setFormData({ ...formData, state_id: state.id.toString() });
                                                                setStatePopoverOpen(false);
                                                            }}>
                                                                <Check className={`mr-2 h-4 w-4 ${formData.state_id === state.id.toString() ? 'opacity-100' : 'opacity-0'}`} />
                                                                {state.name}
                                                            </CommandItem>
                                                        ))}
                                                    </CommandGroup>
                                                </CommandList>
                                            </Command>
                                        </PopoverContent>
                                    </Popover>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Branch Name *</Label>
                                        <Input id="name" type="text" required value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="h-9 text-sm" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="code">Branch Code *</Label>
                                        <Input id="code" type="text" required value={formData.code}
                                            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                            className="h-9 text-sm" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea id="description" rows={2} value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="text-sm" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="address">Address</Label>
                                    <Textarea id="address" rows={3} value={formData.address}
                                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                        className="text-sm" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="contact_no">Contact Number</Label>
                                        <PhoneInput international defaultCountry="MY" placeholder="Enter contact number"
                                            value={formData.contact_no}
                                            onChange={(val) => setFormData({ ...formData, contact_no: val || '' })} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input id="email" type="email" value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="h-9 text-sm" />
                                    </div>
                                </div>
                            </>
                        )}

                        {/* ── DEPARTMENT FORM ── */}
                        {activeTab === 'department' && (
                            <>
                                <CompanySelect />
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Department Name *</Label>
                                        <Input id="name" type="text" required value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="h-9 text-sm" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="code">Department Code *</Label>
                                        <Input id="code" type="text" required value={formData.code}
                                            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                            className="h-9 text-sm" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea id="description" rows={3} value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="text-sm" />
                                </div>
                            </>
                        )}

                        {/* ── DIVISION FORM ── */}
                        {activeTab === 'division' && (
                            <>
                                <CompanySelect />
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Division Name *</Label>
                                        <Input id="name" type="text" required value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="h-9 text-sm" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="code">Division Code *</Label>
                                        <Input id="code" type="text" required value={formData.code}
                                            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                            className="h-9 text-sm" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea id="description" rows={3} value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="text-sm" />
                                </div>
                            </>
                        )}

                        {/* Active toggle — shared by all tabs */}
                        <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg">
                            <div>
                                <Label htmlFor="is_active" className="text-sm font-medium text-slate-900 cursor-pointer">
                                    Active
                                </Label>
                                <p className="text-xs text-slate-500">Toggle to set as active or inactive</p>
                            </div>
                            <Switch
                                id="is_active"
                                checked={formData.is_active}
                                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                                disabled={activeTab === 'state' && !!editingId}
                                className="data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-200"
                            />
                        </div>
                    </form>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={resetForm}>
                            Cancel
                        </Button>
                        <Button type="submit" form="org-form" className="bg-blue-600 hover:bg-blue-700">
                            {editingId ? 'Update' : 'Create'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
