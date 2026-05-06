'use client';

import type React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  ChevronLeft,
  ChevronRight,
  Edit,
  Globe,
  Map,
  MapPinned,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useRefStore } from '@/lib/stores/ref/index';
import {
  createCity,
  createCountry,
  createState,
  deleteCity,
  deleteCountry,
  deleteState,
  updateCity,
  updateCountry,
  updateState,
} from '@/services/api/city';

interface CountryItem {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
}

interface StateItem {
  id: number;
  country_id: number;
  code: string;
  name: string;
  is_active: boolean;
  country_name: string;
}

interface CityItem {
  id: number;
  name: string;
  code: string;
  state_id: number;
  state_name: string;
  is_active: boolean;
}

type TabType = 'country' | 'state' | 'cities';

const emptyCountryForm = { name: '', code: '', phone_code: '', is_active: true };
const emptyStateForm = { name: '', code: '', country_id: '', is_active: true };
const emptyCityForm = { name: '', code: '', state_id: '', is_active: true };

export default function LocationPage() {
  const searchParams = useSearchParams();
  const { countries, states, cities, isLoading, getFnCountries, getFnStates, getFnCities } = useRefStore();

  const [activeTab, setActiveTab] = useState<TabType>('country');
  const [searchTerm, setSearchTerm] = useState('');

  const [selectedCountryId, setSelectedCountryId] = useState('all');
  const [selectedStateId, setSelectedStateId] = useState('all');

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [showCountryForm, setShowCountryForm] = useState(false);
  const [showStateForm, setShowStateForm] = useState(false);
  const [showCityForm, setShowCityForm] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [editingCountry, setEditingCountry] = useState<CountryItem | null>(null);
  const [editingState, setEditingState] = useState<StateItem | null>(null);
  const [editingCity, setEditingCity] = useState<CityItem | null>(null);

  const [countryFormData, setCountryFormData] = useState({ ...emptyCountryForm });
  const [stateFormData, setStateFormData] = useState({ ...emptyStateForm });
  const [cityFormData, setCityFormData] = useState({ ...emptyCityForm });

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'country' || tab === 'state' || tab === 'cities') {
      setActiveTab(tab);
    }
  }, [searchParams]);

  useEffect(() => {
    getFnCountries();
    getFnStates();
    getFnCities();
  }, [getFnCountries, getFnStates, getFnCities]);

  const label = useMemo(() => {
    if (activeTab === 'country') return 'Country';
    if (activeTab === 'state') return 'State';
    return 'City';
  }, [activeTab]);

  const filteredCountries = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return (countries as CountryItem[]).filter(
      (item) => item.name?.toLowerCase().includes(term) || item.code?.toLowerCase().includes(term)
    );
  }, [countries, searchTerm]);

  const filteredStates = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return (states as StateItem[]).filter(
      (item) =>
        (item.name?.toLowerCase().includes(term) ||
          item.code?.toLowerCase().includes(term) ||
          item.country_name?.toLowerCase().includes(term)) &&
        (selectedCountryId === 'all' || item.country_id.toString() === selectedCountryId)
    );
  }, [states, searchTerm, selectedCountryId]);

  const filteredCities = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return (cities as CityItem[]).filter(
      (item) =>
        (item.name?.toLowerCase().includes(term) ||
          item.code?.toLowerCase().includes(term) ||
          item.state_name?.toLowerCase().includes(term)) &&
        (selectedStateId === 'all' || item.state_id.toString() === selectedStateId)
    );
  }, [cities, searchTerm, selectedStateId]);

  const activeData = useMemo(() => {
    if (activeTab === 'country') return filteredCountries;
    if (activeTab === 'state') return filteredStates;
    return filteredCities;
  }, [activeTab, filteredCountries, filteredStates, filteredCities]);

  const totalPages = Math.ceil(activeData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = activeData.slice(startIndex, startIndex + itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, activeTab, selectedCountryId, selectedStateId, itemsPerPage]);

  const resetCountryForm = () => {
    setCountryFormData({ ...emptyCountryForm });
    setEditingCountry(null);
    setShowCountryForm(false);
  };

  const resetStateForm = () => {
    setStateFormData({ ...emptyStateForm });
    setEditingState(null);
    setShowStateForm(false);
  };

  const resetCityForm = () => {
    setCityFormData({ ...emptyCityForm });
    setEditingCity(null);
    setShowCityForm(false);
  };

  const handleAddNew = () => {
    if (activeTab === 'country') {
      setCountryFormData({ ...emptyCountryForm });
      setEditingCountry(null);
      setShowCountryForm(true);
      return;
    }

    if (activeTab === 'state') {
      setStateFormData({ ...emptyStateForm });
      setEditingState(null);
      setShowStateForm(true);
      return;
    }

    setCityFormData({ ...emptyCityForm });
    setEditingCity(null);
    setShowCityForm(true);
  };

  const handleEdit = (item: CountryItem | StateItem | CityItem) => {
    if (activeTab === 'country') {
      const country = item as CountryItem;
      setEditingCountry(country);
      setCountryFormData({
        name: country.name ?? '',
        code: country.code ?? '',
        phone_code: (country as any).phone_code ?? '',
        is_active: country.is_active,
      });
      setShowCountryForm(true);
      return;
    }

    if (activeTab === 'state') {
      const state = item as StateItem;
      setEditingState(state);
      setStateFormData({
        name: state.name ?? '',
        code: state.code ?? '',
        country_id: state.country_id?.toString() ?? '',
        is_active: state.is_active,
      });
      setShowStateForm(true);
      return;
    }

    const city = item as CityItem;
    setEditingCity(city);
    setCityFormData({
      name: city.name ?? '',
      code: city.code ?? '',
      state_id: city.state_id?.toString() ?? '',
      is_active: city.is_active,
    });
    setShowCityForm(true);
  };

  const handleCountrySubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const payload = {
        name: countryFormData.name,
        code: countryFormData.code || undefined,
        phone_code: countryFormData.phone_code || undefined,
        is_active: countryFormData.is_active,
      };

      const response = editingCountry
        ? await updateCountry(editingCountry.id, payload)
        : await createCountry(payload);

      if (!response.ok) {
        const apiMessage =
          (response.data as { message?: string })?.message ||
          (response.data as { data?: { message?: string } })?.data?.message;
        toast.error('Error', {
          description:
            apiMessage ||
            `Failed to ${editingCountry ? 'update' : 'create'} country.`,
        });
        return;
      }

      await getFnCountries();
      toast.success('Success', {
        description: `Country ${editingCountry ? 'updated' : 'created'} successfully.`,
      });
      resetCountryForm();
    } catch {
      toast.error('Error', { description: 'An error occurred. Please try again.' });
    }
  };

  const handleStateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stateFormData.country_id) {
      toast.error('Error', { description: 'Please select country first.' });
      return;
    }

    try {
      const payload = {
        name: stateFormData.name,
        code: stateFormData.code || undefined,
        country_id: Number.parseInt(stateFormData.country_id),
        is_active: stateFormData.is_active,
      };

      const response = editingState
        ? await updateState(editingState.id, payload)
        : await createState(payload);

      if (!response.ok) {
        const apiMessage =
          (response.data as { message?: string })?.message ||
          (response.data as { data?: { message?: string } })?.data?.message;
        toast.error('Error', {
          description:
            apiMessage || `Failed to ${editingState ? 'update' : 'create'} state.`,
        });
        return;
      }

      await getFnStates();
      toast.success('Success', {
        description: `State ${editingState ? 'updated' : 'created'} successfully.`,
      });
      resetStateForm();
    } catch {
      toast.error('Error', { description: 'An error occurred. Please try again.' });
    }
  };

  const handleCitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!cityFormData.state_id) {
      toast.error('Error', { description: 'Please select state first.' });
      return;
    }

    try {
      const payload = {
        state_id: Number.parseInt(cityFormData.state_id),
        name: cityFormData.name,
        code: cityFormData.code || undefined,
        city_code: cityFormData.code || undefined,
        is_active: cityFormData.is_active,
      };

      const response = editingCity
        ? await updateCity(editingCity.id, payload)
        : await createCity(payload);

      if (!response.ok) {
        const apiMessage =
          (response.data as { message?: string })?.message ||
          (response.data as { data?: { message?: string } })?.data?.message;
        toast.error('Error', {
          description:
            apiMessage ||
            `Failed to ${editingCity ? 'update' : 'create'} city. Please try again.`,
        });
        return;
      }

      await getFnCities();
      toast.success('Success', {
        description: `City ${editingCity ? 'updated' : 'created'} successfully.`,
      });
      resetCityForm();
    } catch {
      toast.error('Error', { description: 'An error occurred. Please try again.' });
    }
  };

  const handleDelete = async (id: number) => {
    setDeleteId(id);
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;

    try {
      const response =
        activeTab === 'country'
          ? await deleteCountry(deleteId)
          : activeTab === 'state'
            ? await deleteState(deleteId)
            : await deleteCity(deleteId);
      if (!response.ok) {
        const apiMessage =
          (response.data as { message?: string })?.message ||
          (response.data as { data?: { message?: string } })?.data?.message;
        toast.error('Error', {
          description: apiMessage || `Failed to delete ${label.toLowerCase()}.`,
        });
        return;
      }

      if (activeTab === 'country') {
        await getFnCountries();
      } else if (activeTab === 'state') {
        await getFnStates();
      } else {
        await getFnCities();
      }

      toast.success('Success', { description: `${label} deleted successfully.` });
      setDeleteId(null);
    } catch {
      toast.error('Error', { description: 'Failed to delete item. Please try again.' });
    }
  };

  const tabConfig = [
    { id: 'country', label: 'Country', icon: Globe },
    { id: 'state', label: 'State', icon: Map },
    { id: 'cities', label: 'City', icon: MapPinned },
  ] as const;

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Location</h1>
          <p className="text-sm text-slate-600 mt-1">Manage location configuration including country, state and city</p>
        </div>
        <Button onClick={handleAddNew} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Add {label}
        </Button>
      </div>

      <div className="border border-slate-200 bg-white rounded-lg" style={{ overflow: 'clip' }}>
        <div className="sticky top-14 z-40 bg-white">
          <div className="border-b border-slate-200">
            <div className="flex gap-0">
              {tabConfig.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setSearchTerm('');
                    }}
                    className={`flex items-center gap-2 px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                      activeTab === tab.id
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

          <div className="p-6 border-b border-slate-200">
            <div className="flex flex-col gap-3 md:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  type="text"
                  placeholder={`Search ${activeTab}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 h-9 text-sm"
                />
              </div>

              {activeTab === 'state' && (
                <div className="w-full md:w-64">
                  <Select value={selectedCountryId} onValueChange={setSelectedCountryId}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Country" />
                    </SelectTrigger>
                    <SelectContent className="max-h-60 overflow-y-auto">
                      <SelectItem value="all">All Country</SelectItem>
                      {(countries as CountryItem[]).map((country) => (
                        <SelectItem key={country.id} value={country.id.toString()}>
                          {country.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {activeTab === 'cities' && (
                <div className="w-full md:w-64">
                  <Select value={selectedStateId} onValueChange={setSelectedStateId}>
                    <SelectTrigger>
                      <SelectValue placeholder="All State of" />
                    </SelectTrigger>
                    <SelectContent className="max-h-60 overflow-y-auto">
                      <SelectItem value="all">All State of</SelectItem>
                      {(states as StateItem[]).map((state) => (
                        <SelectItem key={state.id} value={state.id.toString()}>
                          {state.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-3 gap-4">
            <span className="text-xs text-slate-600">
              {activeData.length === 0
                ? '0 items'
                : `${startIndex + 1}–${Math.min(startIndex + itemsPerPage, activeData.length)} of ${activeData.length}`}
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
                disabled={currentPage === totalPages || totalPages === 0}
                className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {activeTab === 'country' ? 'Phone Code' : activeTab === 'state' ? 'Country' : 'State of'}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-gray-500">Loading...</td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-gray-500">No {activeTab} found</td>
                </tr>
              ) : (
                paginatedData.map((item: any) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.code || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {activeTab === 'country'
                        ? item.phone_code || '-'
                        : activeTab === 'state'
                          ? item.country_name || '-'
                          : item.state_name || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          item.is_active ? 'bg-blue-100 text-blue-600' : 'bg-red-100 text-red-800'
                        }`}
                      >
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
      </div>

      <Dialog open={showCountryForm} onOpenChange={(open) => !open && resetCountryForm()}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingCountry ? 'Edit Country' : 'Add Country'}</DialogTitle>
          </DialogHeader>
          <form id="country-form" onSubmit={handleCountrySubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="country-name">Country <span className="text-red-500">*</span></Label>
                <Input
                  id="country-name"
                  required
                  value={countryFormData.name}
                  onChange={(e) => setCountryFormData({ ...countryFormData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country-code">Code <span className="text-red-500">*</span></Label>
                <Input
                  id="country-code"
                  value={countryFormData.code}
                  onChange={(e) => setCountryFormData({ ...countryFormData, code: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="country-phone-code">Phone Code</Label>
              <Input
                id="country-phone-code"
                placeholder="+60"
                value={countryFormData.phone_code}
                onChange={(e) => setCountryFormData({ ...countryFormData, phone_code: e.target.value })}
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <Label htmlFor="country-active" className="text-sm">Status</Label>
              <Switch
                id="country-active"
                checked={countryFormData.is_active}
                onCheckedChange={(checked) => setCountryFormData({ ...countryFormData, is_active: checked })}
              />
            </div>
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={resetCountryForm}>Cancel</Button>
            <Button type="submit" form="country-form" className="bg-blue-600 hover:bg-blue-700">Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showStateForm} onOpenChange={(open) => !open && resetStateForm()}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingState ? 'Edit State' : 'Add State'}</DialogTitle>
          </DialogHeader>
          <form id="state-form" onSubmit={handleStateSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="state-name">State <span className="text-red-500">*</span></Label>
                <Input
                  id="state-name"
                  required
                  value={stateFormData.name}
                  onChange={(e) => setStateFormData({ ...stateFormData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state-code">Code <span className="text-red-500">*</span></Label>
                <Input
                  id="state-code"
                  value={stateFormData.code}
                  onChange={(e) => setStateFormData({ ...stateFormData, code: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="state-country">Country *</Label>
              <Select
                value={stateFormData.country_id}
                onValueChange={(value) => setStateFormData({ ...stateFormData, country_id: value })}
              >
                <SelectTrigger id="state-country">
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent className="max-h-60 overflow-y-auto">
                  {(countries as CountryItem[]).map((country) => (
                    <SelectItem key={country.id} value={country.id.toString()}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3">
              <Label htmlFor="state-active" className="text-sm">Status</Label>
              <Switch
                id="state-active"
                checked={stateFormData.is_active}
                onCheckedChange={(checked) => setStateFormData({ ...stateFormData, is_active: checked })}
              />
            </div>
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={resetStateForm}>Cancel</Button>
            <Button type="submit" form="state-form" className="bg-blue-600 hover:bg-blue-700">Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showCityForm} onOpenChange={(open) => !open && resetCityForm()}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingCity ? 'Edit City' : 'Add City'}</DialogTitle>
          </DialogHeader>

          <form id="cities-form" onSubmit={handleCitySubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city-name">City <span className="text-red-500">*</span></Label>
                <Input
                  id="city-name"
                  type="text"
                  required
                  value={cityFormData.name}
                  onChange={(e) => setCityFormData({ ...cityFormData, name: e.target.value })}
                  className="h-9 text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city-code">Code </Label>
                <Input
                  id="city-code"
                  type="text"
                  value={cityFormData.code}
                  onChange={(e) => setCityFormData({ ...cityFormData, code: e.target.value })}
                  className="h-9 text-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="city-state">State of *</Label>
              <Select
                value={cityFormData.state_id}
                onValueChange={(value) => setCityFormData({ ...cityFormData, state_id: value })}
              >
                <SelectTrigger id="city-state">
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent className="max-h-60 overflow-y-auto">
                  {(states as StateItem[]).map((state) => (
                    <SelectItem key={state.id} value={state.id.toString()}>
                      {state.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3">
              <Label htmlFor="city-active" className="text-sm">Status</Label>
              <Switch
                id="city-active"
                checked={cityFormData.is_active}
                onCheckedChange={(checked) => setCityFormData({ ...cityFormData, is_active: checked })}
              />
            </div>
          </form>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={resetCityForm}>Cancel</Button>
            <Button type="submit" form="cities-form" className="bg-blue-600 hover:bg-blue-700">
              {editingCity ? 'Update' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {label.toLowerCase()}?</AlertDialogTitle>
            <AlertDialogDescription>
              This action will remove the selected {label.toLowerCase()}. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
