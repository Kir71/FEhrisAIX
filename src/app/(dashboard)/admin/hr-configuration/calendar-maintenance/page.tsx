'use client';

import type React from 'react';
import { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, ArrowLeft, Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { useCalendarMaintenanceStore } from '@/lib/stores/hr/calendar-maintenance';

interface Holiday {
  id: number;
  holiday_date: string;
  holiday_name: string;
  holiday_type_id: number;
  holiday_type_code: string;
  holiday_type_description: string;
  description: string | null;
  country_id: number;
  country_name?: string;
  state_id: number | null;
  state_name?: string;
  branch_id: number | null;
  branch_name?: string;
  is_recurring: boolean;
  recurrence_pattern_id: number | null;
  recurrence_pattern_code?: string;
  recurrence_pattern_description?: string;
  is_active: boolean;
  scope?: string;
  created_at: string;
  updated_at: string;
}

interface Country {
  id: number;
  name: string;
}

interface State {
  id: number;
  name: string;
  code: string;
  country_id: number;
}

interface Branch {
  id: number;
  name: string;
  state_id: number | null;
  state_code?: string;
}

interface RecurrencePattern {
  id: number;
  code: string;
  description: string;
}

interface HolidayType {
  id: number;
  code: string;
  description: string;
}

const currentYear = new Date().getFullYear();

export default function CalendarMaintenancePage() {
  const router = useRouter();
  const {
    holidays,
    countries,
    states,
    branches,
    recurrencePatterns,
    holidayTypes,
    loading,
    error,
    getAllHolidays,
    getCountries,
    getStates,
    getBranches,
    getRefRecurrencePattern,
    getRefHolidayTypes,
    createHoliday,
    updateHoliday,
    deleteHoliday,
  } = useCalendarMaintenanceStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<Holiday | null>(null);
  const [filterYear, setFilterYear] = useState<string>(currentYear.toString());
  const [filterType, setFilterType] = useState<string>('all');
  const [filterCountry, setFilterCountry] = useState<string>('1'); // Default Malaysia

  const [formData, setFormData] = useState({
    holiday_date: '',
    holiday_name: '',
    holiday_type_id: 1, // Default to first holiday type
    description: '',
    country_id: 1, // Default Malaysia
    state_id: null as number | null,
    branch_id: null as number | null,
    is_recurring: false,
    recurrence_pattern_id: null as number | null,
    is_active: true,
  });

  useEffect(() => {
    // Load initial data
    getCountries();
    getStates();
    getBranches();
    getRefHolidayTypes();
    getRefRecurrencePattern();
    getAllHolidays({
      year: filterYear,
    });
  }, [
    getAllHolidays,
    getCountries,
    getStates,
    getBranches,
    getRefHolidayTypes,
    getRefRecurrencePattern,
    filterYear,
  ]);

  const handleBack = () => {
    router.push('/admin');
  };

  const filteredHolidays = holidays.filter((holiday) => {
    const matchesSearch =
      holiday.holiday_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      holiday.holiday_type_code
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesType =
      filterType === 'all' || holiday.holiday_type_code === filterType;

    return matchesSearch && matchesType;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Validate date is not in the past
      const selectedDate = new Date(formData.holiday_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (!editingHoliday && selectedDate < today) {
        toast.error('Error', {
          description: 'Cannot create holiday for past dates',
        });
        return;
      }

      let response;
      if (editingHoliday) {
        response = await updateHoliday(editingHoliday.id, formData);
        if (response.ok) {
          toast.success('Success', {
            description: 'Holiday has been updated successfully.',
          });
        } else {
          toast.error('Error', {
            description: 'Failed to update holiday. Please try again.',
          });
          return;
        }
      } else {
        response = await createHoliday(formData);
        if (response.ok) {
          toast.success('Success', {
            description: 'Holiday has been created successfully.',
          });
        } else {
          toast.error('Error', {
            description: 'Failed to create holiday. Please try again.',
          });
          return;
        }
      }
      setShowForm(false);
      setEditingHoliday(null);
      resetForm();
      getAllHolidays({
        year: filterYear,
      });
    } catch (error) {
      console.error('Error saving holiday:', error);
      toast.error('Error', {
        description: 'Failed to save holiday. Please try again.',
      });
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
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this holiday?')) {
      const response = await deleteHoliday(id);
      if (response.ok) {
        toast.success('Success', {
          description: 'Holiday has been deleted successfully.',
        });
        getAllHolidays({
          year: filterYear,
        });
      } else {
        toast.error('Error', {
          description:
            response.problem || 'Failed to delete holiday. Please try again.',
        });
      }
    }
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
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-MY', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getHolidayTypeColor = (code: string) => {
    switch (code) {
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
          </div>
        </div>
      </div>

      <div className="p-6 bg-white">
        <div className="bg-white">
          <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search holidays..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 h-8 text-sm"
              />
            </div>

            <Select value={filterYear} onValueChange={setFilterYear}>
              <SelectTrigger className="h-8 text-sm">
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
                <SelectItem value="PUBLIC_HOLIDAY">Public Holiday</SelectItem>
                <SelectItem value="COMPANY_HOLIDAY">Company Holiday</SelectItem>
                <SelectItem value="REPLACEMENT_HOLIDAY">
                  Replacement Holiday
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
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
                    <td
                      colSpan={6}
                      className="px-6 py-4 text-center text-gray-500"
                    >
                      Loading...
                    </td>
                  </tr>
                ) : filteredHolidays.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-4 text-center text-gray-500"
                    >
                      No holidays found
                    </td>
                  </tr>
                ) : (
                  filteredHolidays.map((holiday) => (
                    <tr key={holiday.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {formatDate(holiday.holiday_date)}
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
                              <span className="font-medium">
                                {holiday.state_name}
                              </span>
                              <span className="text-gray-500 ml-1">
                                ({holiday.scope})
                              </span>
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
                            onClick={() => handleEdit(holiday as any)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(holiday.id)}
                            className="text-red-600 hover:text-red-900"
                          >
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

          {filteredHolidays.length > 0 && (
            <div className="mt-4 text-sm text-gray-500">
              Showing {filteredHolidays.length} holiday
              {filteredHolidays.length !== 1 ? 's' : ''} for {filterYear}
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="w-full max-w-2xl bg-white rounded-lg shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b">
              <h3 className="text-lg font-semibold">
                {editingHoliday ? 'Edit Holiday' : 'Add Holiday'}
              </h3>
            </div>
            <div className="p-4">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="holiday_name">Holiday Name *</Label>
                    <Input
                      id="holiday_name"
                      type="text"
                      required
                      value={formData.holiday_name}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          holiday_name: e.target.value,
                        })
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
                        setFormData({
                          ...formData,
                          holiday_date: e.target.value,
                        })
                      }
                      className="w-full h-8 text-sm px-3"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="holiday_type_id">Holiday Type *</Label>
                    <Select
                      value={formData.holiday_type_id.toString()}
                      onValueChange={(value) =>
                        setFormData({
                          ...formData,
                          holiday_type_id: parseInt(value),
                        })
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
                      onValueChange={(value) =>
                        setFormData({
                          ...formData,
                          country_id: parseInt(value),
                          state_id: null, // Reset state when country changes
                        })
                      }
                    >
                      <SelectTrigger className="h-8 text-sm">
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent>
                        {countries.map((country) => (
                          <SelectItem
                            key={country.id}
                            value={country.id.toString()}
                          >
                            {country.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="state_id">
                      State (Optional - Leave empty for Federal)
                    </Label>
                    <Select
                      value={formData.state_id?.toString() || 'federal'}
                      onValueChange={(value) =>
                        setFormData({
                          ...formData,
                          state_id:
                            value === 'federal' ? null : parseInt(value),
                          branch_id: null, // Reset branch when state changes
                        })
                      }
                    >
                      <SelectTrigger className="h-8 text-sm">
                        <SelectValue placeholder="Federal (All States)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="federal">
                          Federal (All States)
                        </SelectItem>
                        {states
                          .filter(
                            (state) => state.country_id === formData.country_id
                          )
                          .map((state) => (
                            <SelectItem
                              key={state.id}
                              value={state.id.toString()}
                            >
                              {state.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-gray-500">
                      Select state for state-specific holidays
                    </p>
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
                      disabled={formData.state_id === null} // Disable branch selection when Federal is selected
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
                              selectedState &&
                              branch.state_code === selectedState.code
                            );
                          })
                          .map((branch) => (
                            <SelectItem
                              key={branch.id}
                              value={branch.id.toString()}
                            >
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
                        className="data-[state=checked]:bg-blue-600"
                      />
                      <Label htmlFor="is_recurring">Recurring Holiday</Label>
                    </div>
                    <p className="text-xs text-gray-500 ml-6">
                      Enable if this holiday repeats yearly
                    </p>
                  </div>

                  {formData.is_recurring && (
                    <div className="space-y-2">
                      <Label htmlFor="recurrence_pattern_id">
                        Recurrence Pattern *
                      </Label>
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
                            <SelectItem
                              key={pattern.id}
                              value={pattern.id.toString()}
                            >
                              {pattern.description}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="is_active"
                      checked={formData.is_active}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, is_active: checked })
                      }
                      className="data-[state=checked]:bg-blue-600"
                    />
                    <Label htmlFor="is_active">Active Status</Label>
                  </div>
                  <p className="text-xs text-gray-500 ml-6">
                    Toggle to set holiday as active or inactive
                  </p>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowForm(false);
                      setEditingHoliday(null);
                      resetForm();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {editingHoliday ? 'Update' : 'Create'}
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
