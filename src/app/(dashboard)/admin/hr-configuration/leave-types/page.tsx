'use client';

import type React from 'react';
import { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, ArrowLeft, Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useLeaveTypeStore } from '@/lib/stores/hr/leave-types';

interface LeaveType {
  id: number;
  code: string;
  description: string;
  is_paid: boolean;
  max_consecutive_days: number;
  requires_medical_cert: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  created_by?: number | null;
  updated_by?: number | null;
}

export default function LeaveTypePage() {
  const router = useRouter();
  const {
    leaveTypes,
    loading,
    error,
    getAllLeaveTypes,
    createLeaveType,
    updateLeaveType,
    deleteLeaveType,
  } = useLeaveTypeStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingLeaveType, setEditingLeaveType] = useState<LeaveType | null>(
    null
  );
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    is_paid: true,
    max_consecutive_days: 0,
    requires_medical_cert: false,
    is_active: true,
  });

  useEffect(() => {
    getAllLeaveTypes();
  }, [getAllLeaveTypes]);

  const filteredLeaveTypes = leaveTypes.filter(
    (type) =>
      type.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      type.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingLeaveType) {
        const updateData = {
          code: formData.code,
          description: formData.description,
          is_paid: formData.is_paid,
          max_consecutive_days: formData.max_consecutive_days,
          requires_medical_cert: formData.requires_medical_cert,
          is_active: formData.is_active,
        };
        await updateLeaveType(editingLeaveType.id, updateData);
      } else {
        await createLeaveType(formData);
      }
      setShowForm(false);
      setEditingLeaveType(null);
      setFormData({
        code: '',
        description: '',
        is_paid: true,
        max_consecutive_days: 0,
        requires_medical_cert: false,
        is_active: true,
      });
    } catch (error) {
      console.error('Error saving leave type:', error);
    }
  };

  const handleEdit = (type: LeaveType) => {
    setEditingLeaveType(type);
    setFormData({
      code: type.code,
      description: type.description || '',
      is_paid: type.is_paid,
      max_consecutive_days: type.max_consecutive_days || 0,
      requires_medical_cert: type.requires_medical_cert,
      is_active: type.is_active,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this leave type?')) {
      await deleteLeaveType(id);
    }
  };

  const handleBack = () => {
    router.push('/admin');
  };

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
            <div className="flex items-center space-x-2">
              <Button
                onClick={() => setShowForm(true)}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Leave Type
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 bg-white">
        <div className="bg-white">
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search leave types..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-full text-center py-8 text-gray-500">
                Loading...
              </div>
            ) : filteredLeaveTypes.length === 0 ? (
              <div className="col-span-full text-center py-8 text-gray-500">
                No leave types found
              </div>
            ) : (
              filteredLeaveTypes.map((type) => (
                <div
                  key={type.id}
                  className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-100 rounded-lg">
                        <Calendar className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {type.code}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {type.description}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              type.is_active
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {type.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(type)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(type.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Max Days:</span>
                      <span className="text-gray-900">
                        {type.max_consecutive_days || 'Unlimited'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          type.is_paid
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {type.is_paid ? 'Paid' : 'Unpaid'}
                      </span>
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          type.requires_medical_cert
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {type.requires_medical_cert
                          ? 'Medical Cert'
                          : 'No Medical Cert'}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="w-full max-w-md bg-white rounded-lg shadow-lg">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold">
                {editingLeaveType ? 'Edit Leave Type' : 'Add Leave Type'}
              </h3>
            </div>
            <div className="p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="code">Leave Type Code *</Label>
                  <Input
                    id="code"
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({ ...formData, code: e.target.value })
                    }
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    required
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="w-full"
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max_consecutive_days">
                    Max Consecutive Days
                  </Label>
                  <Input
                    id="max_consecutive_days"
                    type="number"
                    min="0"
                    value={formData.max_consecutive_days}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        max_consecutive_days:
                          Number.parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <input
                      id="is_paid"
                      type="checkbox"
                      checked={formData.is_paid}
                      onChange={(e) =>
                        setFormData({ ...formData, is_paid: e.target.checked })
                      }
                      className="rounded"
                    />
                    <Label htmlFor="is_paid">Is Paid Leave</Label>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <input
                      id="requires_medical_cert"
                      type="checkbox"
                      checked={formData.requires_medical_cert}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          requires_medical_cert: e.target.checked,
                        })
                      }
                      className="rounded"
                    />
                    <Label htmlFor="requires_medical_cert">
                      Requires Medical Certificate
                    </Label>
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowForm(false);
                      setEditingLeaveType(null);
                      setFormData({
                        code: '',
                        description: '',
                        is_paid: true,
                        max_consecutive_days: 0,
                        requires_medical_cert: false,
                        is_active: true,
                      });
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-700"
                  >
                    {editingLeaveType ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
