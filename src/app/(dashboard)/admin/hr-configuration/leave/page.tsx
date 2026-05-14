'use client';

import type React from 'react';
import { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, Clock, FileText, CheckSquare, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useLeaveStatusStore } from '@/lib/stores/hr/leave-statuses';
import { useLeaveTypeStore } from '@/lib/stores/hr/leave-types';
import { LeaveEntitlementContent } from '@/components/leave-entitlement-content';

type TabType = 'status' | 'types' | 'entitlement';

interface LeaveStatus {
  id: number;
  code: string;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface LeaveType {
  id: number;
  code: string;
  description: string;
  is_paid: boolean;
  is_consecutive?: boolean;
  requires_consecutive_days?: boolean;
  max_consecutive_days: number;
  requires_medical_cert: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export default function LeavePage() {
  const [activeTab, setActiveTab] = useState<TabType>('status');
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Store hooks
  const {
    leaveStatuses,
    loading: statusesLoading,
    getAllLeaveStatuses,
    createLeaveStatus,
    updateLeaveStatus,
    deleteLeaveStatus,
  } = useLeaveStatusStore();

  const {
    leaveTypes,
    loading: typesLoading,
    getAllLeaveTypes,
    createLeaveType,
    updateLeaveType,
    deleteLeaveType,
  } = useLeaveTypeStore();

  // Form state
  const [formData, setFormData] = useState<any>({
    code: '',
    description: '',
    is_paid: false,
    is_consecutive: false,
    max_consecutive_days: 0,
    requires_medical_cert: false,
    is_active: true,
  });

  useEffect(() => {
    getAllLeaveStatuses();
    getAllLeaveTypes();
  }, [getAllLeaveStatuses, getAllLeaveTypes]);

  const getIsLoading = () => {
    switch (activeTab) {
      case 'status': return statusesLoading;
      case 'types': return typesLoading;
      default: return false;
    }
  };

  const getFilteredData = () => {
    let data: any[] = [];
    switch (activeTab) {
      case 'status':
        data = leaveStatuses.filter(item =>
          item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
        break;
      case 'types':
        data = leaveTypes.filter(item =>
          item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
        break;
      default:
        data = [];
    }
    return data;
  };

  const handleAddNew = () => {
    setEditingId(null);
    setFormData({
      code: '',
      description: '',
      is_paid: false,
      is_consecutive: false,
      max_consecutive_days: 0,
      requires_medical_cert: false,
      is_active: true,
    });
    setShowForm(true);
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    if (activeTab === 'status') {
      setFormData({
        code: item.code,
        description: item.description || '',
        is_active: item.is_active,
      });
    } else if (activeTab === 'types') {
      setFormData({
        code: item.code,
        description: item.description || '',
        is_paid: item.is_paid,
        is_consecutive: item.is_consecutive ?? item.requires_consecutive_days ?? false,
        max_consecutive_days: item.max_consecutive_days || 0,
        requires_medical_cert: item.requires_medical_cert,
        is_active: item.is_active,
      });
    }
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let response;
      const tabLabel = activeTab === 'status' ? 'Leave Status' : 'Leave Type';

      if (activeTab === 'status') {
        const submitData = {
          code: formData.code,
          description: formData.description,
          is_active: formData.is_active,
        };

        if (editingId) {
          response = await updateLeaveStatus(editingId, submitData);
          if (response?.ok) {
            toast.success('Success', { description: `${tabLabel} has been updated successfully.` });
          }
        } else {
          response = await createLeaveStatus(submitData);
          if (response?.ok) {
            toast.success('Success', { description: `${tabLabel} has been created successfully.` });
          }
        }
      } else if (activeTab === 'types') {
        if (formData.is_consecutive && formData.max_consecutive_days <= 0) {
          toast.error('Validation Error', {
            description: 'Max Consecutive Days is required when Consecutive Days Required is enabled.',
          });
          return;
        }

        const submitData = {
          code: formData.code,
          description: formData.description,
          is_paid: formData.is_paid,
          is_consecutive: formData.is_consecutive,
          requires_consecutive_days: formData.is_consecutive,
          max_consecutive_days: formData.is_consecutive
            ? formData.max_consecutive_days
            : 0,
          requires_medical_cert: formData.requires_medical_cert,
          is_active: formData.is_active,
        };

        if (editingId) {
          response = await updateLeaveType(editingId, submitData);
          if (response?.ok) {
            toast.success('Success', { description: `${tabLabel} has been updated successfully.` });
          }
        } else {
          response = await createLeaveType(submitData);
          if (response?.ok) {
            toast.success('Success', { description: `${tabLabel} has been created successfully.` });
          }
        }
      }

      setShowForm(false);
      setEditingId(null);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error', { description: 'An error occurred. Please try again.' });
    }
  };

  const handleDelete = async (id: number) => {
    const tabLabel = activeTab === 'status' ? 'Leave Status' : 'Leave Type';
    if (!confirm(`Are you sure you want to delete this ${tabLabel}?`)) return;

    try {
      let response;
      if (activeTab === 'status') {
        response = await deleteLeaveStatus(id);
      } else if (activeTab === 'types') {
        response = await deleteLeaveType(id);
      }

      if (response?.ok) {
        toast.success('Success', { description: `${tabLabel} has been deleted successfully.` });
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error', { description: 'Failed to delete. Please try again.' });
    }
  };

  const tabConfig = [
    { id: 'status', label: 'Leave Status', icon: Clock },
    { id: 'types', label: 'Leave Types', icon: FileText },
    { id: 'entitlement', label: 'Leave Entitlement', icon: CheckSquare },
  ];

  const filteredData = getFilteredData();
  const isLoading = getIsLoading();

  // Pagination calculations
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leave Management</h1>
          <p className="text-sm text-slate-600 mt-1">Manage leave statuses, leave types, and entitlements</p>
        </div>
        {activeTab !== 'entitlement' && (
          <Button onClick={handleAddNew} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Add {activeTab === 'status' ? 'Leave Status' : 'Leave Type'}
          </Button>
        )}
      </div>

      {/* Single Content Card */}
      <div className="border border-slate-200 bg-white rounded-lg" style={{ overflow: 'clip' }}>
        {/* Sticky Header */}
        <div className="sticky top-14 z-40 bg-white">
          {/* Tabs — always visible */}
          <div className="border-b border-slate-200 bg-white">
            <div className="flex gap-0">
              {tabConfig.map(tab => {
                const IconComponent = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id as TabType);
                      setSearchTerm('');
                      setCurrentPage(1);
                    }}
                    className={`flex items-center gap-2 px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                      activeTab === tab.id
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

          {/* Search + Pagination — hidden on entitlement tab */}
          {activeTab !== 'entitlement' && (
            <>
              {/* Search */}
              <div className="p-6 border-b border-slate-200">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    type="text"
                    placeholder={`Search ${activeTab === 'status' ? 'leave statuses' : 'leave types'}...`}
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full pl-10 h-9 text-sm"
                  />
                </div>
              </div>

              {/* Pagination Info */}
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
                      let pageNum;
                      if (totalPages <= 5) pageNum = i + 1;
                      else if (currentPage <= 3) pageNum = i + 1;
                      else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                      else pageNum = currentPage - 2 + i;
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`px-2 py-1 text-xs font-medium border rounded transition-colors ${
                            pageNum === currentPage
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
            </>
          )}
        </div>

        {/* Tab Body */}
        {activeTab === 'entitlement' ? (
          <div className="p-6">
            <LeaveEntitlementContent />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Code
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                  {activeTab === 'types' && (
                    <>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Paid Leave
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Consecutive Days
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Max Days
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Medical Cert
                      </th>
                    </>
                  )}
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={activeTab === 'types' ? 7 : 4}
                      className="px-6 py-4 text-center text-gray-500"
                    >
                      Loading...
                    </td>
                  </tr>
                ) : filteredData.length === 0 ? (
                  <tr>
                    <td
                      colSpan={activeTab === 'types' ? 7 : 4}
                      className="px-6 py-4 text-center text-gray-500"
                    >
                      No {activeTab === 'status' ? 'leave statuses' : 'leave types'} found
                    </td>
                  </tr>
                ) : (
                  paginatedData.map(item => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {item.code}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                        {item.description || '-'}
                      </td>
                      {activeTab === 'types' && (
                        <>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${item.is_paid ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                              {item.is_paid ? 'Yes' : 'No'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${item.is_consecutive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                              {item.is_consecutive ? 'Yes' : 'No'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {item.max_consecutive_days || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${item.requires_medical_cert ? 'bg-orange-100 text-orange-800' : 'bg-gray-100 text-gray-800'}`}>
                              {item.requires_medical_cert ? 'Yes' : 'No'}
                            </span>
                          </td>
                        </>
                      )}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${item.is_active ? 'bg-blue-100 text-blue-600' : 'bg-red-100 text-red-800'}`}>
                          {item.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <button onClick={() => handleEdit(item)} className="text-blue-600 hover:text-blue-900">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-900">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Leave Form Dialog */}
      <Dialog open={showForm && activeTab !== 'entitlement'} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingId
                ? `Edit ${activeTab === 'status' ? 'Leave Status' : 'Leave Type'}`
                : `Add ${activeTab === 'status' ? 'Leave Status' : 'Leave Type'}`}
            </DialogTitle>
            <DialogDescription>
              {activeTab === 'status'
                ? 'Configure leave status settings'
                : 'Configure leave type settings and rules'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} id="leave-form" className="space-y-4 py-4">
            {/* Code Field */}
            <div className="space-y-2">
              <Label htmlFor="code">Code *</Label>
              <Input
                id="code"
                type="text"
                required
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="w-full h-9 text-sm px-3"
              />
            </div>

            {/* Description Field */}
            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full text-sm px-3 py-2 min-h-20"
              />
            </div>

            {/* Leave Type specific fields */}
            {activeTab === 'types' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  {/* Is Paid */}
                  <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg">
                    <Label htmlFor="is_paid" className="text-sm font-medium text-slate-900">
                      Paid Leave
                    </Label>
                    <Switch
                      id="is_paid"
                      checked={formData.is_paid}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_paid: checked })}
                    />
                  </div>

                  {/* Requires Medical Cert */}
                  <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg">
                    <Label htmlFor="requires_medical_cert" className="text-sm font-medium text-slate-900">
                      Medical Certificate Required
                    </Label>
                    <Switch
                      id="requires_medical_cert"
                      checked={formData.requires_medical_cert}
                      onCheckedChange={(checked) => setFormData({ ...formData, requires_medical_cert: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg">
                    <Label htmlFor="requires_consecutive_days" className="text-sm font-medium text-slate-900">
                      Consecutive Days Required
                    </Label>
                    <Switch
                      id="requires_consecutive_days"
                      checked={formData.is_consecutive}
                      onCheckedChange={(checked) =>
                        setFormData({
                          ...formData,
                          is_consecutive: checked,
                          max_consecutive_days: checked ? formData.max_consecutive_days : 0,
                        })
                      }
                    />
                  </div>
                </div>

                {/* Max Consecutive Days */}
                <div className="space-y-2">
                  <Label htmlFor="max_consecutive_days">
                    Max Consecutive Days {formData.is_consecutive ? '*' : ''}
                  </Label>
                  <Input
                    id="max_consecutive_days"
                    type="number"
                    min="0"
                    value={formData.max_consecutive_days}
                    required={formData.is_consecutive}
                    disabled={!formData.is_consecutive}
                    onChange={(e) =>
                      setFormData({ ...formData, max_consecutive_days: parseInt(e.target.value) || 0 })
                    }
                    className="w-full h-9 text-sm px-3"
                  />
                </div>
              </>
            )}

            {/* Active Status */}
            <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg">
              <Label htmlFor="is_active" className="text-sm font-medium text-slate-900">
                Active
              </Label>
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                className="data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-200"
              />
            </div>
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button type="submit" form="leave-form" className="bg-blue-600 hover:bg-blue-700">
              {editingId ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
