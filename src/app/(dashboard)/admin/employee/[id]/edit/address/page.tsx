'use client';

import type React from 'react';

import { useEffect, useState } from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCityModal } from "@/hooks/useCityModal";
import { CityModal } from "@/components/ui/citymodal";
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
import { ArrowLeft, Loader2, Check, ChevronsUpDown,Plus } from 'lucide-react';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import { useRefStore } from '@/lib/stores/ref';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function EditAddressPage() {
  const params = useParams();
  const pathName = usePathname();
  const router = useRouter();
  const [urlPrefix, setUrlPrefix] = useState('');
  const {
    getEmployeeCompleteProfile,
    updateEmployeePersonal,
    completeProfile,
    loading,
  } = useEmployeeStore();

  const cityModal = useCityModal();

  const {
    countries,
    states,
    cities,
    getFnCountries: fetchCountries,
    getFnStates,
    getFnCities,
  } = useRefStore();

  const [submitting, setSubmitting] = useState(false);
  const [openPopovers, setOpenPopovers] = useState<Record<string, boolean>>({});

  const [formData, setFormData] = useState({
    address: '',
    country: '',
    state: '',
    city: '',
    postcode: '',
  });

  const ComboBox = ({
    items,
    value,
    onValueChange,
    placeholder,
    displayKey,
    valueKey,
    popoverKey,
    disabled = false,
  }: {
    items: any[];
    value: string;
    onValueChange: (value: string) => void;
    placeholder: string;
    displayKey: string;
    valueKey: string;
    popoverKey: string;
    disabled?: boolean;
  }) => {
    const selectedItem = items.find((item) => item[valueKey] === value);

    return (
      <Popover
        open={openPopovers[popoverKey]}
        onOpenChange={(open) =>
          setOpenPopovers((prev) => ({ ...prev, [popoverKey]: open }))
        }
      >
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={openPopovers[popoverKey]}
            className="w-full justify-between bg-transparent h-8 text-sm px-3"
            disabled={disabled}
          >
            {selectedItem ? selectedItem[displayKey] : placeholder}
            <ChevronsUpDown className="ml-2 h-3 w-3 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
          <Command>
            <CommandInput
              placeholder={`Search ${placeholder.toLowerCase()}...`}
              className="h-8 text-sm"
            />
            <CommandList>
              <CommandEmpty className="text-sm p-2">
                No items found.
              </CommandEmpty>
              <CommandGroup>
                {items.map((item) => (
                  <CommandItem
                    key={item[valueKey]}
                    value={item[displayKey]}
                    className="text-sm"
                    onSelect={() => {
                      onValueChange(item[valueKey]);
                      setOpenPopovers((prev) => ({
                        ...prev,
                        [popoverKey]: false,
                      }));
                    }}
                  >
                    <Check
                      className={cn(
                        'mr-2 h-3 w-3',
                        value === item[valueKey] ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                    {item[displayKey]}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    );
  };

  useEffect(() => {
    const prefix = pathName.split('/')[1];
    setUrlPrefix(`/${prefix}`);
  }, [pathName]);

  useEffect(() => {
    fetchCountries();
    getFnStates();
    getFnCities();
  }, []);

  useEffect(() => {
    if (params.id) {
      getEmployeeCompleteProfile(Number(params.id));
    }
  }, [params.id, getEmployeeCompleteProfile]);

  useEffect(() => {
    if (completeProfile?.personalInfo) {
      const personal = completeProfile.personalInfo;

      // Find country, state, city names from IDs
      const country = countries.find((c) => c.id === personal.country_id);
      const state = states.find((s) => s.id === personal.state_id);
      const city = cities.find((c) => c.id === personal.city_id);

      setFormData({
        address: personal.address || '',
        country: country?.name || '',
        state: state?.name || '',
        city: city?.name || '',
        postcode: personal.postal || '',
      });
    }
  }, [completeProfile, countries, states, cities]);

  const getFilteredStates = () => {
    if (!formData.country) return [];
    const selectedCountry = countries.find((c) => c.name === formData.country);
    if (!selectedCountry) return [];
    return states.filter((state) => state.country_id === selectedCountry.id);
  };

  const getFilteredCities = () => {
    if (!formData.state) return [];
    const selectedState = states.find((s) => s.name === formData.state);
    if (!selectedState) return [];
    return cities.filter((city) => city.state_id === selectedState.id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const selectedCountry = countries.find(
        (c) => c.name === formData.country
      );
      const selectedState = states.find((s) => s.name === formData.state);
      const selectedCity = cities.find((c) => c.name === formData.city);

      const payload = {
        address: formData.address,
        postal: formData.postcode,
        city_id: selectedCity?.id || null,
        state_id: selectedState?.id || null,
        country_id: selectedCountry?.id || null,
      };

      const response = await updateEmployeePersonal(Number(params.id), payload);

      if (response.ok) {
        toast.success('Success', {
          description: 'Address information has been updated successfully.',
        });
        router.push(`${urlPrefix}/employee/${params.id}?tab=personal`);
      } else {
        toast.error('Update Failed', {
          description:
            response.data?.message || 'Failed to update address information.',
        });
      }
    } catch (error) {
      toast.error('Error', {
        description: 'An unexpected error occurred.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !completeProfile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">
            Loading employee information...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <h1 className="text-2xl font-semibold">Edit Address</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Address Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="address">Residential Address</Label>
                <Input
                  id="address"
                  className="w-full h-8 text-sm px-3"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  placeholder="Enter residential address"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Country</Label>
                  <ComboBox
                    items={countries}
                    value={formData.country}
                    onValueChange={(value) => {
                      setFormData({
                        ...formData,
                        country: value,
                        state: '',
                        city: '',
                      });
                    }}
                    placeholder="Select country"
                    displayKey="name"
                    valueKey="name"
                    popoverKey="country"
                  />
                </div>

                <div className="space-y-2">
                  <Label>State/Province</Label>
                  <ComboBox
                    items={getFilteredStates()}
                    value={formData.state}
                    onValueChange={(value) => {
                      setFormData({ ...formData, state: value, city: '' });
                    }}
                    placeholder={
                      formData.country ? 'Select state' : 'Select country first'
                    }
                    displayKey="name"
                    valueKey="name"
                    popoverKey="state"
                    disabled={!formData.country}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>City</Label>
                    {/* <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={cityModal.open}
                      className="h-4 px-2 text-xs gap-1"
                    >
                      <Plus className="h-5 w-4" />
                      Add
                    </Button> */}
                  </div>
                  <ComboBox
                    items={getFilteredCities()}
                    value={formData.city}
                    onValueChange={(value) =>
                      setFormData({ ...formData, city: value })
                    }
                    placeholder={
                      formData.state ? 'Select city' : 'Select state first'
                    }
                    displayKey="name"
                    valueKey="name"
                    popoverKey="city"
                    disabled={!formData.state}
                  />
                </div>
              </div>
              {/* <CityModal
                isOpen={cityModal.isOpen}
                onClose={cityModal.close}
                form={cityModal.form}
                setForm={cityModal.setForm}
                cityList={cityModal.cityList}
                editIndex={cityModal.editIndex}
                onSave={cityModal.handleSave}
                onEdit={cityModal.handleEdit}
                onDelete={cityModal.handleDelete}
                stateList={states}
                onSuccess={async () => await getFnCities()}
              /> */}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="postcode">Postcode</Label>
                  <Input
                    id="postcode"
                    className="w-full h-8 text-sm px-3"
                    value={formData.postcode}
                    onChange={(e) =>
                      setFormData({ ...formData, postcode: e.target.value })
                    }
                    placeholder="Enter postcode"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
