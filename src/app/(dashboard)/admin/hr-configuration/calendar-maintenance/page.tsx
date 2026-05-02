'use client';

import type React from 'react';
import { useState, useEffect, useMemo } from 'react';
import { Plus, Search, Edit, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useCalendarMaintenanceStore, type Holiday } from '@/lib/stores/hr/calendar-maintenance';

const currentYear = new Date().getFullYear();

export default function CalendarMaintenancePage() {
  const {
    holidays,
    countries,
    states,
    branches,
    recurrencePatterns,
    holidayTypes,
    loading,
    getAllHolidays,
    getCountries,
    getStates,
    getBranches,
    getRefRecurrencePattern,
    getRefHolidayTypes,
    createHoliday,
    updateHoliday,
    deleteHoliday,
    bulkCreateHolidays,
  } = useCalendarMaintenanceStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<Holiday | null>(null);
  const [filterYear, setFilterYear] = useState<string>(currentYear.toString());
  const [filterType, setFilterType] = useState<string>('all');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filterWeekend, setFilterWeekend] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Form data
  const [formData, setFormData] = useState({
    holiday_date: '',
    holiday_name: '',
    holiday_type_id: 1,
    description: '',
    country_id: 1,
    state_id: null as number | null,
    branch_id: null as number | null,
    is_recurring: false,
    recurrence_pattern_id: null as number | null,
    is_active: true,
  });

  // Multi-state selection for CREATE mode
  const [selectionMode, setSelectionMode] = useState<'federal' | 'states'>('federal');
  const [selectedStateIds, setSelectedStateIds] = useState<number[]>([]);

  // Filter states by selected country
  const filteredStates = useMemo(() => {
    return states.filter((state) => state.country_id === formData.country_id);
  }, [states, formData.country_id]);

  useEffect(() => {
    getCountries();
    getStates();
    getBranches();
    getRefHolidayTypes();
    getRefRecurrencePattern();
    getAllHolidays({ year: filterYear });
  }, [
    getAllHolidays,
    getCountries,
    getStates,
    getBranches,
    getRefHolidayTypes,
    getRefRecurrencePattern,
    filterYear,
  ]);

  const filteredHolidays = holidays.filter((holiday) => {
    const matchesSearch =
      holiday.holiday_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (holiday.holiday_type_code?.toLowerCase() || '').includes(searchTerm.toLowerCase());

    const matchesType =
      filterType === 'all' ||
      holiday.holiday_type_code?.toUpperCase() === filterType.toUpperCase();

    const matchesWeekend =
      filterWeekend === 'all' ||
      (filterWeekend === 'weekend' && holiday.is_weekend) ||
      (filterWeekend === 'weekday' && !holiday.is_weekend);

    return matchesSearch && matchesType && matchesWeekend;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredHolidays.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedHolidays = filteredHolidays.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterYear, filterType, searchTerm, filterWeekend, itemsPerPage]);

  // Toggle individual state selection
  const handleStateToggle = (stateId: number) => {
    setSelectedStateIds((prev) =>
      prev.includes(stateId)
        ? prev.filter((id) => id !== stateId)
        : [...prev, stateId]
    );
  };

  // Select/Deselect all states
  const handleSelectAllStates = () => {
    if (selectedStateIds.length === filteredStates.length) {
      setSelectedStateIds([]);
    } else {
      setSelectedStateIds(filteredStates.map((state) => state.id));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate date is not in the past (for create only)
      const selectedDate = new Date(formData.holiday_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (!editingHoliday && selectedDate < today) {
        toast.error('Error', {
          description: 'Cannot create holiday for past dates',
        });
        setIsSubmitting(false);
        return;
      }

      if (editingHoliday) {
        // UPDATE MODE - Single holiday
        const response = await updateHoliday(editingHoliday.id, formData);
        if (response.ok) {
          toast.success('Success', {
            description: 'Holiday has been updated successfully.',
          });
        } else {
          const errorData = response.data as any;
          toast.error('Error', {
            description: errorData?.message || 'Failed to update holiday. Please try again.',
          });
          setIsSubmitting(false);
          return;
        }
      } else {
        // CREATE MODE - Use bulk API
        // Build state_ids array based on selection mode
        let stateIdsPayload: (number | null)[];

        if (selectionMode === 'federal') {
          stateIdsPayload = [null]; // Federal only
        } else {
          if (selectedStateIds.length === 0) {
            toast.error('Error', {
              description: 'Please select at least one state.',
            });
            setIsSubmitting(false);
            return;
          }
          stateIdsPayload = selectedStateIds;
        }

        const bulkPayload = {
          holiday_date: formData.holiday_date,
          holiday_name: formData.holiday_name,
          holiday_type_id: formData.holiday_type_id,
          description: formData.description || undefined,
          state_ids: stateIdsPayload,
          is_recurring: formData.is_recurring,
          recurrence_pattern_id: formData.recurrence_pattern_id,
          is_active: formData.is_active,
        };

        const response = await bulkCreateHolidays(bulkPayload);

        if (response.ok) {
          const data = response.data as any;
          toast.success('Success', {
            description: data?.message || 'Holidays created successfully.',
          });
        } else {
          const errorData = response.data as any;
          toast.error('Error', {
            description: errorData?.message || 'Failed to create holidays. Please try again.',
          });
          setIsSubmitting(false);
          return;
        }
      }

      setShowForm(false);
      setEditingHoliday(null);
      resetForm();
      getAllHolidays({ year: filterYear });
    } catch (error) {
      console.error('Error saving holiday:', error);
      toast.error('Error', {
        description: 'Failed to save holiday. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (holiday: Holiday) => {
    setEditingHoliday(holiday);
    setFormData({
      holiday_date: holiday.holiday_date,
      holiday_name: holiday.holiday_name,
      holiday_type_id: holiday.holiday_type_id,
      description: holiday.description || '',
      country_id: holiday.country_id,
      state_id: holiday.state_id,
      branch_id: holiday.branch_id,
      is_recurring: holiday.is_recurring,
      recurrence_pattern_id: holiday.recurrence_pattern_id,
      is_active: holiday.is_active,
    });
    // Reset multi-state selection for edit mode
    setSelectionMode('federal');
    setSelectedStateIds([]);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this holiday?')) {
      const response = await deleteHoliday(id);
      if (response.ok) {
        toast.success('Success', {
          description: 'Holiday has been deleted successfully.',
        });
        getAllHolidays({ year: filterYear });
      } else {
        toast.error('Error', {
          description:
            response.problem || 'Failed to delete holiday. Please try again.',
        });
      }
    }
  };

  // Add this function to handle creating replacement holiday
  const handleAddReplacement = (holiday: Holiday) => {
    // Calculate next working day (skip weekends)
    const holidayDate = new Date(holiday.holiday_date);
    const nextWorkingDay = new Date(holidayDate);

    // Move to next day
    nextWorkingDay.setDate(nextWorkingDay.getDate() + 1);

    // Skip weekends
    while (nextWorkingDay.getDay() === 0 || nextWorkingDay.getDay() === 6) {
      nextWorkingDay.setDate(nextWorkingDay.getDate() + 1);
    }

    // Format date as YYYY-MM-DD
    const formattedDate = nextWorkingDay.toISOString().split('T')[0];

    // Pre-fill form with replacement holiday data
    setFormData({
      holiday_date: formattedDate,
      holiday_name: `${holiday.holiday_name} (Replacement)`,
      holiday_type_id: holidayTypes.find(t => t.code === 'replacement')?.id || holiday.holiday_type_id,
      description: `Replacement for ${holiday.holiday_name} which falls on ${holiday.holiday_day_name}`,
      country_id: holiday.country_id,
      state_id: holiday.state_id,
      branch_id: holiday.branch_id,
      is_recurring: false,
      recurrence_pattern_id: null,
      is_active: true,
    });

    // Set to edit the same state (for single creation)
    if (holiday.state_id) {
      setSelectionMode('states');
      setSelectedStateIds([holiday.state_id]);
    } else {
      setSelectionMode('federal');
      setSelectedStateIds([]);
    }

    setEditingHoliday(null); // Not editing, creating new
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      holiday_date: '',
      holiday_name: '',
      holiday_type_id: holidayTypes.length > 0 ? holidayTypes[0].id : 1,
      description: '',
      country_id: 1,
      state_id: null,
      branch_id: null,
      is_recurring: false,
      recurrence_pattern_id: null,
      is_active: true,
    });
    setSelectionMode('federal');
    setSelectedStateIds([]);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-MY', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getHolidayTypeColor = (code: string) => {
    const upperCode = code?.toUpperCase() || '';
    switch (upperCode) {
      case 'PUBLIC_HOLIDAY':
        return 'bg-red-100 text-red-700';
      case 'COMPANY_HOLIDAY':
        return 'bg-blue-100 text-blue-700';
      case 'REPLACEMENT_HOLIDAY':
        return 'bg-amber-100 text-amber-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Calendar Maintenance</h1>
          <p className="text-sm text-slate-600 mt-1">Manage holidays and special dates for your organization</p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setEditingHoliday(null);
            setShowForm(true);
          }}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Holiday
        </Button>
      </div>

      {/* Content Card */}
      <div className="border border-slate-200 bg-white rounded-lg" style={{ overflow: 'clip' }}>
        {/* Sticky Filters and Pagination */}
        <div className="sticky top-14 z-40 bg-white">
          {/* Filters */}
          <div className="p-6 border-b border-slate-200">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search holidays..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 h-9 text-sm"
              />
            </div>

            <Select value={filterYear} onValueChange={setFilterYear}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="Select year" />
              </SelectTrigger>
              <SelectContent>
                {[currentYear, currentYear + 1].map((year) => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="h-8 text-sm">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {holidayTypes.map((type) => (
                  <SelectItem key={type.id} value={type.code}>
                    {type.description}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterWeekend} onValueChange={setFilterWeekend}>
              <SelectTrigger className="h-8 text-sm">
                <SelectValue placeholder="All Days" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Days</SelectItem>
                <SelectItem value="weekend">Weekend Only</SelectItem>
                <SelectItem value="weekday">Weekday Only</SelectItem>
              </SelectContent>
            </Select>
            </div>
          </div>

          {/* Pagination Controls */}
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-3 gap-4">
            <span className="text-xs text-slate-600">
              {filteredHolidays.length === 0
                ? '0 items'
                : `${startIndex + 1}–${Math.min(
                    startIndex + itemsPerPage,
                    filteredHolidays.length
                  )} of ${filteredHolidays.length}`}
            </span>
            <div className="flex items-center gap-2 ml-auto">
              <select
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(Number(e.target.value))}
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
                      className={`px-2 py-1 text-xs font-medium border rounded transition-colors ${
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {/* Updated Table */}
          <table className="w-full min-w-[900px]">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Day
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Holiday Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                      Loading...
                    </td>
                  </tr>
                ) : filteredHolidays.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                      No holidays found
                    </td>
                  </tr>
                ) : (
                  paginatedHolidays.map((holiday) => (
                    <tr key={holiday.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {formatDate(holiday.holiday_date)}
                        </div>
                      </td>
                      {/* New Day Column */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-900">
                            {holiday.holiday_day_name}
                          </span>
                          {holiday.is_weekend && (
                            <span className="inline-flex px-2 py-0.5 text-xs font-semibold rounded-full bg-orange-100 text-orange-700">
                              Weekend
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {holiday.holiday_name}
                          </div>
                          {holiday.description && (
                            <div className="text-sm text-gray-500 line-clamp-1">
                              {holiday.description}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getHolidayTypeColor(
                            holiday.holiday_type_code
                          )}`}
                        >
                          {holiday.holiday_type_description}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {holiday.state_name ? (
                            <>
                              <span className="font-medium">{holiday.state_name}</span>
                              <span className="text-gray-500 ml-1">({holiday.scope})</span>
                            </>
                          ) : (
                            <span className="text-blue-600 font-medium">
                              Federal (All States)
                            </span>
                          )}
                        </div>
                        {holiday.branch_name && (
                          <div className="text-xs text-gray-500">
                            Branch: {holiday.branch_name}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${holiday.is_active
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-800'
                            }`}
                        >
                          {holiday.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEdit(holiday)}
                            className="text-blue-600 hover:text-blue-900"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(holiday.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          {/* Add Replacement Button - Only for weekend holidays */}
                          {holiday.is_weekend && (
                            <button
                              onClick={() => handleAddReplacement(holiday)}
                              className="text-amber-600 hover:text-amber-900"
                              title="Add Replacement Holiday"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {filteredHolidays.length > 0 && (
            <div className="p-4 text-sm text-gray-500">
              Showing {filteredHolidays.length} holiday
              {filteredHolidays.length !== 1 ? 's' : ''} for {filterYear}
            </div>
          )}
        </div>

      {/* Form Modal */}
      {/* Holiday Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingHoliday ? 'Edit Holiday' : 'Add Holiday'}
            </DialogTitle>
            <DialogDescription>
              {!editingHoliday
                ? 'Create holiday for Federal (all states) or specific states'
                : 'Update holiday details'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} id="holiday-form" className="space-y-4 py-4">
                {/* Holiday Name & Date */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="holiday_name">Holiday Name *</Label>
                    <Input
                      id="holiday_name"
                      type="text"
                      required
                      value={formData.holiday_name}
                      onChange={(e) =>
                        setFormData({ ...formData, holiday_name: e.target.value })
                      }
                      className="w-full h-8 text-sm px-3"
                      placeholder="e.g., Hari Raya Aidilfitri"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="holiday_date">Date *</Label>
                    <Input
                      id="holiday_date"
                      type="date"
                      required
                      value={formData.holiday_date}
                      onChange={(e) =>
                        setFormData({ ...formData, holiday_date: e.target.value })
                      }
                      className="w-full h-8 text-sm px-3"
                    />
                  </div>
                </div>

                {/* Holiday Type & Country */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="holiday_type_id">Holiday Type *</Label>
                    <Select
                      value={formData.holiday_type_id.toString()}
                      onValueChange={(value) =>
                        setFormData({ ...formData, holiday_type_id: parseInt(value) })
                      }
                    >
                      <SelectTrigger className="h-8 text-sm">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {holidayTypes.map((type) => (
                          <SelectItem key={type.id} value={type.id.toString()}>
                            {type.description}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="country_id">Country *</Label>
                    <Select
                      value={formData.country_id.toString()}
                      onValueChange={(value) => {
                        setFormData({
                          ...formData,
                          country_id: parseInt(value),
                          state_id: null,
                        });
                        setSelectedStateIds([]);
                      }}
                    >
                      <SelectTrigger className="h-8 text-sm">
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent>
                        {countries.map((country) => (
                          <SelectItem key={country.id} value={country.id.toString()}>
                            {country.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* State Selection - Different UI for Create vs Edit */}
                {editingHoliday ? (
                  // EDIT MODE - Single state dropdown (with branch)
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="state_id">State</Label>
                      <Select
                        value={formData.state_id?.toString() || 'federal'}
                        onValueChange={(value) =>
                          setFormData({
                            ...formData,
                            state_id: value === 'federal' ? null : parseInt(value),
                            branch_id: null,
                          })
                        }
                      >
                        <SelectTrigger className="h-8 text-sm">
                          <SelectValue placeholder="Federal (All States)" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="federal">Federal (All States)</SelectItem>
                          {filteredStates.map((state) => (
                            <SelectItem key={state.id} value={state.id.toString()}>
                              {state.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="branch_id">Branch (Optional)</Label>
                      <Select
                        value={formData.branch_id?.toString() || 'all'}
                        onValueChange={(value) =>
                          setFormData({
                            ...formData,
                            branch_id: value === 'all' ? null : parseInt(value),
                          })
                        }
                        disabled={formData.state_id === null}
                      >
                        <SelectTrigger className="h-8 text-sm">
                          <SelectValue placeholder="All Branches" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Branches</SelectItem>
                          {branches
                            .filter((branch: any) => {
                              if (formData.state_id === null) return false;
                              const selectedState = states.find(
                                (s) => s.id === formData.state_id
                              );
                              return (
                                selectedState && branch.state_code === selectedState.code
                              );
                            })
                            .map((branch) => (
                              <SelectItem key={branch.id} value={branch.id.toString()}>
                                {branch.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                      {formData.state_id === null && (
                        <p className="text-xs text-amber-600">
                          Select a state first to enable branch selection
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  // CREATE MODE - Radio selection between Federal and States
                  <div className="space-y-3">
                    <Label>Apply to *</Label>

                    {/* Selection Mode Toggle */}
                    <div className="flex gap-4">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          name="selectionMode"
                          value="federal"
                          checked={selectionMode === 'federal'}
                          onChange={() => {
                            setSelectionMode('federal');
                            setSelectedStateIds([]);
                          }}
                          className="w-4 h-4 text-blue-600"
                        />
                        <span className="text-sm font-medium">Federal (All States)</span>
                      </label>

                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          name="selectionMode"
                          value="states"
                          checked={selectionMode === 'states'}
                          onChange={() => setSelectionMode('states')}
                          className="w-4 h-4 text-blue-600"
                        />
                        <span className="text-sm font-medium">Specific States</span>
                      </label>
                    </div>

                    {/* Federal Info */}
                    {selectionMode === 'federal' && (
                      <div className="border rounded-lg p-3 bg-blue-50">
                        <p className="text-sm text-blue-700">
                          <strong>Federal Holiday:</strong> This holiday will apply to all states automatically.
                        </p>
                      </div>
                    )}

                    {/* State Checkboxes */}
                    {selectionMode === 'states' && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">
                            Select states for this holiday
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleSelectAllStates}
                            className="text-xs h-6"
                          >
                            {selectedStateIds.length === filteredStates.length
                              ? 'Deselect All'
                              : 'Select All'}
                          </Button>
                        </div>

                        <div className="border rounded-lg p-3 bg-gray-50 max-h-48 overflow-y-auto">
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {filteredStates.map((state) => (
                              <div key={state.id} className="flex items-center space-x-2">
                                <Checkbox
                                  id={`state-${state.id}`}
                                  checked={selectedStateIds.includes(state.id)}
                                  onCheckedChange={() => handleStateToggle(state.id)}
                                />
                                <label
                                  htmlFor={`state-${state.id}`}
                                  className="text-sm cursor-pointer"
                                >
                                  {state.name}
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Selection Summary */}
                        <p className="text-xs text-gray-500">
                          {selectedStateIds.length === 0 ? (
                            <span className="text-amber-600">
                              Please select at least one state
                            </span>
                          ) : (
                            <span>
                              {selectedStateIds.length} state
                              {selectedStateIds.length > 1 ? 's' : ''} selected
                              {' → '}
                              {selectedStateIds.length} holiday
                              {selectedStateIds.length > 1 ? 's' : ''} will be created
                            </span>
                          )}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Description */}
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="w-full text-sm"
                    rows={2}
                    placeholder="Additional details about this holiday"
                  />
                </div>

                {/* Recurring & Pattern */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="is_recurring"
                        checked={formData.is_recurring}
                        onCheckedChange={(checked) =>
                          setFormData({
                            ...formData,
                            is_recurring: checked,
                            recurrence_pattern_id: checked
                              ? recurrencePatterns.length > 0
                                ? recurrencePatterns[0].id
                                : null
                              : null,
                          })
                        }
                        className="data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-200"
                      />
                      <Label htmlFor="is_recurring">Recurring Holiday</Label>
                    </div>
                    <p className="text-xs text-gray-500 ml-6">
                      Enable if this holiday repeats yearly
                    </p>
                  </div>

                  {formData.is_recurring && (
                    <div className="space-y-2">
                      <Label htmlFor="recurrence_pattern_id">Recurrence Pattern *</Label>
                      <Select
                        value={formData.recurrence_pattern_id?.toString() || ''}
                        onValueChange={(value) =>
                          setFormData({
                            ...formData,
                            recurrence_pattern_id: parseInt(value),
                          })
                        }
                      >
                        <SelectTrigger className="h-8 text-sm">
                          <SelectValue placeholder="Select pattern" />
                        </SelectTrigger>
                        <SelectContent>
                          {recurrencePatterns.map((pattern) => (
                            <SelectItem key={pattern.id} value={pattern.id.toString()}>
                              {pattern.description}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                {/* Active Status */}
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="is_active"
                      checked={formData.is_active}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, is_active: checked })
                      }
                      className="data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-200"
                    />
                    <Label htmlFor="is_active">Active Status</Label>
                  </div>
                  <p className="text-xs text-gray-500 ml-6">
                    Toggle to set holiday as active or inactive
                  </p>
                </div>

          </form>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowForm(false);
                setEditingHoliday(null);
                resetForm();
              }}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="holiday-form"
              className="bg-blue-600 hover:bg-blue-700"
              disabled={isSubmitting || (!editingHoliday && selectionMode === 'states' && selectedStateIds.length === 0)}
            >
              {isSubmitting ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  {editingHoliday ? 'Updating...' : 'Creating...'}
                </>
              ) : editingHoliday ? (
                'Update'
              ) : selectionMode === 'federal' ? (
                'Create Federal Holiday'
              ) : (
                `Create ${selectedStateIds.length} Holiday${selectedStateIds.length > 1 ? 's' : ''}`
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}